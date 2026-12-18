(() => {
'use strict';
window.makeSpeaking = ({$,page,days,read,safe,btn,details,note,para,save,redraw,dayOf,taskOf}) => {
 const {review,topics,chinese,detail,reminder}=window.KETEnglish;
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
 const hasMic=!!Recognizer&&window.isSecureContext!==false;
 const canRead=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
 const mic='<svg width="19" height="21" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="6" y="1" width="8" height="13" rx="4"/><path d="M3 10a7 7 0 0 0 14 0M10 17v4M7 21h6"/></svg>';
 const sound='<svg width="19" height="18" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2zM15 6q4 4 0 8M18 3q6 7 0 14"/></svg>';
 const say=(kind,label)=>canRead?btn('voice-'+kind,sound+label,'tiny vo-read'):'';
 const labels=ks=>ks.filter(k=>Object.prototype.hasOwnProperty.call(topics,k)).map(k=>topics[k]).join('、');
 const hints=d=>details('查看中文和提示','<p>'+safe(chinese(d))+'</p><p>'+safe(d.speak[2])+'</p>');
 const sample=d=>'<div class="vo-example"><div class="titleline"><h3>参考回答</h3>'+say('example','听范例')+'</div>'+para(d.speak[1])+'</div>';
 const voiceBtn=(act,label,cls)=>btn('voice-'+act,label,cls);
 // Answer text lives in this page only. Persist counts and grammar categories, never a transcript.
 let report=null, recorder=null, utterance=null, timer=0, finishTimer=0, readTimer=0;
 const set=(id,text)=>{if($(id))$(id).textContent=text};
 function stopReading(){
  const active=utterance;utterance=null;clearTimeout(readTimer);
  if(active)window.speechSynthesis.cancel();
  if($('voicePrompt'))$('voicePrompt').removeAttribute('aria-busy');
  set('voicePlaying','');
 }
 function stopCapture(){
  const active=recorder;recorder=null;endSpeech=()=>{};clearTimeout(timer);clearTimeout(finishTimer);
  if(active){try{active.abort()}catch{}}
 }
 function stop(){stopReading();stopCapture()}
 function leave(){stop();report=null}
 function suspended(){
  if(recorder){stopCapture();idle('麦克风已关闭。回来后可以继续说，或直接改字。')}
  stopReading();
 }
 window.addEventListener('pagehide',suspended);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspended()});
 function marked(text,edits,replaced){
  let result='',pos=0;
  for(const e of edits){
   result+=safe(text.slice(pos,e.start))+'<mark>'+safe(replaced?e.to:e.from)+'</mark>';
   pos=e.end;
  }
  return result+safe(text.slice(pos));
 }
 function comments(d,t){
  const {text,edits,kinds,round}=report, last=round===2;
  let s='<div class="vo-review" aria-live="polite"><div class="titleline"><h3>'+(last?'第二次回答':'第一次回答')+'</h3>'+voiceBtn('amend','听写有误，改字','tiny light')+'</div>';
  s+='<p lang="en" class="eng vo-before">'+marked(text,edits,false)+'</p>';
  if(edits.length){
   s+='<div class="vo-after"><div class="titleline"><h3>建议这样说</h3>'+say('correct','听改句')+'</div><p class="eng" lang="en">'+marked(text,edits,true)+'</p></div>';
   s+='<ol class="vo-why">'+edits.map(e=>'<li><b lang="en">'+safe(e.from)+' → '+safe(e.to)+'</b><span>'+safe(e.why)+'</span></li>').join('')+'</ol>';
  }else s+=note('这次没有发现明显的常见语法问题。再看看意思是否完整。');
  s+='<p class="vo-check"><b>自己想一想</b>　'+safe(detail(text,d))+'</p></div>';
  if(last&&t.firstKinds?.length){
   const absent=t.firstKinds.filter(k=>!kinds.includes(k));
   if(absent.length)s+=note('这次没有再检出「'+safe(labels(absent))+'」这类问题。');
  }
  if(!last)s+='<div class="actions">'+voiceBtn('again','收起答案，再说一次')+'</div>';
  else if(kinds.length)s+=nextHint(d,kinds);
  return s+sample(d);
 }
 function nextHint(d,keys){
  const next=days[d.day];
  if(!next)return note('本轮已完成。下次自由练习时可以再留意'+safe(labels(keys))+'。');
  return note('今天说两遍就够了。下个学习日 D'+String(next.day).padStart(2,'0')+'，在新题里再练。<br>'+safe(reminder(next,keys[0])),'bad');
 }
 function render(d,t){
  const last=!!t.second,done=t.done;
  const previous=d.day>1?read(days[d.day-2]).S?.pending:null;
  const cue=previous?.length&&reminder(d,previous[0]);
  const heard=Math.min(2,Number(t.listens)||0);
  let s='<div class="vo"><div class="vo-lead">'+(done?'今天已练完':report?'听听改句，看看原因':last?'第 2 遍 · 离开范例，自己再说一次':'第 1 遍 · 先听题，完整说完再订正')+'</div>';
  s+='<div class="vo-question" id="voicePrompt"><div class="titleline">'+say('question','听问题')+'<span id="voiceCount">'+(canRead?'已听 '+heard+' / 2 遍':'请先把英文题目读两遍')+'</span></div>'+para(d.speak[0])+'</div>';
  s+='<div id="voicePlaying" role="status"></div>';
  if(d.write?.pic>=0){
   const n=d.write.pic;
   s+='<div class="story"><img src="daily62/story'+Math.ceil(n/3)+'.webp" style="transform:translateY(-'+(n?(n-1)%3:0)*100/3+'%)" alt="按先后顺序看三幅图说故事"></div>';
  }
  if(report)return s+comments(d,t)+'</div>';
  if(done)return s+note(t.second?'两遍练习已完成，仅保留练习进度和语法类别。':'之前的口语自查已完成，可重新练习语音订正。')+(t.pending?.length?nextHint(d,t.pending):'')+sample(d)+'</div>';
  s+='<div id="voiceHint">'+(heard>=2?hints(d):canRead?'<span>听完两遍可看中文提示</span>':offlineHint())+'</div>';
  if(cue&&!last)s+='<p class="vo-cue">上次的「'+safe(labels(previous))+'」　'+safe(cue)+'</p>';
  s+='<p class="vo-privacy">网站不保存录音或原话。语音识别和朗读可能由浏览器联网处理，语法检查只在本机完成。</p>';
  s+='<div class="vo-tools">'+(hasMic?voiceBtn('mic',mic+'开始回答','vo-mic'):voiceBtn('type','使用键盘听写','vo-mic'))+
     '<span id="voiceStatus" role="status">'+(hasMic?'说完点「我说完了」。也可以用英文键盘听写。':'浏览器未提供语音识别。点输入框，切到英文键盘后点麦克风。')+'</span></div>';
  s+='<div class="titleline"><label for="voiceText">核对你说的话</label><div class="vo-edit">'+(hasMic?voiceBtn('restart','整题重说','tiny light'):'')+voiceBtn('clear','清空','tiny light')+'</div></div>';
  s+='<textarea id="voiceText" rows="3" lang="en" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" maxlength="1000" placeholder="听写的英文会出现在这里。听错了可以改字。"></textarea>';
  s+='<div class="actions">'+(hasMic?voiceBtn('type','用键盘听写','tiny'):'')+voiceBtn('check','确认并订正')+'</div>';
  s+=details('麦克风用不了怎么办？','<p>可以在这里直接打字。用 iPad 时，点上面的输入框，换到英文键盘，再点键盘上的麦克风。听写结束后先检查文字。</p><p>若没有听写按钮，可在 iPad 的「设置 → 通用 → 键盘」查看「启用听写」。要直接用网页麦克风，请用 Safari 打开此页并允许语音识别和麦克风。</p>');
  return s+'</div>';
 }
 function offlineHint(){return voiceBtn('read','朗读不可用，我已读过两遍','tiny light')}
 function unlock(byReading){
  if(!byReading){const t=taskOf();t.listens=Math.min(2,(Number(t.listens)||0)+1);save();set('voiceCount','已听 '+t.listens+' / 2 遍')}
  if((byReading||taskOf().listens>=2)&&$('voiceHint')&&!$('voiceHint').querySelector('details'))$('voiceHint').innerHTML=hints(dayOf());
 }
 function listen(kind){
  if(!canRead||recorder)return;
  if(utterance){const previous=utterance;stopReading();if(previous._ketKind===kind)return}
  const d=dayOf(), text=kind==='question'?d.speak[0]:kind==='correct'?report?.corrected:d.speak[1];
  if(!text)return;
  const u=new SpeechSynthesisUtterance(text);
  u.lang='en-GB';u.rate=.88;u._ketKind=kind;utterance=u;
  const finish=ok=>{
   if(utterance!==u)return;
   utterance=null;clearTimeout(readTimer);
   $('voicePrompt')?.removeAttribute('aria-busy');
   set('voicePlaying',ok?'':'暂时无法朗读，可以自己读英文。');
   if(kind==='question'){
    if(ok)unlock(false);
    else if($('voiceHint')&&taskOf().listens!==2)$('voiceHint').innerHTML=offlineHint();
   }
  };
  u.onend=()=>finish(true);u.onerror=()=>finish(false);
  if(kind==='question')$('voicePrompt').setAttribute('aria-busy','true');
  set('voicePlaying','正在朗读，再点一次可停止。');
  readTimer=setTimeout(()=>{if(u===utterance){finish(false);speechSynthesis.cancel()}},Math.max(18000,text.length*150));
  try{speechSynthesis.speak(u)}catch{finish(false)}
 }
 const locked=value=>{
  $('voiceText').readOnly=value;
  for(const b of page.querySelectorAll('.vo button:not([data-act="voice-mic"])'))b.disabled=value;
 };
 function idle(message){
  if(!$('voiceText'))return;
  locked(false);
  const button=page.querySelector('[data-act="voice-mic"]');
  if(button){
   button.disabled=false;button.classList.remove('listening');
   button.innerHTML=mic+($('voiceText').value.trim()?'接着说':'开始回答');
  }
  set('voiceStatus',message);
 }
 function startMic(replace){
  if(!hasMic||recorder)return;
  stopReading();
  const field=$('voiceText'), original=field.value, base=replace?'':original.trim();
  if(base.length>=1000){idle('回答已满，请先修改文字。');return}
  const button=page.querySelector('[data-act="voice-mic"]');
  let r;
  try{r=new Recognizer();r.lang='en-US';r.continuous=true;r.interimResults=true;r.maxAlternatives=1}
  catch{idle('无法启动识别，请用英文键盘听写。');return}
  recorder=r;locked(true);
  button.innerHTML='<span class="vo-dot"></span>我说完了';button.classList.add('listening');
  set('voiceStatus','正在开启麦克风，请允许语音识别。');
  let heard=false,overflow=false,ending=false;
  const end=error=>{
   if(recorder!==r)return;
   recorder=null;endSpeech=()=>{};clearTimeout(timer);clearTimeout(finishTimer);
   if(!heard)field.value=original;
   if(error)try{r.abort()}catch{}
   idle(error||(!heard?'没有听清。请重新说，或用英文键盘听写。':overflow?'已到 1000 字符上限，请检查结尾。':'请核对文字。可以改字、接着说，或整题重说。'));
  };
  r.onstart=()=>{if(recorder===r&&!ending)set('voiceStatus','正在听… 说完后点「我说完了」。')};
  r.onresult=e=>{
   if(recorder!==r)return;
   // Each results list is cumulative. Replace provisional words instead of appending them.
   const spoken=Array.from(e.results,item=>item[0].transcript.trim()).filter(Boolean).join(' ').replace(/\s+([,.!?])/g,'$1');
   if(!spoken)return;
   heard=true;
   const merged=[base,spoken].filter(Boolean).join(' ');
   overflow=merged.length>1000;
   field.value=merged.slice(0,1000);field.scrollTop=field.scrollHeight;
  };
  r.onerror=e=>end(({
   'not-allowed':'麦克风或语音识别未获允许。','service-not-allowed':'浏览器没有开启语音服务。',
   'audio-capture':'没有可用的麦克风。','no-speech':'没有听清，请再试一次。',
   'network':'语音服务暂时连不上。','language-not-supported':'当前设备没有英语语音识别。'
  }[e.error]||'语音识别已中断。')+' 可以切到英文键盘听写或打字。');
  r.onend=()=>end();
  function finish(){
   if(ending||recorder!==r)return;
   ending=true;button.disabled=true;set('voiceStatus','正在整理最后一句…');
   finishTimer=setTimeout(()=>{if(recorder===r){end('请核对最后一句，也可以接着说。')}},3500);
   try{r.stop()}catch{end()}
  }
  endSpeech=finish;
  timer=setTimeout(finish,90000);
  try{r.start()}catch{end('这台设备无法开启识别，请使用英文键盘听写。')}
 }
 let endSpeech=()=>{};
 function action(act){
  const field=$('voiceText'),t=taskOf(),d=dayOf();
  if(act==='mic'&&recorder){endSpeech();return}
  if(recorder)return;
  if(['question','correct','example'].includes(act)){listen(act);return}
  if(act==='read'){unlock(true);return}
  if(act==='mic'||act==='restart'){startMic(act==='restart');return}
  if(act==='type'){stopReading();idle('请换到英文键盘，点键盘上的麦克风听写，也可以手动打字。');field.focus();return}
  if(act==='clear'){field.value='';idle('可以重新开始。');field.focus();return}
  if(act==='check'){
   const text=field.value.trim();
   if(!/[a-z]{2}/i.test(text)||/[\u3400-\u9fff]/.test(text)){
    set('voiceStatus','请用英文回答。听写语言不对时，请改用英文键盘。');field.focus();return;
   }
   const result=review(text,d);
   report={text,...result,round:t.second?2:1};
   if(t.second){t.pending=result.kinds;t.done=true}
   else t.firstKinds=result.kinds;
  }else if(act==='again'){
   report=null;t.second=true;
  }else if(act==='amend'){
   const text=report.text;report=null;t.done=false;delete t.pending;
   redraw();$('voiceText').value=text;idle('请改好听写文字，再确认一次。');$('voiceText').focus();return;
  }else return;
  redraw();
 }
 return {render,action,stop,leave};
};
})();
