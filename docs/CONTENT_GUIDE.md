# 内容维护说明

本说明对应个人主页 2.0 的当前数据结构。所有内容先在独立分支预览，展示完整页面、文章全文和发布目的地 `https://yanbaoli.me`，经用户明确批准后再合并并推送 `main`。

## 文件在哪里

| 想更新什么 | 编辑位置 |
| --- | --- |
| 个人介绍、求职意向、教育、奖项、技能、首页项目卡片 | `content/home.ts` |
| 项目案例的完整正文、流程和来源 | `content/case-studies.json` |
| 已批准公开文章的正文、摘要和日期 | `content/articles.json` |
| 未批准草稿，仅保留本地 | `content/articles.local.json`（Git 忽略） |
| 全文审稿材料，仅保留本地 | `output/`（Git 忽略） |
| 内容字段类型 | `content/types.ts` |
| 首页页面结构 | `components/home-page.tsx` |
| 双语页面标题、摘要和语言替代网址 | `lib/site-metadata.ts` |
| 公开简历 | `public/Yanbao-Li-Resume.pdf` |
| 图片、论文等静态文件 | `public/` |

`content/generated/` 是按构建模式生成的文章数据和模式记录，不提交到 Git，也不要手工修改。
页面、列表和客户端组件统一从 `content/index.ts` 读取文章，不能直接导入原始文章 JSON；筛选和本地草稿合并由构建脚本统一完成。

`content/home.ts` 的 `homeContent.en` 和 `homeContent.zh` 是对应的英文、中文内容。公共联系信息在同文件顶部常量中，项目链接、年份、截图和案例 slug 放在 `projectMeta`。修改个人事实时同步检查两个语言版本、相关案例以及公开简历，不能用翻译补充未经确认的经历。

首页将项目数组的第一个作品作为突出展示的代表项目。若调整顺序，两种语言应保持一致。

## 新增一篇文章

在本地 `content/articles.local.json` 的数组中加入一个 `draft` 对象即可，不需要为每篇文章新写页面组件；文件不存在时先创建空数组 `[]`。这个文件不提交到公开仓库。以下是字段完整的最小示例；示例文字需要替换并审稿，不能原样当成已发表文章。

```json
{
  "slug": "a-note-on-a-project",
  "kind": "engineering",
  "title": {
    "en": "A note on a project",
    "zh": "一篇项目笔记"
  },
  "summary": {
    "en": "A draft note about one design choice.",
    "zh": "记录一个设计选择的待审笔记。"
  },
  "date": "2026-11-06",
  "readingMinutes": 3,
  "status": "draft",
  "sections": [
    {
      "id": "the-choice",
      "title": {
        "en": "The choice",
        "zh": "这个选择"
      },
      "paragraphs": [
        {
          "en": "Replace this paragraph with a factual, reviewed explanation.",
          "zh": "将这一段替换为有事实依据、经过审阅的说明。"
        }
      ]
    }
  ],
  "sources": [
    {
      "label": "Project source",
      "url": "https://github.com/Owl-Lee/yanbaoli-portfolio"
    }
  ]
}
```

- `kind` 只能是 `engineering`（工程笔记）或 `personal`（制作与学习）。
- `slug` 使用小写英文字母、数字和连字符，在文章数组中唯一，例如 `a-note-on-a-project`。不要包含空格、中文、斜杠、查询参数或文件后缀。发布后尽量保持稳定，改名会改变文章网址。
- 每个 `section.id` 在当前文章内唯一，采用同样的英文短横线格式。不要使用页面保留的 `top`、`main-content`、`sources`、`flow-title`；目录锚点直接由这些 id 生成。
- 每个标题、摘要、段落都要同时提供 `en` 和 `zh`。英文可以自然改写，但不能增加中文没有的事实或成果。
- `paragraphs` 是段落数组。当前正文以普通文本呈现，直接填入 Markdown 链接、标题标记或 HTML 不会变成对应富文本。来源链接放在 `sources`。
- `readingMinutes` 保留正整数作为数据字段；页面显示的阅读时长由 `content/reading.ts` 按当前语言的实际摘要、标题和正文估算（中文约 300 字/分钟，英文约 200 词/分钟，向上取整且最少 1 分钟）。
- `date` 使用真实的 `YYYY-MM-DD` 日期。草稿填准备日期，获批正式发表时再确认发表日期；未来日期不构成定时发布设置。

生产构建仅为 `published` 文章生成英文 `/writing/<slug>/` 和中文 `/zh/writing/<slug>/`；显式草稿预览会生成全部文章的两种语言页面。写作列表按 `date` 从新到旧排序，首页显示当前模式下的前两篇，同日文章按数组原有顺序展示。文章排在第三篇以后时，可从“全部文章”进入。

## 草稿与发表

`status` 只能是 `draft` 或 `published`。`content/articles.local.json` 只允许 `draft`；公开的 `content/articles.json` 只允许 `published`，状态放错文件会直接终止构建，不能静默忽略。

- `pnpm dev`、`pnpm build` 和 `pnpm test` 默认只选择 `published`。草稿不生成路由，不出现在列表中，标题、摘要和正文也不进入公开 HTML、浏览器脚本或其他发布产物。
- `pnpm dev:preview` 和 `pnpm build:preview` 显式包含草稿，供本机审阅。草稿页保留“待作者审阅”提示和 `noindex, nofollow`；这些提示不提供访问控制，预览产物不能上传到公开站点。
- `pnpm verify:production` 拒绝预览模式的产物，并检查生产输出中是否残留草稿路由或文字。不要用预览产物手工部署，也不要跳过这个检查。

先向用户展示全文和预览，确认所有待审个人观点、经历与事实。获批后把对应文章对象从本地文件移到公开文件，再改为 `published`；不能在两个文件中保留重复 slug。再次检查页面，再进入发布流程。未获批文章继续保留在本地文件，不会进入公开源码或默认网站构建。不要用 `git add -f` 强行提交它，也不要把全文复制进将公开的 PR、提交说明或仓库文档。

两篇首轮文章的完整待审稿保留在本地 `content/articles.local.json`，阅读版审稿材料放在 `output/`，以本次交付的本地链接为准。它们的日期是拟稿日期，不是历史发表记录。公开的 `docs/article-review.md` 仅保留流程指引，不放未批准正文。

## 更新项目案例

`content/case-studies.json` 同样是数组。每项需满足 `CaseStudy`：

- 基本信息：`slug`、`project`、双语 `title` 与 `summary`。
- 职责与范围：双语 `role`、`status`，以及显示用的 `period`。
- 图片：`image.src` 和双语 `image.alt`；可提供双语 `image.caption` 及实际 `width`、`height`。
- 正文：`sections` 的结构与文章一致。
- 流程：`flow.title` 是双语标题，`flow.steps` 是双语步骤数组。
- 依据：`sources` 的每一项都有可读的 `label` 和实际核对过的 `url`；`label` 支持原有字符串或 `{ "en": "...", "zh": "..." }`，新增内容优先补齐双语。来源优先使用固定提交的源码链接。

新增案例数据会生成 `/projects/<slug>/`。若希望首页项目卡片也链接到它，需要在 `content/home.ts` 中为对应项目设置相同的 `caseSlug`。案例中的职责、指标、测试结果与项目状态必须有来源支撑；源码中存在测试不等于本轮已运行通过。

同一案例也会生成 `/zh/projects/<slug>/`，无需复制 JSON。可选 `example` 用 `sectionId` 指向当前案例已有的小节，提供双语 `title`、`intro`、`note`，以及 `input` / `output` 的双语 `label` 和原样展示的 `code`；完整 HTML 测试会核对示例在两种语言中实际可见。

## 语言网址与首屏

英文原有网址保持不变，中文使用 `/zh/` 前缀。两个根路由布局分别位于 `app/(en)/layout.tsx` 和 `app/(zh)/zh/layout.tsx`，共用 `components/document-layout.tsx`；布局明确指定初始语言，首页共用 `components/home-page.tsx`。中文页面的 `lang`、正文、导航、canonical 和搜索元数据在静态 HTML 中即为中文，不依赖挂载后修改正文。

站内页面链接继续使用 `useLanguage().localizedHref(...)`，输入原有英文路径，例如 `/projects/sona/`。工具会生成当前语言的实际网址，并保留查询参数和锚点；PDF、图片、外站和页内锚点不会被加上 `/zh`。语言切换链接通过 `languageHref(...)` 生成，英文链接带 `lang=en`，确保新标签页和禁止存储时也不会被旧中文偏好覆盖。

旧 `?lang=zh` / `?lang=en` 深链由同步页头脚本兼容，跳转时保留其他查询参数和 `#段落`。明确的语言参数优先，随后是 `/zh/` 路径，最后才参考没有明确语言的旧英文网址所保存的偏好；浏览器返回到缓存中的文档时记住该文档的语言，不再次翻译。关闭 JavaScript 时静态中英文页面和语言链接仍可用，但旧查询参数不会执行跳转；要分享中文页面，优先复制 `/zh/...` 的真实网址。

## 图片、简历与既有网址

图片放进 `public/`，数据中使用以 `/` 开头的网址，例如 `/projects/vh.jpg`；不要写本机盘符路径或 `public/` 前缀。选择真实且清晰的截图，补齐中英文替代文本，并确认桌面和手机上的裁切。首页图片还需在 `home.ts` 提供正确的宽高。

公开简历继续使用 `public/Yanbao-Li-Resume.pdf`，网页地址是 `/Yanbao-Li-Resume.pdf`。只有确认了用户提供的新版本后，才替换这个文件。更新前检查姓名、联系入口、教育时间和项目描述；不要因为本机存在另一个默认简历，就自动覆盖网站文件。论文旧网址也应保留。

现有 `https://writing.yanbaoli.me/` 作为随笔存档入口保留；这里新增文章不会自动同步或覆盖那个独立站点。

## 预览与检查

在仓库根目录使用与 CI 一致的 Node.js 22.13.1 和 pnpm。依赖已有且未改变时无需重新安装。

```powershell
pnpm dev:preview --host 127.0.0.1 --port 4175
```

打开终端打印的本地网址，检查首页、新文章、案例页、中文切换、手机目录和所有新链接。先打开 `/zh/` 和中文深层页面检查刷新后的首屏，再检查旧 `?lang=zh` / `?lang=en` 兼容链接、浏览器返回、禁用存储及关闭 JavaScript 后的真实语言入口。

如果只看正式站将显示的内容，改用 `pnpm dev --host 127.0.0.1 --port 4175`。两种模式共用生成数据，不要在同一目录同时启动不同模式的开发服务或构建。开发服务运行期间修改文章 JSON 后，重启相应命令，或根据当前模式运行 `pnpm content:preview` / `pnpm content:production`；编辑器也可用后一命令生成首次类型检查需要的导入文件。

要检查与 GitHub Pages 相同的静态目录入口和浏览器脚本，可运行：

```powershell
pnpm build:preview
pnpm preview
```

`pnpm preview` 只监听 `http://127.0.0.1:4176/`，提供现有的 `dist/client`，不启动构建或发布。它正确提供 HTML、JavaScript、RSC、PDF 等文件类型，所有响应使用 `no-store` 防止读取旧文件；不存在的页面返回真正的 404 和 `404.html`，不能访问构建目录之外的路径。端口被占用时会清楚报错，不会抢占端口或终止已有进程。按 Ctrl+C 停止服务。预览生产产物时，先运行 `pnpm build`，再运行同一个预览命令。

准备交付前运行：

```powershell
pnpm lint
pnpm test:preview
pnpm test
pnpm verify:production
```

`pnpm test:preview` 实际构建含本地草稿的版本，验证中英文草稿正文可审阅，并验证生产发布检查会拒绝这个模式。随后 `pnpm test` 重新生成生产构建，读取本地稿的指纹扫描全部输出文件，确认两种语言中都没有草稿路由、标题、摘要或正文。两次构建按顺序运行，最后 `dist/client` 应为生产产物。测试还核对两种语言的初始 HTML、语言深链、浏览器历史偏好和邮箱复制行为。HTTP 测试另用临时本机端口检查静态服务，不占用 4176。构建成功后还应查看实际渲染效果、简历和论文入口；测试覆盖范围不能替代个人资料核实。

干净克隆没有私人草稿，仍可直接生产构建。CI 在测试前运行 `scripts/prepare-test-content.mjs`，生成一篇明确标记的合成样稿到被忽略的本地文件，用真实预览和生产构建验证隔离；它不含个人经历或观点，且脚本禁止覆盖已有本地稿。正常本地审稿不运行该 CI 辅助脚本。

`pnpm build` 先用 `scripts/prepare-content.mjs production` 生成只含公开文章的导入数据，再由 `scripts/generate-sitemap.mjs` 生成 `public/sitemap.xml`：包含中英文首页、写作列表、所有项目案例和 `published` 文章及其语言替代链接；任何模式下 `draft` 都不进入站点地图。无需手工编辑这些生成文件。

`scripts/prepare-pages.mjs` 把 Vinext 的平面 HTML 导出复制为 GitHub Pages 所需的目录入口，例如 `writing/example/index.html`，并记录 `dist/client/portfolio-build.json` 的构建模式、文章集合和内容摘要。随后生产检查确认模式正确、内容未在构建后变化、目录入口存在且没有草稿泄露。这是对当前 Vinext beta.2 在 `trailingSlash: true` 预渲染时返回重定向的兼容处理；源页面依旧由真实的 `generateStaticParams` 生成。不要跳过完整构建脚本只上传单个 HTML，也不要删除目录入口或模式记录。

## 发布与回看

所有改动先留在独立分支。审稿材料包括完整预览、文章全文、改动清单以及待确认的个人事实，目的地为 `https://yanbaoli.me`。用户明确批准后，才合并并推送 `main`。

本轮 V2 的较早本地提交可能已含未批准正文。最终发布必须从 `origin/main` 建立干净分支，只应用获批的最终文件快照，检查暂存文件和将推送的提交后再发布；不能直接合并或推送含这些草稿的本地开发分支历史。删除 HEAD 中的正文不等于删除 Git 历史；若发现正文此前已在远端，应如实说明已公开状态，再另行处理。

GitHub Actions 随后依次检查代码、测试草稿预览、重建并测试生产版，再执行一次生产发布检查，全部通过后才上传产物。到仓库 Actions 查看结果；检查或构建失败时先修复，不把代码推送等同于网站更新成功。发布通过后，再查看正式站的新页面和原有简历等入口。托管沿用 GitHub Pages，不需要重新注册 ChatGPT Sites 或修改域名解析。
