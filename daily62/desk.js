(() => {
'use strict';
const $ = id => document.getElementById(id);
const days=window.KET_DAYS, page=$('paper');
if(!days?.length){page.textContent='题目没有加载成功，请联网后刷新。';return}
const safe=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const num=n=>String(n).padStart(2,'0'), code=d=>'D'+num(d.day);
const title={R:'纸笔题',W:'写作',L:'听力',S:'口语',C:'改错'};
const desc={R:'核对阅读与词汇',C:'改正两个句子',W:'检查我的作文',L:'听录音答题',S:'开口说英语'};
const flatten=blocks=>blocks.flatMap(b=>b.qs);
const groups=(d,t)=>t==='C'?d.R.filter(b=>b.qs.some(q=>q.self)):t==='R'?d.R.filter(b=>!b.qs.some(q=>q.self)):d.L;
const tasks=d=>['R','C','W','L','S'].filter(t=>t==='W'?d.write:t==='S'||groups(d,t).length);
const items=()=>flatten(groups(day,tab));
const gradeable=()=>tab==='R'||tab==='L';
function accepted(q,raw){
 const norm=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 if(q.opt.length)return raw===q.ans;
 let v=norm(raw);
 if(/^\d+:\d{2}$/.test(q.ans)) v=v.replace(/\s*a\.?m\.?$/,'').replace(/^0(?=\d[:.])/,'').replace(/^(\d{1,2})\s*[.:]\s*(\d\d)$/,'$1:$2');
 if(q.ans==='9:00'&&/^0?9$/.test(v))v='9:00';
 if(q.ans==='bike'&&v==='bicycle')return true;
 if(q.stem.includes('£'))v=v.replace(/^£\s*/,'').replace(/\s*pounds?$/,'').replace(/\.00$/,'');
 return q.ans.split('/').some(a=>norm(a)===v);
}
function dateText(d){const dt=new Date(d.dt+'T12:00:00');return (dt.getMonth()+1)+'月'+dt.getDate()+'日 周'+'日一二三四五六'[dt.getDay()]}
const today=new Date(), iso=[today.getFullYear(),num(today.getMonth()+1),num(today.getDate())].join('-');
const key=d=>'ket.daily62.v1.'+code(d);
const memory={};
function read(d){
 if(memory[d.day])return memory[d.day];
 try{return memory[d.day]=JSON.parse(localStorage.getItem(key(d)))||{}}catch{return memory[d.day]={}}
}
let day,tab,state,task;
function save(){
 try{localStorage.setItem(key(day),JSON.stringify(state))}
 catch{$('save').textContent='当前只能临时保存，请在离开前记下错题。'}
}
function options(){
 $('date').innerHTML=days.map(d=>'<option value="'+d.day+'">'+code(d)+' · '+dateText(d)+(tasks(d).every(t=>read(d)[t]?.done)?' ✓':'')+'</option>').join('');
 $('date').value=day.day;
}
function nav(){
 const list=tasks(day),done=list.filter(t=>state[t]?.done).length;
 $('back').disabled=day.day===1;$('forward').disabled=day.day===days.length;
 $('stamp').textContent=code(day)+'   /   '+(day.w<0?'起步练习':'第 '+(day.w+1)+' 周');
 $('subject').textContent=day.title;
 $('done').textContent='完成 '+done+' / '+list.length;
 $('meter').max=list.length;$('meter').value=done;
 $('tabs').innerHTML=list.map((t,i)=>'<button data-tab="'+t+'" '+(tab===t?'aria-current="step" ':'')+'class="'+(state[t]?.done?'ok':'')+'"><i>'+(state[t]?.done?'✓':i+1)+'</i>'+title[t]+'<small>'+(state[t]?.done?'已完成':t==='S'?'说两遍':t==='W'?day.write.num+' 词以上':flatten(groups(day,t)).length+' 题')+'</small></button>').join('');
 options();
}
function shutdown(){
 const a=$('track');if(a)a.pause();
 if(window.speechSynthesis)window.speechSynthesis.cancel();
}
function openDay(n,t,focus=true){
 shutdown();day=days[n-1]||days[0];state=read(day);
 const list=tasks(day);
 tab=list.includes(t)?t:list.find(k=>!state[k]?.done)||list[0];
 if(!state[tab])state[tab]={a:{},checks:{}};
 task=state[tab];
 const target='#'+code(day)+'-'+tab;
 if(location.hash!==target)try{history.replaceState(null,'',target)}catch{}
 nav();draw(focus);
}
function start(){
 const match=/^#D(\d{1,2})(?:-([RCWLS]))?$/i.exec(location.hash);
 const t=days.find(d=>d.dt===iso)||days.filter(d=>d.dt<iso).pop()||days[0];
 openDay(match&&days[+match[1]-1]?+match[1]:t.day,match?.[2]?.toUpperCase(),false)
}
$('date').onchange=e=>openDay(Number(e.target.value));
$('back').onclick=()=>openDay(day.day-1);
$('forward').onclick=()=>openDay(day.day+1);
$('tabs').onclick=e=>{const t=e.target.closest('[data-tab]');if(t&&t.dataset.tab!==tab)openDay(day.day,t.dataset.tab)};
window.addEventListener('hashchange',start);
window.addEventListener('pagehide',shutdown);
const btn=(action,label,cls='primary')=>'<button data-act="'+action+'" class="'+cls+'">'+label+'</button>';
const para=x=>'<p lang="en" class="eng">'+safe(x)+'</p>';
const details=(label,html,show=false)=>'<details '+(show?'open':'')+'><summary>'+label+'</summary>'+html+'</details>';
const note=(s,cls='good')=>'<div class="note '+cls+'" role="status">'+s+'</div>';
const check=(id,s)=>'<label class="check"><input type="checkbox" data-check="'+id+'" '+(task.checks[id]?'checked':'')+'><span>'+safe(s)+'</span></label>';
const grade=(q)=>accepted(q,task.a[q.id]||'');
const correct=q=>q.opt.length&&q.opt[0]!=='A'?String.fromCharCode(65+q.opt.indexOf(q.ans))+' · '+q.ans:q.ans.replace('/',' 或 ');
const play=(id,label='听示范')=>btn('say-'+id,label,'tiny');
function question(q){
 let v=task.a[q.id]||'',id=q.id,mark=task.marked,good=grade(q);
 const alphabet=q.opt[0]==='A',simple=alphabet||q.opt.every(s=>s.length<6);
 const prompt='<div class="ask" id="p'+id+'"><span class="num">'+id+'</span><span>'+safe(q.stem)+'</span></div>';
 const choices=q.opt.map((s,i)=>'<button data-id="'+id+'" data-choice="'+i+'" aria-pressed="'+(v===s)+'" '+(mark?'disabled ':'')+'class="'+(alphabet?'single':'')+'"><b>'+String.fromCharCode(65+i)+'</b>'+(alphabet?'':'<span>'+safe(s)+'</span>')+'</button>').join('');
 const field=q.opt.length?'<div role="group" aria-labelledby="p'+id+'" class="choices '+(q.opt.length===8?'match':simple?'short':q.opt.some(s=>s.length>17)?'long':'')+'">'+choices+'</div>':'<input type="text" lang="en" autocapitalize="off" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" data-input="'+id+'" aria-labelledby="p'+id+'" placeholder="抄下纸上的答案" value="'+safe(v)+'" '+(mark?'readonly':'')+'>';
 const original=task.initial?.[q.id];
 const old=original&&!accepted(q,original)&&good?'<p>第一次写的是 '+safe(original)+'，这次改对了。</p>':'';
 const help=mark?'<div class="explain '+(good?'good':'bad')+'"><b>'+(good?'✓ 答对了':'再看看')+'　'+safe(correct(q))+'</b><p>'+safe(q.why)+'</p>'+old+'</div>':'';
 return '<div class="ques '+(mark?(good?'valid':'invalid'):'')+'" data-q="'+id+'">'+prompt+field+help+'</div>';
}
function listening(){
 return '<div class="listen"><div class="titleline"><b>'+code(day)+' · 英语练习录音</b><span id="times">听完 '+(task.heard||0)+' 遍</span></div><audio id="track" controls preload="metadata" playsinline src="./daily62/audio/'+code(day)+'.m4a"></audio><p id="audioNote" class="muted">第一遍听大意，第二遍核对细节。可以暂停或拖动进度条。</p></div>'
}
function scored(){
 const list=items(),l=tab==='L',count=list.filter(grade).length;
 let s='<p class="sub">'+(l?'先读题，再播放录音。选完后查看中文讲解和听力原文。':'按纸上 R 题号录入答案。选项顺序与练习册一致。')+'</p>';
 if(l)s+=listening();
 if(task.marked){
  s+=note((task.first!==count?'第一次 '+task.first+' / '+list.length+'　':'')+'本次答对 '+count+' / '+list.length+(task.done?'　全部通过':'　还有 '+(list.length-count)+' 题，读完讲解再试一次。'),task.done?'good':'bad')
  if(l)s+=details('听力原文 · 重听时找出关键句',day.audio.map(para).join('')+(day.sent?'<p class="muted">改编自 Sentence '+day.sent.join('、')+'</p>':''));
 }
 if(task.retry&&!task.marked)s+=note('已收起答案，只重做上次答错的题。');
 let offset=0;
 for(const b of groups(day,tab)){
   const questions=b.qs.filter(q=>!task.retry||task.marked||task.retry.includes(q.id));
   if(!questions.length)continue;
   if(b.text){
    const heading=b.head||'读这条消息';
    const matching=b.qs[0]?.opt.length===8;
    const [topic,keys]=b.text.split('\n');
    const content=matching&&keys?para(topic)+'<div class="audioChoices">'+keys.split(/\s{2,}/).map(x=>'<div><b>'+safe(x.charAt(0))+'</b>'+safe(x.slice(2))+'</div>').join('')+'</div>':para(b.text);
    s+=l?'<div class="info"><b>'+safe(heading)+'</b>'+content+'</div>':details('查看原题 · '+safe(heading),para(b.text),day.k===4||offset>0||b.qs[0].opt[0]==='A');
   }else if(b.head)s+='<p class="muted">'+safe(b.head)+'</p>';
   s+=questions.map(question).join('');offset++;
 }
 if(!task.marked)s+='<div class="actions"><span class="muted" id="amount"></span>'+btn('submit','核对答案')+'</div>';
 else if(!task.done)s+='<div class="actions">'+btn('retry','只重做错题')+'</div>';
 return s;
}
function writing(){
 const w=day.write,story=w.pic>=0,i=story?Math.ceil(w.pic/3):0,row=w.pic?(w.pic-1)%3:0;
 let s='<p class="sub">先在纸上独立完成，再核对三个要点。至少 '+w.num+' 个英文单词。</p><div class="info">'+para(w.task);
 if(story)s+='<div class="story"><img style="transform:translateY(-'+row*100/3+'%)" src="daily62/story'+i+'.webp" alt="三张连续故事图，与纸质练习册相同"></div>';
 else s+='<ol class="eng">'+w.points.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ol>';
 s+='</div>'+details('写不出来时，点这里看提示',story?'<p>① 第一个画面里有谁？在哪里？</p><p>② 接着发生什么变化？</p><p>③ 谁做了什么？最后怎样了？</p>'+para(w.points[0]):'<p>先写称呼，再用三句话分别回答上面的三个要求，最后署名。请对方做事可以用 Could you …?</p>');
 s+='<div class="guide"><h3>先改一处错误</h3>'+para(w.fix[0])+'<p class="muted">在纸上圈出错的地方，写出正确句子。</p></div>';
 if(!task.show)return s+'<div class="actions">'+btn('show','我写好了，看看范例')+'</div>';
 s+='<div class="info"><b>改好了可以这样写</b>'+para(w.fix[1])+'<p>'+safe(w.fix[2])+'</p></div><div class="guide"><div class="titleline"><h3>参考范文 · '+w.model.split(/\s+/).length+' 词</h3>'+play('model')+'</div>'+para(w.model)+'</div>';
 s+='<div class="guide"><h3>对照自己的作文，逐项打勾</h3><p class="muted">内容和表达可以与范文不同。漏写的地方补一句。</p>';
 const steps=story?['开头写清了人物和场景','写出了第二幅图的变化','结尾交代了结果']:w.points.map(x=>'已经写到 · '+x);
 s+=steps.map((x,j)=>check(j,x)).join('')+check(3,'已数过单词，至少 '+w.num+' 词，并检查了时态、大小写和标点。')+check(4,'我在纸上重写了一句，让意思更清楚。')+'</div>';
 return s;
}
function oral(){
 const story=day.write?.pic>=0;
 const hint=story?'每幅图先说一句，试着用 Then、Finally 连起来。':day.k===5?'接住对方的话，说出自己的选择和理由，最后问对方一个问题。':day.speak[2];
 let s='<p class="sub">独立回答一次，再听参考回答。用自己的经历说第二遍。</p><div class="info"><div class="titleline"><b>听问题，自己回答</b>'+play('prompt','听问题')+'</div>'+para(day.speak[0])+'</div>';
 if(story){
  const n=day.write.pic;
  s+='<div class="story"><img src="daily62/story'+Math.ceil(n/3)+'.webp" style="transform:translateY(-'+(n?(n-1)%3:0)*100/3+'%)" alt="看这三幅图说故事"></div>';
 }
 s+=details('需要一点提示', '<p>'+safe(hint)+'</p>');
 if(!task.show)return s+'<div class="actions">'+btn('show','我说完了，看示范')+'</div>';
 s+='<div class="guide"><div class="titleline"><h3>一种说法</h3>'+play('sample')+'</div>'+para(day.speak[1])+'<p class="muted">'+safe(day.speak[2])+'</p></div>';
 return s+'<div class="guide"><h3>再说一次</h3>'+check(0,story?'三幅图我都说到了。':'我用完整的英文句子回答了问题。')+check(1,story?'我说清了先后顺序和结尾。':day.k===5?'我解释了原因，还追问了对方。':'我补充了理由、时间、地点或其他细节。')+check(2,'我换了一个词或补充了一句，离开范例又说了一遍。')+'</div>';
}
function edits(){
 return '<p class="sub">先在纸上改正两句，保留原意。整句写法可能不止一种，请对照要点自查。</p>'+items().map((q,i)=>'<div class="guide"><h3>'+q.id+'</h3>'+para(q.stem)+(task.show?'<div class="info"><b>参考改法</b>'+para(q.ans)+'<p>'+safe(q.why)+'</p></div>'+check(i,'我核对了这句话，并在纸上改好。'):'')+'</div>').join('')+(task.show?'':'<div class="actions">'+btn('show','我改好了，看讲解')+'</div>');
}
function updateCount(){
 if($('amount'))$('amount').textContent='已答 '+items().filter(q=>task.a[q.id]?.trim()).length+' / '+items().length;
}
function draw(focus=true){
 const list=tasks(day);
 let s='<h2 tabindex="-1" id="sectionTitle">'+desc[tab]+'</h2>';
 s+=gradeable()?scored():tab==='W'?writing():tab==='S'?oral():edits();
 if(!gradeable()&&task.show&&!task.done)s+='<div class="actions">'+btn('done','完成自查')+'</div>';
 s+='<div id="alert" role="alert"></div>';
 if(task.done){
  const next=[...list.slice(list.indexOf(tab)+1),...list].find(t=>!state[t]?.done);
  if(!next)s+=note('今天的练习都完成了。休息一下，明天先看一眼错题吧！');
  if(day.words.length)s+=details('复习今天的词语',day.words.map(([word,meaning])=>'<p><b>'+safe(word)+'</b>　'+safe(meaning)+'</p>').join(''));
  s+='<div class="actions">'+(gradeable()?btn('again','重新练这一项','light'):btn('hide','收起范例再练','light'))+(next?btn('next','下一项 · '+title[next]):day.day<days.length?btn('nextday','下一个学习日'):'')+'</div>';
 }
 page.innerHTML=s;
 updateCount();
 const a=$('track');
 if(a){
  const ref=task;
  a.onended=()=>{if(task!==ref)return;task.heard=(task.heard||0)+1;save();$('times').textContent='听完 '+task.heard+' 遍'};
  a.onerror=()=>{if(task===ref)$('audioNote').innerHTML='音频未能加载，请检查网络。 '+btn('reload','重新加载','tiny')};
 }
 if(focus){$('sectionTitle').focus({preventScroll:true});if(page.getBoundingClientRect().top<0||innerWidth<=960)page.scrollIntoView({block:'start'})}
}
function notice(s,el){
 $('alert').innerHTML=note(s,'bad');
 if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}
}
function redraw(){shutdown();save();nav();draw()}
page.addEventListener('input',e=>{
 const q=e.target.dataset.input;if(!q||task.marked)return;
 e.target.closest('.ques').classList.remove('missing');task.a[q]=e.target.value;save();updateCount();$('alert').textContent='';
});
page.addEventListener('change',e=>{
 const k=e.target.dataset.check;if(k===undefined)return;
 task.checks[k]=e.target.checked;$('alert').textContent='';
 if(!e.target.checked&&task.done){task.done=false;redraw()}else save();
});
page.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const act=b.dataset.act;
 if(b.dataset.id&&!task.marked){
  const q=items().find(q=>q.id===b.dataset.id);
  b.closest('.ques').classList.remove('missing');task.a[q.id]=q.opt[+b.dataset.choice];b.parentNode.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(b===other)));
  save();updateCount();$('alert').textContent='';return;
 }
 if(!act)return;
 if(act==='submit'){
  const blank=items().find(q=>!task.a[q.id]?.trim());
  if(blank){notice('请先完成 '+blank.id+'，再来核对。');const row=page.querySelector('[data-q="'+blank.id+'"]');row.querySelector('button,input').focus({preventScroll:true});row.scrollIntoView({block:'center'});row.classList.add('missing');return}
  const right=items().filter(grade).length;
  if(task.first==null){task.initial={...task.a};task.first=right;task.missed=items().filter(q=>!grade(q)).map(q=>q.id)}
  task.marked=true;task.done=right===items().length;
 }else if(act==='retry'){
  task.retry=items().filter(q=>!grade(q)).map(q=>q.id);
  for(const id of task.retry)delete task.a[id];
  task.marked=false;
 }else if(act==='again'){
  task.marked=false;task.done=false;task.a={};task.retry=null;
 }else if(act==='show')task.show=true;
 else if(act==='hide'){task.show=false;task.checks={};task.done=false}
 else if(act==='done'){
  const unchecked=page.querySelector('input[data-check]:not(:checked)');
  if(unchecked){notice('还有一项需要检查，完成后打勾。',unchecked);return}
  task.done=true;
 }else if(act==='next')return openDay(day.day,[...tasks(day).slice(tasks(day).indexOf(tab)+1),...tasks(day)].find(t=>!state[t]?.done));
 else if(act==='nextday')return openDay(day.day+1);
 else if(act==='reload'){$('track').load();$('audioNote').textContent='重新加载中，请点播放。';return}
 else if(act.startsWith('say-')){
  const text=act==='say-prompt'?day.speak[0]:act==='say-model'?day.write.model:day.speak[1];
  const warn=()=>{if(b.isConnected)notice('这台设备目前无法朗读，可以看着英文自己读。')};
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){warn();return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.88;
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))warn()};
  speechSynthesis.speak(u);return;
 }else return;
 redraw();
});
start();
})();