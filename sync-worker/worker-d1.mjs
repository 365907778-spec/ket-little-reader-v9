(function(root){
  'use strict';
  const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const addDays=(key,n)=>{const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)};
  const dayNumber=(start,today=dateKey())=>Math.max(1,Math.min(30,1+Math.round((new Date(today+'T12:00:00')-new Date(start+'T12:00:00'))/86400000)));
  const fresh=()=>({version:1,start:dateKey(),days:{},words:{},attempts:[],assessments:[],settings:{rate:0.82},active:null});
  const normalize=s=>String(s).trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
  const shuffled=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function options(word,words){
    // Do not present a synonym or a shared dictionary sense as a wrong answer.
    const families=[['kind','sort','variety','various'],['shall','would','may','might'],['bake','roast','grilled'],['fry','fried'],['boil','boiled'],['chip','French fries'],['biscuit','cookie'],['candy','sugar'],['prepare','ready'],['dessert','pudding','cake','snack']];
    const senses=w=>w.zh.split(/[；，、]/).map(x=>x.trim()).filter(Boolean);
    const target=senses(word),used=new Set([word.zh]);
    const others=shuffled(words).filter(w=>{if(used.has(w.zh)||senses(w).some(s=>target.includes(s))||families.some(g=>g.includes(word.en)&&g.includes(w.en)))return false;used.add(w.zh);return true}).slice(0,2);
    return shuffled([word,...others]).map(w=>({id:w.id,text:w.zh}));
  }
  function record(state,{id,correct,mode,helped=false,answer='',day=1,date=dateKey(),ts=Date.now()}){
    state.attempts.push({id,correct,mode,helped,answer:String(answer).slice(0,180),day,date,ts});
    const w=state.words[id] ||= {seen:0,correct:0,wrong:0,streak:0,due:date,lapses:0};
    w.seen++; if(correct&&!helped){w.correct++;w.streak++;w.due=addDays(date,[1,2,4,7,14][Math.min(w.streak-1,4)]);}else{w.wrong+=correct?0:1;w.lapses++;w.streak=0;w.due=addDays(date,1);}
    return w;
  }
  function due(state,today=dateKey()){return Object.entries(state.words).filter(([,w])=>w.due<=today).map(([id])=>id)}
  function validState(s){
    const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));
    const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
    if(!s||s.version!==1||!date(s.start)||!s.days||typeof s.days!=='object'||Array.isArray(s.days)||!s.words||typeof s.words!=='object'||Array.isArray(s.words)||!Array.isArray(s.attempts)||!Array.isArray(s.assessments)||!s.settings||!num(s.settings.rate)||s.settings.rate<0.5||s.settings.rate>1.3)return false;
    if(!Object.entries(s.days).every(([k,v])=>/^([1-9]|[12][0-9]|30)$/.test(k)&&v&&typeof v==='object'&&Object.values(v).every(x=>typeof x==='boolean')))return false;
    if(!Object.entries(s.words).every(([k,w])=>/^[\w-]+$/.test(k)&&w&&['seen','correct','wrong','streak','lapses'].every(n=>num(w[n]))&&date(w.due)))return false;
    if(s.audioProgress!==undefined&&(!s.audioProgress||typeof s.audioProgress!=='object'||Array.isArray(s.audioProgress)||!Object.entries(s.audioProgress).every(([id,v])=>/^(?:clip-)?(?:0[3-9]|[1-9][0-9]|100)$/.test(id)&&num(v))))return false;
    if(s.settings.audioRate!==undefined&&![0.75,1,1.25].includes(s.settings.audioRate))return false;
    if(!s.attempts.every(a=>a&&typeof a.id==='string'&&typeof a.correct==='boolean'&&typeof a.helped==='boolean'&&typeof a.mode==='string'&&typeof a.answer==='string'&&num(a.day)&&date(a.date)&&num(a.ts)))return false;
    if(!s.assessments.every(a=>a&&['baseline','day15','day30'].includes(a.kind)&&date(a.date)&&Array.isArray(a.answers)&&a.answers.length===24&&a.answers.every(v=>v&&typeof v.id==='string'&&['read','listen'].includes(v.mode)&&typeof v.correct==='boolean')))return false;
    return true;
  }
  root.KETCore={dateKey,addDays,dayNumber,fresh,normalize,shuffled,options,record,due,validState};
  if(typeof module!=='undefined')module.exports=root.KETCore;
})(globalThis);


const ORIGIN = 'https://365907778-spec.github.io';
// D1 limits each row/string to 2,000,000 bytes; leave ample row overhead.
const MAX_BYTES = 1_500_000;
const encoder = new TextEncoder();
const headers = { 'Access-Control-Allow-Origin': ORIGIN, 'Vary': 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
const json = (value, status = 200) => new Response(JSON.stringify(value), {status, headers});
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function validData(d) { return globalThis.KETCore.validState(d); }
function hasRecords(d) {
  // New record types may be added by the app without a Worker release. Treat
  // any populated field other than default metadata as meaningful so that
  // a snapshot containing only newer activity or settings can be backed up.
  return Object.entries(d).some(([key, value]) => {
    if (['version', 'start'].includes(key) || value == null || value === '') return false;
    if (key === 'settings' && obj(value) && Object.keys(value).length === 1 && value.rate === 0.82) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  });
}
async function boundedText(request) {
  if (!request.body) return '';
  const reader = request.body.getReader(), chunks = []; let total = 0;
  while (true) {
    const {value,done} = await reader.read(); if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength; }
  return new TextDecoder('utf-8', {fatal:true}).decode(bytes);
}
async function authorized(request, secret) {
  // A 32-byte random token encoded as base64url is at least 43 characters.
  if (typeof secret !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(secret)) return false;
  const token = (request.headers.get('Authorization') || '').match(/^Bearer ([A-Za-z0-9_-]{43,128})$/)?.[1] || '';
  const [a,b] = await Promise.all([crypto.subtle.digest('SHA-256', encoder.encode(secret)),crypto.subtle.digest('SHA-256', encoder.encode(token))]);
  let diff = 0; const x = new Uint8Array(a), y = new Uint8Array(b);
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// Bind the D1 database as DB and configure the SYNC_TOKEN Worker secret.
// Run d1-schema.sql in the database console before deploying.
const SERVICE='ket-private-sync-v1', RETAIN_VERSIONS=30;
export default { async fetch(request, env) {
  const origin=request.headers.get('Origin');
  if(origin && origin!==ORIGIN)return new Response('Forbidden',{status:403});
  if(new URL(request.url).pathname!=='/snapshot')return json({error:'not_found'},404);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'}});
  if(!['GET','PUT'].includes(request.method))return json({error:'method_not_allowed'},405);
  if(!await authorized(request,env.SYNC_TOKEN))return json({error:'unauthorized'},401);
  if(!env.DB)return json({error:'storage_unavailable'},503);
  try {
    if(request.method==='GET') {
      const row=await env.DB.prepare('SELECT version, payload FROM ket_sync_snapshots_v1 WHERE service = ? ORDER BY version DESC LIMIT 1').bind(SERVICE).first();
      if(!row)return json({version:0,data:null});
      const data=JSON.parse(row.payload);
      if(!Number.isSafeInteger(row.version)||row.version<1||!validData(data))return json({error:'storage_invalid'},503);
      return json({version:row.version,data});
    }
    const len=Number(request.headers.get('Content-Length')||0);
    if(len>MAX_BYTES)return json({error:'too_large'},413);
    let text;try{text=await boundedText(request);}catch{return json({error:'invalid_body'},400);}
    if(text===null)return json({error:'too_large'},413);
    let payload;try{payload=JSON.parse(text);}catch{return json({error:'invalid_json'},400);}
    if(!obj(payload)||!Number.isSafeInteger(payload.baseVersion)||payload.baseVersion<0||payload.baseVersion>=Number.MAX_SAFE_INTEGER||!validData(payload.data))return json({error:'invalid_data'},400);
    if(!hasRecords(payload.data))return json({error:'empty_data'},400);
    const next=payload.baseVersion+1;
    // Single atomic SQLite statement: at most one writer can advance this
    // version; a failed condition inserts nothing and leaves history intact.
    const result=await env.DB.prepare('INSERT INTO ket_sync_snapshots_v1 (service, version, payload) SELECT ?, ?, ? WHERE COALESCE((SELECT MAX(version) FROM ket_sync_snapshots_v1 WHERE service = ?), 0) = ? RETURNING version').bind(SERVICE,next,JSON.stringify(payload.data),SERVICE,payload.baseVersion).first();
    if(!result) {
      const latest=await env.DB.prepare('SELECT COALESCE(MAX(version), 0) AS version FROM ket_sync_snapshots_v1 WHERE service = ?').bind(SERVICE).first();
      return json({error:'conflict',version:latest?.version},409);
    }
    if(result.version!==next)return json({error:'storage_invalid'},503);
    // Cleanup is a best-effort follow-up only after a confirmed successful
    // write. It touches this service's old versions only and cannot delete
    // the version just written or any newer concurrent version.
    if(next>RETAIN_VERSIONS)try {
      await env.DB.prepare('DELETE FROM ket_sync_snapshots_v1 WHERE service = ? AND version < ?').bind(SERVICE,next-RETAIN_VERSIONS+1).run();
    } catch { /* Preserve the committed snapshot; retry on a later write. */ }
    return json({version:next});
  } catch { return json({error:'storage_failed'},503); }
}};
