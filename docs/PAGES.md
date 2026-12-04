# GitHub Pages 部署

在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。推送到 `main` 会自动触发 `Deploy DUI docs` 工作流，站点地址为 <https://doors-chinese-wiki.github.io/DUI/>。

## 发布产物

工作流会执行单元测试、构建文档和 MediaWiki 包，并用 Chrome 跑完 MediaWiki 集成测试后发布 `dist/`：

| 路径 | 内容 |
| :--- | :--- |
| `/DUI/` | 交互式组件文档 |
| `/DUI/mediawiki/` | MediaWiki 验证页、脚本、样式与素材 |
| `/DUI/downloads/dui-mediawiki-0.1.2.zip` | MediaWiki 发行包 ZIP |

## 本地预览

```sh
npm ci
npm run build:pages
npm run preview -- --host 127.0.0.1 --base /DUI/
```

打开 `/DUI/` 与 `/DUI/mediawiki/` 检查资源与下载链接。`dist/`、`dist-mediawiki/` 和 `artifacts/` 均为构建产物，不提交到仓库。

## 常见问题

- **`npm ci` 失败**：确认 `package-lock.json` 与 `package.json` 同步。
- **静态资源 404**：确认路径以 `/DUI/` 开头，改仓库名或域名时同步更新 `DUI_BASE_PATH`、README 和 MediaWiki 配置。
- **部署权限错误**：检查工作流的 `pages: write` 与 `id-token: write` 权限。
