# Yanbao Li — Personal Portfolio

**English** · [简体中文](#简体中文) · [Live site](https://yanbaoli.me)

Source code for [yanbaoli.me](https://yanbaoli.me), the personal portfolio of
Yanbao Li (Yan), an Information Systems student at Stony Brook University
interested in software engineering and applied AI.

[中文说明](#中文说明)

## Highlights

- Bilingual English / Chinese experience
- Responsive portfolio layout with education, awards, skills, and project slots
- Links to GitHub, LinkedIn, résumé, and email

English keeps the existing URLs. Chinese uses real static pages at `/zh/`,
`/zh/projects/<slug>/`, and `/zh/writing/`, so Chinese text, navigation and metadata
are already present in the first HTML response. The language links work without
JavaScript. Old `?lang=zh` / `?lang=en` links remain compatible through a small
head redirect that preserves other query parameters and the fragment. A saved
preference is used only when the URL does not explicitly choose a language.

## Tech Stack

- React 19
- TypeScript
- Vinext / Vite
- CSS

## Run locally

Requires Node.js 22.13 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

`pnpm dev` shows public content only. To review unpublished articles locally:

```bash
pnpm dev:preview --host 127.0.0.1 --port 4175
```

Create and verify a production build with:

```bash
pnpm build
pnpm verify:production
```

To inspect the static export, run `pnpm preview` and open
`http://127.0.0.1:4176/`. It serves the existing `dist/client` without caching,
building or publishing. Use `pnpm build:preview` first only when reviewing drafts.
If port 4176 is occupied, the command reports it and leaves that process alone.

## Live site

[yanbaoli.me](https://yanbaoli.me)

## Automatic publishing

The V2 content guide is in [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).
Project case studies live in `content/case-studies.json`, approved articles in
`content/articles.json`, and bilingual homepage copy in `content/home.ts`.
Unapproved drafts stay in the Git-ignored `content/articles.local.json`; local
review documents stay in the ignored `output/` directory. Preview merges the
public and local article files. The public article file rejects `draft` status.
Only articles marked `published` generate pages and writing-list entries in the
default build. Build-time data selection also removes draft titles and body text
from browser bundles. `pnpm build:preview` explicitly includes drafts for local
review; its output fails `pnpm verify:production` and must not be deployed.
Generated imports in `content/generated/` are ignored by Git and rebuilt by the
development and build commands. After editing article JSON during development,
restart the matching dev command or run `pnpm content:preview` / `pnpm content:production`.
Show complete content and get the owner's approval before moving an article from
the local file to the public file as `published`, or merging changes into the
automatically published `main` branch. Do not force-add ignored private files:
files pushed to this public source repository remain publicly readable.

The website is exported as static HTML and hosted by GitHub Pages. Every push
to `main` runs lint, creates a clearly synthetic non-personal local draft fixture,
runs `pnpm test:preview`, then `pnpm test` to replace the preview
with a production build. A final `pnpm verify:production` checks the build mode,
static routes and every output file for draft text before publishing `dist/client`.
Pull requests run the same checks without publishing. Run the tests in this order
locally too, so the final output is production.
Tests also check both languages' rendered body text and metadata, language URL
compatibility/history behavior, and the email copy fallback.

For the current unpublished V2 changes, prepare the eventual release from a clean
branch based on `origin/main` and apply only the approved final file snapshot.
Do not merge or push local development history containing earlier unapproved
draft text: deleting it from the latest files does not remove it from history.

Update this repository with any editor or coding assistant, then merge or push
to `main`. No ChatGPT Sites session or separate cloud credentials are required.
Deployment progress and failures appear in the repository's Actions tab.

GitHub Pages must use **GitHub Actions** as its publishing source and
`yanbaoli.me` as its custom domain. DNS stays with Namecheap; only the apex
website records and `www` point to GitHub Pages. Other subdomains and mail
records stay as configured. The old ChatGPT Sites hosting association has
been removed from the build; the previous setup is available in Git history.
Content Security Policy and referrer policy are declared in the exported HTML;
HTTP response headers and the `www` redirect are managed by GitHub Pages.

---

## 简体中文

**[English](#yanbao-li--personal-portfolio)** · 简体中文 · [访问网站](https://yanbaoli.me)

这是 [yanbaoli.me](https://yanbaoli.me) 的源代码仓库。该网站是 Yanbao Li（Yan）的中英文个人作品集；Yan 目前就读于石溪大学 Information Systems 专业，关注软件工程与应用型 AI。

### 网站亮点

- 英文优先，并提供完整中文内容
- 响应式作品集布局，覆盖教育经历、项目、奖项与技能
- 提供 GitHub、LinkedIn、简历和电子邮箱入口
- 在桌面、平板和手机尺寸下保持可读与可操作

英文继续使用原有网址；中文有真实静态页面 `/zh/`、`/zh/projects/<slug>/`、
`/zh/writing/`。中文正文、导航和网页标题直接包含在初始 HTML 中，不需等页面加载后再翻译。
语言入口是实际链接，关闭 JavaScript 也能切换。旧的 `?lang=zh` / `?lang=en` 链接仍兼容，
启用 JavaScript 时在页头跳转到对应页面，保留其他参数和段落位置；明确的语言网址优先于历史偏好。

### 技术栈

- React 19
- TypeScript
- Vinext / Vite
- CSS

### 本地运行

需要 Node.js 22.13 或更高版本，以及 pnpm。

```bash
pnpm install
pnpm dev
```

`pnpm dev` 只显示公开内容。要在本机审阅草稿，显式使用：

```bash
pnpm dev:preview --host 127.0.0.1 --port 4175
```

生产构建与发布检查：

```bash
pnpm build
pnpm verify:production
```

构建后运行 `pnpm preview`，打开 `http://127.0.0.1:4176/` 检查静态产物。
该命令只在本机提供已有的 `dist/client`，禁用缓存，不执行构建或发布。
审阅草稿时先运行 `pnpm build:preview`。端口已占用时会清楚报错，不会停止原有进程。

### 在线网站

[yanbaoli.me](https://yanbaoli.me)

### 自动发布

V2 内容维护见 [内容维护说明](docs/CONTENT_GUIDE.md)。项目案例、已批准文章和首页中英资料
分别放在 `content/case-studies.json`、`content/articles.json`、`content/home.ts`。
未批准草稿只放在 Git 忽略的 `content/articles.local.json`，全文审稿材料放在被忽略的 `output/`；
预览合并公开和本地文章，公开文章文件若出现 `draft` 会直接报错。
默认构建只为 `published` 文章生成页面和列表，草稿标题与正文也不会进入浏览器脚本。
`pnpm build:preview` 才会生成含草稿的本地审阅产物；它无法通过生产发布检查。
开发期间修改文章 JSON 后，重启对应开发命令，或运行 `pnpm content:preview` /
`pnpm content:production` 刷新数据。`content/generated/` 是自动生成文件，不需手工编辑或提交。
先在独立分支展示完整预览和待审全文，用户确认后再把文章从本地文件移到公开文件，设为 `published`。
不要强行提交被忽略的私人文件；推送到公开 GitHub 仓库的草稿源文件和审稿文档仍可被读取。

网站由 GitHub Pages 托管。每次更新 `main`，GitHub 会生成一篇明确标记、无个人经历的测试草稿，
先运行 `pnpm test:preview`，
再运行 `pnpm test` 生成并检查不含草稿的生产版，最后用 `pnpm verify:production`
复核构建模式、目录入口和全部产物中的草稿文本，全部通过后才上传发布；拉取请求只检查，不发布。
本地也按这个顺序测试，确保最后留下的是生产产物。
测试还覆盖中英文初始正文与元数据、旧语言链接及返回行为，以及邮箱复制失败后的处理。

本轮尚未发布的 V2 改动，获批后需从 `origin/main` 新建干净发布分支，只应用获批的最终文件快照。
不能直接合并或推送含旧版未批准草稿正文的本地开发历史；只删除最新文件中的正文不会清除历史记录。

以后可以用任何编辑器或编程助手修改这个仓库，再合并或推送到 `main`。
无需回到 ChatGPT 发布，也无需单独提供云服务密钥；发布进度在仓库的 Actions 中查看。
域名仍是 `yanbaoli.me`，其他子域名和邮件配置不受这条发布流程影响。
