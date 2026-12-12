// Each row is [prompt, example for rule 1, example for rule 2].
export const write = {
  en: { title: "Writing", axes: [
    {
      name: "Opening", labels: ["Start in scene", "State the point"],
      rules: ["Open a piece with a concrete moment before drawing the lesson.", "Lead with the main claim and follow with a concrete illustration."],
      pairs: [
        ["Open a post about meeting overload.", "At 4 pm I finally opened the document I’d planned to finish by noon. Meetings had eaten the day.", "Meetings can swallow an entire workday. At 4 pm I finally opened the document I’d planned to finish by noon."],
        ["Start an essay on quiet public spaces.", "Two cyclists stopped talking as they stepped into the courtyard. A city needs places where quiet comes naturally.", "A city needs places where quiet comes naturally. Two cyclists stopped talking as they stepped into the courtyard."],
        ["Introduce an article on small repairs.", "A drop of oil gave my desk chair another year. A small repair can buy a surprising amount of time.", "A small repair can buy a surprising amount of time. A drop of oil gave my desk chair another year."]
      ]
    },
    {
      name: "Rhythm", labels: ["Short beats", "Flowing"],
      rules: ["Favor short sentences with a single idea each.", "Connect related ideas in flowing sentences with varied clauses."],
      pairs: [
        ["Polish this travel note about arriving by ferry.", "The fog lifted. The island came into view. A bell rang somewhere on shore.", "As the fog lifted, the island came into view and a bell rang somewhere on shore."],
        ["Describe a bakery opening for the day.", "The shutters go up. Warm air spills out. The first customer steps inside.", "As the shutters go up, warm air spills out and the first customer steps inside."],
        ["Write about the end of rehearsals.", "We packed the cables. Jo turned out the lights. For a moment we stood there in silence.", "Once we’d packed the cables and Jo had turned out the lights, we stood there in silence for a moment."]
      ]
    },
    {
      name: "Register", labels: ["Conversational", "Formal"],
      rules: ["Use everyday phrasing and a conversational voice.", "Use a composed, professional register and complete sentences."],
      pairs: [
        ["Invite readers to send feedback.", "What did we miss? Drop us a line by Friday.", "Please send any additional feedback by Friday."],
        ["Announce that the office is moving.", "We’re moving! Come see us on the third floor from Monday.", "Our office will relocate to the third floor on Monday."],
        ["Thank people for testing the app.", "Thanks for taking the app for a spin. Your notes helped us fix the rough edges.", "Thank you for testing the application. Your feedback helped us address several issues."]
      ]
    },
    {
      name: "Imagery", labels: ["Literal", "Figurative"],
      rules: ["Describe observations in literal, concrete terms.", "Use an occasional fresh comparison to make an observation vivid."],
      pairs: [
        ["Describe a slow train on the coast.", "The train moved slowly along the narrow strip between cliffs and sea.", "The train threaded a slow stitch between the cliffs and the sea."],
        ["Describe rain on a skylight.", "Small drops tapped the skylight in an uneven rhythm.", "The rain played an uneven drum solo on the skylight."],
        ["Describe the evening market lights.", "Strings of yellow bulbs stretched across the street above the stalls.", "A low ceiling of yellow stars hung above the stalls."]
      ]
    },
    {
      name: "Editing", labels: ["Clean copy", "Edit notes"],
      rules: ["When polishing text, return the revised copy alone unless asked for notes.", "After revised copy, briefly explain the most consequential edit."],
      pairs: [
        ["Tighten “We are currently in the process of hiring.”", "We’re hiring.", "We’re hiring. — I cut the time markers because the verb already conveys them."],
        ["Improve “A vote will be held by the board on Tuesday.”", "The board will vote on Tuesday.", "The board will vote on Tuesday. — Leading with the board makes the actor clear."],
        ["Simplify “Please utilize the form below.”", "Please use the form below.", "Please use the form below. — “Use” is shorter and carries the same meaning."]
      ]
    },
    {
      name: "Titles", labels: ["Descriptive", "Curiosity"],
      rules: ["Write descriptive titles that name the specific subject and outcome.", "Frame titles around a concrete question the piece answers."],
      pairs: [
        ["Title a post on how a library doubled weekend visits.", "How our library doubled weekend visits", "What brought twice as many readers to the library on weekends?"],
        ["Title an article on debugging a slow checkout.", "Tracing a slow checkout to one query", "Which query was slowing down checkout?"],
        ["Title a guide to keeping herbs alive indoors.", "Keeping kitchen herbs alive indoors", "Why do kitchen herbs wilt indoors, and how can you help?"]
      ]
    },
  ] },
  zh: { title: "写作", axes: [
    {
      name: "开篇", labels: ["场景切入", "观点切入"],
      rules: ["用具体场景开篇，再引出其中的道理。", "开头点明主张，接着举一个具体例子。"],
      pairs: [
        ["给一篇关于会议过多的文章写个开头。", "下午四点，我才打开那份原本中午就该写完的文档。一天都被会议吃掉了。", "会议能吃掉一整天。下午四点，我才打开那份原本中午就该写完的文档。"],
        ["为讨论城市安静空间的随笔起个头。", "两个骑车人刚进院子就停止了交谈。城市需要让人自然安静下来的地方。", "城市需要让人自然安静下来的地方。两个骑车人刚进院子就停止了交谈。"],
        ["给日常小修小补的文章写个引子。", "一滴油让我的椅子又用了整整一年。小修小补延长的使用时间常常出人意料。", "小修小补延长的使用时间常常出人意料。一滴油让我的椅子又用了整整一年。"]
      ]
    },
    {
      name: "节奏", labels: ["短句", "连贯长句"],
      rules: ["倾向使用短句，每句表达一个意思。", "用连贯的句子串起相关想法，灵活调整分句节奏。"],
      pairs: [
        ["润色一段乘船到达的旅行笔记。", "雾散了。小岛露了出来。岸上某处响起了钟声。", "随着雾气散去，小岛逐渐露了出来，岸上某处也响起了钟声。"],
        ["写写面包房早晨开门的样子。", "卷帘门升起。暖气涌了出来。第一位客人走了进去。", "卷帘门缓缓升起，暖气从店里涌出来，第一位客人走了进去。"],
        ["写一段排练结束的情景。", "我们收好线缆。小乔关了灯。大家站在那里，安静了片刻。", "等我们收好线缆、小乔关了灯，大家便站在原地安静了片刻。"]
      ]
    },
    {
      name: "语体", labels: ["口语", "正式"],
      rules: ["使用日常说法和自然的对话口吻。", "使用稳重、专业的语气，保持句子完整。"],
      pairs: [
        ["邀请读者提供反馈。", "还有什么遗漏？周五之前告诉我们吧。", "如有补充意见，请于周五前反馈。"],
        ["通知大家办公室要搬迁。", "我们搬家啦！下周一起请到三楼找我们。", "办公室将于下周一迁至三楼。"],
        ["感谢大家测试应用。", "谢谢大家抽时间试用！多亏你们提意见，我们修了好几个小毛病。", "感谢各位参与应用测试。你们的反馈帮助我们解决了多项问题。"]
      ]
    },
    {
      name: "意象", labels: ["白描", "比喻"],
      rules: ["用具体、直白的语言描述观察到的事物。", "偶尔使用新鲜贴切的比喻，让观察更生动。"],
      pairs: [
        ["描写海边缓慢行驶的列车。", "列车沿着悬崖与海之间的狭长地带缓缓行驶。", "列车像一根走得很慢的针，把悬崖和海缝在一起。"],
        ["写写落在天窗上的雨。", "小雨点敲着天窗，时快时慢。", "雨点在天窗上敲了一段忽快忽慢的鼓独奏。"],
        ["描写夜市灯光。", "一串串黄色灯泡从摊位上方横跨街道。", "摊位上方垂着一片低低的金色星空。"]
      ]
    },
    {
      name: "修订", labels: ["只给成稿", "附修改说明"],
      rules: ["润色时默认只给成稿，需要时再解释。", "润色后，简短说明最重要的一处修改。"],
      pairs: [
        ["精简“我们目前正在进行招聘工作”。", "我们正在招聘。", "我们正在招聘。——“正在”已交代时间，删去重复的“目前”和空泛的“工作”。"],
        ["润色“周二将由理事会进行投票”。", "理事会将在周二投票。", "理事会将在周二投票。——把理事会放在句首，明确谁来投票。"],
        ["精简“敬请使用下方所提供的表格”。", "请使用下表。", "请使用下表。——“下表”已经交代了位置，可以省去“所提供的”。"]
      ]
    },
    {
      name: "标题", labels: ["直述", "设问"],
      rules: ["标题直接点明具体主题和结果。", "用正文能解答的具体问题做标题。"],
      pairs: [
        ["图书馆周末客流翻倍，给经验文章起个标题。", "图书馆让周末客流翻倍的做法", "是什么让图书馆的周末客流翻了一倍？"],
        ["给结账变慢的技术复盘起个标题。", "定位拖慢结账的一条查询", "哪条查询拖慢了结账？"],
        ["给室内香草养护指南起个标题。", "厨房香草的室内养护方法", "厨房香草在室内为什么会蔫，怎么养好？"]
      ]
    },
  ] },
}
