# 如何贡献资料

## 给同学

登录 GitHub，打开[投稿表单](https://github.com/3834985315-cpu/final-review-site/issues/new?template=share.yml)，填写课程、标题、类型、简介、来源和授权依据。拖入附件或填写可公开访问的链接，勾选确认并提交。需要资料也可以[提出需求](https://github.com/3834985315-cpu/final-review-site/issues/new)。

提交后 Issue、PR 和附件可能立即公开。先移除个人信息、批注和文件元数据。请勿上传盗版教材、付费题库、未经授权的内部课件或未公开试卷。不确定权属时只提需求。

## 给维护者

1. 核对投稿来源和分发许可，查看文件内容、元数据及外链，确认没有敏感信息、可疑代码或临时令牌。不要运行来历不明的附件。授权不明暂不收录。
2. 在分支中编辑 `src/data/courses.json`。新课程需要唯一的 id、name 和 subject，没有自定义图标时自动使用书本图标。
3. 将已获许可的附件放入 `public/resources/课程id/`，使用小写英文字母、数字、连字符或下划线命名。单文件最多 25 MiB，过大时优先提供已核验的官方 HTTPS 直链。不要带账号、查询参数、片段或临时签名。
4. 参照 `src/data/resources.json` 新增条目，填写稳定唯一的 id、courseId、title、chapter、term、type、tags、description、author、source、license、updatedAt、format、path、url 和 isExample。实际投稿设为 false。path 从 resources/ 起算，纯外链的 path 填 null。资料类型从笔记、练习、代码、公式、解析、课件、链接、试卷中选。更新日期用 YYYY-MM-DD。
5. 需要自测时，在 `src/data/quizzes.json` 按 resourceId 关联一个知识点，选项从 0 开始计数，附正确答案和解析。当前每份资料关联一道题。
6. 执行 `npm test` 和 `npm run build`，检查预览与下载。提交 PR，写明来源和授权，关联相应 Issue。复核变更清单和 CI 结果，通过后合并到 main。等待 Site 工作流成功，在已发布页面再次确认资料可下载。
