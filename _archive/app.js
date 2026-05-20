(function(){
'use strict';

var SAMPLE_DATA = [
  {
    id:1,
    title:'Text 1',
    heading:'The Role of Public Libraries in the Digital Age',
    sentences:[
      {text:'In an era dominated by digital technology and instant access to information, the role of public libraries has undergone a profound transformation.',breakdown:{
        translation:'在一个被数字技术和即时信息获取所主导的时代，公共图书馆的角色经历了深刻的变革。',
        trunk:'The role has undergone a transformation.',
        clauses:[
          {tag:'时间状语',text:'In an era dominated by digital technology and instant access to information'},
          {tag:'主语',text:'the role of public libraries'},
          {tag:'谓语',text:'has undergone'},
          {tag:'宾语',text:'a profound transformation'}
        ],
        modifiers:[
          {tag:'过去分词短语',text:'dominated by digital technology and instant access to information',modifies:'era'}
        ],
        vocab:[
          {word:'era',meaning:'n. 时代，纪元'},
          {word:'dominate',meaning:'v. 支配，主导'},
          {word:'profound',meaning:'adj. 深刻的，意义深远的'},
          {word:'transformation',meaning:'n. 变革，转变'}
        ]
      }},
      {text:'Once regarded merely as repositories of books, libraries now serve as vibrant community hubs offering digital literacy programs, maker spaces, and collaborative work environments.',breakdown:{
        translation:'曾经仅仅被视为书籍收藏库的图书馆，如今已成为充满活力的社区中心，提供数字素养教育、创客空间和协作工作环境。',
        trunk:'Libraries serve as community hubs.',
        clauses:[
          {tag:'过去分词状语',text:'Once regarded merely as repositories of books'},
          {tag:'主语',text:'libraries'},
          {tag:'谓语',text:'now serve as'},
          {tag:'宾语',text:'vibrant community hubs'},
          {tag:'现在分词短语',text:'offering digital literacy programs, maker spaces, and collaborative work environments'}
        ],
        modifiers:[
          {tag:'副词',text:'merely',modifies:'regarded'},
          {tag:'现在分词',text:'offering...',modifies:'hubs'}
        ],
        vocab:[
          {word:'regard',meaning:'v. 看待，认为'},
          {word:'repository',meaning:'n. 仓库，储存库'},
          {word:'vibrant',meaning:'adj. 充满活力的'},
          {word:'literacy',meaning:'n. 读写能力，素养'},
          {word:'collaborative',meaning:'adj. 合作的，协作的'}
        ]
      }},
      {text:'Critics argue that the internet has rendered libraries obsolete, yet research consistently demonstrates that communities with well-funded libraries experience higher levels of civic engagement and educational attainment.',breakdown:{
        translation:'批评者认为互联网已使图书馆过时，但研究持续表明，拥有资金充足的图书馆的社区在公民参与和教育成就方面水平更高。',
        trunk:'Critics argue..., yet research demonstrates that communities experience higher levels.',
        clauses:[
          {tag:'主句1',text:'Critics argue that the internet has rendered libraries obsolete'},
          {tag:'转折连词',text:'yet'},
          {tag:'主句2',text:'research consistently demonstrates'},
          {tag:'宾语从句',text:'that communities with well-funded libraries experience higher levels of civic engagement and educational attainment'}
        ],
        modifiers:[
          {tag:'介词短语',text:'with well-funded libraries',modifies:'communities'},
          {tag:'副词',text:'consistently',modifies:'demonstrates'}
        ],
        vocab:[
          {word:'render',meaning:'v. 使成为，使变得'},
          {word:'obsolete',meaning:'adj. 过时的，淘汰的'},
          {word:'consistently',meaning:'adv. 持续地，一贯地'},
          {word:'civic',meaning:'adj. 公民的，市民的'},
          {word:'attainment',meaning:'n. 成就，达到'}
        ]
      }},
      {text:'Furthermore, the digital divide remains a significant concern: millions of citizens lack reliable internet access at home, making public libraries an essential bridge to online resources, government services, and employment opportunities.',breakdown:{
        translation:'此外，数字鸿沟仍然是一个重大问题：数百万公民在家中缺乏可靠的互联网接入，使公共图书馆成为连接在线资源、政府服务和就业机会的重要桥梁。',
        trunk:'The digital divide remains a concern: making libraries a bridge.',
        clauses:[
          {tag:'主句',text:'the digital divide remains a significant concern'},
          {tag:'解释说明',text:'millions of citizens lack reliable internet access at home'},
          {tag:'结果状语',text:'making public libraries an essential bridge to online resources, government services, and employment opportunities'}
        ],
        modifiers:[
          {tag:'副词',text:'Furthermore',modifies:'整句过渡'},
          {tag:'形容词',text:'reliable',modifies:'internet access'},
          {tag:'形容词',text:'essential',modifies:'bridge'}
        ],
        vocab:[
          {word:'divide',meaning:'n. 鸿沟，分歧'},
          {word:'significant',meaning:'adj. 重大的，显著的'},
          {word:'reliable',meaning:'adj. 可靠的'},
          {word:'essential',meaning:'adj. 必不可少的'}
        ]
      }},
      {text:'As technology continues to evolve, libraries must adapt their services while preserving their fundamental mission of providing equitable access to knowledge for all members of society.',breakdown:{
        translation:'随着技术不断发展，图书馆必须调整其服务，同时保持其为社会所有成员提供平等知识获取的基本使命。',
        trunk:'Libraries must adapt their services while preserving their mission.',
        clauses:[
          {tag:'时间状语从句',text:'As technology continues to evolve'},
          {tag:'主句',text:'libraries must adapt their services'},
          {tag:'让步状语',text:'while preserving their fundamental mission of providing equitable access to knowledge for all members of society'}
        ],
        modifiers:[
          {tag:'形容词',text:'fundamental',modifies:'mission'},
          {tag:'形容词',text:'equitable',modifies:'access'}
        ],
        vocab:[
          {word:'evolve',meaning:'v. 进化，发展'},
          {word:'preserve',meaning:'v. 保持，维护'},
          {word:'fundamental',meaning:'adj. 基本的，根本的'},
          {word:'equitable',meaning:'adj. 公平的，公正的'}
        ]
      }}
    ],
    questions:[
      {id:21,stem:'According to the passage, public libraries today primarily function as ___.',options:[
        {letter:'A',text:'storage facilities for physical books'},
        {letter:'B',text:'community centers with diverse digital services'},
        {letter:'C',text:'government administrative offices'},
        {letter:'D',text:'commercial internet cafes'}
      ],answer:'B'},
      {id:22,stem:'The word "obsolete" (Para. 1) is closest in meaning to ___.',options:[
        {letter:'A',text:'innovative'},
        {letter:'B',text:'outdated'},
        {letter:'C',text:'essential'},
        {letter:'D',text:'expensive'}
      ],answer:'B'},
      {id:23,stem:'Research cited in the passage suggests that well-funded libraries ___.',options:[
        {letter:'A',text:'reduce community spending'},
        {letter:'B',text:'replace traditional schooling'},
        {letter:'C',text:'boost civic participation and education'},
        {letter:'D',text:'decrease internet usage among citizens'}
      ],answer:'C'},
      {id:24,stem:'The "digital divide" mentioned in the passage refers to ___.',options:[
        {letter:'A',text:'the gap between print and digital media'},
        {letter:'B',text:'unequal access to digital technology and internet'},
        {letter:'C',text:'the difference between library types'},
        {letter:'D',text:'conflicts between librarians and technology'}
      ],answer:'B'},
      {id:25,stem:'The author\'s attitude toward the future of libraries can be described as ___.',options:[
        {letter:'A',text:'pessimistic and doubtful'},
        {letter:'B',text:'neutral and detached'},
        {letter:'C',text:'optimistic and forward-looking'},
        {letter:'D',text:'critical and dismissive'}
      ],answer:'C'}
    ]
  },
  {
    id:2,
    title:'Text 2',
    heading:'Artificial Intelligence and the Future of Creative Professions',
    sentences:[
      {text:'The rapid advancement of artificial intelligence has sparked intense debate about the future of creative professions, from graphic design and music composition to journalism and screenwriting.',breakdown:{
        translation:'人工智能的快速发展引发了关于创意职业未来的激烈辩论，涉及从平面设计、音乐创作到新闻写作和剧本创作等领域。',
        trunk:'The advancement has sparked debate.',
        clauses:[
          {tag:'主语',text:'The rapid advancement of artificial intelligence'},
          {tag:'谓语',text:'has sparked'},
          {tag:'宾语',text:'intense debate about the future of creative professions'},
          {tag:'介词短语',text:'from graphic design and music composition to journalism and screenwriting'}
        ],
        modifiers:[
          {tag:'形容词',text:'rapid',modifies:'advancement'},
          {tag:'形容词',text:'intense',modifies:'debate'}
        ],
        vocab:[
          {word:'advancement',meaning:'n. 进步，发展'},
          {word:'spark',meaning:'v. 引发，触发'},
          {word:'intense',meaning:'adj. 激烈的，强烈的'},
          {word:'composition',meaning:'n. 创作，作曲'}
        ]
      }},
      {text:'Proponents of AI-generated content argue that these tools democratize creativity, enabling individuals without formal training to produce professional-quality work at a fraction of the traditional cost.',breakdown:{
        translation:'AI生成内容的支持者认为，这些工具使创造力民主化，使没有接受过正式培训的人也能以传统成本的一小部分制作出专业品质的作品。',
        trunk:'Proponents argue that these tools democratize creativity.',
        clauses:[
          {tag:'主语',text:'Proponents of AI-generated content'},
          {tag:'谓语',text:'argue'},
          {tag:'宾语从句',text:'that these tools democratize creativity'},
          {tag:'现在分词状语',text:'enabling individuals without formal training to produce professional-quality work at a fraction of the traditional cost'}
        ],
        modifiers:[
          {tag:'介词短语',text:'without formal training',modifies:'individuals'},
          {tag:'介词短语',text:'at a fraction of the traditional cost',modifies:'produce'}
        ],
        vocab:[
          {word:'proponent',meaning:'n. 支持者，倡导者'},
          {word:'democratize',meaning:'v. 使民主化，使大众化'},
          {word:'fraction',meaning:'n. 小部分，片段'}
        ]
      }},
      {text:'However, opponents contend that AI lacks the emotional depth, cultural context, and lived experience that inform truly meaningful artistic expression.',breakdown:{
        translation:'然而，反对者认为AI缺乏情感深度、文化背景和生活经验，而这些正是真正有意义的艺术表达的根基。',
        trunk:'Opponents contend that AI lacks depth, context, and experience.',
        clauses:[
          {tag:'转折连词',text:'However'},
          {tag:'主句',text:'opponents contend'},
          {tag:'宾语从句',text:'that AI lacks the emotional depth, cultural context, and lived experience'},
          {tag:'定语从句',text:'that inform truly meaningful artistic expression'}
        ],
        modifiers:[
          {tag:'副词',text:'truly',modifies:'meaningful'},
          {tag:'形容词',text:'meaningful',modifies:'expression'}
        ],
        vocab:[
          {word:'opponent',meaning:'n. 反对者，对手'},
          {word:'contend',meaning:'v. 主张，争辩'},
          {word:'context',meaning:'n. 背景，语境'},
          {word:'inform',meaning:'v. 赋予特征，影响'}
        ]
      }},
      {text:'A balanced perspective suggests that AI will likely augment rather than replace human creativity, serving as a powerful collaborator that handles routine tasks while freeing artists to focus on innovation and emotional storytelling.',breakdown:{
        translation:'一种平衡的观点认为，AI可能会增强而非取代人类的创造力，作为一个强大的协作者处理常规任务，同时让艺术家能够专注于创新和情感叙事。',
        trunk:'A perspective suggests that AI will augment rather than replace human creativity.',
        clauses:[
          {tag:'主语',text:'A balanced perspective'},
          {tag:'谓语',text:'suggests'},
          {tag:'宾语从句',text:'that AI will likely augment rather than replace human creativity'},
          {tag:'现在分词状语',text:'serving as a powerful collaborator'},
          {tag:'定语从句',text:'that handles routine tasks'},
          {tag:'现在分词状语',text:'while freeing artists to focus on innovation and emotional storytelling'}
        ],
        modifiers:[
          {tag:'形容词',text:'balanced',modifies:'perspective'},
          {tag:'副词',text:'likely',modifies:'augment'}
        ],
        vocab:[
          {word:'augment',meaning:'v. 增强，扩大'},
          {word:'collaborator',meaning:'n. 合作者'},
          {word:'innovation',meaning:'n. 创新'},
          {word:'storytelling',meaning:'n. 叙事，讲故事'}
        ]
      }}
    ],
    questions:[
      {id:26,stem:'Proponents believe AI tools in creative fields mainly ___.',options:[
        {letter:'A',text:'eliminate the need for human artists'},
        {letter:'B',text:'make creative production accessible to more people'},
        {letter:'C',text:'increase the cost of artistic work'},
        {letter:'D',text:'restrict creativity to trained professionals'}
      ],answer:'B'},
      {id:27,stem:'Opponents of AI-generated art emphasize the importance of ___.',options:[
        {letter:'A',text:'technical precision and speed'},
        {letter:'B',text:'emotional authenticity and cultural understanding'},
        {letter:'C',text:'lower production costs'},
        {letter:'D',text:'automated routine tasks'}
      ],answer:'B'},
      {id:28,stem:'The word "augment" in the last paragraph most likely means ___.',options:[
        {letter:'A',text:'diminish'},
        {letter:'B',text:'replace'},
        {letter:'C',text:'enhance'},
        {letter:'D',text:'complicate'}
      ],answer:'C'},
      {id:29,stem:'According to the passage, AI is most likely to help artists by ___.',options:[
        {letter:'A',text:'completely taking over creative processes'},
        {letter:'B',text:'handling repetitive tasks so artists can innovate'},
        {letter:'C',text:'reducing the quality of artistic output'},
        {letter:'D',text:'eliminating the need for storytelling'}
      ],answer:'B'},
      {id:30,stem:'The overall tone of the passage is best described as ___.',options:[
        {letter:'A',text:'alarmist about AI replacing humans'},
        {letter:'B',text:'celebratory of AI without reservation'},
        {letter:'C',text:'analytical with balanced viewpoints'},
        {letter:'D',text:'dismissively skeptical of AI capabilities'}
      ],answer:'C'}
    ]
  }
];

var DICTIONARY = {
  'era':{phonetic:'/ˈɪərə/',meaning:'n. 时代，纪元',example:'We are living in the digital era.'},
  'dominate':{phonetic:'/ˈdɒmɪneɪt/',meaning:'v. 支配，主导',example:'Technology dominates modern life.'},
  'profound':{phonetic:'/prəˈfaʊnd/',meaning:'adj. 深刻的，意义深远的',example:'The book had a profound impact on me.'},
  'transformation':{phonetic:'/ˌtrænsfəˈmeɪʃn/',meaning:'n. 变革，转变',example:'The city underwent a transformation.'},
  'regard':{phonetic:'/rɪˈɡɑːd/',meaning:'v. 看待，认为',example:'She is regarded as an expert.'},
  'repository':{phonetic:'/rɪˈpɒzɪtri/',meaning:'n. 仓库，储存库',example:'The archive is a repository of historical documents.'},
  'vibrant':{phonetic:'/ˈvaɪbrənt/',meaning:'adj. 充满活力的',example:'The city has a vibrant cultural scene.'},
  'literacy':{phonetic:'/ˈlɪtərəsi/',meaning:'n. 读写能力，素养',example:'Digital literacy is essential today.'},
  'collaborative':{phonetic:'/kəˈlæbərətɪv/',meaning:'adj. 合作的，协作的',example:'This is a collaborative project.'},
  'render':{phonetic:'/ˈrendə/',meaning:'v. 使成为，使变得',example:'The accident rendered him unconscious.'},
  'obsolete':{phonetic:'/ˈɒbsəliːt/',meaning:'adj. 过时的，淘汰的',example:'Floppy disks are now obsolete.'},
  'consistently':{phonetic:'/kənˈsɪstəntli/',meaning:'adv. 持续地，一贯地',example:'She consistently performs well.'},
  'civic':{phonetic:'/ˈsɪvɪk/',meaning:'adj. 公民的，市民的',example:'Civic duty is important in a democracy.'},
  'attainment':{phonetic:'/əˈteɪnmənt/',meaning:'n. 成就，达到',example:'Educational attainment varies widely.'},
  'divide':{phonetic:'/dɪˈvaɪd/',meaning:'n. 鸿沟，分歧; v. 分开',example:'The digital divide is a serious issue.'},
  'significant':{phonetic:'/sɪɡˈnɪfɪkənt/',meaning:'adj. 重大的，显著的',example:'This is a significant achievement.'},
  'reliable':{phonetic:'/rɪˈlaɪəbl/',meaning:'adj. 可靠的',example:'We need a reliable source of information.'},
  'essential':{phonetic:'/ɪˈsenʃl/',meaning:'adj. 必不可少的',example:'Water is essential for life.'},
  'evolve':{phonetic:'/ɪˈvɒlv/',meaning:'v. 进化，发展',example:'Languages evolve over time.'},
  'preserve':{phonetic:'/prɪˈzɜːv/',meaning:'v. 保持，维护',example:'We must preserve our cultural heritage.'},
  'fundamental':{phonetic:'/ˌfʌndəˈmentl/',meaning:'adj. 基本的，根本的',example:'Freedom is a fundamental right.'},
  'equitable':{phonetic:'/ˈekwɪtəbl/',meaning:'adj. 公平的，公正的',example:'We seek an equitable solution.'},
  'advancement':{phonetic:'/ədˈvɑːnsmənt/',meaning:'n. 进步，发展',example:'Scientific advancement benefits society.'},
  'spark':{phonetic:'/spɑːk/',meaning:'v. 引发，触发; n. 火花',example:'The speech sparked a debate.'},
  'intense':{phonetic:'/ɪnˈtens/',meaning:'adj. 激烈的，强烈的',example:'The competition is intense.'},
  'composition':{phonetic:'/ˌkɒmpəˈzɪʃn/',meaning:'n. 创作，作曲，作文',example:'She studied musical composition.'},
  'proponent':{phonetic:'/prəˈpəʊnənt/',meaning:'n. 支持者，倡导者',example:'He is a proponent of renewable energy.'},
  'democratize':{phonetic:'/dɪˈmɒkrətaɪz/',meaning:'v. 使民主化，使大众化',example:'The internet democratized access to information.'},
  'fraction':{phonetic:'/ˈfrækʃn/',meaning:'n. 小部分，分数',example:'Only a fraction of students passed.'},
  'opponent':{phonetic:'/əˈpəʊnənt/',meaning:'n. 反对者，对手',example:'His opponent argued against the policy.'},
  'contend':{phonetic:'/kənˈtend/',meaning:'v. 主张，争辩',example:'Scientists contend that climate change is real.'},
  'context':{phonetic:'/ˈkɒntekst/',meaning:'n. 背景，语境',example:'You need to understand the context.'},
  'augment':{phonetic:'/ɔːɡˈment/',meaning:'v. 增强，扩大',example:'She augmented her income with freelance work.'},
  'collaborator':{phonetic:'/kəˈlæbəreɪtə/',meaning:'n. 合作者',example:'She was his closest collaborator.'},
  'innovation':{phonetic:'/ˌɪnəˈveɪʃn/',meaning:'n. 创新',example:'Innovation drives economic growth.'},
  'storytelling':{phonetic:'/ˈstɔːritelɪŋ/',meaning:'n. 叙事，讲故事',example:'Visual storytelling is powerful.'},
  'once':{phonetic:'/wʌns/',meaning:'adv. 曾经; conj. 一旦',example:'Once upon a time, there was a king.'},
  'merely':{phonetic:'/ˈmɪəli/',meaning:'adv. 仅仅，只不过',example:'It is merely a suggestion.'},
  'Furthermore':{phonetic:'/ˌfɜːðəˈmɔː/',meaning:'adv. 此外，而且',example:'Furthermore, the results confirm our hypothesis.'},
  'moreover':{phonetic:'/mɔːrˈəʊvə/',meaning:'adv. 此外，而且',example:'Moreover, the cost is reasonable.'},
  'perspective':{phonetic:'/pəˈspektɪv/',meaning:'n. 观点，视角',example:'Try to see it from my perspective.'},
  'likely':{phonetic:'/ˈlaɪkli/',meaning:'adv./adj. 可能的',example:'It will likely rain tomorrow.'},
  'routine':{phonetic:'/ruːˈtiːn/',meaning:'adj. 常规的; n. 日常工作',example:'This is a routine procedure.'},
  'focus':{phonetic:'/ˈfəʊkəs/',meaning:'v. 集中注意力; n. 焦点',example:'Focus on your studies.'}
};

var state = {
  mode:'practice',
  currentPassage:0,
  answers:{},
  timer:{running:false,seconds:0,interval:null},
  highlightMode:null,
  highlights:{}
};

function init(){
  renderNav();
  renderPassage(0);
  renderAnswerCard();
  bindToolbarEvents();
  bindTimerEvents();
  bindHighlightEvents();
  bindPanelEvents();
  bindDictEvents();
  bindSubmitEvent();
  setMode('practice');
}

function renderNav(){
  var nav = document.getElementById('navList');
  nav.innerHTML = '';
  SAMPLE_DATA.forEach(function(p,i){
    var li = document.createElement('li');
    li.className = 'nav-item' + (i===0?' active':'');
    li.dataset.index = i;
    li.innerHTML = '<span class="nav-label">'+p.title+'</span><span class="nav-status"></span>';
    li.addEventListener('click',function(){switchPassage(i)});
    nav.appendChild(li);
  });
}

function switchPassage(idx){
  state.currentPassage = idx;
  var items = document.querySelectorAll('.nav-item');
  items.forEach(function(el,i){
    el.classList.toggle('active',i===idx);
  });
  renderPassage(idx);
  renderAnswerCard();
  document.getElementById('paperArea').scrollTop = 0;
}

function renderPassage(idx){
  var p = SAMPLE_DATA[idx];
  var container = document.getElementById('passageContainer');
  var html = '';
  html += '<div class="passage-block">';
  html += '<div class="passage-heading">'+p.heading+'</div>';
  html += '<div class="passage-text">';
  p.sentences.forEach(function(s,si){
    var words = tokenizeSentence(s.text);
    html += '<span class="sentence'+(s.breakdown?' breakdown-target':'')+'" data-sentence="'+idx+'-'+si+'">';
    words.forEach(function(w,wi){
      var clean = w.replace(/[^a-zA-Z'-]/g,'');
      if(clean.length > 2 && DICTIONARY[clean.toLowerCase()]){
        html += '<span class="word" data-word="'+clean.toLowerCase()+'">'+w+'</span>';
      } else {
        html += w;
      }
    });
    html += '</span> ';
  });
  html += '</div>';
  html += '</div>';

  p.questions.forEach(function(q){
    html += '<div class="question-block" data-qid="'+q.id+'">';
    html += '<div class="question-number">'+q.id+'. </div>';
    html += '<div class="question-stem">'+q.stem+'</div>';
    html += '<ul class="option-list">';
    q.options.forEach(function(o){
      var sel = state.answers[q.id]===o.letter?' selected':'';
      html += '<li class="option-item'+sel+'" data-qid="'+q.id+'" data-letter="'+o.letter+'">';
      html += '<span class="option-letter">'+o.letter+'</span>';
      html += '<span>'+o.text+'</span>';
      html += '</li>';
    });
    html += '</ul>';
    html += '</div>';
  });
  container.innerHTML = html;

  reapplyHighlights(idx);
  bindOptionEvents();
  bindSentenceEvents();
}

function tokenizeSentence(text){
  var tokens = [];
  var current = '';
  for(var i=0;i<text.length;i++){
    var c = text[i];
    if(c===' ' || c===',' || c==='.' || c===';' || c===':' || c==='!' || c==='?' || c==='"' || c==='\'' || c==='(' || c===')' || c==='—'){
      if(current) tokens.push(current);
      tokens.push(c);
      current = '';
    } else {
      current += c;
    }
  }
  if(current) tokens.push(current);
  return tokens;
}

function renderAnswerCard(){
  var body = document.getElementById('cardBody');
  var html = '';
  SAMPLE_DATA.forEach(function(p){
    html += '<div class="answer-group">';
    html += '<div class="answer-group-title">'+p.title+'</div>';
    html += '<div class="answer-grid">';
    p.questions.forEach(function(q){
      var ans = state.answers[q.id]||'';
      var filled = ans?' filled':'';
      html += '<div class="answer-cell'+filled+'" data-qid="'+q.id+'">';
      html += '<span class="q-num">'+q.id+'</span>';
      html += '<span class="q-ans">'+ans+'</span>';
      html += '</div>';
    });
    html += '</div></div>';
  });
  body.innerHTML = html;
  updateCompletionBadge();
  bindAnswerCellClicks();
}

function updateCompletionBadge(){
  var total = 0;
  var answered = 0;
  SAMPLE_DATA.forEach(function(p){
    p.questions.forEach(function(q){
      total++;
      if(state.answers[q.id]) answered++;
    });
  });
  document.getElementById('completionBadge').textContent = answered+' / '+total;
  updateNavStatus();
}

function updateNavStatus(){
  var items = document.querySelectorAll('.nav-item .nav-status');
  SAMPLE_DATA.forEach(function(p,i){
    var total = p.questions.length;
    var answered = 0;
    p.questions.forEach(function(q){
      if(state.answers[q.id]) answered++;
    });
    var cls = 'nav-status';
    if(answered===total) cls += ' done';
    else if(answered>0) cls += ' partial';
    items[i].className = cls;
  });
}

function bindOptionEvents(){
  var items = document.querySelectorAll('.option-item');
  items.forEach(function(el){
    el.addEventListener('click',function(){
      var qid = parseInt(el.dataset.qid);
      var letter = el.dataset.letter;
      if(state.mode==='exam'){
        state.answers[qid] = letter;
        renderPassage(state.currentPassage);
        renderAnswerCard();
      } else {
        state.answers[qid] = letter;
        var p = SAMPLE_DATA[state.currentPassage];
        var q = p.questions.find(function(x){return x.id===qid});
        var siblings = el.parentElement.querySelectorAll('.option-item');
        siblings.forEach(function(s){
          s.classList.remove('selected','correct','wrong');
        });
        el.classList.add('selected');
        if(letter===q.answer){
          el.classList.add('correct');
        } else {
          el.classList.add('wrong');
          siblings.forEach(function(s){
            if(s.dataset.letter===q.answer) s.classList.add('correct');
          });
        }
        renderAnswerCard();
      }
    });
  });
}

function bindAnswerCellClicks(){
  document.querySelectorAll('.answer-cell').forEach(function(el){
    el.addEventListener('click',function(){
      var qid = parseInt(el.dataset.qid);
      var passageIdx = null;
      var qIdx = null;
      SAMPLE_DATA.forEach(function(p,pi){
        p.questions.forEach(function(q,qi){
          if(q.id===qid){passageIdx=pi;qIdx=qi}
        });
      });
      if(passageIdx!==null){
        if(passageIdx!==state.currentPassage) switchPassage(passageIdx);
        setTimeout(function(){
          var block = document.querySelector('.question-block[data-qid="'+qid+'"]');
          if(block) block.scrollIntoView({behavior:'smooth',block:'center'});
        },100);
      }
    });
  });
}

function bindToolbarEvents(){
  document.querySelectorAll('.mode-btn').forEach(function(el){
    el.addEventListener('click',function(){
      setMode(el.dataset.mode);
    });
  });
}

function setMode(mode){
  state.mode = mode;
  document.querySelectorAll('.mode-btn').forEach(function(el){
    el.classList.toggle('active',el.dataset.mode===mode);
  });
  document.body.className = mode+'-mode';
  renderPassage(state.currentPassage);
}

function bindTimerEvents(){
  document.getElementById('timerStart').addEventListener('click',function(){
    if(!state.timer.running){
      state.timer.running = true;
      state.timer.interval = setInterval(tickTimer,1000);
      document.getElementById('timerStart').disabled = true;
      document.getElementById('timerPause').disabled = false;
    }
  });
  document.getElementById('timerPause').addEventListener('click',function(){
    state.timer.running = false;
    clearInterval(state.timer.interval);
    document.getElementById('timerStart').disabled = false;
    document.getElementById('timerPause').disabled = true;
  });
  document.getElementById('timerReset').addEventListener('click',function(){
    state.timer.running = false;
    clearInterval(state.timer.interval);
    state.timer.seconds = 0;
    document.getElementById('timerValue').textContent = '00:00:00';
    document.getElementById('timerStart').disabled = false;
    document.getElementById('timerPause').disabled = true;
  });
}

function tickTimer(){
  state.timer.seconds++;
  var h = Math.floor(state.timer.seconds/3600);
  var m = Math.floor((state.timer.seconds%3600)/60);
  var s = state.timer.seconds%60;
  document.getElementById('timerValue').textContent =
    pad(h)+':'+pad(m)+':'+pad(s);
}

function pad(n){return n<10?'0'+n:''+n}

function bindHighlightEvents(){
  var colors = {hlYellow:'hl-yellow',hlGreen:'hl-green',hlPink:'hl-pink'};
  Object.keys(colors).forEach(function(btnId){
    document.getElementById(btnId).addEventListener('click',function(){
      var wasActive = state.highlightMode===colors[btnId];
      state.highlightMode = wasActive?null:colors[btnId];
      document.querySelectorAll('.hl-btn').forEach(function(b){b.classList.remove('active')});
      if(!wasActive) document.getElementById(btnId).classList.add('active');
    });
  });
  document.getElementById('hlClear').addEventListener('click',function(){
    state.highlights = {};
    state.highlightMode = null;
    document.querySelectorAll('.hl-btn').forEach(function(b){b.classList.remove('active')});
    renderPassage(state.currentPassage);
  });

  document.addEventListener('mouseup',function(){
    if(!state.highlightMode) return;
    var sel = window.getSelection();
    if(!sel.rangeCount||sel.isCollapsed) return;
    var range = sel.getRangeAt(0);
    var container = document.getElementById('passageContainer');
    if(!container.contains(range.commonAncestorContainer)) return;

    var text = sel.toString().trim();
    if(!text) return;

    var key = state.currentPassage+'::'+text;
    if(state.highlights[key]){
      delete state.highlights[key];
    } else {
      state.highlights[key] = state.highlightMode;
    }
    renderPassage(state.currentPassage);
    sel.removeAllRanges();
  });
}

function reapplyHighlights(pidx){
  Object.keys(state.highlights).forEach(function(key){
    var parts = key.split('::');
    if(parseInt(parts[0])!==pidx) return;
    var text = parts[1];
    var cls = state.highlights[key];
    var words = text.split(/\s+/);
    var wordEls = document.querySelectorAll('#passageContainer .word');
    var plainEls = [];
    document.querySelectorAll('#passageContainer .passage-text').forEach(function(pt){
      pt.childNodes.forEach(function(node){
        if(node.nodeType===3){
          plainEls.push(node);
        }
      });
    });
  });
}

function bindSentenceEvents(){
  document.querySelectorAll('.sentence.breakdown-target').forEach(function(el){
    el.addEventListener('click',function(e){
      if(state.highlightMode) return;
      var key = el.dataset.sentence;
      var parts = key.split('-');
      var pidx = parseInt(parts[0]);
      var sidx = parseInt(parts[1]);
      var sentence = SAMPLE_DATA[pidx].sentences[sidx];
      if(!sentence.breakdown) return;
      showBreakdown(sentence);
    });
  });
}

function showBreakdown(sentence){
  var panel = document.getElementById('sentencePanel');
  var body = document.getElementById('panelBody');
  var bd = sentence.breakdown;
  var html = '';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">原文 Original</div>';
  html += '<div class="breakdown-original">'+sentence.text+'</div>';
  html += '</div>';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">译文 Translation</div>';
  html += '<div class="breakdown-translation">'+bd.translation+'</div>';
  html += '</div>';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">句子主干 Sentence Trunk</div>';
  html += '<div class="breakdown-trunk">'+bd.trunk+'</div>';
  html += '</div>';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">从句/成分 Clauses & Components</div>';
  bd.clauses.forEach(function(c){
    html += '<div class="clause-item"><span class="clause-tag">'+c.tag+'</span><span>'+c.text+'</span></div>';
  });
  html += '</div>';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">修饰成分 Modifiers</div>';
  bd.modifiers.forEach(function(m){
    html += '<div class="clause-item"><span class="clause-tag">'+m.tag+'</span><span>'+m.text+' → '+m.modifies+'</span></div>';
  });
  html += '</div>';

  html += '<div class="breakdown-section">';
  html += '<div class="breakdown-label">重点词汇 Key Vocabulary</div>';
  bd.vocab.forEach(function(v){
    html += '<div class="vocab-item"><span class="vocab-word">'+v.word+'</span><span class="vocab-meaning">'+v.meaning+'</span></div>';
  });
  html += '</div>';

  body.innerHTML = html;
}

function bindPanelEvents(){
  document.getElementById('panelClose').addEventListener('click',function(){
    document.getElementById('panelBody').innerHTML = '<div class="panel-placeholder">点击文中高亮的长难句查看解析</div>';
  });
}

function bindDictEvents(){
  var popover = document.getElementById('dictPopover');
  var hideTimeout = null;

  document.addEventListener('mouseover',function(e){
    var wordEl = e.target.closest('.word');
    if(!wordEl) return;
    var key = wordEl.dataset.word;
    if(!key||!DICTIONARY[key]) return;
    clearTimeout(hideTimeout);

    var entry = DICTIONARY[key];
    document.getElementById('dictWord').textContent = key;
    document.getElementById('dictPhonetic').textContent = entry.phonetic;
    document.getElementById('dictMeaning').textContent = entry.meaning;
    document.getElementById('dictExample').textContent = entry.example;

    var rect = wordEl.getBoundingClientRect();
    popover.style.left = Math.min(rect.left,window.innerWidth-360)+'px';
    popover.style.top = (rect.bottom+8)+'px';
    popover.classList.add('visible');
  });

  document.addEventListener('mouseout',function(e){
    var wordEl = e.target.closest('.word');
    if(!wordEl) return;
    hideTimeout = setTimeout(function(){
      popover.classList.remove('visible');
    },200);
  });

  popover.addEventListener('mouseover',function(){clearTimeout(hideTimeout)});
  popover.addEventListener('mouseout',function(){
    hideTimeout = setTimeout(function(){
      popover.classList.remove('visible');
    },200);
  });
}

function bindSubmitEvent(){
  document.getElementById('submitBtn').addEventListener('click',function(){
    showResults();
  });
  document.getElementById('resultsClose').addEventListener('click',function(){
    document.getElementById('resultsModal').classList.remove('visible');
  });
}

function showResults(){
  var total = 0;
  var correct = 0;
  var unanswered = 0;
  var details = [];
  SAMPLE_DATA.forEach(function(p){
    p.questions.forEach(function(q){
      total++;
      var ans = state.answers[q.id];
      if(!ans){
        unanswered++;
        details.push({id:q.id,status:'未作答',correct:q.answer});
      } else if(ans===q.answer){
        correct++;
        details.push({id:q.id,status:'正确',correct:q.answer,yours:ans});
      } else {
        details.push({id:q.id,status:'错误',correct:q.answer,yours:ans});
      }
    });
  });
  var wrong = total-correct-unanswered;
  var pct = total?Math.round(correct/total*100):0;

  var html = '';
  html += '<div style="text-align:center;margin-bottom:16px">';
  html += '<div style="font-size:2.2rem;font-weight:800;color:'+((pct>=60)?'#4caf50':'#e53935')+'">'+pct+'分</div>';
  html += '<div style="color:#888;font-size:.84rem">正确率 '+correct+'/'+total+'</div>';
  html += '</div>';
  html += '<div style="display:flex;justify-content:center;gap:24px;margin-bottom:18px;font-size:.88rem">';
  html += '<span style="color:#4caf50">正确: '+correct+'</span>';
  html += '<span style="color:#e53935">错误: '+wrong+'</span>';
  html += '<span style="color:#888">未答: '+unanswered+'</span>';
  html += '</div>';
  html += '<table style="width:100%;border-collapse:collapse;font-size:.82rem">';
  html += '<tr style="background:#f5f0e8"><th style="padding:6px;text-align:left">题号</th><th>你的答案</th><th>正确答案</th><th>结果</th></tr>';
  details.forEach(function(d){
    var color = d.status==='正确'?'#4caf50':d.status==='错误'?'#e53935':'#888';
    html += '<tr style="border-bottom:1px solid #eee">';
    html += '<td style="padding:5px">'+d.id+'</td>';
    html += '<td style="text-align:center">'+(d.yours||'-')+'</td>';
    html += '<td style="text-align:center;font-weight:600">'+d.correct+'</td>';
    html += '<td style="text-align:center;color:'+color+'">'+d.status+'</td>';
    html += '</tr>';
  });
  html += '</table>';

  document.getElementById('resultsBody').innerHTML = html;
  document.getElementById('resultsModal').classList.add('visible');
}

document.addEventListener('DOMContentLoaded',init);
})();
