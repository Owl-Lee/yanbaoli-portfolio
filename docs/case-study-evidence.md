# 项目案例内容核验

最新复核：2026-11-30（America/New_York）。现有两案例已补充具体决策与可检查的测试预期，并新增 Sona 案例。当前基线、证据及截图范围见 [2026-11-30 复核记录](case-study-evidence-2026-11-30.md)。

以下保留 2026-11-06 的初次核验记录，作为历史审稿依据；当时的篇幅和图片说明不代表当前页面。图片后来被明确区分为项目封面插图与实际界面截图，最新替换以复核记录为准。

初次核验日期：2026-11-06（America/New_York）。本文件对应 `content/case-studies.json`，作为审稿和维护记录，不是新的项目测试报告。

本轮通过 GitHub 连接器读取公开仓库的默认分支、文档与实现。文章页面引用固定提交链接，避免未来 `main` 的变化使原始论据难以追溯。没有在本轮运行 VideoHarvester 或 AdMind 的程序、测试、检测器或评估脚本。

## VideoHarvester

- 已核对 `main`：`d17a9e673921119cf7d3cd5e049e957d9ab333d0`。
- 六节正文：英文 429 词，中文约 808 字符；标题、摘要及流程不计入。
- 页面图片沿用个人主页的 `public/projects/vh.jpg`。它只作为已有项目界面插图，本轮未证明它与当前发布二进制逐像素一致。

| 内容 | 直接证据 | 本轮能够支持的范围 |
| --- | --- | --- |
| 面向非技术用户的预检、状态说明、诊断与合集流程 | [CASE_STUDY.md](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/docs/CASE_STUDY.md)、[ARCHITECTURE.md](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/docs/ARCHITECTURE.md) | 文档所描述的产品范围、工具分工和运行链路。没有扩写用户测试人数、反馈原话、可用性提升幅度或作者个人回忆。 |
| 本地队列快照、恢复确认、已完成/已跳过项过滤、进度重置 | [MainForm.Persistence.cs](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/src/VideoHarvester.App/MainForm.Persistence.cs) | 已读取完整文件。`SaveQueue` 写入 URL、state、key、groupIndex、outputSuffix 等字段；`RestoreQueue` 筛除两种终态，询问用户后重建任务，进度设为 0；历史路径仅在文件存在时被视为已有。 |
| 持久化边界 | 同上 | 普通 JSON 文件写入；`SaveQueue` 捕获异常但不向外报告。不能称事务安全、原子持久化、任何崩溃下无损或已经证明可靠。正文明确保留边界。 |
| 平台标识、文件后缀与错误翻译的可执行检查 | [tests/VideoHarvester.Core.Tests/Program.cs](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/tests/VideoHarvester.Core.Tests/Program.cs) | 已读取测试源码，含播放列表识别、YouTube/Bilibili 标识、分片后缀复用、其他视频后缀排除和错误译文。说明存在检查，不宣称本轮运行通过，也不等同完整 UI 恢复测试。 |
| 重试保持输出名称、公开内容无 Cookie 重试、Windows 未签名限制 | [v2.0.3 发布说明](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/docs/RELEASES/v2.0.3.md)、[README.md](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/README.md) | 按版本文档归属描述，不把分片续传写成应用层能够保证的所有场景成功。 |

待用户审稿：`个人项目 · 桌面工作流与应用实现` 的职责概括是否准确。本稿没有声称独立完成全部代码、未经帮助开发、团队领导、真实用户规模或商业成果。

## AdMind

- 已核对 `main`：`2db56a55dc4cdb05204c1e7afd25f869a39cee7d`。
- 六节正文：英文 411 词，中文约 819 字符；标题、摘要及流程不计入。
- 页面图片沿用 `public/projects/admind.jpg`。它是已有个人主页插图，本轮未确认截图版本与当前公开演示完全一致。

| 内容 | 直接证据 | 本轮能够支持的范围 |
| --- | --- | --- |
| 三场景、个人项目职责、UI/API 共用逻辑、缓存分析与本地视觉推理 | [README.md](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/README.md)、[CASE_STUDY.md](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/docs/CASE_STUDY.md)、[ARCHITECTURE.md](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/docs/ARCHITECTURE.md) | 仓库已公开的产品与贡献说明。`CASE_STUDY.md` 有第一人称贡献列表，因此正文可据此概括工作，但仍待本人审稿。没有引用其旧的测试数量作为当前结果。 |
| Schema 解析、先 hardFilter 后 rank、被拒绝方案不会回到排序、全拒绝返回 blocked | [packages/decision-engine/src/index.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/index.ts) | 已读取前 260 行，包含输入解析、候选生成、过滤、排序和无候选分支；正文说明确定性实现，不能推出真实商业收益或模型识别正确性。 |
| 频次上限、素材审核、受保护场景与交付窗口测试 | [engine.test.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/engine.test.ts) | 已读取测试源码。说明这些分支有测试用例；本轮未运行测试，没有生成新的 CI 结果。 |
| 四个候选位置、保留字幕/控制区域、所有位置被拒绝、证据 unavailable 返回 none | [pause-decision.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-decision.ts)、[pause-decision.test.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-decision.test.ts) | 已读取完整代码与测试。没有把当前固定风险权重说成行业最佳值；没有把允许拒绝的位置逻辑说成不会误投的保证。 |
| 暂停会话令牌隔离迟到结果 | [pause-session.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-session.ts) | 已读取完整实现，支持 begin / invalidate / complete 的代际令牌机制。正文采用“令牌用于丢弃”，没有声称本轮完成所有播放器状态的运行验证。 |
| 模型评估、标签复核和原型范围 | 同提交 README 的 Project status / 项目状态 | 公开说明包含固定帧集、代理初标、待完成的产品复核、v0.5.0 的工程门槛与没有新的 v5 模型指标等限定。正文不复用易误解的准确率、F1、时延或“20/20”数字。 |

README 当前列出的公开演示为 `https://admind-decision-console.liyanbao06.chatgpt.site/`。原个人主页使用 `https://admind.yanbaoli.me/`；应由站点整体验收核对这两个地址的当前可达性和指向。本案例底部使用已读取的固定 GitHub 来源，不依赖演示 URL 来证明机制。

待用户审稿：`个人项目 · 产品原型、决策引擎与播放器集成` 及“我的项目工作”是否准确覆盖本人希望公开的贡献边界。本稿未声称生产部署规模、业务增长、用户留存、通用检测能力或实际广告营收。

## 审稿和发布要求

1. 先在完整预览中审查两篇中英文正文、项目职责和界面插图。
2. 用户确认后才能随个人网站发布；当前文件只是独立分支内容。
3. 后续若补充新结果，记录代码版本、数据与测量方法，避免将规则测试、浏览器复现、标签复核和模型效果合并为同一结论。
