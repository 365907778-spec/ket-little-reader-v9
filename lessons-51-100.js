/* 根据用户提供的 Sentence 51–100 教材截图整理。 */
(() => {
const lessons = [
  [
    "51",
    "冲浪摄影",
    "As well as good teachers, there is always a photographer waiting to take a picture of you on your surfboard.",
    "这里不仅有好老师，还一直有摄影师等着为你拍摄你在冲浪板上的照片。",
    "As well as good teachers,|there is always a photographer waiting to take a picture of you on your surfboard.",
    "always|总是；一直;photographer|拍照者；摄影师;surfboard|冲浪板;dive|跳水；潜水;diving|跳水运动；潜水;sail|航行；起航；帆;sailing|帆船运动;windsurf|进行帆板运动;windsurfing|帆板运动;sometimes|有时;once|一次；曾经;twice|两次"
  ],
  [
    "52",
    "游泳比赛",
    "To enter the races, you must be able to swim more than 200 metres.",
    "要参加比赛，你必须能游200米以上。",
    "To enter the races,|you must be able to swim more than 200 metres.",
    "enter|报名参加；进入;race|竞争；速度竞赛；比赛;swim|游泳;metre|米;dollar|美元;pound|英镑；磅;euro|欧元;cent|分；美分;penny|便士;length|长度；时间长短；篇幅;kilometre|千米;centimetre|厘米;mile|英里;kilo|千克;gram|克;litre|升;zero|零；零度;hundred|一百；大量;thousand|一千"
  ],
  [
    "53",
    "额外费用",
    "Please remember that now we are staying an extra day so the trip costs thirty-nine pounds, not thirty-four.",
    "请记住，现在我们要多住一天，所以旅行花费是39英镑，而不是34英镑。",
    "Please remember that now we are staying an extra day|so the trip costs thirty-nine pounds, not thirty-four.",
    "please|请;stay|暂住；停留；保持;extra|额外的；外加的;cost|需付费；价钱为；费用；成本;thirty-nine|三十九;again|再一次；又;still|还是；仍然;neither|也不;no|不；没有；无;not|不;without|没有；缺乏;why|为什么;reason|原因；理由;almost|几乎；差不多;nearly|几乎；差不多;rather|相当；宁愿;even|甚至；即使"
  ],
  [
    "54",
    "电影院与演出",
    "I went to the cinema for the 3:15 show and I didn't come out until half past five.",
    "我去电影院看3:15的电影了，直到5:30才出来。",
    "I went to the cinema for the 3:15 show|and I didn't come out until half past five.",
    "show|演出；展览；表明；给……看;cinema|电影院;theatre|剧院;movie|电影;television|电视;channel|频道；海峡；渠道;programme|节目；计划;cartoon|卡通；动画片;comic|喜剧的；连环画杂志;comedy|喜剧；喜剧片;stage|舞台；时期；阶段;opera|歌剧;act|行动；表演；行为;action|行动；所做之事;film-making|电影制作"
  ],
  [
    "55",
    "最喜欢的电影",
    "Well, my favourite film ever is Bird Boy, which actually is funny and has something amazing in it.",
    "唔，我至今最喜欢的电影是《鸟男孩》，它其实很好笑，而且有令人惊叹之处。",
    "Well, my favourite film ever is Bird Boy,|which actually is funny and has something amazing in it.",
    "favourite|特别喜爱的；特别喜爱的人或物;film|电影;bird|鸟;boy|男孩;actually|实际上；事实上;something|某物；某事;amazing|令人惊奇的；令人赞叹的;enjoy|享受；喜爱;prefer|更喜欢;interest|兴趣；关注；吸引力;crazy|疯狂的；狂热的;fan|狂热者；爱好者；扇子;glad|高兴的；乐意的;happy|高兴的；愉快的;pleased|高兴的；满意的;pleasant|令人愉快的;joy|乐事；乐趣；喜悦;laugh|笑;smile|微笑;everything|每件事；一切;nothing|没有任何东西;somewhere|在某处；某处;everywhere|各个地方；处处"
  ],
  [
    "56",
    "无线电与剧本",
    "At camp, we'll teach you how to use radio equipment and to write a play for young actors.",
    "在训练营，我们将教你如何使用无线电设备，和怎样为小演员们编写一部剧本。",
    "At camp, we'll teach you how to use radio equipment|and to write a play for young actors.",
    "radio|收音机；无线电广播;equipment|设备；器材;write|写;young|年轻的；幼小的;actor|演员;event|重大或不寻常的事情；事件;topic|题目；话题;spread|展开；传播；散布;public|大众的；公共的；公开的;hold|拿着；抓住；举行;pick|挑选；采摘;push|推动；按；推;pull|拉；拖；移开;press|推；压；催促；报刊；记者;touch|接触；触摸；联系"
  ],
  [
    "57",
    "网上订票",
    "It's good that my dad booked tickets online because you have to pay more on the day of the concert—they're eight seventy-five then.",
    "幸好我爸爸在网上预订了门票，因为音乐会当天你得付更多钱——届时票价是8.75英镑。",
    "It's good that my dad booked tickets online|because you have to pay more on the day of the concert—|they're eight seventy-five then.",
    "ticket|票；罚单;online|在线；联机;pay|支付；给予报酬;concert|音乐会;social|社会的；社交的;surf|冲浪；上网冲浪;Internet|互联网；因特网;net|网；互联网;website|网站;web|网络;site|网站;Wi-Fi|无线网络;click|点击;log|记录；原木；日志;ID|身份证明;dot|网址中的点;chat room|网上聊天室"
  ],
  [
    "58",
    "看电影",
    "I think it's best to see films on a big cinema screen, but I usually just watch them on my laptop at home.",
    "我认为在电影院的大屏幕上看电影是最好的，但我通常只在家里用笔记本电脑看。",
    "I think it's best to see films on a big cinema screen,|but I usually just watch them on my laptop at home.",
    "screen|屏幕；银幕;watch|观看；注视；手表;laptop|笔记本电脑;computer|电脑;tablet|掌上电脑;PC|个人电脑；个人计算机;keyboard|键盘;program|电脑程序;memory|存储器；内存；记忆;software|软件;upload|上传；上传的数据;download|下载；已下载的资料;digital|数字的;queue|队；列；排队;crowd|人群;audience|观众；听众;seat|座位"
  ],
  [
    "59",
    "美术课和数学",
    "Be quick because the art lesson finishes at half past three.",
    "快点，因为美术课在三点半结束。",
    "Be quick|because the art lesson finishes at half past three.",
    "quick|快的；敏捷的；迅速的;art|艺术；美术;lesson|课；教训;finish|结束；完成;course|课程；科目；一道菜;mathematics|数学;maths|数学;chemistry|化学;physics|物理学;geography|地理;shape|形状；外形；使成形;circle|圆；圈子；环行;round|圆形的；轮次；环绕;line|线；行；排；台词；排队;number|数；数字;total|全部的；总数;add|增加；加起来；加法;plus|加上；略高于;minus|减；略低于;minimum|最小值；最小的;middle|中间的；中间;maximum|最大值；最大的;double|双的；双倍的；加倍;count|数数；计算总数；总数"
  ],
  [
    "60",
    "家庭作业",
    "The worst thing is that I have lots more homework to do now.",
    "最糟糕的是，现在我有更多作业要做了。",
    "The worst thing is|that I have lots more homework to do now.",
    "worst|最坏的；最严重的;homework|家庭作业;pen|钢笔;pencil|铅笔;notebook|笔记本;clip|回形针；片段；夹住;ruler|尺子;rubber|橡皮；黑板擦;eraser|橡皮;dictionary|字典；词典;scissors|剪刀;glue|胶水;watercolour|水彩;notice|通知；注意到;note|笔记；便条；留意;diary|日记;review|评论；复习；检查；回顾"
  ],
  [
    "61",
    "课程表和考试",
    "When I saw our timetable, there were lots of subjects, and some were quite new to me!",
    "当我看到我们的课程表时，有很多科目，有些对我来说是全新的！",
    "When I saw our timetable,|there were lots of subjects,|and some were quite new to me!",
    "timetable|时刻表；时间表；课程表;subject|科目；主题；话题;me|我;exam|考试；检查;examination|考试;test|测试；试验;quiz|小测验；知识竞赛;candidate|应试者；参加考试的人;tick|标记号；打对号；发出滴答声;main|主要的;level|水平；级别;mark|分数；标志；记号；评分;fail|失败；不及格;university|大学;diploma|毕业文凭;dream|做梦；梦想"
  ],
  [
    "62",
    "小组研究",
    "We worked in groups to find out all we could about one particular desert.",
    "我们以小组为单位，尽我们所能去了解一个特定沙漠的情况。",
    "We worked in groups|to find out all we could about one particular desert.",
    "group|组；群;particular|专指的；特定的；特别的;desert|沙漠；遗弃;report|报告；报道;project|项目；计划;research|调查；研究;search|搜索；搜寻;copy|模仿；复制；抄写；副本;check|检查；核查;example|例子；榜样;correct|正确的；改正;mean|意味着；意思是；打算;mistake|错误；失误;wrong|错误的;trouble|麻烦；烦恼"
  ],
  [
    "63",
    "学校与同学",
    "Like other children in my country, I went to primary school until I was eleven and then I had to go to a different school for older children.",
    "像我们国家的其他孩子一样，我小学一直上到11岁，然后我不得不去另一所面向更大龄孩子的学校。",
    "Like other children in my country,|I went to primary school until I was eleven|and then I had to go to a different school for older children.",
    "country|国家;primary|小学教育的；主要的；基本的;different|不同的；分别的;similar|相像的；类似的;same|相同的；相同;difference|差别；差异；不同;pupil|学生；小学生;classmate|同班同学;schoolmate|同学;schoolchild|中小学生;attend|出席；参加；经常去；照顾;entry|进入；参加;grade|等级；年级；评分;duty|职责；责任；值班"
  ],
  [
    "64",
    "课堂交流",
    "But you really must remember that other classes in rooms near us can't do their work if you shout at one another.",
    "但是你们真的必须记住，如果你们互相大喊大叫，我们邻班的其他同学就无法学习了。",
    "But you really must remember|that other classes in rooms near us can't do their work|if you shout at one another.",
    "room|房间；室；空间;shout|大声说；喊叫；喊叫声;another|另一；又一;answer|回答；答案;question|问题；询问；表示怀疑;stand|站立；起立;sit|坐;repeat|重说；重复;attention|注意力；关心;allow|允许;shake|摇动；摇头；握手;textbook|课本；教材;coursebook|教科书;text|文本；课文"
  ],
  [
    "65",
    "学习与爱好",
    "Making cheese is fun and winning a prize for it is great, but doing well in my studies matters more for now.",
    "做奶酪很有意思，为此获奖也很棒，但现在更重要的是要把学习搞好。",
    "Making cheese is fun and winning a prize for it is great,|but doing well in my studies matters more for now.",
    "fun|有趣的；乐趣;prize|奖；奖品；奖金;great|伟大的；美好的；极好地;well|好；对；很；健康的;study|学习；学业；书房；学习；调查;matter|有关系；要紧；物质；问题;beginner|初学者;beginning|开始;knowledge|知识；了解;experience|经历；经验；体验;meaning|意义；含义;sheet|纸张；床单;grammar|语法;vocabulary|词汇;writing|写作；书写；文字作品;spell|拼写；咒语;spelling|拼写"
  ],
  [
    "66",
    "选择沙拉",
    "I'm sorry now that I didn't choose the salad instead.",
    "我现在后悔没有选择沙拉。",
    "I'm sorry now|that I didn't choose the salad instead.",
    "sorry|后悔；对不起的；抱歉的;salad|沙拉;potato|土豆;carrot|胡萝卜;mushroom|蘑菇;bean|豆;hardworking|努力工作的；勤勉的;brave|勇敢的;excellent|优秀的；极好的;brilliant|聪明的；巧妙的；鲜艳的；非常好的;alone|独自;poor|贫穷的；可怜的;rich|富有的；大量含有"
  ],
  [
    "67",
    "老师的指令",
    "He's not as funny as other teachers, but his instructions are always clear.",
    "他不如其他老师风趣，但他的指令总是清晰易懂。",
    "He's not as funny as other teachers,|but his instructions are always clear.",
    "funny|滑稽的；好笑的;instruction|指示；说明;clear|清楚的；清澈的；晴朗的;character|性格；特点;careful|小心的；仔细的;friendly|友好的;helpful|有用的；愿意帮忙的;polite|有礼貌的；客气的;serious|严肃的；认真的；严重的;strict|严格的；严厉的;silly|愚蠢的;honest|诚实的;lazy|懒惰的；懒散的;strange|奇怪的；陌生的;quiet|安静的;naughty|淘气的;active|活跃的；积极的;shy|害羞的"
  ],
  [
    "68",
    "疲劳与疼痛",
    "Everyone did really well today but I'm exhausted now and my legs really hurt!",
    "今天所有人都表现得非常好，但我现在已经筋疲力尽，腿也很疼！",
    "Everyone did really well today|but I'm exhausted now and my legs really hurt!",
    "everyone|每个人;exhausted|筋疲力尽的；耗尽的;leg|腿；腿部;hurt|使疼痛；受伤；感到疼痛;tired|疲倦的；厌倦的;feeling|感觉；想法;badly|差；非常;harm|伤害；损害;pain|疼痛；烦恼;slip|滑倒；滑落；溜;usual|通常的;unusual|不寻常的;large|大的；大量的;huge|大的；巨大的;enormous|极大的"
  ],
  [
    "69",
    "演出前的心情",
    "I always feel a bit scared before playing, and it doesn't matter if the concert's big or small.",
    "在演出前，我总是感到有点害怕，无论音乐会是大是小。",
    "I always feel a bit scared before playing,|and it doesn't matter if the concert's big or small.",
    "scared|害怕的；恐惧的;small|小的；少的;afraid|害怕的;frightened|害怕的;terrible|可怕的；糟糕的;horror|恐惧;horrible|糟糕的；可怕的;cry|哭泣；叫喊;angry|生气的；愤怒的;worried|担心的;worry|担心；烦恼;boring|无聊的;bored|厌烦的"
  ],
  [
    "70",
    "酒店实习",
    "The students learn by helping staff in a real hotel, while their teachers watch them carefully.",
    "学生们通过在真实的酒店中给员工帮忙来学习，期间他们的老师会仔细地照看他们。",
    "The students learn by helping staff in a real hotel,|while their teachers watch them carefully.",
    "help|帮助;real|真实的；实际存在的；真正的;hotel|旅馆；饭店;while|在……的时候；与……同时;carefully|小心地；仔细地;bank|银行；河岸;post office|邮局;hall|大厅；礼堂;church|教堂；礼拜;guest-house|小旅馆；客房;bar|酒吧；小吃店;disco|迪斯科舞厅;receptionist|接待员;order|点菜；命令；顺序；订单;menu|菜单;serve|提供；服务;restaurant|餐馆；饭店;cafeteria|自助食堂;café|咖啡馆；小餐馆"
  ],
  [
    "71",
    "夏令营和职业",
    "The summer camps are for children who are between ten and fifteen years old and to work there you have to be nineteen.",
    "夏令营面向10至15岁的孩子；而要在那里工作，必须年满19岁。",
    "The summer camps are for children who are between ten and fifteen years old|and to work there you have to be nineteen.",
    "between|在……之间;old|老的；年纪;work|工作；职责；工作成果;job|工作；职业;occupation|职业；工作;cleaner|清洁工;worker|工人;waiter|服务员;waitress|女服务员;hairdresser|美发师;fisherman|渔民;president|总统；主席；院长;pilot|飞行员;police|警察;policeman|警察;army|军队;officer|警察；军官;role|角色；地位；作用;hero|英雄;king|国王;queen|王后；女王;prince|王子;princess|公主"
  ],
  [
    "72",
    "商业与事业",
    "After many business problems, Farnsworth had success in 1938 when another company offered him $1 million for his idea.",
    "在遇到许多商业困难之后，法恩斯沃斯于1938年获得了成功；那一年，另一家公司出价100万美元买下了他的创意。",
    "After many business problems, Farnsworth had success in 1938|when another company offered him $1 million for his idea.",
    "business|商业；生意；公事;problem|问题；难题；困难;success|成功;company|公司；陪伴;million|百万;idea|想法；构思;successful|成功的；达到目的的;chance|可能性；机会;career|职业；职业生涯;holder|持有人;businessman|商人;businesswoman|女商人;manager|经理;secretary|秘书;assistant|助手;engineer|工程师;mechanic|技工;crew|全体工作人员;colleague|同事;earn|赚；挣;retire|退休"
  ],
  [
    "73",
    "身体部位",
    "What I hated most was having to go home early because I'd hurt my foot!",
    "我最讨厌的事是因为伤到了脚而不得不提前回家！",
    "What I hated most was having to go home early|because I'd hurt my foot!",
    "hate|厌恶；讨厌；仇恨;early|早期的；提早的；提前;foot|脚；足;body|身体；躯干；主体;neck|脖子;shoulder|肩膀；承担;arm|胳膊;hand|手；交；递给;finger|手指;toe|脚趾;brain|大脑;blood|血液;heart|心；心脏；内心;stomach|胃"
  ],
  [
    "74",
    "生病与照顾",
    "I couldn't go to school when I was ill last week, so I have a lot of homework to do.",
    "上周我生病的时候，没法去上学，所以我有很多作业要做。",
    "I couldn't go to school when I was ill last week,|so I have a lot of homework to do.",
    "ill|生病的；不舒服的;have|有；做；进行；让某人做;habit|习惯;fat|脂肪；肥胖的;weight|体重；重量;weigh|称重；有……重;smoke|烟；抽烟;spit|吐；唾沫;unwell|不舒服的;weak|虚弱的；软弱的;tire|使疲劳；使疲倦;headache|头痛;toothache|牙疼;stomachache|胃痛；肚子痛;deaf|聋的;blind|失明的；盲目的;rest|休息；剩余部分；依靠;care|照顾；谨慎；忧虑；关注;dead|死的;die|死亡;kill|杀死；扼杀"
  ],
  [
    "75",
    "看牙医",
    "After seeing the dentist, when I was getting out of my mum's car my hockey stick fell out of my sports bag and hit my foot.",
    "看完牙医以后，我从妈妈的车里出来时，我的曲棍球杆从运动包里掉了出来，砸了我的脚。",
    "After seeing the dentist, when I was getting out of my mum's car|my hockey stick fell out of my sports bag and hit my foot.",
    "dentist|牙医;car|小汽车;hockey|曲棍球;stick|枝条；棍状物；刺；插入；粘贴;fall|落下；跌倒；秋天;hit|打；打击;hospital|医院;doctor|医生；博士;nurse|护士;appointment|预约；约会；任命;drugstore|药店;pharmacy|药房；药店;medicine|药物;chemist|药店;accident|事故;ambulance|救护车"
  ],
  [
    "76",
    "下雨和出门",
    "It was raining, but they just wanted to run around after being indoors for so many hours.",
    "虽然下着雨，但他们在室内待了这么多个小时，就想到处跑一跑。",
    "It was raining,|but they just wanted to run around after being indoors for so many hours.",
    "rain|下雨；雨;run|跑；奔跑；跑步；航程;indoors|在室内；进入户内;umbrella|雨伞;raincoat|雨衣;bell|铃；钟;ring|铃声；戒指；打电话；响铃;knock|敲；击；打;lock|锁门；锁;gate|大门;door|门；门口;lose|丢失；丧失；被打败;lost|迷路的；失去的;missing|丢失的；失踪的;key|钥匙；关键；答案;whose|谁的；那个人的;drop|落下；掉下；降低；滴;fix|修理；安装;repair|修理；修复"
  ],
  [
    "77",
    "花园与位置",
    "There's a high wall in our garden where many red and yellow climbing flowers grow and it looks as pretty as a painting!",
    "我家花园里有一堵高墙，墙上长着许多红色和黄色的攀缘花，看起来美如一幅画！",
    "There's a high wall in our garden where many red and yellow climbing flowers grow|and it looks as pretty as a painting!",
    "wall|围墙；墙壁;garden|花园；果园；菜园;red|红色的；红色;yellow|黄色的；黄色;climb|爬；攀登;flower|花;pretty|漂亮的；可爱的；相当;painting|绘画;stair|楼梯;upstairs|在楼上；楼上;downstairs|往楼下；在楼下；楼下;down|向下；沿着;above|在上面;under|低于；在……下面;below|在下面；低于;behind|在……的后面;among|在……中；……之一;beside|在……旁边;inside|在里面;top|顶部；上边；最高的;outdoors|在外面；在户外;bottom|底部；底部的"
  ],
  [
    "78",
    "海边公寓",
    "But the thing I really love is that I can see the sea from my apartment and listen to it while I'm lying in bed at night.",
    "但我真正喜欢的是，我能从我的公寓看到大海，晚上躺在床上的时候能听到海的声音。",
    "But the thing I really love is that I can see the sea from my apartment|and listen to it while I'm lying in bed at night.",
    "love|爱；喜爱；热爱;sea|海;apartment|公寓;listen|听；收听;lie|躺;bed|床;night|晚上;furniture|家具;sofa|沙发;cabinet|贮藏柜;wardrobe|衣柜;closet|壁橱;cupboard|橱柜;table|桌子；表格;flat|公寓；平面；平的;floor|楼层；地板;window|窗;balcony|阳台；楼厅;roof|屋顶;ceiling|天花板"
  ],
  [
    "79",
    "厨房电器",
    "I think they forgot when it was time to take the pizza out of the oven.",
    "我想，他们是忘记了什么时候该把比萨从烤箱里拿出来。",
    "I think they forgot|when it was time to take the pizza out of the oven.",
    "forget|忘记;oven|烤箱；烤炉;fridge|电冰箱;refrigerator|电冰箱;sink|洗碗槽;washing-up|清洗餐具;hairdryer|吹风机;washing machine|洗衣机;lamp|灯;electric|电的;electricity|电；电流;heating|供暖；暖气;battery|电池;pillow|枕头;blanket|毯子；毛毯;carpet|地毯;alarm clock|闹钟;calendar|日历;curtain|窗帘"
  ],
  [
    "80",
    "有用的设备",
    "He wanted to bring his mum's camera but it's a very expensive one, so he can only bring his laptop, but that'll be useful.",
    "他本想带他妈妈的相机，但那是一台很贵的相机，所以他只能带他的笔记本电脑，不过那将会很有用。",
    "He wanted to bring his mum's camera but it's a very expensive one,|so he can only bring his laptop, but that'll be useful.",
    "useful|有用的;invent|发明；创造;invention|发明；发明物；创意;inventor|发明家;advanced|先进的；高级的;machine|机器;robot|机器人;borrow|借;lend|借给；借出;bother|烦扰；打扰;carry|拿；携带;belong|属于;include|包括;both|两者；双方;except|除……之外;unless|除非"
  ],
  [
    "81",
    "电话与通信",
    "I tried to phone you on Saturday afternoon, but your phone was off.",
    "周六下午我试图给你打电话，但是你的电话关机了。",
    "I tried to phone you on Saturday afternoon,|but your phone was off.",
    "phone|电话；打电话;Saturday|星期六;afternoon|下午;off|停止运转；断电；离开；去掉；休息;mobile|手机；移动的;cell phone|手机；移动电话;hang|悬挂；吊;technology|科技;scientist|科学家;experiment|实验;email|电子邮件；发电子邮件;mail|邮寄；邮件;receive|收到；得到；接收;postcard|明信片;postman|邮递员;letter|信；字母;envelope|信封;stamp|邮票;address|地址;deliver|递送；传送"
  ],
  [
    "82",
    "寻找信息",
    "I'm looking for some information about elephants, but I haven't found anything I can use yet.",
    "我在找一些关于大象的信息，但是我还没有找到能用的。",
    "I'm looking for some information about elephants,|but I haven't found anything I can use yet.",
    "for|给；对；为了；在……时;information|信息;elephant|大象;yet|尚未；仍；已经;message|信息；短信;send|发送；派遣；寄信;reply|回复；回答;focus|焦点；集中;chat|聊天；闲谈;contact|联系；联络;conversation|交谈；谈话;detail|细节；详情"
  ],
  [
    "83",
    "杂志与博客",
    "Last year I wrote for my college magazine, which I found really difficult, but I don't think it's hard to write a good blog.",
    "去年，我为我们大学的校刊撰稿，我发现这非常难；但我认为写好博客并不难。",
    "Last year I wrote for my college magazine,|which I found really difficult,|but I don't think it's hard to write a good blog.",
    "magazine|杂志;difficult|困难的;hard|困难的；硬的；努力地;blog|博客;easy|容易的；安逸的;easily|容易地;simple|简单的;article|文章；物品;title|标题;phrase|短语;sentence|句子;paragraph|段落;news|新闻;newspaper|报纸;print|打印；印刷；印刷字体；印刷业;printer|打印机；印刷厂;daily|每日的；日常的;journal|报刊；杂志;journalist|记者;cover|覆盖；掩盖；包括；封面;advertisement|广告;ad|广告"
  ],
  [
    "84",
    "加入课后俱乐部",
    "Anyone interested in becoming a member of an after-school sports club this term must complete an online form first.",
    "任何有兴趣成为本学期课后体育俱乐部成员的人都必须先填写一份在线表格。",
    "Anyone interested in becoming a member of an after-school sports club this term|must complete an online form first.",
    "interested|感兴趣的;become|变得；成为;member|成员；会员;after-school|课外的;club|社团；俱乐部;term|学期；词语；术语;complete|填写；完成；完全的；彻底的;form|表格；类型；形式；形成；构成;first|第一；首先；最初;partner|伙伴；配偶;person|人;guy|小伙子；家伙;join|加入；参加;part|部分；角色;nine|九;fifteen|十五;nineteen|十九;second|第二；其次；秒;third|第三；三分之一"
  ],
  [
    "85",
    "办理借书证",
    "You will need a new library card, which is available at the front desk, which you'll see when you enter the library.",
    "你需要一张新的借书证，可在前台领取，你进入图书馆就能看到。",
    "You will need a new library card,|which is available at the front desk,|which you'll see when you enter the library.",
    "card|卡片；银行卡；纸牌;front|前面；正面；在前的;desk|服务台；书桌;bookcase|书架;shelf|架子；搁板;bookshelf|书架;file|文件夹；档案;folder|文件夹;identification|辨认；确认;document|文件；公文;east|东方；东方的；向东;south|南方；南方的；向南;west|西方；西方的；向西;north|北方；北方的；向北;direction|方向;along|沿着；顺着;pass|经过；通过；传递;follow|跟随；在……后发生;turn|转弯；转动；变成；转向；机会;left|左边的；左侧的；向左;right|右边的；正确的；右边；权利；向右;left-hand|左边的；左手的;across|横过；在对面;cross|穿越；交叉；十字记号；十字架;crossing|人行横道；十字路口;through|通过；贯穿；自始至终;side|一边；侧面；旁边;corner|角落；拐角"
  ],
  [
    "86",
    "繁忙的市中心",
    "The city centre's busy—the shops are always full of people!",
    "市中心熙熙攘攘的——商店里总是挤满了人！",
    "The city centre's busy—|the shops are always full of people!",
    "city|城市;centre|中心;busy|忙碌的；熙熙攘攘的;full|满的；完全的；吃饱了的;fill|装满；使充满;town|城镇;capital|首都；省会;modern|现代的;area|地区；场地；部位;road|道路;street|街道;block|街区;row|一排；一行；划船;wide|宽的；宽广的;motorway|高速公路;roundabout|交通环岛；旋转平台;traffic|交通;crowded|拥挤的;loud|大声的；大声地;noise|噪音；声音;noisy|吵闹的"
  ],
  [
    "87",
    "城市的发展",
    "I'm looking forward to finding out about cities and how they've developed over time.",
    "我期待了解城市，以及它们是如何随着时间的推移而发展的。",
    "I'm looking forward to finding out about cities|and how they've developed over time.",
    "develop|成长；发展；壮大;over|多于；在……期间；越过;lift|电梯；搭便车；举起；抬高;elevator|电梯;empty|空的；空闲的;spot|地点；斑点；污渍；注意到；发现;sign|符号；标志；迹象；签字；签约;build|建造;describe|描述；形容;happen|发生；碰巧;continue|继续；持续;future|未来;during|在……期间;since|自……以来；从……以后;afterwards|后来；然后;till|直到；到……为止;end|结束"
  ],
  [
    "88",
    "开办工厂",
    "Helped by his father and brother, William opened his own factory to make the colour.",
    "在父亲和兄弟的帮助下，威廉开办了自己的工厂来制造颜料。",
    "Helped by his father and brother,|William opened his own factory to make the colour.",
    "father|父亲;brother|哥哥；弟弟;open|打开；宣布开业；开始营业；公开的；敞开的;factory|工厂;close|关闭；结束；亲密的；近的;shut|关闭；关上;protect|保护;ruin|毁坏；废墟;save|节省；救；保留；保存;reuse|再次使用;waste|浪费；废弃物;plastic|塑料；塑料的"
  ],
  [
    "89",
    "参观博物馆",
    "I'm at the museum, looking at a really great art exhibition.",
    "我正在博物馆看一个很棒的艺术展。",
    "I'm at the museum,|looking at a really great art exhibition.",
    "museum|博物馆;really|真正地；事实上;park|公园；停放;zoo|动物园;tower|塔；发射塔;palace|宫殿;castle|城堡;square|广场；正方形；正方形的;temple|寺庙;cathedral|大教堂"
  ],
  [
    "90",
    "邮局与购物",
    "I'm going to the post office before I go shopping, so I'll ask if I can put posters there.",
    "去购物之前我要去一趟邮局，问问能不能在那里贴海报。",
    "I'm going to the post office before I go shopping,|so I'll ask if I can put posters there.",
    "post|邮件；柱子；邮寄；发布;office|办公室;shopping|购物;poster|海报;drawer|抽屉;chair|椅子;armchair|扶手椅;litter|垃圾;trash|垃圾;bin|垃圾箱;rubbish|垃圾;parking lot|露天停车场;garage|车库;entrance|入口;exit|出口；出去"
  ],
  [
    "91",
    "历史与建筑",
    "Knowing about the history made seeing all the old buildings, like the Colosseum, much more interesting.",
    "了解相关历史让观赏角斗场等古建筑变得更加有趣。",
    "Knowing about the history made seeing all the old buildings,|like the Colosseum,|much more interesting.",
    "history|历史;building|建筑物；楼房;much|非常；更加；很多;interesting|有趣的；有吸引力的;traditional|传统的;culture|文化；文明;festival|节日；文艺会演;century|世纪;famous|著名的;well known|众所周知的；有名的;awesome|令人惊叹的；很好的;important|重要的"
  ],
  [
    "92",
    "河边散步",
    "We will do lots of walking by rivers so don't bring trainers because your feet will get wet.",
    "我们会在河边走很多路，所以不要带运动鞋，因为你的脚会被打湿。",
    "We will do lots of walking by rivers|so don't bring trainers|because your feet will get wet.",
    "walking|行走；步行；散步;river|河；江;wet|潮湿的;dry|干的；口渴的；变干;wash|洗涤；洗澡;bath|浴缸；洗澡;toothbrush|牙刷;brush|刷子；画笔；刷;comb|梳子；梳头发;shower|淋浴"
  ],
  [
    "93",
    "乡村生活",
    "I hope we go to the countryside to find out how our food's grown and how the animals are looked after.",
    "我希望我们去农村，看看粮食是怎样种植的、动物是怎样被照看的。",
    "I hope we go to the countryside|to find out how our food's grown|and how the animals are looked after.",
    "hope|希望;countryside|乡村;animal|动物;farm|农场;farmer|农场主;farmhouse|农舍；农场住宅;crop|庄稼；作物；收成;rice|大米;cereal|谷类食物;dig|挖;field|田地；场地；领域;land|陆地；土地；着陆;sand|沙子;ground|地面；土地;path|道路；小路;pond|池塘"
  ],
  [
    "94",
    "海边和自然风光",
    "We often go to this little village by the sea where there's a nice beach, but we all wanted a change, so we went up into the mountains instead.",
    "我们经常去海边的这座小村庄，那里有一片宜人的海滩，但我们都想换个地方，所以我们去了山里。",
    "We often go to this little village by the sea where there's a nice beach,|but we all wanted a change,|so we went up into the mountains instead.",
    "often|时常；往往;little|小的；很少的；稍微;village|村庄;beach|海滩;up|向上；在上面;into|进入；到……里面;nature|自然;bridge|桥;peace|和平；平静;lake|湖;ocean|大海；海洋;canal|运河；水道;harbour|港口;port|港口;coast|海岸;strait|海峡；困境;island|岛屿"
  ],
  [
    "95",
    "野生动物",
    "Unfortunately, the lions were sleeping in long grass by a tree, and I couldn't get any good photos of them.",
    "遗憾的是，狮子都在树边的高高的草丛中睡觉，我一张好照片都没能拍到。",
    "Unfortunately, the lions were sleeping in long grass by a tree,|and I couldn't get any good photos of them.",
    "unfortunately|不幸地；遗憾地;lion|狮子;sleep|睡觉；睡眠;long|长的;grass|草；草地;tree|树木;any|一些；一点；无论哪个;photo|照片;wake|叫醒；醒来;awake|醒着;bear|熊；忍受;panda|熊猫;tiger|老虎;monkey|猴子;dolphin|海豚;whale|鲸;bite|咬;horn|角；号；号角;feed|喂养；进食；饲料;hunt|搜寻；猎取;shoot|射击；射门；投篮"
  ],
  [
    "96",
    "自然世界",
    "We're learning about mountains and rivers in the first term, which'll be great.",
    "第一学期，我们将学习山脉和河流，那很棒。",
    "We're learning about mountains and rivers in the first term,|which'll be great.",
    "mountain|山；山脉;hill|小山;cave|洞穴;hole|洞；孔;valley|谷；山谷;jungle|丛林;waterfall|瀑布;coal|煤;fire|火；点火；开枪;burn|燃烧；灼伤;mineral|矿物；矿物的;metal|金属；金属制的;rock|岩石；摇滚乐；摇动;rare|稀有的；罕见的"
  ],
  [
    "97",
    "植物和动物",
    "I think it's amazing that plants and animals can live in places that have very little water.",
    "我认为，植物和动物能在几乎没有水的地方生存是一件令人惊叹的事。",
    "I think it's amazing|that plants and animals can live in places|that have very little water.",
    "plant|植物；种植;place|地方；家;forest|森林;rainforest|热带雨林;wood|树林；木材;leaf|叶；叶子;seed|种子;bamboo|竹子;maple|枫树;mouse|老鼠；鼠标;snake|蛇;snail|蜗牛;lizard|蜥蜴;dinosaur|恐龙;monster|怪物;dragon|龙"
  ],
  [
    "98",
    "昆虫与宠物",
    "Our prize is a visit to a special garden where there are lots of butterflies and other insects.",
    "我们的奖品是参观一座特别的花园，那里有很多蝴蝶和其他昆虫。",
    "Our prize is a visit to a special garden|where there are lots of butterflies and other insects.",
    "butterfly|蝴蝶;insect|昆虫;ant|蚂蚁;spider|蜘蛛;bug|小昆虫；虫子;bee|蜜蜂;tail|尾巴;nest|鸟巢;bat|蝙蝠；球拍；球棒;pet|宠物;puppy|小狗；幼犬;dog|狗;cat|猫;kitten|小猫;rabbit|兔子;parrot|鹦鹉;biology|生物学;life|生活；生命;wild|野生的；荒凉的;wildlife|野生生物;habitat|栖息地;herd|兽群；放牧"
  ],
  [
    "99",
    "农场与饮品",
    "Last year, Pat's neighbour gave her a young cow to keep and look after, but it doesn't produce milk to make cheese yet.",
    "去年，帕特的邻居送给她一头小奶牛，让她饲养和照顾，但它还不能产出牛奶来制作奶酪。",
    "Last year, Pat's neighbour gave her a young cow to keep and look after,|but it doesn't produce milk to make cheese yet.",
    "neighbour|邻居;cow|奶牛；母牛;keep|养；饲养；保持；继续;produce|出产；创作；制造;milk|牛奶;sheep|绵羊;horse|马;horseshoe|马蹄铁;camel|骆驼;rooster|公鸡;duck|鸭子；鸭肉;drink|喝；饮料;coffee|咖啡;juice|果汁;lemonade|柠檬水;cola|可乐;tea|茶;syrup|糖浆；糖水;soda|苏打汽水"
  ],
  [
    "100",
    "太空探索",
    "The museum guide showed us a model of the moon, but it wasn't as good as the film that we saw about space travel.",
    "博物馆向导向我们展示了一个月球模型，但它不如我们看的那部关于太空旅行的电影好。",
    "The museum guide showed us a model of the moon,|but it wasn't as good as the film that we saw about space travel.",
    "guide|向导；指南；引导;moon|月亮;space|太空；空间;planet|星球;earth|地球；大地；土;star|星星;shine|闪光；闪耀;sky|天空;astronaut|宇航员;rocket|火箭;satellite|卫星;proud|骄傲的；自豪的"
  ]
];
const D=globalThis.KET_DATA;
for(const [id,title,text,zh,chunkText,rows] of lessons){
 const words=rows.split(';').map((pair,i)=>{const [en,meaning]=pair.split('|');return {id:`lesson${id}-${i}`,en,zh:meaning,group:`${id}new`,label:`Sentence ${id} · 教材词`,source:`用户提供的 Sentence ${id} 教材截图`};});
 D.words.push(...words);
 D.groups.push({id:`${id}new`,label:`Sentence ${id} · 教材词`,source:`用户提供的 Sentence ${id} 教材截图`});
 D.sentences.push({id,title,text,zh,chunks:chunkText.split('|'),focus:words.slice(0,6).map(w=>w.en),cloze:[],source:`用户提供的 Sentence ${id} 教材截图`});
 D.audio.push({id,src:`audio/sentence-${id}.mp3`,title:`Sentence ${id}`,source:`Sentence ${id}.mp3`,textAvailable:true});
}
})();
