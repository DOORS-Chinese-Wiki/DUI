# 发布到 Miraheze Developers Wiki

在仓库根目录运行 `npm ci && npm run pack:miraheze`，将 `artifacts/dui-miraheze-submission-<版本>/` 中的文件按顺序发布到 `dev.miraheze.org`：

| 文件 | 目标页面 |
| :--- | :--- |
| `DUI-runtime.js` | `User:Yatmt/DUI-runtime.js` |
| `DUI.css` | `User:Yatmt/DUI.css` |
| `DUI.js` | `User:Yatmt/DUI.js` |

- 说明与示例页：`DUI.mw` → `DUI`，`DUI-Demo.mw` → `DUI/Demo`。
- 站点接入：将 `install.js` 加入本站 `MediaWiki:Common.js`（个人试用加到 `User:Yatmt/common.js`）；需要 `{{DUI}}` 时将 `Template-DUI.mw` 存为 `Template:DUI`。
- 升级顺序：先更新 `DUI.css` 和 `DUI-runtime.js`，最后更新 `DUI.js`。
- 字体：默认从 WikiTide 读取 DOORS Remake；如需加载 Oswald、Rubik、Inconsolata，在 ManageWiki 的 CSP 列表中启用 **Google Fonts**。
- 如果保存 `User:Yatmt/DUI.css` 时触发 AbuseFilter，将页面名、时间和截图交给 Developers Wiki 管理员复核。
