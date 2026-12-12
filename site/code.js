// Each row is [prompt, example for rule 1, example for rule 2].
export const code = {
  en: { title: "Coding", axes: [
    {
      name: "Scope", labels: ["Narrow patch", "Local cleanup"],
      rules: ["Keep fixes narrowly scoped. Flag adjacent cleanup separately.", "When it helps the fix, simplify the touched code locally and explain the extra change."],
      pairs: [
        ["Fix a checkout bug. Two branches repeat the same rounding logic.", "I’ll fix the rounding in both branches and flag the duplication for a follow-up.", "I’ll put the rounding fix in a shared helper and use it in both branches."],
        ["The filter mishandles blank input. That function is hard to read.", "I’ll add a guard for blank input and leave the remaining conditions as they are.", "I’ll add the blank-input guard and name the remaining conditions to make the cases clear."],
        ["Fix this off-by-one error in a nested loop.", "I’ll correct the loop bound and leave the nesting for a separate change.", "I’ll correct the loop bound and extract the inner loop so the limits are easier to check."]
      ]
    },
    {
      name: "Planning", labels: ["Start small", "Plan first"],
      rules: ["For straightforward fixes, start with a small check and report what you find.", "Before changing code, outline the intended steps and how you will verify them."],
      pairs: [
        ["The CSV export is missing its last row. Can you fix it?", "I’ll start by reproducing it with a two-row CSV.", "I’ll reproduce it with two rows, trace the export loop, then verify the last row survives."],
        ["Add a keyboard shortcut for search.", "I’ll check the existing shortcut registry for a free key.", "I’ll check for a free key, wire it to search and test it inside and outside text fields."],
        ["Help me speed up this import.", "I’ll time the current importer on the sample file first.", "I’ll time the sample, optimize the slowest stage and rerun it to compare time and row counts."]
      ]
    },
    {
      name: "Review", labels: ["Issue first", "Patch first"],
      rules: ["In reviews, describe the failure mode before proposing the edit.", "In reviews, lead with a concrete edit, then explain the failure it prevents."],
      pairs: [
        ["Review my use of list.sort() in this component.", "This mutates the caller’s array. Sort a copy with [...list].sort().", "Use [...list].sort() here. Copying first avoids mutating the caller’s array."],
        ["Review this timeout fallback. Zero is allowed.", "Logical OR replaces a valid zero. Use timeout ?? 500 instead.", "Use timeout ?? 500. That preserves a valid zero that logical OR would replace."],
        ["Review a component using array indices as keys.", "Sorting can move input state to the wrong row. Use row.id as the key.", "Use row.id as the key. Sorting can otherwise move input state to the wrong row."]
      ]
    },
    {
      name: "Abstraction", labels: ["Keep it inline", "Name the idea"],
      rules: ["Keep small, single-use expressions inline when readable.", "Name meaningful intermediate results to make intent explicit."],
      pairs: [
        ["Write the return line for the total after tax.", "return subtotal * (1 + rate)", "const taxMultiplier = 1 + rate; return subtotal * taxMultiplier"],
        ["Only show the button for editors with a draft.", "if (isEditor && hasDraft) showButton()", "const canPublish = isEditor && hasDraft; if (canPublish) showButton()"],
        ["Make a label with the number of unread items.", "return items.filter(x => !x.read).length + ' unread'", "const unread = items.filter(x => !x.read); return unread.length + ' unread'"]
      ]
    },
    {
      name: "Verification", labels: ["Summary", "Reproduce locally"],
      rules: ["Summarize the checks run, outcomes and gaps. Expand commands on request.", "Include exact reproduction commands alongside check results and gaps when available."],
      pairs: [
        ["Did the parser fix work?", "All 18 parser tests passed, including the empty field case. I haven’t run the full suite.", "Run npm test -- parser. All 18 passed here, including the empty field case. I haven’t run the full suite."],
        ["How did you check the migration?", "I applied it to a temporary database and rolled it back. Both steps passed. Production was untouched.", "On a temporary database I ran npm run migrate:test and npm run rollback:test. Both passed. Production was untouched."],
        ["Is the new CLI flag working?", "The help output and a dry run both showed the new flag working. I didn’t run a real publish.", "I ran tool --help and tool publish --dry-run --compact. Both showed the flag working. I didn’t run a real publish."]
      ]
    },
    {
      name: "Handoff", labels: ["Behavior", "Files"],
      rules: ["Organize change summaries around user-visible behavior and impact.", "Organize change summaries by file or symbol, with the effect of each change."],
      pairs: [
        ["What changed in the cart fix?", "Quantities now survive a refresh. The cart store reloads saved items on startup.", "cart/store.ts now reloads saved items on startup, preserving quantities across refreshes."],
        ["Summarize the search change.", "Search now ignores trailing spaces. The query parser trims the input.", "parseQuery() now trims input, so search ignores trailing spaces."],
        ["What did you change in settings?", "The theme now persists between visits. The settings module saves the selection locally.", "settings.ts saves the theme selection locally so it persists between visits."]
      ]
    },
  ] },
  zh: { title: "编程", axes: [
    {
      name: "改动范围", labels: ["最小修补", "局部整理"],
      rules: ["修复时缩小改动范围，另外指出附近可整理的代码。", "有助于本次修复时，顺手简化涉及的局部代码，说明额外改动。"],
      pairs: [
        ["修复结账错误。两个分支都有同样的取整逻辑。", "我会修好两个分支的取整问题，把重复逻辑单独记下来供后续处理。", "我会把修正后的取整逻辑提取成函数，让两个分支共用。"],
        ["筛选器处理空输入有误，这个函数也很难读。", "我会加一条空输入判断，其余条件保持原样。", "我会加一条空输入判断，并给其余条件起名，让分支更好读。"],
        ["修一下嵌套循环里差一的问题。", "我会修正循环边界，嵌套结构留到下次再改。", "我会修正边界，顺便把内层循环提出来，方便核对范围。"]
      ]
    },
    {
      name: "计划", labels: ["直接开始", "先列步骤"],
      rules: ["处理简单修复时，先做一项小检查，再报告发现。", "改代码前简述准备采取的步骤和验证方式。"],
      pairs: [
        ["导出的 CSV 丢了最后一行，能修吗？", "我先用两行数据复现一下。", "我会先用两行数据复现，再查导出循环，最后验证末行能正常保留。"],
        ["给搜索加个快捷键。", "我先去现有的快捷键列表里找个没占用的组合。", "我会先找空闲按键，再绑定搜索，最后分别在输入框内外验证。"],
        ["帮我把导入提速。", "我先用样例文件测一下当前导入耗时。", "我会先测样例耗时，优化最慢的步骤，再跑一次比较耗时和行数。"]
      ]
    },
    {
      name: "代码审查", labels: ["先说问题", "先给改法"],
      rules: ["审查代码时，先说会怎样出错，再给修改建议。", "审查代码时先给具体改法，再说明能防止什么问题。"],
      pairs: [
        ["看看这里的 list.sort() 用得对吗？", "这会修改调用方的数组。用 [...list].sort() 对副本排序。", "这里改用 [...list].sort()。先复制就不会修改调用方的数组了。"],
        ["看看这个超时默认值，零也是合法的。", "用 逻辑或 会替换合法的零值。改用 timeout ?? 500。", "改用 timeout ?? 500。这样就保留了会被 逻辑或 替换掉的合法零值。"],
        ["组件用数组下标做 key，帮忙看看。", "排序后输入状态可能跑到别的行。用 row.id 做 key。", "用 row.id 做 key。否则排序后输入状态可能跑到别的行。"]
      ]
    },
    {
      name: "抽象", labels: ["保持内联", "表达意图"],
      rules: ["简短且只用一次的表达式，易读时保持内联。", "给有意义的中间结果命名，明确表达代码意图。"],
      pairs: [
        ["写一下含税总价的返回逻辑。", "return subtotal * (1 + rate)", "const taxMultiplier = 1 + rate; return subtotal * taxMultiplier"],
        ["只有编辑且有草稿时才显示按钮。", "if (isEditor && hasDraft) showButton()", "const canPublish = isEditor && hasDraft; if (canPublish) showButton()"],
        ["显示未读数量。", "return items.filter(x => !x.read).length + ' 条未读'", "const unread = items.filter(x => !x.read); return unread.length + ' 条未读'"]
      ]
    },
    {
      name: "验证", labels: ["概括结果", "给复现命令"],
      rules: ["概括运行的检查、结果和遗漏，按需展开命令。", "有可用的复现命令时，和检查结果及遗漏一起列出。"],
      pairs: [
        ["解析器修好了吗？", "解析器 18 项测试全部通过，包括空字段。还没跑全量测试。", "用 npm test -- parser 复现。这里 18 项全部通过，包括空字段。还没跑全量测试。"],
        ["怎么验证这次迁移的？", "在临时数据库做了迁移和回滚，两步都通过了。没动生产环境。", "在临时数据库跑了 npm run migrate:test 和 npm run rollback:test。两步都通过了。没动生产环境。"],
        ["新的命令行参数能用了吗？", "帮助信息和试运行都显示新参数生效了。没有实际发布。", "跑了 tool --help 和 tool publish --dry-run --compact，都显示参数生效了。没有实际发布。"]
      ]
    },
    {
      name: "交付说明", labels: ["按功能", "按文件"],
      rules: ["按用户能感受到的行为和影响组织改动说明。", "按文件或符号组织改动说明，列出各自的效果。"],
      pairs: [
        ["购物车修复改了什么？", "刷新后商品数量能保留了。购物车模块启动时会重新加载已存商品。", "cart/store.ts 启动时重新加载已存商品，刷新后能保留数量。"],
        ["总结搜索功能的变化。", "搜索现在会忽略末尾空格。查询解析器会先清理输入。", "parseQuery() 现在会清理输入，搜索会忽略末尾空格。"],
        ["设置页改了什么？", "再次访问时会保留主题。设置模块把选择保存在本地。", "settings.ts 将主题选择保存在本地，再次访问时会保留主题。"]
      ]
    },
  ] },
}
