# AdMind 场景深化证据 — 2026-11-30

本轮只深化 AdMind 的频次上限场景，保留其他两篇案例及 AdMind 原有的六节结构。页面新增的输入、输出是最小摘录；完整请求与原始响应保存在仓库外的隔离核验目录。

## 当前公开基线与来源

- 2026-11-30 通过 GitHub 连接器重新读取 `Owl-Lee/AdMind` 的 `branches/main`，HEAD 为 `2db56a55dc4cdb05204c1e7afd25f869a39cee7d`（提交时间 2026-08-22，说明为 docs: record v0.5.0 release evidence）。
- 使用该完整 SHA 固定读取源码、测试、样例以及原测试依赖的缓存分析文件，没有按浮动 main 拼接证据。
- [S1 fixture，候选时间、素材、频次与复制函数](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/fixtures.ts#L3-L104)：1 个保量活动、3 种素材、45/82 秒两个时间点，原频次 1，上限 3。
- [硬过滤与频次规则](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/index.ts#L51-L104)：达到或超过上限时给每个候选写入 FREQUENCY_CAP；有拒绝项的候选不通过。
- [分支、候选生成、过滤先于排序及空结果](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/index.ts#L201-L255)：strategy=baseline 提前走另一条路径；AdMind 分支只对接受项调用 rank；无接受项时 blocked、selected=null、commercialShortfall=true，并追加 NO_ELIGIBLE_PLAN。
- [原有频控测试](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/engine.test.ts#L60-L69)：仅将 frequencyCount 设为 frequencyCap，断言阻断、空选择、交付缺口与 FREQUENCY_CAP。
- [请求结构](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/contracts/src/index.ts)：引擎入口解析 DecisionRequestSchema；页面代码块省略场景、活动与其他 policy 字段，因此不能单独提交。
- [项目范围、第三方分析与评估边界](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/README.md)、[职责与架构说明](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/docs/CASE_STUDY.md)：沿用本轮上一阶段已读的同 SHA 资料；没有由仓库所有权推导额外个人分工。

## 为什么选择这个场景

它展示一个有明确输入与结果的工程取舍：商业活动仍有交付目标，但频次已用完时，替换形式、调整时机或提高评分都不能让被拒绝的候选重入排序。保留交付缺口给调用方处理，避免用“AI 更懂内容”的笼统表述代替决策机制。

该场景不依赖视觉模型是否识别正确，也不需要真实用户、付费分析或广告平台。它与下载恢复文章的 .part 文件身份场景互补。第三方提供视频/视觉分析能力；这里可核查的实现贡献是请求校验、候选展开、硬规则、排序边界和结构化结果。

## 隔离复现

目录：

`E:/Code/Codex/2026-10-01/files-mentioned-by-the-user-yanbao/outputs/portfolio-depth-20261130/admind-rule-check`

没有修改或运行 AdMind 工作区，没有启动浏览器、服务、应用构建或广告投放。安装只发生在上述隔离目录，使用 `pnpm install --ignore-scripts`。未调用模型或任何付费服务。

环境：

- Windows，Node.js 24.19.0，pnpm 11.25.0（原项目 packageManager 写 11.16.0；不是同一包管理器版本）。
- 直接依赖沿用原项目版本：Vitest 4.1.10、Vite 8.0.16、Zod 4.4.3。
- 隔离根 package.json 只配置测试所需依赖和本地 contracts 工作区；这是最小规则测试环境，不是原项目完整安装或全量验收。
- 原 `vitest.config.ts`、contracts 包、引擎实现/fixture/from-analysis/原测试、consensus 与 4 份缓存分析 JSON，共 13 个上游文件按原字节保存。
- `source-provenance.json` 记录 GitHub tree 中的 blob SHA；`verify-source.mjs` 重新计算 Git blob 哈希；`source-hash-verification.json` 确认 13/13 相等。根安装配置和观察脚本为本轮辅助文件，不计入上游原文件。

执行原测试（文件未改）：

```powershell
pnpm exec vitest run packages/decision-engine/src/engine.test.ts --reporter=verbose --reporter=json --outputFile=original-engine-tests.json
```

最终运行结果：1 个文件、13 项测试通过，exit code 0。报告保存在 `original-engine-tests.json`。用例名称中的“live provider evidence”读取的是仓库缓存 JSON，并没有在本轮发出 live provider 请求。没有运行原项目的暂停画面、浏览器、留出集或整个 `pnpm test` 流程。

另建 `packages/decision-engine/src/frequency-observation.test.ts`，仅调用两份同源 fixture 并保存返回值：

```ts
const controlRequest = createS1Request("admind");
const cappedRequest = createS1Request("admind");
cappedRequest.policy.frequencyCount = cappedRequest.policy.frequencyCap;
// 保存两个 decide(...) 的完整请求与响应。
```

观察脚本执行成功；`frequency-observation.json` 是实际函数返回值，`observation-run.json` 是辅助脚本运行报告。它不属于上游的 13 项测试，不应计成“14 项原项目测试通过”。

## 实际结果与页面摘录

| 项目 | 原 S1 fixture | 只修改 frequencyCount |
| --- | --- | --- |
| frequencyCount / frequencyCap | 1 / 3 | 3 / 3 |
| outcome | scheduled | blocked |
| selected | 82 秒、6 秒、muted_card | null |
| rejectedCount | 3 | 6 |
| commercialShortfall | false | true |
| FREQUENCY_CAP 记录 | 0 | 6 |
| UTILITY_RANKED 记录 | 1 | 0 |

达到上限时原始 audit 还包含 CONTENT_OVERRUN、CREATIVE_UNAPPROVED 等已有拒绝理由；不能声称频控是每个候选唯一的拒绝原因。频控本身已经足以拒绝所有候选。最后一条是 NO_ELIGIBLE_PLAN。

页面输入仅显示 strategy 与 policy 的两个次数字段；输出仅显示 outcome、selected、rejectedCount、commercialShortfall，均与完整观察结果相同。输入标题、正文及 note 明确标注“摘录”“固定样例”“本地实测”和日期，未把输入摘录当成完整 API 请求。

本轮未提高出价做额外测试。“高出价不能越过硬规则”来自代码先过滤再排序的结构和原频控用例，不是本轮测得的广告竞价行为或性能数据。

## 仍未核实与没有主张的内容

- 频次由请求传入。本次没有核实真实曝光计数、用户身份、跨设备同步或并发额度消耗。
- 规则结论限定 `strategy=admind`。baseline 演示分支会提前返回，不适用此频控保证。
- 没有验证浏览器是否消费该响应并正确展示提示，也没有端到端投放、商业计费或缺口补偿结果。
- 没有重跑 TwelveLabs/MediaPipe，没有模型准确率、因果收入、留存、延迟或吞吐量数据。
- 页面现有 `/projects/admind-ui.png` 是仓库公开演示站首页截图（1672×941、2db56a5）。它不是这次频控执行的截图，不作为真实活动或本轮实测结果证据；图注保持明确。
- 这是对特定提交的可复现规则核验，不是生产部署认证。没有推送、发布或改变 GitHub/域名。

