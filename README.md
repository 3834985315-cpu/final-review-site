# 期末复习站

中文静态复习资料库，用 React、TypeScript 和 Vite 构建。支持课程浏览、组合筛选、收藏、倒计时、待办、知识点卡片和错题重练。初始内容是本站原创示例，未收录任何学校的试卷或内部资料。

## 投稿与维护

- [提交资料](https://github.com/3834985315-cpu/final-review-site/issues/new?template=share.yml)需要登录 GitHub。可附文件或合法链接。请注意投稿本身公开。
- 修改课程和收录投稿的步骤见 [贡献指南](CONTRIBUTING.md)。审核后合并到 main，Actions 会自动发布。
- 源码采用 [MIT](LICENSE)。学习资料见[资料授权说明](CONTENT-LICENSES.md)。

## 本地运行

使用 Node.js 24 和 npm。在项目目录运行以下命令。

```sh
npm ci
npm run dev
```

- `npm run validate:content` 检查课程、题目、资料和附件。可加 `-- --links` 检查外链，对跳转、超时或不支持 HEAD 的站点还需手动核对。
- `npm test` 运行单元测试。生产构建 `npm run build` 包含内容校验、类型检查，生成 dist。用 `npm run preview` 预览。
- 安装 Chrome 后，在构建完成后运行 `npm run test:e2e`。它会启动临时预览，检查桌面和手机交互，截图保存在 .test。浏览器测试基于当前示例集，替换示例时请同步调整测试数据。设置 TEST_URL 可直接验证已部署的网站。
- 个人数据仅保存在浏览器 localStorage。在“我的复习”底部可重置。索引包含资料元数据、本地 Markdown、纯文本和代码正文。PDF 由浏览器打开，Office 文件下载查看，未提取二进制附件正文。

## 部署

GitHub Pages 使用 Settings → Pages → GitHub Actions。仓库默认分支为 main，工作流按 GITHUB_REPOSITORY 自动选择项目子路径或根路径。PR 只校验和构建。若手动模拟项目路径，在 PowerShell 中设置 `$env:SITE_BASE='/final-review-site/'` 后执行构建和预览，结束后清除此环境变量。

Cloudflare Pages 可选用 Git 集成，生产分支 main，项目根目录为仓库根，构建命令 `npm run build`，输出目录 `dist`，设置 NODE_VERSION=24 和 SITE_BASE=/。使用其他仓库时，配置 VITE_REPOSITORY 为对应的 owner/repo。只填公开仓库名，不要放入令牌。无需常驻服务器。
