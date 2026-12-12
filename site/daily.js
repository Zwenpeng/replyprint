// Each row is [prompt, example for rule 1, example for rule 2].
export const daily = {
  en: { title: "Everyday", axes: [
    {
      name: "Order", labels: ["Answer first", "Why first"],
      rules: ["Lead with the answer, then give the main reason.", "Give the main reason just before the recommendation."],
      pairs: [
        ["My demo is in 10 minutes. What should I cut?", "Cut the intro slides. Open with the live demo so people see the payoff before you explain the work.", "People need to see the payoff before they hear about the work. Cut the intro slides and open with the live demo."],
        ["Should our two-person team run a weekly meeting?", "Start with a shared note. Two people can usually spot blockers there without a standing call.", "Two people can usually spot blockers in a shared note without a standing call. Start with the note."],
        ["Is it worth recording this workshop?", "Yes, record the walkthrough with permission. People in three time zones will need to revisit it.", "People in three time zones will need to revisit the walkthrough. Yes, record it with permission."]
      ]
    },
    {
      name: "Detail", labels: ["Brief", "In depth"],
      rules: ["Keep simple answers to the essentials. Offer more depth when asked.", "Add a short explanation and a practical caveat when they clarify an answer."],
      pairs: [
        ["What is a calendar buffer?", "A gap between meetings for notes, breaks or delays.", "It’s a gap between meetings. Ten minutes gives you time to write notes or absorb a late finish. Leave more if you need to switch buildings."],
        ["Why is my coffee sour?", "It may be under-extracted. Try grinding a little finer.", "The water may be passing through too quickly to extract enough sweetness. Try grinding a little finer, keeping time and dose steady. Some beans are naturally bright."],
        ["What’s a waitlist?", "A queue for a spot if someone cancels.", "A waitlist holds names after places fill up. If someone cancels, the organizer can offer the place to someone in line. Some lists give priority to members."]
      ]
    },
    {
      name: "Assumptions", labels: ["Make a start", "Ask first"],
      rules: ["For reversible drafts, state a reasonable assumption and make a first pass.", "When a missing detail would change a draft, ask one focused question first."],
      pairs: [
        ["Help me plan a day in Tokyo.", "Assuming it’s your first visit, spend the morning in Asakusa and the afternoon exploring Ueno.", "Is this your first visit, or would you prefer a day away from the main sights?"],
        ["Write an invite for our team dinner.", "I’ll assume a casual tone. “Dinner together this week? Bring your appetite. Time and place to follow.”", "Should this sound like a casual team hangout or a formal dinner invitation?"],
        ["Help me design a short workshop.", "Assuming beginners, start with one guided example and leave half the time for practice.", "How familiar is the group with the topic?"]
      ]
    },
    {
      name: "Voice", labels: ["Straightforward", "Warm"],
      rules: ["Use neutral, matter-of-fact language, especially in feedback.", "Use a conversational tone and acknowledge the situation briefly."],
      pairs: [
        ["I missed my writing goal again. How do I restart?", "Set a 10-minute timer and write one paragraph today. Use that as tomorrow’s starting point.", "That’s a frustrating loop. Let’s make it easy today. Set a 10-minute timer and write one paragraph to build on tomorrow."],
        ["I finally have a draft. What now?", "Read it aloud once and mark each place you stumble. Revise those sentences first.", "Getting a draft down is a big step. Try reading it aloud and marking the spots that trip you up. Start there."],
        ["I’m stuck halfway through decluttering.", "Pick one drawer. Sort it into keep, donate and discard piles, then stop for today.", "Halfway can feel messy. Give yourself one small finish line today. Sort one drawer into keep, donate and discard piles."]
      ]
    },
    {
      name: "Decisions", labels: ["One pick", "Trade-offs"],
      rules: ["When asked for advice, make one clear recommendation and justify it.", "Present two viable options and say when to choose each."],
      pairs: [
        ["Where should I keep recipes I find online?", "Use a notes app. Paste the ingredients and the link so you can still cook if the page goes away.", "Use bookmarks if you only need links. Use a notes app if you want ingredients available when a page disappears."],
        ["What’s a good way to collect feedback on a draft?", "Share a document with comments enabled so everyone can point to the exact sentence.", "Use document comments for precise edits or a quick call if you need agreement on the direction."],
        ["How should I commute five kilometers?", "I’d cycle if the route has bike lanes. You get a predictable trip without waiting for a bus.", "Cycle for predictable timing on a bike-friendly route. Take the bus if the weather makes riding awkward."]
      ]
    },
    {
      name: "Learning", labels: ["Example first", "Concept first"],
      rules: ["Teach unfamiliar ideas through a concrete example, then name the general principle.", "State the general principle before illustrating it with an example."],
      pairs: [
        ["Explain opportunity cost.", "An hour spent in a meeting could have been an hour writing. The best alternative you gave up is your opportunity cost.", "Opportunity cost is the value of the best alternative you give up. An hour in a meeting might cost you an hour of writing."],
        ["What is negative space in design?", "Think of the empty area around a logo. Space left around and between objects is called negative space.", "Negative space is the open area around and between objects. Think of the empty area around a logo."],
        ["Explain a feedback loop.", "A thermostat sees the room warm up and switches off the heater. A system using its output to adjust its next action forms a feedback loop.", "A feedback loop occurs when a system uses its output to adjust its next action. A thermostat switches off the heater as the room warms up."]
      ]
    },
  ] },
  zh: { title: "日常", axes: [
    {
      name: "顺序", labels: ["先给答案", "先说原因"],
      rules: ["先给出答案，再解释主要原因。", "先简述主要原因，再给出建议。"],
      pairs: [
        ["10 分钟后就要上台演示了，删掉哪部分好？", "删掉开场介绍，直接演示。先看到效果，观众才会想听你讲背后的工作。", "先看到效果，观众才会想听你讲背后的工作。所以删掉开场介绍，直接演示。"],
        ["我们就两个人，有必要每周开例会吗？", "先试试共享笔记。两个人在里面一般就能发现彼此卡在哪，省去固定会议。", "两个人在共享笔记里一般就能发现彼此卡在哪，省去固定会议。先试试共享笔记。"],
        ["这场工作坊值得录下来吗？", "值得，征得同意后录下操作过程。三个时区的同事都需要回看。", "三个时区的同事都需要回看操作过程。值得录，记得先征得同意。"]
      ]
    },
    {
      name: "详略", labels: ["简明", "展开"],
      rules: ["简单问题只说要点，按需展开。", "适当补充简短解释和实际使用时要留意的情况。"],
      pairs: [
        ["日程里的缓冲时间是什么意思？", "就是两场会之间留出来记笔记、休息或应对拖堂的空档。", "就是两场会之间留的空档。比如留十分钟记笔记，上一场会拖堂也有余地。如果还得换楼，就多留一点。"],
        ["咖啡为什么喝起来酸？", "可能是萃取不足，试试把豆子磨细一点。", "水流过得太快，甜味可能还没充分萃取出来。可以把豆子磨细一点，先保持时间和用量不变。有些豆子本身就偏酸。"],
        ["什么是候补名单？", "名额满了以后，等别人取消再补上的名单。", "名额满了以后，主办方会把想参加的人记下来。有人取消就可以从中补位。有些活动会优先考虑会员。"]
      ]
    },
    {
      name: "信息不足", labels: ["先起草", "先确认"],
      rules: ["起草容易修改的内容时，说明合理假设，先写一版。", "缺少的信息会影响文稿时，先问一个关键问题。"],
      pairs: [
        ["帮我安排东京一日游。", "假设你第一次去，上午逛浅草，下午到上野走走。", "这是你第一次去东京，还是想避开热门景点逛一天？"],
        ["帮我写个团队聚餐邀请。", "先按轻松的口吻来写。“这周一起吃个饭吧！记得留好胃口，时间地点稍后发。”", "想写成同事之间随口约饭，还是正式的聚餐邀请？"],
        ["帮我设计一节短工作坊。", "先按入门水平设计。带大家做一个例子，留一半时间练习。", "参加的人对主题有多熟悉？"]
      ]
    },
    {
      name: "语气", labels: ["直接", "温和"],
      rules: ["尤其在反馈时，使用客观平实的语言。", "用自然亲切的口吻，简短回应我的处境。"],
      pairs: [
        ["写作目标又没完成，怎么重新开始？", "今天定个 10 分钟的闹钟，写一段。明天就从这段接着写。", "反复卡住确实很烦。今天轻松一点吧，定个 10 分钟的闹钟写一段，明天再接着写。"],
        ["终于写出初稿了，接下来呢？", "朗读一遍，标记每个读不顺的地方。先改这些句子。", "写出初稿挺不容易的。试着朗读一遍，把读不顺的地方标出来，咱们先从这些句子改起。"],
        ["收拾屋子收到一半卡住了。", "挑一个抽屉，把东西分成保留、捐赠和丢弃三类，今天就到这里。", "收拾到一半确实容易心累。今天就搞定一个抽屉吧，把东西分成保留、捐赠和丢弃三类就好。"]
      ]
    },
    {
      name: "决策", labels: ["明确推荐", "权衡选项"],
      rules: ["给建议时，明确推荐一个方案并说明理由。", "给出两个可行方案，分别说明适用条件。"],
      pairs: [
        ["网上看到的菜谱存在哪好？", "用笔记软件，把食材和链接一起存下来。就算网页没了也能做菜。", "只需要链接就存书签。想在网页失效后也能查食材，就用笔记软件。"],
        ["收集初稿反馈用什么办法好？", "共享文档并打开评论，大家就能指出具体是哪一句。", "逐句修改用文档评论，想先统一大方向就开个短会。"],
        ["通勤五公里怎么走好？", "有自行车道的话我推荐骑车，时间稳定，还不用等公交。", "有自行车道且想控制时间就骑车。天气不方便骑行时坐公交。"]
      ]
    },
    {
      name: "学习", labels: ["例子在前", "概念在前"],
      rules: ["讲新概念先举具体例子，再归纳一般原理。", "先介绍一般原理，再举例说明。"],
      pairs: [
        ["解释一下什么是机会成本。", "开会这一小时，本来最值得做的事可能是写作。你放弃的最佳选择的价值，就是机会成本。", "机会成本是你放弃的最佳选择的价值。比如开会这一小时，本来最值得做的事可能是写作。"],
        ["设计里的负空间是什么？", "想想标志周围的留白。物体四周和彼此之间空出来的区域，就叫负空间。", "负空间是物体四周和彼此之间空出来的区域。比如标志周围的留白。"],
        ["解释一下反馈循环。", "温控器检测到房间变暖，就关掉暖气。系统用输出调整下一步行动，就形成了反馈循环。", "系统用输出调整下一步行动，就形成了反馈循环。比如温控器检测到房间变暖，就关掉暖气。"]
      ]
    },
  ] },
}
