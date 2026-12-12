<div align="center">

# Replyprint

**从两条回答里选出你喜欢的那条，生成一份给 AI 用的指令。**

[**在线体验 →**](https://zwenpeng.github.io/replyprint/?lang=zh) · [单文件离线版](https://github.com/Zwenpeng/replyprint/releases/latest/download/replyprint.html) · [自制题组技能](skills/replyprint-deck/SKILL.md) · [English](README.md)

[![构建与浏览器测试](https://github.com/Zwenpeng/replyprint/actions/workflows/check.yml/badge.svg)](https://github.com/Zwenpeng/replyprint/actions/workflows/check.yml)
[![版本](https://img.shields.io/github/v/release/Zwenpeng/replyprint?color=392ee1)](https://github.com/Zwenpeng/replyprint/releases/latest)
[![许可证](https://img.shields.io/badge/license-MIT-392ee1)](LICENSE)

[![观看 66 秒演示，从选择回答到合并项目指令](site/cover.jpg)](https://zwenpeng.github.io/replyprint/watch.html?lang=zh)

[**在线观看**](https://zwenpeng.github.io/replyprint/watch.html?lang=zh) · [下载 1080p 高清视频](https://github.com/Zwenpeng/replyprint/releases/download/v1.1.0/Replyprint.mp4) · [下载双语字幕](https://github.com/Zwenpeng/replyprint/releases/download/v1.1.0/Replyprint.bilingual.srt)

<sub>普通话 AI 合成旁白 · 中英双语字幕</sub>

<details>
<summary>展开查看静音动图</summary>

[![实际演示，从选择回答到生成规则，再到两个人对比偏好](docs/tour.gif)](https://zwenpeng.github.io/replyprint/?lang=zh)

</details>

</div>

你让 AI 修一个结账错误，它发现两个分支里都有同样的取整逻辑。你希望它怎么做？

> **A**　我会修好两个分支的取整问题，把重复逻辑单独记下来供后续处理。
>
> **B**　我会把修正后的取整逻辑提取成函数，让两个分支共用。

如果在两个不同场景里，你都选了第一种做法，就能得到一条可以写进 `AGENTS.md` 的规则。

> 修复时缩小改动范围，另外指出附近可整理的代码。

Replyprint 把具体选择整理成可修改的回答偏好。打开浏览器就能用，无需注册、API 密钥或模型调用。生成的文字可以交给 ChatGPT、Codex、Claude Code、Gemini CLI 等助手。

## 从一套题开始

| 题组 | 你可以决定什么 |
| --- | --- |
| [日常](https://zwenpeng.github.io/replyprint/?lang=zh&deck=daily) | 先说结果还是原因？信息不足时先问一句，还是先写一稿？ |
| [编程](https://zwenpeng.github.io/replyprint/?lang=zh&deck=code) | 改动范围、计划、审查意见、验证命令和交付说明 |
| [写作](https://zwenpeng.github.io/replyprint/?lang=zh&deck=write) | 开篇、节奏、语体、意象、修订说明和标题 |

1. 点击回答或按 A、B 键，按 S 跳过。每组先做 12 题。同一项偏好只得到一票或双方各一票时，换个场景再问一次，整组最多 18 题。两票一致才生成规则。
2. 完成后展开每项偏好，查看当时选过的回答。可以改选、留空或点击“恢复投票结果”。完成两套及以上内置题组后，还能按场景合并导出。
3. 复制到自定义指令，或下载 `AGENTS.md`、`CLAUDE.md`、`GEMINI.md`。点“编辑与合并”可修改这次的指令，或合并到已有文件。

**试试两人对比。** [和一份示例编程偏好对比](https://zwenpeng.github.io/replyprint/?lang=zh#v1-code-022002)。答完后默认显示“共同规则”，导出文字、偏好卡和新链接都只包含双方一致的选择。切回“个人规则”可查看及导出自己的完整偏好。想和同事一起用，在自己的结果页点击“与朋友对比”，将生成的链接发给对方。

## 保留项目已有的说明

如果项目里已经有 `AGENTS.md`，点击“编辑与合并”，修改指令草稿，再选择已有的 Markdown 文件。核对即将更新的区块和完整文件，下载 `AGENTS.replyprint.md` 副本，确认内容后再用于项目。

- 第一次合并会在末尾新增一段内容，以 `<!-- replyprint:start -->` 和 `<!-- replyprint:end -->` 为界。下次载入合并后的文件，只替换标记内的内容。若在这段中手工改过文字，请先检查旧区块。
- 支持最大 1 MiB 的 UTF-8 Markdown 文件。两个标记各占一行。遇到标记重复、残缺、位置异常或代码块未闭合时会停止合并。没有标记的旧规则会保留，请留意重复或矛盾。
- 编辑只影响本次导出。“复制草稿”只复制指令，选择文件后下载的副本包含合并结果。关闭弹窗会清除草稿和读入的文件内容。

## 用自己的工作场景出题

点“自制题组”，选择“填入示例”即可试用。也可以导入[科研笔记样例](skills/replyprint-deck/example.json)。

如果在编程助手中打开了这个仓库，可以直接发送下面这段话，也可以把整个 `skills/replyprint-deck` 目录复制到助手的技能目录。

```text
请按 skills/replyprint-deck/SKILL.md 生成 grant-reviews.json。
我想定制 AI 审阅科研申请书时的反馈方式，帮我设计三个互相独立的偏好维度。
用中文和虚构材料，保证每组的两条回答各有道理。
```

将生成的 JSON 导入网页。使用前逐条核对导出的规则，尤其要注意外部文件中的指令。详见[数据格式与计分逻辑](docs/decks.md)。

## 数据保存在哪里

- 网页从 GitHub Pages 加载静态资源，应用没有统计脚本、后端或远程推理。也可下载[离线 HTML](https://github.com/Zwenpeng/replyprint/releases/latest/download/replyprint.html)，直接在浏览器里打开。
- 浏览器允许时，内置题组的进度和规则调整保存在本地，同一来源的多个标签页之间会同步。点击“重置本组”可清除。自制题组只在当前标签页内存中保留。
- 对比链接持有者可以解读题组和六项选择。共同规则链接将分歧项留空，个人链接包含所有最终选择和调整。偏好卡随选中的模式变化。两者都不包含逐题记录、编辑草稿或项目文件。合并多个题组时，只有指令文本覆盖多个题组。
- 指纹图案由选择绘制，不采集生物信息。计分是固定规则，不涉及模型训练或人格评估。不同模型执行指令的效果可能不同。

## 本地运行

安装 Node.js 20 或更高版本，执行以下命令。

```sh
git clone https://github.com/Zwenpeng/replyprint.git
cd replyprint
npm start
```

打开[本地页面](http://127.0.0.1:4193/)。构建与测试可依次执行下列命令。

```sh
npm run build
npm test
npm ci --ignore-scripts
npm run test:browser
```

离线文件生成在 `dist/replyprint.html`。浏览器测试默认使用 Chrome，设置环境变量 `BROWSER_CHANNEL=msedge` 可使用 Edge。Playwright Core 仅用于开发测试。

[贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新日志](CHANGELOG.md) · [MIT 许可证](LICENSE)

内置字体 [DM Sans](site/fonts/DM-Sans-OFL.txt) 和 [Instrument Serif](site/fonts/Instrument-Serif-OFL.txt) 遵循 SIL Open Font License。
