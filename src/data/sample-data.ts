export interface VocabEntry {
  word: string
  meaning: string
}

export interface Clause {
  tag: string
  text: string
}

export interface Modifier {
  tag: string
  text: string
  modifies: string
}

export type AnnotationRole = "subject" | "predicate" | "object" | "clause" | "modifier"

export interface AnnotationSpan {
  start: number
  end: number
  role: AnnotationRole
  label: string
}

export interface SentenceBreakdown {
  translation: string
  trunk: string
  clauses: Clause[]
  modifiers: Modifier[]
  vocab: VocabEntry[]
}

export interface Sentence {
  text: string
  breakdown?: SentenceBreakdown
  annotations?: AnnotationSpan[]
}

export interface Option {
  letter: string
  text: string
}

export interface Question {
  id: number
  stem: string
  options: Option[]
  answer: string
}

export interface Passage {
  id: number
  title: string
  heading: string
  sentences: Sentence[]
  questions: Question[]
}

export interface DictEntry {
  phonetic: string
  meaning: string
  example: string
}

export const SAMPLE_DATA: Passage[] = [
  {
    id: 1,
    title: "Text 1",
    heading: "The Role of Public Libraries in the Digital Age",
    sentences: [
      {
        text: "In an era dominated by digital technology and instant access to information, the role of public libraries has undergone a profound transformation.",
        breakdown: {
          translation: "在一个被数字技术和即时信息获取所主导的时代，公共图书馆的角色经历了深刻的变革。",
          trunk: "The role has undergone a transformation.",
          clauses: [
            { tag: "时间状语", text: "In an era dominated by digital technology and instant access to information" },
            { tag: "主语", text: "the role of public libraries" },
            { tag: "谓语", text: "has undergone" },
            { tag: "宾语", text: "a profound transformation" },
          ],
          modifiers: [
            { tag: "过去分词短语", text: "dominated by digital technology and instant access to information", modifies: "era" },
          ],
          vocab: [
            { word: "era", meaning: "n. 时代，纪元" },
            { word: "dominate", meaning: "v. 支配，主导" },
            { word: "profound", meaning: "adj. 深刻的，意义深远的" },
            { word: "transformation", meaning: "n. 变革，转变" },
          ],
        },
        annotations: [
          { start: 0, end: 12, role: "clause", label: "时间状语" },
          { start: 13, end: 18, role: "subject", label: "主语" },
          { start: 18, end: 20, role: "predicate", label: "谓语" },
          { start: 20, end: 23, role: "object", label: "宾语" },
          { start: 3, end: 12, role: "modifier", label: "过去分词短语" },
        ],
      },
      {
        text: "Once regarded merely as repositories of books, libraries now serve as vibrant community hubs offering digital literacy programs, maker spaces, and collaborative work environments.",
        breakdown: {
          translation: "曾经仅仅被视为书籍收藏库的图书馆，如今已成为充满活力的社区中心，提供数字素养教育、创客空间和协作工作环境。",
          trunk: "Libraries serve as community hubs.",
          clauses: [
            { tag: "过去分词状语", text: "Once regarded merely as repositories of books" },
            { tag: "主语", text: "libraries" },
            { tag: "谓语", text: "now serve as" },
            { tag: "宾语", text: "vibrant community hubs" },
            { tag: "现在分词短语", text: "offering digital literacy programs, maker spaces, and collaborative work environments" },
          ],
          modifiers: [
            { tag: "副词", text: "merely", modifies: "regarded" },
            { tag: "现在分词", text: "offering...", modifies: "hubs" },
          ],
          vocab: [
            { word: "regard", meaning: "v. 看待，认为" },
            { word: "repository", meaning: "n. 仓库，储存库" },
            { word: "vibrant", meaning: "adj. 充满活力的" },
            { word: "literacy", meaning: "n. 读写能力，素养" },
            { word: "collaborative", meaning: "adj. 合作的，协作的" },
          ],
        },
      },
      {
        text: 'Critics argue that the internet has rendered libraries obsolete, yet research consistently demonstrates that communities with well-funded libraries experience higher levels of civic engagement and educational attainment.',
        breakdown: {
          translation: "批评者认为互联网已使图书馆过时，但研究持续表明，拥有资金充足的图书馆的社区在公民参与和教育成就方面水平更高。",
          trunk: "Critics argue..., yet research demonstrates that communities experience higher levels.",
          clauses: [
            { tag: "主句1", text: "Critics argue that the internet has rendered libraries obsolete" },
            { tag: "转折连词", text: "yet" },
            { tag: "主句2", text: "research consistently demonstrates" },
            { tag: "宾语从句", text: "that communities with well-funded libraries experience higher levels of civic engagement and educational attainment" },
          ],
          modifiers: [
            { tag: "介词短语", text: "with well-funded libraries", modifies: "communities" },
            { tag: "副词", text: "consistently", modifies: "demonstrates" },
          ],
          vocab: [
            { word: "render", meaning: "v. 使成为，使变得" },
            { word: "obsolete", meaning: "adj. 过时的，淘汰的" },
            { word: "consistently", meaning: "adv. 持续地，一贯地" },
            { word: "civic", meaning: "adj. 公民的，市民的" },
            { word: "attainment", meaning: "n. 成就，达到" },
          ],
        },
      },
      {
        text: "Furthermore, the digital divide remains a significant concern: millions of citizens lack reliable internet access at home, making public libraries an essential bridge to online resources, government services, and employment opportunities.",
        breakdown: {
          translation: "此外，数字鸿沟仍然是一个重大问题：数百万公民在家中缺乏可靠的互联网接入，使公共图书馆成为连接在线资源、政府服务和就业机会的重要桥梁。",
          trunk: "The digital divide remains a concern: making libraries a bridge.",
          clauses: [
            { tag: "主句", text: "the digital divide remains a significant concern" },
            { tag: "解释说明", text: "millions of citizens lack reliable internet access at home" },
            { tag: "结果状语", text: "making public libraries an essential bridge to online resources, government services, and employment opportunities" },
          ],
          modifiers: [
            { tag: "副词", text: "Furthermore", modifies: "整句过渡" },
            { tag: "形容词", text: "reliable", modifies: "internet access" },
            { tag: "形容词", text: "essential", modifies: "bridge" },
          ],
          vocab: [
            { word: "divide", meaning: "n. 鸿沟，分歧" },
            { word: "significant", meaning: "adj. 重大的，显著的" },
            { word: "reliable", meaning: "adj. 可靠的" },
            { word: "essential", meaning: "adj. 必不可少的" },
          ],
        },
      },
      {
        text: "As technology continues to evolve, libraries must adapt their services while preserving their fundamental mission of providing equitable access to knowledge for all members of society.",
        breakdown: {
          translation: "随着技术不断发展，图书馆必须调整其服务，同时保持其为社会所有成员提供平等知识获取的基本使命。",
          trunk: "Libraries must adapt their services while preserving their mission.",
          clauses: [
            { tag: "时间状语从句", text: "As technology continues to evolve" },
            { tag: "主句", text: "libraries must adapt their services" },
            { tag: "让步状语", text: "while preserving their fundamental mission of providing equitable access to knowledge for all members of society" },
          ],
          modifiers: [
            { tag: "形容词", text: "fundamental", modifies: "mission" },
            { tag: "形容词", text: "equitable", modifies: "access" },
          ],
          vocab: [
            { word: "evolve", meaning: "v. 进化，发展" },
            { word: "preserve", meaning: "v. 保持，维护" },
            { word: "fundamental", meaning: "adj. 基本的，根本的" },
            { word: "equitable", meaning: "adj. 公平的，公正的" },
          ],
        },
      },
    ],
    questions: [
      { id: 21, stem: "According to the passage, public libraries today primarily function as ___.", options: [
        { letter: "A", text: "storage facilities for physical books" },
        { letter: "B", text: "community centers with diverse digital services" },
        { letter: "C", text: "government administrative offices" },
        { letter: "D", text: "commercial internet cafes" },
      ], answer: "B" },
      { id: 22, stem: 'The word "obsolete" (Para. 1) is closest in meaning to ___.', options: [
        { letter: "A", text: "innovative" },
        { letter: "B", text: "outdated" },
        { letter: "C", text: "essential" },
        { letter: "D", text: "expensive" },
      ], answer: "B" },
      { id: 23, stem: "Research cited in the passage suggests that well-funded libraries ___.", options: [
        { letter: "A", text: "reduce community spending" },
        { letter: "B", text: "replace traditional schooling" },
        { letter: "C", text: "boost civic participation and education" },
        { letter: "D", text: "decrease internet usage among citizens" },
      ], answer: "C" },
      { id: 24, stem: 'The "digital divide" mentioned in the passage refers to ___.', options: [
        { letter: "A", text: "the gap between print and digital media" },
        { letter: "B", text: "unequal access to digital technology and internet" },
        { letter: "C", text: "the difference between library types" },
        { letter: "D", text: "conflicts between librarians and technology" },
      ], answer: "B" },
      { id: 25, stem: "The author's attitude toward the future of libraries can be described as ___.", options: [
        { letter: "A", text: "pessimistic and doubtful" },
        { letter: "B", text: "cautiously optimistic" },
        { letter: "C", text: "indifferent" },
        { letter: "D", text: "hostile" },
      ], answer: "B" },
    ],
  },
  {
    id: 2,
    title: "Text 2",
    heading: "Artificial Intelligence and Creative Expression",
    sentences: [
      {
        text: "The rapid advancement of artificial intelligence has sparked intense debate about the future of creative expression and the role of human artists in an increasingly automated world.",
        breakdown: {
          translation: "人工智能的快速发展引发了关于创意表达未来以及人类艺术家在日益自动化世界中角色的激烈辩论。",
          trunk: "The advancement has sparked debate.",
          clauses: [
            { tag: "主语", text: "The rapid advancement of artificial intelligence" },
            { tag: "谓语", text: "has sparked" },
            { tag: "宾语", text: "intense debate about the future of creative expression and the role of human artists in an increasingly automated world" },
          ],
          modifiers: [
            { tag: "形容词", text: "rapid", modifies: "advancement" },
            { tag: "形容词", text: "intense", modifies: "debate" },
            { tag: "副词", text: "increasingly", modifies: "automated" },
          ],
          vocab: [
            { word: "advancement", meaning: "n. 进步，发展" },
            { word: "spark", meaning: "v. 引发，触发" },
            { word: "intense", meaning: "adj. 激烈的，强烈的" },
            { word: "automated", meaning: "adj. 自动化的" },
          ],
        },
        annotations: [
          { start: 0, end: 6, role: "subject", label: "主语" },
          { start: 6, end: 8, role: "predicate", label: "谓语" },
          { start: 8, end: 23, role: "object", label: "宾语" },
          { start: 17, end: 23, role: "modifier", label: "介词短语" },
        ],
      },
      {
        text: "Proponents of AI-generated art argue that these tools democratize creativity, enabling individuals without formal training to produce visually stunning and emotionally resonant works.",
        breakdown: {
          translation: "AI生成艺术的支持者认为，这些工具使创造力民主化，让没有受过正式培训的个人也能创作出视觉上令人惊叹、情感上引起共鸣的作品。",
          trunk: "Proponents argue that tools democratize creativity.",
          clauses: [
            { tag: "主语", text: "Proponents of AI-generated art" },
            { tag: "谓语", text: "argue" },
            { tag: "宾语从句", text: "that these tools democratize creativity" },
            { tag: "现在分词状语", text: "enabling individuals without formal training to produce visually stunning and emotionally resonant works" },
          ],
          modifiers: [
            { tag: "介词短语", text: "without formal training", modifies: "individuals" },
            { tag: "副词", text: "visually", modifies: "stunning" },
          ],
          vocab: [
            { word: "proponent", meaning: "n. 支持者，倡导者" },
            { word: "democratize", meaning: "v. 使民主化" },
            { word: "resonant", meaning: "adj. 引起共鸣的" },
          ],
        },
      },
      {
        text: "Opponents contend that true creativity requires human experience, emotional depth, and cultural context that algorithms cannot replicate, and that reliance on AI tools may diminish the value of artistic skill and originality.",
        breakdown: {
          translation: "反对者主张，真正的创造力需要人类经验、情感深度和文化背景，这些都是算法无法复制的，而且依赖AI工具可能会削弱艺术技能和原创性的价值。",
          trunk: "Opponents contend that creativity requires experience and that reliance may diminish value.",
          clauses: [
            { tag: "主语", text: "Opponents" },
            { tag: "谓语", text: "contend" },
            { tag: "宾语从句1", text: "that true creativity requires human experience, emotional depth, and cultural context" },
            { tag: "定语从句", text: "that algorithms cannot replicate" },
            { tag: "宾语从句2", text: "that reliance on AI tools may diminish the value of artistic skill and originality" },
          ],
          modifiers: [
            { tag: "形容词", text: "true", modifies: "creativity" },
            { tag: "形容词", text: "meaningful", modifies: "expression" },
          ],
          vocab: [
            { word: "opponent", meaning: "n. 反对者，对手" },
            { word: "contend", meaning: "v. 主张，争辩" },
            { word: "context", meaning: "n. 背景，语境" },
            { word: "inform", meaning: "v. 赋予特征，影响" },
          ],
        },
      },
      {
        text: "A balanced perspective suggests that AI will likely augment rather than replace human creativity, serving as a powerful collaborator that handles routine tasks while freeing artists to focus on innovation and emotional storytelling.",
        breakdown: {
          translation: "一种平衡的观点认为，AI可能会增强而非取代人类的创造力，作为一个强大的协作者处理常规任务，同时让艺术家能够专注于创新和情感叙事。",
          trunk: "A perspective suggests that AI will augment rather than replace human creativity.",
          clauses: [
            { tag: "主语", text: "A balanced perspective" },
            { tag: "谓语", text: "suggests" },
            { tag: "宾语从句", text: "that AI will likely augment rather than replace human creativity" },
            { tag: "现在分词状语", text: "serving as a powerful collaborator" },
            { tag: "定语从句", text: "that handles routine tasks" },
            { tag: "现在分词状语", text: "while freeing artists to focus on innovation and emotional storytelling" },
          ],
          modifiers: [
            { tag: "形容词", text: "balanced", modifies: "perspective" },
            { tag: "副词", text: "likely", modifies: "augment" },
          ],
          vocab: [
            { word: "augment", meaning: "v. 增强，扩大" },
            { word: "collaborator", meaning: "n. 合作者" },
            { word: "innovation", meaning: "n. 创新" },
            { word: "storytelling", meaning: "n. 叙事，讲故事" },
          ],
        },
      },
    ],
    questions: [
      { id: 26, stem: "Proponents believe AI tools in creative fields mainly ___.", options: [
        { letter: "A", text: "eliminate the need for human artists" },
        { letter: "B", text: "make creative production accessible to more people" },
        { letter: "C", text: "increase the cost of artistic work" },
        { letter: "D", text: "restrict creativity to trained professionals" },
      ], answer: "B" },
      { id: 27, stem: "Opponents of AI-generated art emphasize the importance of ___.", options: [
        { letter: "A", text: "technical precision and speed" },
        { letter: "B", text: "emotional authenticity and cultural understanding" },
        { letter: "C", text: "lower production costs" },
        { letter: "D", text: "automated routine tasks" },
      ], answer: "B" },
      { id: 28, stem: 'The word "augment" in the last paragraph most likely means ___.', options: [
        { letter: "A", text: "diminish" },
        { letter: "B", text: "replace" },
        { letter: "C", text: "enhance" },
        { letter: "D", text: "complicate" },
      ], answer: "C" },
      { id: 29, stem: "According to the passage, AI is most likely to help artists by ___.", options: [
        { letter: "A", text: "completely taking over creative processes" },
        { letter: "B", text: "handling repetitive tasks so artists can innovate" },
        { letter: "C", text: "reducing the quality of artistic output" },
        { letter: "D", text: "eliminating the need for storytelling" },
      ], answer: "B" },
      { id: 30, stem: "The overall tone of the passage is best described as ___.", options: [
        { letter: "A", text: "alarmist about AI replacing humans" },
        { letter: "B", text: "celebratory of AI without reservation" },
        { letter: "C", text: "analytical with balanced viewpoints" },
        { letter: "D", text: "dismissively skeptical of AI capabilities" },
      ], answer: "C" },
    ],
  },
]

export const DICTIONARY: Record<string, DictEntry> = {
  era: { phonetic: "/\u026a\u0259r\u0259/", meaning: "n. \u65f6\u4ee3\uff0c\u7eaa\u5143", example: "We are living in the digital era." },
  dominate: { phonetic: "/\u02c8d\u0252m\u026ane\u026at/", meaning: "v. \u652f\u914d\uff0c\u4e3b\u5bfc", example: "Technology dominates modern life." },
  profound: { phonetic: "/pr\u0259\u02c8fa\u028and/", meaning: "adj. \u6df1\u523b\u7684\uff0c\u610f\u4e49\u6df1\u8fdc\u7684", example: "The book had a profound impact on me." },
  transformation: { phonetic: "/\u02cctr\u00e6nsf\u0259\u02c8me\u026an/", meaning: "n. \u53d8\u9769\uff0c\u8f6c\u53d8", example: "The city underwent a transformation." },
  regard: { phonetic: "/r\u026a\u02c8\u0251\u02d0d/", meaning: "v. \u770b\u5f85\uff0c\u8ba4\u4e3a", example: "She is regarded as an expert." },
  repository: { phonetic: "/r\u026a\u02c8p\u0252z\u026atri/", meaning: "n. \u4ed3\u5e93\uff0c\u50a8\u5b58\u5e93", example: "The archive is a repository of historical documents." },
  vibrant: { phonetic: "/\u02c8va\u026abr\u0259nt/", meaning: "adj. \u5145\u6ee1\u6d3b\u529b\u7684", example: "The city has a vibrant cultural scene." },
  literacy: { phonetic: "/\u02c8l\u026at\u0259r\u0259si/", meaning: "n. \u8bfb\u5199\u80fd\u529b\uff0c\u7d20\u517b", example: "Digital literacy is essential today." },
  collaborative: { phonetic: "/k\u0259\u02c8l\u00e6b\u0259r\u0259t\u026av/", meaning: "adj. \u5408\u4f5c\u7684\uff0c\u534f\u4f5c\u7684", example: "This is a collaborative project." },
  render: { phonetic: "/\u02c8rend\u0259/", meaning: "v. \u4f7f\u6210\u4e3a\uff0c\u4f7f\u53d8\u5f97", example: "The accident rendered him unconscious." },
  obsolete: { phonetic: "/\u02c8\u0252bs\u0259li\u02d0t/", meaning: "adj. \u8fc7\u65f6\u7684\uff0c\u6dd8\u6c70\u7684", example: "Floppy disks are now obsolete." },
  consistently: { phonetic: "/k\u0259n\u02c8s\u026ast\u0259ntli/", meaning: "adv. \u6301\u7eed\u5730\uff0c\u4e00\u8d2f\u5730", example: "She consistently performs well." },
  civic: { phonetic: "/\u02c8s\u026av\u026ak/", meaning: "adj. \u516c\u6c11\u7684\uff0c\u5e02\u6c11\u7684", example: "Civic duty is important in a democracy." },
  attainment: { phonetic: "/\u0259\u02c8te\u026anm\u0259nt/", meaning: "n. \u6210\u5c31\uff0c\u8fbe\u5230", example: "Educational attainment varies widely." },
  divide: { phonetic: "/d\u026a\u02c8va\u026ad/", meaning: "n. \u9e3f\u6c9f\uff0c\u5206\u6b67; v. \u5206\u5f00", example: "The digital divide is a serious issue." },
  significant: { phonetic: "/s\u026a\u0261\u02c8n\u026af\u026ak\u0259nt/", meaning: "adj. \u91cd\u5927\u7684\uff0c\u663e\u8457\u7684", example: "This is a significant achievement." },
  reliable: { phonetic: "/r\u026a\u02c8la\u026a\u0259bl/", meaning: "adj. \u53ef\u9760\u7684", example: "We need a reliable source of information." },
  essential: { phonetic: "/\u026a\u02c8sen\u0283l/", meaning: "adj. \u5fc5\u4e0d\u53ef\u5c11\u7684", example: "Water is essential for life." },
  evolve: { phonetic: "/\u026a\u02c8v\u0252lv/", meaning: "v. \u8fdb\u5316\uff0c\u53d1\u5c55", example: "Species evolve over time." },
  preserve: { phonetic: "/pr\u026a\u02c8z\u0259\u02d0v/", meaning: "v. \u4fdd\u6301\uff0c\u7ef4\u62a4", example: "We must preserve our heritage." },
  fundamental: { phonetic: "/\u02ccf\u0252nd\u0259\u02c8mentl/", meaning: "adj. \u57fa\u672c\u7684\uff0c\u6839\u672c\u7684", example: "This is a fundamental principle." },
  equitable: { phonetic: "/\u02c8ekw\u026at\u0259bl/", meaning: "adj. \u516c\u5e73\u7684\uff0c\u516c\u6b63\u7684", example: "We need an equitable solution." },
  advancement: { phonetic: "/\u0259d\u02c8v\u0251\u02d0nsm\u0259nt/", meaning: "n. \u8fdb\u6b65\uff0c\u53d1\u5c55", example: "Technological advancement is rapid." },
  spark: { phonetic: "/sp\u0251\u02d0k/", meaning: "v. \u5f15\u53d1\uff0c\u89e6\u53d1", example: "The speech sparked a debate." },
  intense: { phonetic: "/\u026an\u02c8tens/", meaning: "adj. \u6fc0\u70c8\u7684\uff0c\u5f3a\u70c8\u7684", example: "The heat was intense." },
  automated: { phonetic: "/\u0254\u02d0t\u0259me\u026at\u026ad/", meaning: "adj. \u81ea\u52a8\u5316\u7684", example: "The factory is fully automated." },
  proponent: { phonetic: "/pr\u0259\u02c8p\u0259un\u0259nt/", meaning: "n. \u652f\u6301\u8005\uff0c\u5021\u5bfc\u8005", example: "She is a proponent of reform." },
  democratize: { phonetic: "/d\u026a\u02c8m\u0252kr\u0259ta\u026az/", meaning: "v. \u4f7f\u6c11\u4e3b\u5316", example: "The internet helps democratize information." },
  resonant: { phonetic: "/\u02c8rez\u0259n\u0259nt/", meaning: "adj. \u5f15\u8d77\u5171\u9e23\u7684", example: "The music was deeply resonant." },
  opponent: { phonetic: "/\u0259\u02c8p\u0259un\u0259nt/", meaning: "n. \u53cd\u5bf9\u8005\uff0c\u5bf9\u624b", example: "He debated his opponent vigorously." },
  contend: { phonetic: "/k\u0259n\u02c8tend/", meaning: "v. \u4e3b\u5f20\uff0c\u4e89\u8fa9", example: "She contends that the plan is flawed." },
  context: { phonetic: "/\u02c8k\u0252ntekst/", meaning: "n. \u80cc\u666f\uff0c\u8bed\u5883", example: "Context is important for understanding." },
  augment: { phonetic: "/\u0254\u02d1\u0261\u02c8ment/", meaning: "v. \u589e\u5f3a\uff0c\u6269\u5927", example: "She augmented her income with freelance work." },
  collaborator: { phonetic: "/k\u0259\u02c8l\u00e6b\u0259re\u026at\u0259/", meaning: "n. \u5408\u4f5c\u8005", example: "They are collaborators on this project." },
  innovation: { phonetic: "/\u02cc\u026an\u0259\u02c8ve\u026an/", meaning: "n. \u521b\u65b0", example: "Innovation drives progress." },
  storytelling: { phonetic: "/\u02c8st\u0254\u02d0rite\u026al\u026a\u014b/", meaning: "n. \u53d9\u4e8b\uff0c\u8bb2\u6545\u4e8b", example: "Storytelling is an ancient art." },
}
