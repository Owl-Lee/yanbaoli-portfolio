# 文章维护与审稿流程 / Article review workflow

公开网站和公开仓库只应包含已获作者批准的文章。完整待审正文与审稿资料保留在本地。

## 中文

1. 草稿写入被 Git 忽略的 `content/articles.local.json`，保持 `status: "draft"`；不要把标题、摘要或全文复制到公开仓库的文档中。
2. 使用本地预览审阅两种语言的完整内容。全文审稿文件放在仓库外的本地输出目录；`noindex` 只是搜索收录提示，不是隐私或访问控制。
3. 作者明确批准最终内容后，才将相应文章迁入 `content/articles.json`，设为 `published` 并记录真实发表日期。仅修改草稿时不要伪造发表日期。
4. 发布前同时检查生产构建、仓库文件和即将推送的提交历史，确保未批准内容没有随任何一种形式公开。已有本地草稿历史须留在本地，不随发布推送。

具体维护和构建步骤见 [内容维护说明](CONTENT_GUIDE.md)。

## English

1. Keep drafts in the Git-ignored `content/articles.local.json` with `status: "draft"`. Do not copy unapproved titles, summaries, or full text into public repository documentation.
2. Review the complete text in both languages through the local preview. Keep full review documents in a local output directory outside the repository. `noindex` is a search-indexing instruction, not privacy or access control.
3. Only after the author approves the final content, move the approved article into `content/articles.json`, set its status to `published`, and record the actual publication date. Editing a draft does not create a publication date.
4. Before publishing, inspect the production build, repository files, and commit history being pushed. Unapproved content must be absent from all three. Keep earlier local draft history local.

See the [content guide](CONTENT_GUIDE.md) for maintenance and build steps.
