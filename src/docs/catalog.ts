export interface PropDefinition {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface DocPage {
  title: string;
  component: string;
  group: string;
  description: string;
  imports: string;
  note?: string;
  api: { component: string; props: PropDefinition[] }[];
}

const props = (rows: string[][]): PropDefinition[] =>
  rows.map(([name, type, defaultValue, description]) => ({ name, type, defaultValue, description }));

const lobbyMenuApi = {
  component: 'LobbyMenu',
  props: props([
    ['showStore', 'boolean', 'true', '是否展示左侧商店大按钮；仅需快捷图标栏时传 false。'],
    ['items', 'readonly LobbyIconName[]', 'lobbyMenuIcons', '自定义快捷图标列表和顺序，支持内置图标名与 codes。'],
    ['onAction', '(action: LobbyMenuAction) => void', '—', '点击任意入口时回调对应图标名或 store。'],
    ['aria-label', 'string', "'大厅菜单'", '供屏幕阅读器识别的区域名称。'],
  ]),
};

const lobbyIconButtonApi = {
  component: 'LobbyIconButton',
  props: props([
    ['icon', "DoorsIconName | 'codes'", '必填', '要显示的图标名，传 codes 时渲染兑换码图标。'],
    ['aria-label', 'string', '素材名称', '自定义按钮的朗读标签。'],
    ['onClick', 'MouseEventHandler<HTMLButtonElement>', '—', '鼠标点击或键盘回车触发。'],
    ['disabled', 'boolean', 'false', '置灰并禁止点击、放大和反色动效。'],
  ]),
};

export const docPages = {
  panel: {
    title: '面板',
    component: 'Panel',
    group: '布局组件',
    description: '带 DOORS 粗边框与标题栏的内容容器，配合 PanelSection 可把设置项或表单按区块分组。',
    imports: "import { Panel, PanelSection } from './components';",
    note: '关闭、保存与重置逻辑均由外层状态控制，组件本身只负责呈现和回调。',
    api: [
      {
        component: 'Panel',
        props: props([
          ['title', 'ReactNode', '必填', '顶部标题，同时作为容器的无障碍区域名。'],
          ['description', 'ReactNode', '—', '标题下方的简短说明。'],
          ['footer', 'ReactNode', '—', '底部操作栏，常放确认或重置按钮。'],
          ['onClose', '() => void', '—', '传入后右上角会出现关闭按钮。'],
          ['closeLabel', 'string', "'关闭面板'", '关闭按钮的朗读文本。'],
          ['headingLevel', '2 | 3', '3', '标题对应的 HTML 标题级别。'],
        ]),
      },
      {
        component: 'PanelSection',
        props: props([
          ['title', 'ReactNode', '必填', '分组条标题，自带深棕底色横条。'],
          ['children', 'ReactNode', '—', '分组内的控件或内容。'],
        ]),
      },
    ],
  },
  search: {
    title: '搜索与按键',
    component: 'SearchField / Kbd',
    group: '输入组件',
    description: '带放大镜与右侧快捷键角标的搜索框，常用来筛选词条、成就或物品列表。',
    imports: "import { SearchField, Kbd } from './components';",
    note: 'shortcut 只负责画按键帽，实际热键监听需要在页面里自己绑定。',
    api: [
      {
        component: 'SearchField',
        props: props([
          ['value / defaultValue', 'string', '—', '受控或非受控的输入内容。'],
          ['onChange', 'ChangeEventHandler<HTMLInputElement>', '—', '原生输入变化事件。'],
          ['shortcut', 'ReactNode', "'/'", '右侧显示的按键帽，传 null 可隐藏。'],
          ['size', "'sm' | 'md'", "'md'", '控制输入框与按键帽大小。'],
          ['aria-label', 'string', "'搜索'", '输入框无障碍名称。'],
          ['disabled', 'boolean', 'false', '禁用输入与悬停高亮。'],
          ['className / inputClassName', 'string', '—', '分别给外框和内部 input 追加类名。'],
        ]),
      },
      {
        component: 'Kbd',
        props: props([
          ['children', 'ReactNode', '—', '按键文字，渲染为原生 <kbd> 标签。'],
          ['size', "'sm' | 'md'", "'md'", '按键帽尺寸。'],
        ]),
      },
    ],
  },
  tabs: {
    title: '标签页',
    component: 'Tabs',
    group: '导航组件',
    description: '在同一区域内切换不同视图，切走后原面板里的表单状态仍会保留。',
    imports: "import { Tabs, type TabItem } from './components';",
    note: '支持 ← / → 方向键切换（自动跳过禁用项），Home / End 可直接跳到首尾。',
    api: [
      {
        component: 'Tabs',
        props: props([
          ['items', 'TabItem[]', '必填', '标签配置数组，含唯一 value、label、content，可选 icon 与 disabled。'],
          ['label', 'string', '必填', '标签栏的无障碍名称。'],
          ['value / defaultValue', 'string', '首个可用项', '受控当前值或初始选中值。'],
          ['onValueChange', '(value: string) => void', '—', '切换标签时触发。'],
        ]),
      },
    ],
  },
  inventory: {
    title: '物品栏',
    component: 'InventoryBar',
    group: '物品与商店',
    description: '还原游戏底部的单行道具栏：鼠标悬停时当前格子放大，两侧自动让位，窄屏支持横向滑动。',
    imports: "import { ItemSlot, InventoryBar, type InventoryItem } from './components';",
    note: '焦点落在物品栏内时，直接按数字键 1–9 就能切到对应槽位；count 标数量，charge 画耐久条。',
    api: [
      {
        component: 'InventoryBar',
        props: props([
          ['items', 'InventoryItem[]', '必填', '槽位列表，需唯一 id，可选 icon、label、count、charge、size、shape、disabled。'],
          ['value / defaultValue', 'string | null', '首个可用项', '当前选中项，传 null 表示全部不选中。'],
          ['onValueChange', '(id: string) => void', '—', '切换选中槽位时回调。'],
          ['aria-label', 'string', "'物品栏'", '物品栏的无障碍名称。'],
        ]),
      },
      {
        component: 'ItemSlot',
        props: props([
          ['icon', 'DoorsIconName', '—', '内置道具图标名；不传时渲染空槽位。'],
          ['label', 'string', '素材名称', '自定义槽位名称。'],
          ['count', 'number', '—', '堆叠数量（至少为 1，含 x1）。'],
          ['size', "'sm' | 'md'", "'md'", '常规主槽位或紧凑副槽位。'],
          ['shape', "'square' | 'circle'", "'square'", '圆角方形或圆形外框。'],
          ['charge', 'number', '—', '剩余电量/耐久（自动限制在 0–1），同时写入无障碍百分比。'],
          ['shortcut', 'ReactNode', '—', '左上角快捷键编号。'],
          ['selected / disabled', 'boolean', 'false', '选中高亮或禁用状态。'],
        ]),
      },
    ],
  },
  currency: {
    title: '货币展示',
    component: 'CurrencyDisplay',
    group: '数据展示',
    description: '展示门把手、金币、复活次数或糖果余额，自动按千分位格式化数字。',
    imports: "import { CurrencyDisplay, CurrencyGroup } from './components';",
    api: [
      {
        component: 'CurrencyDisplay',
        props: props([
          ['kind', "'knobs' | 'gold' | 'revive' | 'candy'", '必填', '货币种类与对应图标。'],
          ['value', 'number', '必填', '数值；负数或 NaN 自动归零，小数向下截断。'],
          ['label', 'string', '资源名称', '自定义名称（用于无障碍及可见标签）。'],
          ['size', "'sm' | 'md'", "'md'", '图标与数字字号。'],
          ['showLabel', 'boolean', 'false', '是否在数字旁一并显示文字名称。'],
        ]),
      },
      {
        component: 'CurrencyGroup',
        props: props([
          ['children', 'ReactNode', '—', '放入多个 CurrencyDisplay 并排展示。'],
          ['aria-label', 'string', "'货币余额'", '整组余额的无障碍名称，宽度不足自动换行。'],
        ]),
      },
    ],
  },
  shop: {
    title: '商店物品卡',
    component: 'ShopItemCard',
    group: '物品与商店',
    description: '用于大厅或 Jeff 商店的商品卡片，集成物品图标、价格标签与购买/已拥有/售罄状态。',
    imports: "import { ShopItemCard } from './components';",
    note: '下方示例会扣减演示用的旋钮余额，并把已买物品切换成「已拥有」。',
    api: [
      {
        component: 'ShopItemCard',
        props: props([
          ['item', 'DoorsIconName', '必填', '商品对应的内置道具图标。'],
          ['name / description', 'string / ReactNode', '素材名称 / —', '商品标题与简介。'],
          ['price', 'number', '必填', '标价，沿用货币展示的数值清洗规则。'],
          ['currency', 'CurrencyKind', "'knobs'", '计价货币类型。'],
          ['owned', 'boolean', 'false', '标为已拥有并锁定购买按钮。'],
          ['available', 'boolean', 'true', '传 false 时显示售罄并禁用。'],
          ['disabled', 'boolean', 'false', '外部禁用状态（如余额不够）。'],
          ['onPurchase', '() => void', '—', '点击购买时触发，扣款与拥有状态由外层维护。'],
        ]),
      },
    ],
  },
  achievements: {
    title: '成就卡',
    component: 'AchievementCard',
    group: '数据展示',
    description: '还原 DOORS 游戏内横幅式成就卡片：顶部状态眉标、3px 奶白圆角边框、圆形徽章，以及标题、副标题台词、达成条件与可选进度条。',
    imports: "import { AchievementCard, doorsAchievementAssets } from './components';",
    note: '传入 eyebrow={null} 可隐藏顶部眉标，适合多条成就紧凑堆叠展示。',
    api: [
      {
        component: 'AchievementCard',
        props: props([
          ['achievement', 'DoorsAchievementName', '必填', '内置徽章名：welcome、outOfMyWay、rockBottom。'],
          ['title', 'string', '徽章名称', '成就标题，默认取内置徽章名。'],
          ['subtitle', 'ReactNode', '—', '标题下方的趣味台词或副标题（如 Welcome to the Hotel!）。'],
          ['description', 'ReactNode', '—', '解锁条件或补充说明。'],
          ['eyebrow', 'ReactNode', "'UNLOCKED / LOCKED ACHIEVEMENT'", '横幅上方眉标；传 null 隐藏。'],
          ['unlocked', 'boolean', 'false', '是否已解锁；未解锁时边框变暗、徽章去色。'],
          ['progress', 'number', '—', '传入后在底部渲染进度条，数值自动限制在 0 到 max。'],
          ['max', 'number', '1', '进度上限，非法值回退为 1。'],
        ]),
      },
    ],
  },
  dialog: {
    title: '弹窗',
    component: 'Dialog',
    group: '交互能力',
    description: '模态对话框，打开时自动锁住焦点在窗口内，按 Esc 关闭后焦点自动回到触发按钮。',
    imports: "import { Dialog, Button } from './components';",
    note: '受控组件：由父组件传入 open，并在 onOpenChange 中同步开关状态。',
    api: [
      {
        component: 'Dialog',
        props: props([
          ['open', 'boolean', '必填', '控制弹窗显示或隐藏。'],
          ['onOpenChange', '(open: boolean) => void', '必填', '按 Esc、点关闭按钮或点遮罩时回调。'],
          ['title', 'ReactNode', '必填', '弹窗标题。'],
          ['description', 'ReactNode', '—', '标题下方说明，自动绑定 aria-describedby。'],
          ['footer', 'ReactNode', '—', '底部按钮区。'],
          ['closeLabel', 'string', "'关闭弹窗'", '右上角关闭按钮的朗读标签。'],
          ['closeOnBackdrop', 'boolean', 'true', '是否允许点击半透明遮罩关闭。'],
        ]),
      },
    ],
  },
  actions: {
    title: '按钮',
    component: 'Button',
    group: '基础组件',
    description: 'DOORS 风格的交互按钮，内置 5 种视觉层级、3 种尺寸、加载态和图标位。',
    imports: "import { Button, Icon } from './components';",
    note: '仅放图标时记得加 aria-label；需要渲染成链接时开启 asChild 并包一个 <a> 标签。',
    api: [
      {
        component: 'Button',
        props: props([
          ['variant', "'primary' | 'secondary' | 'ghost' | 'plain' | 'danger'", "'primary'", '按钮层级样式。'],
          ['size', "'sm' | 'md' | 'lg'", "'md'", '按钮高度、内边距与字号。'],
          ['leadingIcon / trailingIcon', 'ReactNode', '—', '放在文字前后的图标。'],
          ['loading', 'boolean', 'false', '切换加载态并阻止重复点击。'],
          ['loadingLabel', 'string', "'Loading'", '加载态下供读屏软件播报的文本。'],
          ['disabled', 'boolean', 'false', '原生禁用。'],
          ['iconOnly / fullWidth', 'boolean', 'false', '正方形纯图标按钮，或横向撑满容器。'],
          ['asChild', 'boolean', 'false', '把按钮样式和事件透传给唯一子元素。'],
        ]),
      },
    ],
  },
  icons: {
    title: '图标',
    component: 'Icon',
    group: '基础组件',
    description: '渲染 DOORS 内置界面与道具图标，支持单色蒙版着色；搭配 LobbyIconButton 可组成大厅入口。',
    imports: "import { LobbyMenu, LobbyIconButton, Icon } from './components';",
    api: [
      lobbyIconButtonApi,
      lobbyMenuApi,
      {
        component: 'Icon',
        props: props([
          ['name', 'DoorsIconName', '—', '内置界面或物品图标名。'],
          ['src', 'string', '—', '自定义图片地址，传入后优先于 name。'],
          ['size', '16 | 20 | 24 | 32 | 48 | 64', '24', '图标边长（px）。'],
          ['tone', "'inherit' | 'cream' | 'muted' | 'accent' | 'danger'", "'inherit'", '单色蒙版模式下的填充色。'],
          ['alt', 'string', '—', '有语义图标的替代文本。'],
          ['mask', 'boolean', '按素材类型', '是否按单色 CSS Mask 渲染。'],
        ]),
      },
    ],
  },
  typography: {
    title: '文字',
    component: 'Text',
    group: '基础组件',
    description: '统一管理 DOORS 展示字体、标题字阶、正文、注释和等宽代码排版。',
    imports: "import { Text } from './components';",
    api: [
      {
        component: 'Text',
        props: props([
          ['as', 'ElementType', "'span'", '最终输出的 HTML 标签。'],
          ['variant', "'display' | 'h1' | 'h2' | 'h3' | 'label' | 'body' | 'small' | 'caption' | 'code'", "'body'", '对应的字族、字号与行高。'],
          ['tone', "'inherit' | 'default' | 'cream' | 'muted' | 'quiet' | 'accent' | 'danger'", "'default'", '文字颜色，inherit 跟随父容器。'],
          ['align', "'start' | 'center' | 'end'", "'start'", '文本对齐方向。'],
          ['truncate', 'boolean', 'false', '超出单行时截断并显示省略号。'],
        ]),
      },
    ],
  },
  slider: {
    title: '滑动条',
    component: 'Slider',
    group: '输入组件',
    description: '点阵轨道风格的数值滑动条，适合音量、灵敏度等连续调节项。',
    imports: "import { Slider } from './components';",
    note: '支持方向键按步长微调，按 Home / End 立即跳至最小或最大值。',
    api: [
      {
        component: 'Slider',
        props: props([
          ['label / description', 'ReactNode', '—', '滑块名称与辅助说明。'],
          ['value', 'number', '—', '受控数值，与 onValueChange 配合。'],
          ['defaultValue', 'number', '0', '非受控初始值。'],
          ['min / max', 'number | string', '0 / 100', '允许调节的上下限。'],
          ['step', 'number | string', '1', '每次步进的增量。'],
          ['onValueChange', '(value: number) => void', '—', '拖动或键盘改变数值时回调。'],
          ['disabled', 'boolean', 'false', '禁用拖动与键盘调节。'],
        ]),
      },
    ],
  },
  switch: {
    title: '开关',
    component: 'Switch',
    group: '输入组件',
    description: '用于布尔设置项的拨动开关，点击整行文字标签或按空格键均可切换。',
    imports: "import { Switch } from './components';",
    note: 'onChange 返回原生表单事件，只关心开关结果时直接用 onCheckedChange。',
    api: [
      {
        component: 'Switch',
        props: props([
          ['label / description', 'ReactNode', '—', '选项标题与补充说明。'],
          ['checked', 'boolean', '—', '受控布尔状态。'],
          ['defaultChecked', 'boolean', 'false', '非受控初始开关状态。'],
          ['onCheckedChange', '(checked: boolean) => void', '—', '切换后回调最新布尔值。'],
          ['size', "'sm' | 'md'", "'md'", '开关尺寸。'],
          ['disabled', 'boolean', 'false', '禁用交互。'],
        ]),
      },
    ],
  },
  layout: {
    title: '布局',
    component: 'Layout & Space',
    group: '布局组件',
    description: '一套轻量布局原语：Layout 控版心宽度，Space 管间距对齐，Grid 排多列卡片，Divider 画分隔线。',
    imports: "import { Layout, Space, Grid, Divider } from './components';",
    note: '需要严格固定列数时，同时传 columns 和 responsive={false}。',
    api: [
      {
        component: 'Layout',
        props: props([
          ['as', 'ElementType', "'div'", '渲染的语义标签。'],
          ['maxWidth', "'prose' | 'content' | 'wide' | 'full'", "'content'", '最大版心宽度。'],
          ['padding', "'none' | 'compact' | 'default' | 'spacious'", "'default'", '左右响应式留白。'],
        ]),
      },
      {
        component: 'Space',
        props: props([
          ['direction', "'horizontal' | 'vertical'", "'horizontal'", '主轴排布方向。'],
          ['size', "'none' | 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'", "'md'", '子项间距，对应间距 token。'],
          ['align / justify', "CSSProperties['alignItems'] / CSSProperties['justifyContent']", '—', '交叉轴与主轴对齐方式。'],
          ['wrap', 'boolean', 'false', '宽度不足时自动折行。'],
        ]),
      },
      {
        component: 'Grid',
        props: props([
          ['columns', 'number', '—', '指定列数（配合 responsive={false} 固定）。'],
          ['minItemWidth', 'number | string', '208', '自适应网格下每列最小宽度。'],
          ['gap', 'SpaceSize', "'md'", '网格行列间距。'],
          ['responsive', 'boolean', 'true', '开启按视口宽度的自适应折列。'],
        ]),
      },
      {
        component: 'Divider',
        props: props([
          ['orientation', "'horizontal' | 'vertical'", "'horizontal'", '水平或垂直方向。'],
          ['tone', "'subtle' | 'accent'", "'subtle'", '柔和深棕线或高亮奶白线。'],
          ['label', 'ReactNode', '—', '嵌在线条中间的短文字。'],
        ]),
      },
    ],
  },
  sound: {
    title: '音效',
    component: 'SoundProvider',
    group: '交互能力',
    description: '给包裹范围内的交互组件接上 DOORS 悬停、按下与点击音效，默认静音，传 enabled 开启。',
    imports: "import { SoundProvider, Button } from './components';",
    api: [
      {
        component: 'SoundProvider',
        props: props([
          ['children', 'ReactNode', '必填', '需要启用交互音效的子树。'],
          ['enabled', 'boolean', 'false', '是否播放音频。'],
          ['volume', 'number', '0.42', '全局音量（0–1）。'],
          ['sounds', 'Partial<SoundSources>', '内置音频', '替换 hover / leave / press / click 对应音频路径。'],
        ]),
      },
    ],
  },
  lobby: {
    title: '大厅',
    component: 'LobbyMenu',
    group: '组合示例',
    description: '把 HOST GAME 主按钮、商店入口和一排大厅快捷图标拼成完整的大厅左下角 HUD。',
    imports: "import { Button, LobbyMenu, Space } from './components';",
    api: [lobbyMenuApi, lobbyIconButtonApi],
  },
  settings: {
    title: '设置面板',
    component: 'Settings panel',
    group: '组合示例',
    description: '用 Panel、Slider 和 Switch 搭出的 DOORS 设置窗口，完整覆盖音频滑块和开关选项。',
    imports: "import { Slider, Switch, Space } from './components';",
    note: '示例状态只存在当前会话内存中，刷新页面后会恢复初始值。',
    api: [],
  },
} satisfies Record<string, DocPage>;

export type DocId = keyof typeof docPages;
export const docOrder: DocId[] = [
  'actions', 'icons', 'typography', 'panel', 'layout', 'search', 'slider', 'switch', 'tabs',
  'inventory', 'shop', 'currency', 'achievements', 'dialog', 'sound', 'lobby', 'settings',
];

export const quickStartCode = `// src/App.tsx
import { Button, Icon } from './components';

export default function App() {
  return (
    <Button leadingIcon={<Icon name="items" size={20} />}>
      打开物品栏
    </Button>
  );
}`;
