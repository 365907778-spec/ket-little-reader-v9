import {AutoSync, snapshotHash} from './auto-sync.js';
import {cloudflareTransport} from './sync-client.js';

// Supplied at deployment time; credentials are entered on each device and are
// never embedded in the published site.
const ENDPOINT = 'https://ket-private-sync.365907778.workers.dev/snapshot';
const TOKEN_KEY='ket-cloud-sync-token-v1', CHECKPOINT_KEY='ket-cloud-sync-checkpoint-v1';
let client=null, transport=null, resolution=null, review=null, busy=false, refreshConflict=null, lastState='', lastStatus='尚未连接云端。';
const copy = value => JSON.parse(JSON.stringify(value));
function ensureActive(signal, active) { if (signal.aborted || !active()) throw Error('连接已改变，请重新检查。'); }
// Captures exactly what the user is shown; all objects are detached snapshots.
export async function inspectConflict({transport,bridge,validate,signal,active}) {
  ensureActive(signal,active);
  const data=copy(bridge.read());
  if(!validate(data)) throw Error('本机记录无效，无法检查。');
  const remote=await transport.read({signal}); ensureActive(signal,active);
  if(!Number.isSafeInteger(remote?.version)||remote.version<1||!remote.data||!validate(remote.data)) throw Error('云端记录无效，请重新检查。');
  const cloud=copy(remote.data), localHash=await snapshotHash(data), remoteHash=await snapshotHash(cloud);
  ensureActive(signal,active);
  if(await snapshotHash(copy(bridge.read()))!==localHash)throw Error('本机记录已变化，请重新检查。');
  ensureActive(signal,active);
  return {local:data,cloud,localHash,remoteHash,version:remote.version};
}
export async function resolveConflict(choice,preview,ctx) {
  const fresh=await inspectConflict(ctx);ensureActive(ctx.signal,ctx.active);
  if(fresh.localHash!==preview.localHash||fresh.remoteHash!==preview.remoteHash||fresh.version!==preview.version)
    throw Error('本机或云端记录已变化，请重新检查。');
  if(choice==='cloud') {
    const ok=await ctx.bridge.install({data:copy(preview.cloud),expectedLocalHash:preview.localHash,remoteHash:preview.remoteHash,signal:ctx.signal,canCommit:()=>!ctx.signal.aborted&&ctx.active()});
    ensureActive(ctx.signal,ctx.active);if(!ok)throw Error('本机记录已变化，请重新检查。');
    return {version:preview.version,hash:preview.remoteHash};
  }
  if(choice!=='local')throw Error('请选择需要保留的记录。');
  if(await snapshotHash(copy(ctx.bridge.read()))!==preview.localHash)throw Error('本机记录已变化，请重新检查。');
  ensureActive(ctx.signal,ctx.active);
  const result=await ctx.transport.write({baseVersion:preview.version,data:copy(preview.local)},{signal:ctx.signal});
  ensureActive(ctx.signal,ctx.active);
  if(result?.version!==preview.version+1)throw Error('无法确认云端保存结果，请重新检查。');
  return {version:result.version,hash:preview.localHash};
}
function summary(data) {
  const count=x=>Array.isArray(x)?x.length:x&&typeof x==='object'?Object.keys(x).length:0;
  return `词条记录 ${count(data.words)+count(data.v92Words)} 项，练习记录 ${count(data.attempts)+count(data.v92Attempts)} 条，测评 ${count(data.assessments)} 次，听写 ${count(data.dictations)} 条。`;
}
function download(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function hasRecords(data) {
  return Object.entries(data).some(([key,value])=>{
    if(['version','start'].includes(key) || value==null || value==='') return false;
    if(key==='settings' && typeof value==='object' && !Array.isArray(value) && Object.keys(value).length===1 && value.rate===0.82) return false;
    if(Array.isArray(value)) return value.length>0;
    if(typeof value==='object') return Object.keys(value).length>0;
    return true;
  });
}
function updateStatus({state,message}) {
  lastState=state;
  lastStatus=message||({syncing:'正在同步…',synced:'云端同步完成。',empty:'云端和本机暂时没有学习记录。',conflict:'两边记录有变化，已暂停同步。',error:'暂时无法同步，本机记录已保留。'}[state]||'');
  const el=document.querySelector('#ket-sync-status'); if(el)el.textContent=lastStatus;
  refreshConflict?.();
}
function start(token) {
  resolution?.abort();resolution=null;review=null;
  client?.stop();
  transport=cloudflareTransport(ENDPOINT,()=>token);
  client=new AutoSync({
    transport, bridge:window.KETCloudBridge,
    validate:window.KETCloudBridge.validate, hasRecords,
    getCheckpoint:()=>{try {return JSON.parse(localStorage.getItem(CHECKPOINT_KEY));}catch{return null;}},
    setCheckpoint:value=>localStorage.setItem(CHECKPOINT_KEY,JSON.stringify(value)),
    onStatus:updateStatus
  });
  client.start().catch(()=>{});
}
function mount() {
  const host=document.querySelector('#cloud-sync-panel');if(!host)return;
  host.replaceChildren();
  const heading=document.createElement('h2');heading.textContent='跨设备自动同步';host.appendChild(heading);
  const p=document.createElement('p');p.className='small muted';p.textContent='在每台设备输入相同的同步密钥。联网时自动同步；若两台设备都产生了新记录，会暂停并保留两边的数据。云端保留最近 30 个版本（含当前版本），更早的版本会被删除，建议定期下载备份。';host.appendChild(p);
  const label=document.createElement('label');label.textContent='同步密钥 ';const input=document.createElement('input');input.type='password';input.autocomplete='off';input.setAttribute('aria-label','同步密钥');label.appendChild(input);host.appendChild(label);
  const connect=document.createElement('button');connect.type='button';connect.className='secondary';connect.textContent='连接此设备';connect.onclick=()=>{
    const token=input.value.trim();if(!/^[A-Za-z0-9_-]{43,128}$/.test(token)){updateStatus({state:'error',message:'请输入完整的同步密钥。'});return;}
    try{const previous=localStorage.getItem(TOKEN_KEY);if(previous!==token)localStorage.removeItem(CHECKPOINT_KEY);localStorage.setItem(TOKEN_KEY,token);input.value='';start(token);}catch{updateStatus({state:'error',message:'无法保存同步设置，本机记录未更改。'});}
  };host.appendChild(connect);
  const disconnect=document.createElement('button');disconnect.type='button';disconnect.className='text-button';disconnect.textContent='断开此设备';disconnect.onclick=()=>{resolution?.abort();resolution=null;review=null;client?.stop();client=null;transport=null;localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(CHECKPOINT_KEY);updateStatus({state:'empty',message:'此设备已断开，学习记录仍保留在本机。'});};host.appendChild(disconnect);
  const status=document.createElement('p');status.id='ket-sync-status';status.className='small';status.setAttribute('role','status');status.textContent=lastStatus;host.appendChild(status);
  const area=document.createElement('div');area.id='ket-sync-conflict';host.appendChild(area);
  function renderReview(){
    area.replaceChildren();
    if(!client?.paused && lastState!=='conflict')return;
    const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=text;b.disabled=busy;b.onclick=fn;area.appendChild(b);};
    button('检查两边记录',async()=>{
      if(busy||!client||!transport)return;busy=true;review=null;renderReview();
      const owner=client, net=transport, ctrl=new AbortController();resolution?.abort();resolution=ctrl;
      try {review=await inspectConflict({transport:net,bridge:window.KETCloudBridge,validate:window.KETCloudBridge.validate,signal:ctrl.signal,active:()=>client===owner&&resolution===ctrl});updateStatus({state:'conflict',message:'请核对两边概况，可分别下载备份后选择保留哪一份。'});}
      catch(e){if(client===owner&&resolution===ctrl){review=null;updateStatus({state:'conflict',message:e?.message||'检查失败，记录未更改。'});}}
      finally{busy=false;renderReview();}
    });
    if(!review)return;
    const local=document.createElement('p');local.textContent='本机：'+summary(review.local);area.appendChild(local);
    const cloud=document.createElement('p');cloud.textContent=`云端（版本 ${review.version}）：`+summary(review.cloud);area.appendChild(cloud);
    button('下载本机备份',()=>download(review.local,'KET-本机备份.json'));
    button('下载云端备份',()=>download(review.cloud,'KET-云端备份.json'));
    const choose=choice=>async()=>{
      if(busy||!review||!client||!transport)return;
      const prompt=choice==='cloud'?'使用云端记录会替换本机记录，本机将保留恢复备份。建议先分别下载两份备份。确认继续？':'使用本机记录会用本机内容更新云端。云端仅保留最近 30 个版本（含当前版本），更早版本会被删除。建议先分别下载两份备份。确认继续？';
      if(!confirm(prompt))return;
      busy=true;renderReview();const owner=client,net=transport,preview=review,ctrl=new AbortController();resolution?.abort();resolution=ctrl;owner.stop();
      try {
        const checkpoint=await resolveConflict(choice,preview,{transport:net,bridge:window.KETCloudBridge,validate:window.KETCloudBridge.validate,signal:ctrl.signal,active:()=>client===owner&&resolution===ctrl});
        ensureActive(ctrl.signal,()=>client===owner&&resolution===ctrl);localStorage.setItem(CHECKPOINT_KEY,JSON.stringify(checkpoint));
        review=null;const token=localStorage.getItem(TOKEN_KEY);if(!token)throw Error('连接已断开，请重新连接。');start(token);updateStatus({state:'synced',message:'已按你的选择完成同步。'});
      } catch(e){if(client===owner&&resolution===ctrl){review=null;updateStatus({state:'conflict',message:e?.message||'操作未完成，请重新检查两边记录。'});}}
      finally{busy=false;renderReview();}
    };
    button('使用云端记录',choose('cloud'));
    button('使用本机记录',choose('local'));
  }
  refreshConflict=renderReview;renderReview();
}
window.addEventListener('ket-render',mount);
window.addEventListener('ket-saved',()=>client?.notifySaved()?.catch(()=>{}));
window.addEventListener('online',()=>client?.once().catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)client?.once().catch(()=>{});});
mount();
try { const token=localStorage.getItem(TOKEN_KEY);if(token)start(token); } catch {updateStatus({state:'error',message:'无法读取同步设置，本机记录未更改。'});}
