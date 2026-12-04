# MediaWiki 安装与使用

管理员在 `MediaWiki:Common.js` 中接入 DUI；如果站点已安装，可直接跳到[词条写法](#词条写法)。

## 安装方式

### 方式一：Miraheze 站点

在 `MediaWiki:Common.js`（或个人测试页 `Special:MyPage/common.js`）中加入：

```js
mw.loader.load('https://dev.miraheze.org/w/index.php?title=User:Yatmt/DUI.js&action=raw&ctype=text/javascript');
```

- 标题和物品栏角标默认从 WikiTide 读取 [DOORS Remake](https://static.wikitide.net/stackdwiki/0/0c/DOORSRemake-Regular.woff2)。
- 需要 Oswald、Rubik、Inconsolata 时，在 ManageWiki 的 CSP 服务列表中启用 **Google Fonts**；未启用时自动回退系统字体。
- 自行更新 Developers Wiki 源码页的步骤见 [`mediawiki/miraheze/README.md`](../mediawiki/miraheze/README.md)。

### 方式二：静态托管 / GitHub Pages

自行托管时先打包：

```sh
npm ci
npm run pack:mediawiki
```

上传整个 `dist-mediawiki/`（或解压 `artifacts/dui-mediawiki-<版本>.zip` 内的 `dui-mediawiki/`），保留子目录结构。`artifacts/dui-mediawiki-<版本>.tgz` 可作为本地 npm 包安装。

在 `MediaWiki:Common.js` 中设置 `baseUrl` 并追加 `integration/bootstrap.js` 的内容：

```js
window.DUIConfig = {
  baseUrl: 'https://doors-chinese-wiki.github.io/DUI/mediawiki/',
  sound: false,
  volume: 0.42
};
// 在下方粘贴 integration/bootstrap.js
```

> 自托管时请把脚本、样式和素材域名加入站点 CSP；跨域托管字体时需开启 CORS。

如果站点安装了 Gadgets 扩展，也可将上述代码保存到 `MediaWiki:Gadget-DUI.js`，并在 `MediaWiki:Gadgets-definition` 中添加：

```text
* DUI[ResourceLoader|default]|DUI.js
```

## 词条写法

### 直接写 HTML

用 `data-dui` 指定组件名，`data-dui-props` 传入 JSON 参数（外层单引号、JSON 内双引号，单引号用 `&#39;` 转义）。`<div>` 内部文字作为加载前的后备内容：

```html
<div class="dui-widget" data-dui="inventory"
  data-dui-props='{"label":"随身物品栏","defaultValue":null,"items":[{"id":"lighter","icon":"lighter","label":"打火机","charge":0.8},{"id":"key","icon":"skeletonKey","label":"骷髅钥匙","count":1,"size":"sm"},{"id":"compass","icon":"compass","label":"指南针","size":"sm","shape":"circle"}]}'>
  随身物品包括打火机、骷髅钥匙和指南针。
</div>
```

### 使用模板 `Template:DUI`

将静态包中的 `integration/Template-DUI.wikitext`（或 Miraheze 包中的 `Template-DUI.mw`）保存为 `Template:DUI` 后即可用模板调用（JSON 内竖线写作 `{{!}}`）：

```wikitext
{{DUI
|组件=button
|参数={"label":"开始游戏","action":"host-game"}
|后备文字=开始游戏
}}
```

### 嵌套组合

容器类组件通过 `children` 嵌套子组件（不要在 `.dui-widget` 内再嵌套 `.dui-widget`）：

```html
<div class="dui-widget" data-dui="panel"
  data-dui-props='{"title":"设置","children":[{"component":"slider","props":{"label":"大厅音乐","defaultValue":20}},{"component":"switch","props":{"label":"减小动作幅度","defaultChecked":true}}]}'>
  大厅音乐设为 20，已开启减小动作幅度。
</div>
```

更多示例见静态包中的 `integration/examples.wikitext`。

## 使用本站 Wiki 文件

`icon`、`item-slot` 及物品栏条目都支持 `file` 参数（保留 `icon` 可在文件缺失时回退；不需要随文字着色时设 `"mask": false`）：

```wikitext
{{DUI|组件=inventory
|参数={"items":[{"id":"lighter","icon":"lighter","file":"File:Icon lighter2.png","label":"打火机"}]}
|后备文字=物品栏里有一只打火机
}}
```

- **局部替换**：HTML 使用 `data-dui-assets`、模板使用 `素材={...}`、`DUI.mount` 使用 `assets` 字段。
- **全站替换**：加载前配置 `window.DUIConfig.wikiAssets`（或加载后调用 `DUI.configure({ wikiAssets })`）：

```js
window.DUIConfig = {
  ...window.DUIConfig,
  wikiAssets: {
    'items/lighter.png': 'File:Icon lighter2.png',
    'audio/hover.mp3': 'File:SoundHover.mp3'
  }
};
```

查找优先级：`file` → 组件 `assets` → 全站 `wikiAssets` → DOORS Wiki 默认文件（可用 `preferWikiAssets: false` 关闭）→ 发行包内置素材。

## 组件参数速查

常用图标名见 `src/components/Icon/assets.ts`（如 `settings`、`backpack`、`lighter`、`skeletonKey`）。

| `data-dui` | 主要 JSON 参数 |
| :--- | :--- |
| `button` | `label`、`variant`、`size`、`disabled`、`loading`、`fullWidth`、`action` |
| `icon` | `name`、`file`、`alt`、`size`、`tone`、`mask` |
| `lobby-icon` | `icon`（素材名或 `codes`）、`label`、`disabled` |
| `lobby` | `showStore`、`items`（图标名数组）、`label` |
| `text` | `text`、`variant`、`tone`、`align`、`truncate`、`as`（span/p/strong/em/h2/h3/code） |
| `kbd` | `text`、`size` |
| `space` | `direction`、`size`、`align`、`justify`、`wrap`、`children` |
| `grid` | `columns`（1–12）、`minItemWidth`、`gap`、`responsive`、`children` |
| `layout` | `maxWidth`、`padding`、`children` |
| `divider` | `orientation`、`tone`、`label` |
| `slider` | `label`、`description`、`min`、`max`、`step`、`defaultValue`、`disabled` |
| `switch` | `label`、`description`、`defaultChecked`、`size`、`disabled` |
| `search` | `label`、`placeholder`、`defaultValue`、`shortcut`、`size`、`disabled` |
| `panel` | `title`、`description`、`footer`、`closable`、`closeLabel`、`children` |
| `panel-section` | `title`、`children` |
| `tabs` | `label`、`defaultValue`、`items`（`value`、`label`、`disabled`、`content`） |
| `item-slot` | `icon`、`file`、`label`、`count`、`shortcut`、`selected`、`disabled`、`size`、`shape`、`charge` |
| `inventory` | `label`、`defaultValue`、`items`（每项含唯一 `id` 及 `item-slot` 参数） |
| `currency` | `kind`（knobs/gold/revive/candy）、`value`、`label`、`size`、`showLabel` |
| `currency-group` | `children` |
| `shop-item` | `item`、`name`、`description`、`price`、`currency`、`owned`、`available`、`disabled` |
| `achievement` | `achievement`（welcome/outOfMyWay/rockBottom）、`title`、`description`、`unlocked`、`progress`、`max` |
| `dialog` | `title`、`description`、`triggerLabel`、`defaultOpen`、`closeLabel`、`closeOnBackdrop`、`footer`、`children` |

## 站点脚本 API

### 监听事件

组件交互事件通过 `dui:action` 冒泡（`detail` 含 `component`、`action` 及可选 `value`），错误通过 `dui:error` 报告：

```js
document.addEventListener('dui:action', function (event) {
  var detail = event.detail;
  if (detail.component === 'lobby' && detail.value === 'settings') {
    // 自定义处理
  }
});

document.addEventListener('dui:error', function (event) {
  console.warn('DUI:', event.detail.message);
});
```

### 手动挂载与更新

页面加载及 MediaWiki `wikipage.content` 钩子会自动扫描组件；脚本动态插入节点后可调用 `DUI.scan(container)`。需要编程控制时使用 `DUI.mount`：

```js
const el = document.getElementById('my-widget');
const handle = DUI.mount(el, {
  component: 'currency',
  props: { kind: 'knobs', value: 1250 }
});

handle.update({
  component: 'currency',
  props: { kind: 'knobs', value: 1300 }
});
```

- `handle.unmount()` 恢复占位内容，`DUI.destroy()` 卸载全部组件并停止监听。
- `DUI.configure({ sound: true })` 可在运行期修改全局配置而不重置已挂载组件。
- `dui.js` 挂载到 `window.DUI`；ESM 入口为 `dui.mjs`（需先引入同目录 `dui.css`），均已内置 React。

## 排查与升级说明

- **样式隔离**：组件样式限定在 `.dui-scope` 内；只剩占位文字时先检查脚本和样式请求，出现 `data-dui-state="error"` 时检查 JSON 格式或查看 `dui:error`。
- **从 0.1.0 升级大厅菜单**：0.1.1 起修复了移动端大厅换行与溢出，升级时需同时更新 `dui.js` 与 `dui.css`（Miraheze 先更 `DUI.css` 和 `DUI-runtime.js`，再更 `DUI.js`），并移除旧站点样式里写死的移动端尺寸规则。

<details>
<summary>标准大厅组合 HTML 结构与 MediaWiki 官方文档</summary>

```html
<div class="dui-lobby-example">
  <div class="dui-lobby-host">
    <div class="dui-widget" data-dui="button"
      data-dui-props='{"label":"HOST GAME","action":"host-game"}'>HOST GAME</div>
  </div>
  <div class="dui-lobby-navigation">
    <div class="dui-widget" data-dui="lobby"
      data-dui-props='{"showStore":true}'>大厅菜单</div>
  </div>
</div>
```

- [ResourceLoader](https://www.mediawiki.org/wiki/ResourceLoader/Developing_with_ResourceLoader)
- [MediaWiki JS Hooks](https://doc.wikimedia.org/mediawiki-core/master/js/Hooks.html)
- [Gadgets 扩展](https://www.mediawiki.org/wiki/Extension:Gadgets)
- [魔术字](https://www.mediawiki.org/wiki/Help:Magic_words#Miscellaneous)

</details>
