// Short A2 answers. Only flag patterns with identifiable evidence in the transcript.
(() => {
'use strict';
const topics = {
 past: '过去时', enjoy:'动词搭配', third:'主谓一致', be:'be 动词', modal:'动词原形',
 time:'时间介词', compare:'比较级', number:'名词复数', ing:'正在进行的动作', article:'冠词'
};
const verbs = new Map();
for(const row of [
 'be was being is','go went going goes','do did doing does','have had having has','take took taking',
 'see saw seeing','eat ate eating','meet met meeting','get got getting','bring brought bringing',
 'buy bought buying','come came coming','make made making','find found finding','think thought thinking',
 'drink drank drinking','give gave giving','swim swam swimming','ride rode riding','tell told telling',
 'sing sang singing','run ran running','say said saying','write wrote writing','speak spoke speaking',
 'spend spent spending','leave left leaving','feel felt feeling','win won winning','lose lost losing',
 'draw drew drawing','sit sat sitting','stand stood standing','fly flew flying','wear wore wearing',
 'catch caught catching','choose chose choosing','build built building','teach taught teaching',
 'fall fell falling','begin began beginning','drive drove driving','send sent sending','read read reading',
 'wake woke waking','know knew knowing','break broke breaking','forget forgot forgetting',
 'play','show','visit','watch','enjoy','help','finish','ask','call','walk','look','start','return',
 'join','stay','work','listen','talk','cook','clean','open','learn','want','need','walk','act','invite',
 'dance','like','love','cycle','use','arrive','live','practise','close','move','share','decide','exercise',
 'study studied studying studies','try tried trying tries','carry carried carrying carries','prefer preferred preferring',
 'stop stopped stopping','plan planned planning','shop shopped shopping','travel travelled travelling'
]){
 const [base,past,ing,third]=row.split(' ');
 verbs.set(base,{base,past:past||base+(/e$/.test(base)?'d':'ed'),ing:ing||base.replace(/e$/,'')+'ing',
  third:third||base+(/(s|ch|sh|x|o)$/.test(base)?'es':'s')});
}
const gerunds=new Map([...verbs.values()].map(v=>[v.ing,v]));
const roots=new Map();
for(const v of verbs.values())for(const key of [v.base,v.third,v.past])roots.set(key,v);
const irregularErrors=new Map('go take see eat swim ride buy catch bring make meet get give run have do come drink write find fall'.split(' ').map(v=>[v+(/e$/.test(v)?'d':'ed'),verbs.get(v).past]));
const weekdays='monday|tuesday|wednesday|thursday|friday|saturday|sunday';
const single=/^(he|she|it|mum|mom|dad|lily|ben|tom|lucy|sam|anna|mia|jim|jack|jane|peter|grace)$/;
const singularNoun=/^(friend|brother|sister|teacher|mum|mom|dad|father|mother|dog|cat|boy|girl|cousin|grandma|grandpa)$/;
const plural=/^(i|we|you|they|friends|children|parents|people|dogs|cats|boys|girls)$/;
const adverb=/^(usually|often|sometimes|always|never|also|really|just|then|still|finally|first|later|both|all|only|already|quickly|suddenly|once)$/;
const action=/^(go|do|have|take|see|eat|meet|get|bring|buy|come|make|find|drink|give|swim|ride|tell|sing|run|say|win|lose|write|speak|spend|leave|draw|sit|stand|fly|wear|catch|choose|build|teach|fall|begin|drive|send|wake|break|forget|play|show|visit|watch|help|finish|ask|call|walk|look|start|return|join|stay|work|listen|talk|cook|clean|open|act|invite|dance|cycle|arrive|share|decide|study|try|carry|stop|travel|shop)$/;
const clock=/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})$/;
const units=new Map(Object.entries({child:'children',person:'people',man:'men',woman:'women',class:'classes',watch:'watches',story:'stories',city:'cities',sandwich:'sandwiches'}));
for(const n of 'book photo picture day week year month hour minute apple banana ticket friend brother sister student dog cat lesson pencil bag shirt game flower bird bike club shop animal camera stamp'.split(' '))units.set(n,n+'s');
const adj=/^(happy|sad|tired|busy|hungry|thirsty|afraid|excited|interested|interesting|fun|funny|beautiful|boring|bored|exciting|easy|difficult|great|good|bad|nice|late|cold|hot|sunny|windy|rainy|noisy|quiet|delicious|expensive|cheap|useful|popular|cool|important|fast|friendly|healthy|lucky|wonderful|amazing|relaxing|ready|tall|short|small|big)$/;
const pastMark=/\b(yesterday|last (?:weekend|week|month|year|night|summer|winter|friday|monday|saturday|sunday|tuesday|wednesday|thursday|time)|ago|on the way home yesterday)\b/i;
const presentMark=/\b(now|these days|today|usually|often|always|every (?:day|week|sunday|weekend)|at the moment|tomorrow|next (?:week|weekend|time))\b/i;
function review(text,day) {
 const edits=[], words=Array.from(text.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*|\d+/g), m=>({
  w:m[0].toLowerCase().replace(/’/g,"'"),raw:m[0],start:m.index,end:m.index+m[0].length
 }));
 const word=i=>words[i]?.w||'';
 const gap=i=>text.slice(words[i-1]?.end||0,words[i]?.start??text.length);
 const boundary=i=>i===0||/[.?!;。！？\n]/.test(gap(i));
 const local=(i,offset)=>{const j=i+offset;for(let a=Math.min(i,j)+1;a<=Math.max(i,j);a++)if(boundary(a))return '';return word(j)};
 const fix=(i,k,to,kind,why)=>{
  const start=words[i].start,end=words[k].end,from=text.slice(start,end);
  if(from.toLowerCase()===to.toLowerCase()||edits.some(e=>e.start<end&&e.end>start))return;
  if(/^[A-Z]/.test(from)&&!/^I\b/.test(from))to=to[0].toUpperCase()+to.slice(1);
  edits.push({start,end,from,to,kind,why});
 };
 const story=day.w>=0&&day.k===3;
 const pastTask=day.w>=0&&day.k===2;
 // Present-tense picture descriptions are also valid. Use past context only after a time cue.
 let past=pastTask,sharedPast=false,sentencePast=false;
 for(let i=0;i<words.length;i++){
  const w=word(i),p=local(i,-1),pp=local(i,-2),n=local(i,1),nn=local(i,2);
  if(boundary(i)){
   const part=text.slice(words[i].start).split(/[.?!;。！？\n]/,1)[0];
   sentencePast=pastMark.test(part)&&!presentMark.test(part);
   if(sentencePast)past=true;
   if(presentMark.test(part)&&!sentencePast)past=false;
   sharedPast=false;
  }
  if(/^(today|now|tomorrow|usually|always|often)$/.test(w)||w==='every'&&/^(day|week|weekend)$/.test(n))past=false;
  if(w==='yesterday'||w==='ago'||w==='last'&&pastMark.test(w+' '+n))past=true;
  if(w==='if'||w==='whenever'||w==='can'||w==='will'||w==='would'||w==='because'&&!sentencePast)past=false;
  const verb=roots.get(w);
  const edit=(to,kind,why)=>fix(i,i,to,kind,why);
  let j=i-1;
  while(j>0&&i-j<=3&&adverb.test(word(j))&&!boundary(j+1))j--;
  const subj=local(i,j-i),prev=local(i,j-1-i);
  const noun=singularNoun.test(subj)&&/^(the|a|my|her|his|our|your|their|best|little|big|new|old|good|younger|older)$/.test(prev);
  const paired=prev==='and'&&/^(he|she|i|you|we|they|mum|mom|dad|tom|lily|ben|sam|lucy|peter|anna|sister|brother|friend)$/.test(local(i,j-2-i))
    ||noun&&local(i,j-2-i)==='and'&&/^(mum|dad|mom|sister|brother|i|friend)$/.test(local(i,j-3-i));
  const one=(single.test(subj)||noun)&&!paired;
  const many=plural.test(subj)||paired;
  const subject=one||many;
  const modal=/^(can|could|would|should|will|must|may|can't|cannot|couldn't|won't|wouldn't|shouldn't|did|didn't|does|doesn't|don't|i'd|we'd|i'll|we'll)$/;
  const extended=noun&&/^(best|little|new|older|younger|big|good|old)$/.test(prev);
  const governor=noun||subj==='friends'?local(i,j-(extended?3:2)-i):prev;
  const afterModal=modal.test(subj)||subject&&modal.test(governor);
  const aux=afterModal||subject&&/^(do|to|let|make|made|help|helped|have|has|had|watch|watching|watched|seeing|saw|see|does|did|heard|hear|helping)$/.test(governor);
  const coordinated=/^(and|then)$/.test(subj)&&sharedPast;
  // After "I saw her dance" or "I went to sing", coordinated verbs may be bare infinitives.
  if(/^(could|can|would|should|will|must|want|wanted|help|helped)$/.test(w)||w==='to'&&verbs.has(n)||
     /^(saw|heard|watched|helped|made)$/.test(p)&&/^(her|him|me|them|us|my|our|his|their|the)$/.test(w))sharedPast=false;
  if(irregularErrors.has(w)){
   const to=irregularErrors.get(w);edit(to,'past','这个动词的过去式不直接加 ed。这里用 '+to+'。');continue;
  }
  if(w==='more'&&/^(better|worse|faster|easier|bigger|cheaper|nicer|smaller|happier|shorter|taller|older|younger)$/.test(n)){
   fix(i,i+1,n,'compare',n+' 已经是比较级，不需要再加 more。');continue;
  }

  if(subject&&!aux&&((one&&w==="don't")||(many&&w==="doesn't"))){
   edit(one?"doesn't":"don't",'third','一般现在时的否定句，he、she、it 用 doesn’t，I、we、you、they 用 don’t。');continue;
  }
  if(/^(in|on)$/.test(w)&&clock.test(n)&&(/^(o'clock|am|pm)$/.test(nn)||/^\s*:\s*$/.test(gap(i+2))||/^(meet|arrive|start|met|arrived|starts)$/.test(p)&&(!nn||nn==='on'))){
   edit('at','time','约具体几点用 at。in ten minutes 表示十分钟以后。');continue;
  }
  if(/^(in|at)$/.test(w)&&new RegExp('^('+weekdays+')$').test(n)&&nn!=='school'){
   edit('on','time','说星期几用 on，例如 on Saturday。');continue;
  }
  if(/^(two|three|four|five|six|seven|eight|nine|ten|many|several|both|[2-9]|[1-9]\d+)$/.test(p)&&units.has(w)
    &&!/-/.test(gap(i)+gap(i+1))&&(!n||/^(and|or|in|at|of|on|with|for|to|from|there|ago|yesterday|last|every|each|a|are|were|but|because|too|that|before|after)$/.test(n))){
   edit(units.get(w),'number','这里指不止一个，名词要用复数。');continue;
  }
  if(w==='a'&&/^(apple|orange|egg|umbrella|hour|animal|old|interesting|exciting|elephant|english|ice)$/.test(n)){
   edit('an','article','后面单词的开头是元音音素，用 an。');continue;
  }
  if(w==='an'&&/^(book|dog|cat|bike|camera|good|beautiful|big|small|university|new|useful|friend|photo)$/.test(n)){
   edit('a','article','后面单词的开头是辅音音素，用 a。');continue;
  }
  if(/^enjoy(s|ed)?$/.test(p)||p==='to'&&/^enjoy(s|ed)?$/.test(pp)){
   if(verb&&verb.base===w&&(p==='to'||/^(swim|sing|play|dance|run)$/.test(w)&&!n||!/^(work|exercise|travel|play|dance|drink|show|walk|sing|talk|study|help|run|shop|cook|visit|watch|ride|swim|draw|break|start|plan)$/.test(w)||/^(the|a|my|with|to|at|in|football|tennis|basketball|games|tv|english|music|chess|piano|friends)$/.test(n))){
    fix(p==='to'?i-1:i,i,verb.ing,'enjoy','enjoy 后接动作时要用 -ing 形式，'+w+' 变成 '+verb.ing+'。');continue;
   }
  }
  if(p==='like'&&/^(you|she|he|they|we)$/.test(pp)&&local(i,-3)==='would'&&/^(come|go|join|meet|try|see|play|visit|take)$/.test(w)){
   edit('to '+w,'enjoy','邀请对方做某件事，可以说 Would you like to 加动词原形。');continue;
  }
  if((p==='like'||p==='love')&&!/^(would|i'd|we'd|you'd)$/.test(pp)&&verb&&verb.base===w&&(
    /^(go|take|make|eat|see|buy|have|do|listen|swim|ride|play|watch|read|sing|visit|meet|use|draw|learn|wear|write)$/.test(w)&&
    /^(a|my|the|to|in|at|on|photos|pictures|tennis|football|games|basketball|books|tv|english|music|chess|with|it|them|friends|ice)$/.test(n)||
    /^(go|swim|eat|sing)$/.test(w)&&!n
  )){
   edit('to '+w,'enjoy','在这里用 '+p+' to 加动词原形。表示平时的爱好时，也可以用动词的 -ing 形式。');continue;
  }
  if(w==='like'&&/^(would|i'd|we'd|you'd)$/.test(p)&&/^(go|take|meet|see|come|play|visit|try|buy|do)$/.test(n)){
   fix(i+1,i+1,'to '+n,'enjoy','想做某件事，用 would like to 加动词原形。');continue;
  }
  if(gerunds.has(w)&&w!=='being'&&/^(can|could|will|would|should|must|can't|won't|shouldn't)$/.test(subj)&&(!n||/^(football|tennis|basketball|the|to|at|in|my|a|music|pictures|photos|with|there|very|well|fast)$/.test(n))){
   edit(gerunds.get(w).base,'modal','这里表达能力或打算，情态动词后面接动词原形。');continue;
  }
  if(gerunds.has(w)&&subject&&!aux&&!paired&&/^(i|he|we|they|she|you)$/.test(subj)&&(!prev||/^(now|today|and|but|then)$/.test(prev))&&action.test(gerunds.get(w).base)){
   const be=past?(one||subj==='i'?'was':'were'):one?'is':subj==='i'?'am':'are';
   edit(be+' '+w,'ing','说正在做的事，在主语和 -ing 形式之间加上合适的 be 动词。');continue;
  }
  if(afterModal&&verb&&verb.base!==w&&(!/^(i'd|we'd)$/.test(subj)||w==='took'||w==='went'||w==='saw')){
   edit(verb.base,'modal','在这里，'+(modal.test(governor)&&subject?governor:subj)+' 后要用动词原形 '+verb.base+'，即使中间隔着主语也一样。');continue;
  }
  if(!aux&&subject&&/^(am|is|are|was|were)$/.test(w)&&prev!=='if'&&prev!=='wish'&&prev!=='though'){
   const pastBe=sentencePast&&past&&(!/^(it|that|this)$/.test(subj)||!/^(the|a|an)$/.test(n))&&!/^(when|what|because|that|where|but|why|if)$/.test(prev)&&!/^(going|always|usually)$/.test(n)&&!/^(now|today)$/.test(prev);
   const to=pastBe||/^(was|were)$/.test(w)?(one||subj==='i'&&!paired?'was':'were'):one?'is':subj==='i'&&!paired?'am':'are';
   if(to!==w)edit(to,pastBe?'past':'be',pastBe?'句子说的是过去的事，be 动词要和时间、主语搭配，这里用 '+to+'。':'看主语选 be 动词。这里的主语和 '+to+' 搭配。');
   if((w==='was'||w==='were')&&(pastTask||story))past=true;
   continue;
  }
  if(/^(am|are|is|was|were|i'm|she's|he's|we're|they're|you're)$/.test(p)&&verb&&verb.base===w&&
     /^(go|play|take|eat|watch|swim|run|do|ride|dance|walk|sing|cook|write|listen|draw|sit|talk|study|make)$/.test(w)&&
     (!n||/^(to|my|a|the|in|on|at|football|basketball|tennis|pictures|photos|dinner|tv|now|with|games|water|homework|outside|lunch|breakfast|music)$/.test(n))){
   edit(verb.ing,'ing','说正在做的事，用 be 动词加 -ing。这里可以用 '+verb.ing+'。');continue;
  }
  if(subject&&!aux&&!paired&&!/^(why|how|what|when|where|is|are|was|were|find|found|called|makes|asked|want|saw|keep|kept|think)$/.test(prev)&&
    (adj.test(w)||/^(very|so|really|quite|too)$/.test(w)&&adj.test(n))&&
    !(adverb.test(p)&&adj.test(w)&&p!=='really')&&
    (!n||/^(and|but|in|at|for|to|because|when|with|about|today|yesterday|there|now|that|too|than|on|after|all)$/.test(adj.test(w)?n:nn)||!nn&&!adj.test(w))){
   const be=(past&&!/^(it|they)$/.test(subj)||sentencePast)?(one||subj==='i'?'was':'were'):one?'is':subj==='i'?'am':'are';
   edit(be+' '+w,'be','用形容词描述人或事物时，这里需要 be 动词。回想一下是在说当时还是现在。');continue;
  }

  if(!verb||verb.base==='be'||verb.base==='read'&&w==='read'&&past||aux)continue;
  if(w!==verb.base&&w===verb.past&&action.test(verb.base)&&(subject||coordinated||story)&&!presentMark.test(p)){
   if(story||pastTask||past||/^(went|took|saw|played|visited)$/.test(w))past=true;
   sharedPast=true;continue;
  }
  if((subject||coordinated)&&past&&action.test(verb.base)&&!['now','usually','often','always','still','sometimes'].includes(p)&&
      !/^(because|that|if|when|where|why|how|than|as|until|while|before|after|what|whatever|do)$/.test(prev)&&
      !/^(tomorrow|now|every|usually)$/.test(n)){
   edit(verb.past,'past','在讲已经发生的事，'+verb.base+' 的过去式是 '+verb.past+'。');sharedPast=true;continue;
  }
  if(subject&&!aux&&one&&w===verb.base&&!/^(help|let|make|see|sent|ask|watched|if|suggest|that|before|after)$/.test(governor)){
   edit(verb.third,'third','一般现在时的主语是一个人或一件事，动词用 '+verb.third+'。');
  }else if(subject&&many&&w===verb.third&&!/^(who|of)$/.test(prev)){
   edit(verb.base,'third','这个主语在一般现在时搭配动词原形 '+verb.base+'。');
  }
 }
 edits.sort((a,b)=>a.start-b.start);
 let corrected=text;
 for(let i=edits.length-1;i>=0;i--){const e=edits[i];corrected=corrected.slice(0,e.start)+e.to+corrected.slice(e.end)}
 return {edits,corrected,kinds:[...new Set(edits.map(e=>e.kind))]};
}

const pairs=['游泳和骑车','海边和山区','电影院和公园','历史和科学','摄影和戏剧','面条和三明治','观鸟和露营','公交车和火车','画作和模型','猫和狗'];
const place=['游泳池','酒店','车站','图书馆','学校礼堂','市场','湖边','车站','博物馆','动物中心'];
const partners=['骑车，可以探索新的地方','去山区，那里空气清新','去公园，可以在户外玩','科学，喜欢做实验','戏剧，可以扮演别人','三明治，方便携带','露营，喜欢睡在户外','坐火车，又快又舒服','模型，可以看懂东西如何运作','狗，它们喜欢玩游戏'];
function chinese(d){
 if(d.day===1)return '你喜欢什么运动？通常在哪里做这项运动？';
 if(d.day===2)return '我们星期日能一起去游泳吗？在哪里见面？';
 return ['在'+pairs[d.w]+'之间，你更喜欢哪一个？为什么？',
  '邀请我一起去'+place[d.w]+'，并提议一个见面时间。',
  '跟我说说你上一次去'+place[d.w]+'的经历。',
  '看这三幅图讲一个故事。最后发生了什么？',
  '你会带什么去'+place[d.w]+'？为什么？',
  '搭档喜欢'+partners[d.w]+'。你呢？也问搭档一个问题。'][d.k];
}
// Optional reminders only, not scores or a requirement to reproduce a model answer.
function detail(text,d) {
 if((text.match(/[a-z]+/gi)||[]).length<3)return '试着说一个完整的句子，补充一点自己的经历。';
 if(d.day===1)return '自查一下，运动和地点都说到了吗？';
 if(d.day===2)return '你回应了邀请，也说清楚了在哪里见面吗？';
 if(d.k===1&&!/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|morning|evening|afternoon|lunchtime|after school)\b/i.test(text))return '还可以告诉对方具体几点见面。';
 if(d.k===5&&!/[?？]|\b(what about|how about|do you|would you|can you|did you|which|who|where|when|how often)\b/i.test(text))return '试着再问搭档一个问题，让对方接着聊。';
 if([0,4,5].includes(d.k)&&!/\b(because|so|as|since|to|can|could|that way|it[’']s)\b/i.test(text))return '回想一下，你说清楚做出这个选择的理由了吗？';
 return ['你说了自己的选择和理由吗？','对方知道去哪里、几点见吗？','有没有说一件那天发生的事？','三幅图都提到了吗？最后发生了什么？','你说清楚带什么、有什么用了吗？','你回应了对方，还问了一个相关问题吗？'][d.k];
}
function reminder(d,k){
 const choose=d.day===1||[0,5].includes(d.k);
 const p=place[d.w]||'游泳池';
 const next={
  past: d.k===3?'讲图里的故事时，试着用过去式交代先后发生的事。':d.k===2?'讲上次去'+p+'的经历时，留意已经做过的动作。':choose?'用上一次的真实经历来解释你的选择，注意过去式。':'说理由时，可以顺带提一下上次去'+p+'做了什么。',
  enjoy:choose?'说理由时试着用 enjoy 加一个动作。':'用 enjoy 说说喜欢做的事，把它放进同一个回答里。',
  third:'说一个人喜欢做什么时，留意 he 或 she 后面的动词。',
  modal:d.k===5?'轮到你提问时，可以用 What would you ...?':'试着用 can 或 would 表达想法，后面用动词原形。',
  be:'加一句感受，注意 am、is、are 或它们的过去式。',
  time:d.k===2?'把你到达'+p+'的时间放进回答里，注意钟点前的介词。':'如果提到时间，试着用 at 说几点，用 on 说星期几。',
  compare:'比较两个选择时，注意 better 前面不用 more。',
  number:'要是提到两件或更多东西，听听名词是不是复数。',
  ing:'如果描述正在做的动作，试试 be 动词加 -ing。',
  article:'提到一件物品时，留意 a 和 an 的选择。'
 };
 return next[k];
}
window.KETEnglish={review,topics,chinese,detail,reminder};
})();
