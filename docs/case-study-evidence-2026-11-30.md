# 项目案例复核记录 · 2026-11-30

核验日期：2026-11-30（America/New_York）。对应 `content/case-studies.json` 的三篇中英案例。本轮只通过 GitHub 连接器读取公开分支、文件和发布记录，没有运行 VideoHarvester、AdMind 或 Sona，也没有重新执行它们的测试、模型推理、设备迁移或备份恢复。

## 版本边界

| 项目 | 本轮核对的公开 main | 公开发行信息 | 表述范围 |
| --- | --- | --- | --- |
| VideoHarvester | `d17a9e673921119cf7d3cd5e049e957d9ab333d0` | GitHub `releases/latest` 为 [v2.0.3](https://github.com/Owl-Lee/VideoHarvester/releases/tag/v2.0.3)，2026-08-16 发布 | 与 11 月 6 日案例基线相同。不能把本地安装或其他工作区中的 2.0.5 记忆当成这个公开仓库的新版能力。 |
| AdMind | `2db56a55dc4cdb05204c1e7afd25f869a39cee7d` | GitHub `releases/latest` 为 [v0.4.1](https://github.com/Owl-Lee/AdMind/releases/tag/v0.4.1)；当前 README 另记载 v0.5.0 代码与托管演示证据 | 两种版本记录的渠道不同。正文维持“公开产品原型”，不把 README 的 v0.5.0 写成已核实存在同名 GitHub Release。 |
| Sona | `bde2259aba7415ede4df06337507cba630e4dbbd` | `Owl-Lee/Sona` 的 releases 集合为空；README 指向 `Owl-Lee/Sona-Player`，其 [v0.5.0](https://github.com/Owl-Lee/Sona-Player/releases/tag/v0.5.0) 于 2026-08-22 发布 | 源码仓库和发行包仓库分开。读取发行说明与附件列表，不代表下载、运行或校验了二进制。 |

三仓库 SHA 均来自本轮 GitHub `/branches/main` 返回值；源码链接固定至该 SHA。源码 main 快照不自动等于发行包所包含的每一行代码。

## VideoHarvester：补充估算与恢复的具体取舍

| 更新内容 | 已读取的直接证据 | 能支持什么 |
| --- | --- | --- |
| 初始预检最多采样前三个任务；对没有估值的项使用已知样本均值 | [MainForm.Preflight.cs](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/src/VideoHarvester.App/MainForm.Preflight.cs)，`PreflightAll` 与 `ConfirmPreflight` | 说明估算机制与范围，不能推出耗时改善或体积估计误差。代码使用精确大小或解析器近似大小，未知值不代表零字节。 |
| 拒绝启动恢复会写入空数组 | [MainForm.Persistence.cs](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/src/VideoHarvester.App/MainForm.Persistence.cs)，完整文件 | “暂不恢复”与“丢弃保存记录”当前没有分开。恢复进度设为 0，历史文件仍检查 `File.Exists`；不能保证分片一定续传。 |
| 同视频后缀复用、其他视频后缀拒绝、完成链接移除且未完成链接保留 | [Core.Tests/Program.cs](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/tests/VideoHarvester.Core.Tests/Program.cs)，完整文件 | 是源码中的输入和预期输出，不是本轮运行出的 PASS。 |
| 普通 JSON 写入和异常反馈边界 | 同上 Persistence | `SaveQueue` 使用 `File.WriteAllText`，异常被捕获；保留不能宣称事务级持久化的限制。 |

原来的项目职责、工具分工及平台范围保持不变，没有补写用户反馈、性能数字或商业效果。现有旧文档来源固定至相同 SHA，仍可追溯。

## AdMind：补充无合格候选与过期推理的结果

| 更新内容 | 已读取的直接证据 | 能支持什么 |
| --- | --- | --- |
| AdMind 策略先 hardFilter 再 rank；全拒绝返回 `blocked`、`selected: null`、`commercialShortfall: true` | [decision-engine/index.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/index.ts)，完整文件 | 明确限定 AdMind 策略；展示对照的 `baseline` 是另一条分支，不能把硬规则保证套到它上面。 |
| 频次上限与受保护场景的具体预期 | [engine.test.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/packages/decision-engine/src/engine.test.ts)，完整文件 | 预期结果可检查；未运行测试，未核对新 CI。 |
| 位置规则可以返回 none，检测不可用不会以空目标继续选位置 | [pause-decision.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-decision.ts)、[pause-decision.test.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-decision.test.ts)，完整文件 | 测试左侧框对应右上位置、不可用证据返回 none、四处都不合适时拒绝；不能由位置规则推出检测器正确。 |
| 不能取消的推理与可失效的决策分开；旧令牌失败，有效令牌只消费一次 | [pause-session.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-session.ts)、[pause-session.test.ts](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/app/lib/pause-session.test.ts)，完整文件 | 核对了令牌方法与单元用例，没有重新验证所有播放器事件与 UI 的接线。 |
| 固定素材、代理初标、待产品复核及会话范围 | [README.md](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/README.md)、[CASE_STUDY.md](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/docs/CASE_STUDY.md) | 不转述旧测试数量为当前测试结果，不发布新的准确率、收益、留存或泛化结论。 |

职责字段沿用已存在的审稿稿件，依据公开案例中的贡献列表；不改姓名、不扩大“独立开发”“全部代码”或团队分工的表述。

## Sona：材料充分，新增第三案例

案例围绕“整理以后仍能恢复的本地曲库”，不是把 README 的全部功能复制成清单。共六节，五步流程，与现有数据类型一致。

| 内容 | 已读取的直接证据 | 核查范围与边界 |
| --- | --- | --- |
| 本地优先、Windows/Android、Flutter、Riverpod、SQLite、media_kit | [README.md](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/README.md) | 保留公开预览范围，不声称商用规模或成熟的全平台支持。 |
| isolate 中检查标签与流式 SHA-256；数据库 path/content_hash 唯一 | [track_importer.dart](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/lib/features/library/data/track_importer.dart)，完整文件；[library_database.dart](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/lib/features/library/data/library_database.dart)，schema 与 insertTrack | 同字节文件改名仍有相同哈希；不等于识别所有同曲不同编码，也不是实测去重率。 |
| 资料变更与 before/after 历史在同一事务；撤销先比较 after-state | 同上 `library_database.dart`，`updateTrackMetadataWithHistory` / `undoLatestTrackMetadataRevision`；[track_metadata_workflow_test.dart](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/test/track_metadata_workflow_test.dart)，完整文件 | 已核对写入、比较、拒绝覆盖及 UI 用例，不声称本次操作过真实播放器。 |
| 手动备份含媒体；自动快照排除歌曲与 MV，只保留数据库及受管理图片 | [library_backup_service.dart](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/lib/features/library/data/library_backup_service.dart)，`_createBackup`、`stageAutomaticRestore` | 两种恢复承诺不同。自动快照不是跨设备迁移包，引用媒体必须仍在原设备。 |
| 从一致快照读引用，避免导出期间曲库变化使包内容错位 | 同上 `_createBackup`；`library_database.dart` 的 `createConsistentSnapshot` | 使用 `VACUUM INTO` 的 SQLite 快照；并未实测大曲库耗时、内存或所有文件系统上的断电安全。 |
| 校验后暂存、重写路径、完整性检查，冷启动再验证并保留回退数据库 | 同上 `_stageRestore`、`_applyPendingRestore`；[library_backup_service_test.dart](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/test/library_backup_service_test.dart) 的 round-trip、corruption、missing-media、traversal、interrupted-replacement 用例 | 实际阅读了创建、暂存、应用恢复的核心段落及相关测试；没有执行这些用例，没有宣称绝对无损或已验证任意设备迁移。 |
| 不加密、不带账号会话与云凭据、卸载与自动快照的边界 | [v0.5.0 发行说明](https://github.com/Owl-Lee/Sona-Player/releases/tag/v0.5.0) | 说明来自公开发行文档；未下载或运行包。发行文档报告的 Android 16 验收没有转写为本轮结果。 |

职责仅概括“个人项目 · Flutter 客户端与本地曲库工作流”，不增加团队规模、全部独立实现或开发时长。仍需本人确认这个概括准确代表希望公开的工作。

特别排除：`docs/architecture/Sona项目技术亮点与讲解.md` 开头仍保留较早的 0.3.0 状态和规划表。本轮已阅读相关段落，但不把其中的历史状态当当前结论；以 README、固定 SHA 实现和发行说明交叉核对。

## 图片来源与待验收项

| 页面资源 | 拟用的源文件 | 版本声明 |
| --- | --- | --- |
| `/projects/videoharvester-ui.png` | [VideoHarvester app-screenshot.png](https://github.com/Owl-Lee/VideoHarvester/blob/d17a9e673921119cf7d3cd5e049e957d9ab333d0/docs/images/app-screenshot.png) | README 引用的仓库界面截图，图注注明源码快照 d17a9e6。该 SHA 只标识图片来源，不能证明图片与某个发行二进制完全一致。 |
| `/projects/admind-ui.png` | [AdMind admind-showcase-en.png](https://github.com/Owl-Lee/AdMind/blob/2db56a55dc4cdb05204c1e7afd25f869a39cee7d/docs/images/admind-showcase-en.png) | 公开演示站英文首页截图，图注注明来源快照 2db56a5；它不是真实广告活动或投放效果的证据。 |
| `/projects/sona-player.jpg` | 现有站点实际播放器截图，按整合代理要求沿用 | 现有文件的精确发行版本未记录，图注保留此限制。仓库还提供 [player-en.png](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/docs/site/assets/screenshots/player-en.png)、[library-en.png](https://github.com/Owl-Lee/Sona/blob/bde2259aba7415ede4df06337507cba630e4dbbd/docs/site/assets/screenshots/library-en.png) 等候选，不能未经比对就声称现有 JPG 与其一致。 |

图片的获取、视觉核对、尺寸和预览由整合代理负责，本案例编辑没有新增或修改图片。整合代理已回报核对：VideoHarvester 为 921×840 的实际桌面队列截图，包含公开 README 已有的本机路径与示例视频；AdMind 为 1672×941 的公开演示站首页。本案例编辑还直接查看了现有 Sona JPG，确认它展示黑胶播放界面，并读取文件尺寸为 1346×813；图片本身没有发行版本号。案例数据使用这些尺寸与相符的双语图注。旧 `/projects/vh.jpg` 与 `/projects/admind.jpg` 不再被本案例称作真实截图。

所有案例来源的 `label` 本轮改为中英对象；来源 URL 保持固定提交或具体发布标签，语言切换不会改变证据目标。

尚未核实：作者职责措辞的最终确认；现有 Sona 图片的发行版本；公开源码与每个发行包的逐项一致性；新鲜运行测试与设备验收；真实用户规模、下载成功率、模型通用准确率、广告效果或备份性能。本轮没有编造这些结果。

## 交付与发布状态

只修改案例数据与证据记录。最终中英全文、图注和预览仍需作者审阅；未提交、推送或发布。规则测试、公开发布记录、设备验收、视觉截图和用户认可各是不同证据，不互相代替。
