import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { version } from '../../package.json';
import {
  AchievementCard,
  Button,
  CurrencyDisplay,
  CurrencyGroup,
  Icon,
  ItemSlot,
  Switch,
} from '../components';
import { examples, type ExampleDefinition } from './examples/registry';
import { docOrder, docPages, quickStartCode, type DocId, type DocPage } from './catalog';
import { initDocsM3e } from './m3eIcons';
import styles from './Documentation.module.css';

initDocsM3e();

const mediaWikiSnippet = `<div class="dui-widget" data-dui="inventory"
  data-dui-props='{"items":[{"id":"lighter","icon":"lighter","file":"File:Icon lighter2.png"}]}'>
  物品栏里有一只打火机。
</div>`;

function HighlightedCode({ code }: { code: string }) {
  const parts = code.split(
    /("[^"\n]*"|'[^'\n]*'|\/\/[^\n]*|\b(?:import|from|export|default|return|const|function|true|false)\b|<\/?[A-Za-z][\w.-]*)/g,
  );
  return (
    <>
      {parts.map((part, index) => {
        const kind = part.startsWith('//')
          ? 'comment'
          : /^["']/.test(part)
            ? 'string'
            : part.startsWith('<')
              ? 'tag'
              : /^(import|from|export|default|return|const|function|true|false)$/.test(part)
                ? 'keyword'
                : undefined;
        return kind ? (
          <span className={styles[kind]} key={index}>
            {part}
          </span>
        ) : (
          part
        );
      })}
    </>
  );
}

export function CodeBlock({
  code,
  label = '示例',
  filename = 'example.tsx',
}: {
  code: string;
  label?: string;
  filename?: string;
}) {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('已复制');
    } catch {
      setStatus('复制失败，请手动选中');
    }
  }

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeToolbar}>
        <span>{filename}</span>
        <div className={styles.copyAction}>
          <span role="status">{status}</span>
          <button
            type="button"
            className={styles.copyBtn}
            onClick={copy}
            aria-label={`复制${label}代码`}
          >
            <m3e-icon name={status === '已复制' ? 'check' : 'content_copy'} />
            <span>复制</span>
          </button>
        </div>
      </div>
      <pre tabIndex={0} aria-label={`${label}代码`}>
        <code>
          <HighlightedCode code={code} />
        </code>
      </pre>
    </div>
  );
}

function ImportBar({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyImport() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.importBar}>
      <pre className={styles.importLine}>
        <code>
          <HighlightedCode code={code} />
        </code>
      </pre>
      <button
        type="button"
        className={styles.copyBtn}
        onClick={copyImport}
        aria-label={`复制${label}导入语句`}
      >
        <m3e-icon name={copied ? 'check' : 'content_copy'} />
        <span>{copied ? '已复制' : '复制导入'}</span>
      </button>
    </div>
  );
}

function ExampleFiles({ definition, label }: { definition: ExampleDefinition; label: string }) {
  const uid = useId();
  const [selected, setSelected] = useState(0);
  const file = definition.files[selected];

  return (
    <div className={styles.sourceViewer}>
      <div
        className={styles.sourceFiles}
        role="tablist"
        aria-label={label + '源文件'}
      >
        {definition.files.map((source, index) => (
          <button
            key={source.path}
            type="button"
            className={styles.tabBtn}
            role="tab"
            id={uid + '-file-' + index}
            aria-controls={uid + '-source-panel'}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next =
                event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? definition.files.length - 1
                    : (index + (event.key === 'ArrowRight' ? 1 : -1) + definition.files.length) %
                      definition.files.length;
              setSelected(next);
              event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                [next].focus();
            }}
          >
            {source.filename}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={uid + '-source-panel'}
        aria-labelledby={uid + '-file-' + selected}
      >
        <CodeBlock
          key={file.path}
          code={file.source}
          filename={file.filename}
          label={file.language === 'css' ? label + '样式' : label}
        />
      </div>
    </div>
  );
}

function Example({ id, page }: { id: DocId; page: DocPage }) {
  const uid = useId();
  const [mode, setMode] = useState<'preview' | 'code'>('preview');
  const modes = ['preview', 'code'] as const;
  const definition = examples[id];
  const Preview = definition.Component;

  return (
    <div className={styles.example} id={`${id}-examples`}>
      <div className={styles.exampleToolbar}>
        <div role="tablist" aria-label={`${page.title}示例`} className={styles.tabGroup}>
          {modes.map((value, index) => (
            <button
              key={value}
              type="button"
              className={styles.tabBtn}
              role="tab"
              id={`${uid}-${value}-tab`}
              aria-controls={`${uid}-${value}-panel`}
              aria-selected={mode === value}
              tabIndex={mode === value ? 0 : -1}
              onClick={() => setMode(value)}
              onKeyDown={event => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                event.preventDefault();
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
                setMode(modes[next]);
                event.currentTarget.parentElement
                  ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                  [next].focus();
              }}
            >
              <m3e-icon name={value === 'preview' ? 'visibility' : 'code'} />
              <span>{value === 'preview' ? '预览' : '代码'}</span>
            </button>
          ))}
        </div>
        <span className={styles.exampleMeta}>{page.component}</span>
      </div>
      <div
        className={styles.preview}
        data-example={id}
        role="tabpanel"
        tabIndex={0}
        id={`${uid}-preview-panel`}
        aria-labelledby={`${uid}-preview-tab`}
        hidden={mode !== 'preview'}
      >
        <Preview />
      </div>
      <div
        role="tabpanel"
        id={`${uid}-code-panel`}
        aria-labelledby={`${uid}-code-tab`}
        hidden={mode !== 'code'}
      >
        {mode === 'code' ? <ExampleFiles definition={definition} label={page.title} /> : null}
      </div>
    </div>
  );
}

export function DocumentationSection({ id }: { id: DocId }) {
  const page: DocPage = docPages[id];
  return (
    <section
      id={id}
      data-doc-section
      className={styles.docSection}
      aria-label={page.title}
    >
      <m3e-divider className={styles.sectionDivider} />
      <div className={styles.sectionHeader}>
        <span className={styles.groupBadge}>{page.group}</span>
        <div className={styles.sectionTitleRow}>
          <m3e-heading variant="headline" size="medium" level={2} emphasized="" id={`${id}-title`}>
            {page.title}
          </m3e-heading>
          {page.component !== page.title && id !== 'settings' ? (
            <code className={styles.componentName}>{page.component}</code>
          ) : null}
          <a href={`#${id}`} aria-label={`链接到${page.title}`} className={styles.anchor}>
            #
          </a>
        </div>
      </div>
      <p className={styles.description}>{page.description}</p>

      <div className={styles.usageBlock} id={`${id}-usage`}>
        <h3 className={styles.subheading}>引入方式</h3>
        <ImportBar code={page.imports} label={page.title} />
        {page.note ? (
          <m3e-callout variant="info" shape="rounded" className={styles.noteCallout}>
            <m3e-icon slot="icon" name="info" />
            {page.note}
          </m3e-callout>
        ) : null}
      </div>

      <h3 className={styles.subheading}>交互演示</h3>
      <Example id={id} page={page} />

      {page.api.length > 0 ? (
        <div id={`${id}-api`} className={styles.apiSection}>
          <h3 className={styles.subheading}>参数说明</h3>
          {page.api.map(api => (
            <div key={api.component} className={styles.apiGroup}>
              {page.api.length > 1 ? <h4 className={styles.apiGroupTitle}>{api.component}</h4> : null}
              <div
                className={styles.tableScroll}
                tabIndex={0}
                role="region"
                aria-label={`${page.title}：${api.component}属性表`}
              >
                <table>
                  <caption className="sr-only">
                    {page.title}：{api.component} 参数说明
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">属性</th>
                      <th scope="col">类型</th>
                      <th scope="col">默认值</th>
                      <th scope="col">说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {api.props.map(prop => (
                      <tr key={prop.name}>
                        <th scope="row">
                          <code>{prop.name}</code>
                        </th>
                        <td>
                          <code>{prop.type}</code>
                        </td>
                        <td>
                          <code>{prop.defaultValue}</code>
                        </td>
                        <td>{prop.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function HeroLivePreview() {
  const [selectedSlot, setSelectedSlot] = useState<'lighter' | 'key'>('lighter');
  const [tipsOn, setTipsOn] = useState(true);

  return (
    <m3e-card variant="elevated" className={styles.heroShowcaseCard} aria-label="组件实时预览">
      <div className={styles.heroShowcaseInner}>
        <div className={styles.heroShowcaseHeader}>
          <span>
            <span className={styles.heroShowcaseDot} aria-hidden="true" />
            LIVE PREVIEW
          </span>
          <span>DOORS UI</span>
        </div>
        <div className={styles.heroRow}>
          <CurrencyGroup>
            <CurrencyDisplay kind="knobs" value={1280} size="sm" />
            <CurrencyDisplay kind="gold" value={450} size="sm" />
          </CurrencyGroup>
        </div>
        <div className={styles.heroRow}>
          <ItemSlot
            icon="lighter"
            label="打火机"
            charge={0.82}
            shortcut="1"
            selected={selectedSlot === 'lighter'}
            onClick={() => setSelectedSlot('lighter')}
          />
          <ItemSlot
            icon="skeletonKey"
            label="骷髅钥匙"
            count={1}
            shortcut="2"
            selected={selectedSlot === 'key'}
            onClick={() => setSelectedSlot('key')}
          />
        </div>
        <AchievementCard
          achievement="welcome"
          unlocked
          subtitle="Welcome to the Hotel!"
          description="首次进入游戏并推开第一扇门。"
        />
        <div className={styles.heroRow}>
          <Switch
            label="交互提示"
            checked={tipsOn}
            onCheckedChange={setTipsOn}
            size="sm"
          />
          <Button size="sm" leadingIcon={<Icon name="items" size={16} />}>
            打开物品栏
          </Button>
        </div>
      </div>
    </m3e-card>
  );
}

export function DocumentationIntro() {
  const [activeGroup, setActiveGroup] = useState<string>('全部');
  const allGroups = ['全部', ...new Set(docOrder.map(id => docPages[id].group))];
  const visibleCatalog =
    activeGroup === '全部'
      ? docOrder
      : docOrder.filter(id => docPages[id].group === activeGroup);

  return (
    <section
      id="overview"
      data-doc-section
      className={styles.introduction}
      aria-labelledby="overview-title"
    >
      <div className={styles.hero}>
        <div className={styles.heroCopy}>
          <div className={styles.versionPill}>
            <span>v{version}</span>
            <span aria-hidden="true">·</span>
            <span>React 19 / MediaWiki</span>
          </div>
          <h1 id="overview-title" className={styles.heroTitle}>
            DUI
          </h1>
          <p className={styles.introLead}>
            DOORS 中文维基自用的界面组件库，把游戏里的面板、物品栏、商店与成就样式封装成 React 组件，也打包成可直接嵌进维基词条的挂件。
          </p>
          <div className={styles.introLinks}>
            <m3e-button variant="filled" shape="rounded" href="#quick-start">
              <m3e-icon slot="icon" name="terminal" />
              开始使用
            </m3e-button>
            <m3e-button variant="tonal" shape="rounded" href="#catalog">
              <m3e-icon slot="icon" name="widgets" />
              浏览组件
            </m3e-button>
            <m3e-button
              variant="outlined"
              shape="rounded"
              href={`${import.meta.env.BASE_URL}downloads/dui-mediawiki-${version}.zip`}
            >
              <m3e-icon slot="icon" name="download" />
              下载 Wiki 包
            </m3e-button>
          </div>
          <dl className={styles.heroStats}>
            <div>
              <dt>组件数量</dt>
              <dd>{docOrder.length} 组</dd>
            </div>
            <div>
              <dt>支持环境</dt>
              <dd>React / MediaWiki</dd>
            </div>
            <div>
              <dt>协议</dt>
              <dd>CC BY-SA 4.0</dd>
            </div>
          </dl>
        </div>
        <HeroLivePreview />
      </div>

      <div className={styles.onboardingGrid}>
        <m3e-card variant="outlined" id="quick-start" className={styles.stepCard}>
          <div className={styles.stepCardInner}>
            <div className={styles.cardHeading}>
              <span className={styles.cardStep}>01</span>
              <m3e-heading variant="title" size="large" level={2} emphasized="">
                React 项目里直接用
              </m3e-heading>
            </div>
            <p className={styles.cardLead}>
              在仓库根目录执行 <code>npm ci</code> 后跑 <code>npm run dev</code>，全局样式已由入口自动加载，直接引入组件即可。
            </p>
            <CodeBlock code={quickStartCode} label="快速开始" filename="src/App.tsx" />
            <div className={styles.quickPreview}>
              <Button leadingIcon={<Icon name="items" size={20} />}>打开物品栏</Button>
            </div>
          </div>
        </m3e-card>

        <m3e-card variant="outlined" id="conventions" className={styles.stepCard}>
          <div className={styles.stepCardInner}>
            <div className={styles.cardHeading}>
              <span className={styles.cardStep}>02</span>
              <m3e-heading variant="title" size="large" level={2} emphasized="">
                嵌进 MediaWiki 词条
              </m3e-heading>
            </div>
            <p className={styles.cardLead}>
              站点引入 <code>dui.js</code> 和 <code>dui.css</code> 后，在词条里写上 <code>data-dui</code> 和 JSON 参数就能直接渲染挂件。
            </p>
            <CodeBlock code={mediaWikiSnippet} label="MediaWiki 词条" filename="example.wikitext" />
            <div className={styles.mediawikiActions}>
              <m3e-button
                variant="tonal"
                size="small"
                shape="rounded"
                href="https://github.com/DOORS-Chinese-Wiki/DUI/blob/main/docs/MEDIAWIKI.md"
              >
                <m3e-icon slot="icon" name="menu_book" />
                安装文档
              </m3e-button>
              <m3e-button
                variant="text"
                size="small"
                href={`${import.meta.env.BASE_URL}downloads/dui-mediawiki-${version}.zip`}
              >
                <m3e-icon slot="icon" name="download" />
                下载 v{version} 包
              </m3e-button>
            </div>
          </div>
        </m3e-card>
      </div>

      <div id="catalog" className={styles.catalogBlock}>
        <div className={styles.catalogHeader}>
          <m3e-heading variant="headline" size="small" level={2} emphasized="">
            组件索引
          </m3e-heading>
          <div className={styles.catalogFilters} role="group" aria-label="按分组筛选组件">
            {allGroups.map(group => (
              <m3e-filter-chip
                key={group}
                value={group}
                selected={activeGroup === group ? '' : undefined}
                onClick={() => setActiveGroup(group)}
              >
                {group}
              </m3e-filter-chip>
            ))}
          </div>
        </div>
        <div className={styles.catalogGrid}>
          {visibleCatalog.map(id => {
            const item = docPages[id];
            return (
              <a key={id} href={`#${id}`} className={styles.catalogCard}>
                <div className={styles.catalogCardTop}>
                  <span className={styles.catalogCardTitle}>{item.title}</span>
                  <code className={styles.catalogCardCode}>{item.component}</code>
                </div>
                <p className={styles.catalogCardDesc}>{item.description}</p>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DocumentationShell({
  children,
  actions,
}: {
  children: ReactNode;
  actions: ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string>('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const needle = query.trim().toLocaleLowerCase();
  const entries = docOrder.filter(id => {
    const page = docPages[id];
    return [page.title, page.component, page.group, ...page.api.map(api => api.component)]
      .join(' ')
      .toLocaleLowerCase()
      .includes(needle);
  });
  const groups = [...new Set(entries.map(id => docPages[id].group))];
  const currentPage: DocPage | undefined =
    active in docPages ? docPages[active as DocId] : undefined;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const editing =
        event.target instanceof HTMLElement &&
        (event.target.matches('input, textarea') || event.target.isContentEditable);
      if (
        (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) ||
        (event.key === '/' && !editing)
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setQuery('');
      }
    }
    window.addEventListener('keydown', shortcut);
    if (typeof IntersectionObserver === 'undefined') {
      return () => window.removeEventListener('keydown', shortcut);
    }
    const observer = new IntersectionObserver(
      items => {
        const visible = items
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 },
    );
    document.querySelectorAll('[data-doc-section]').forEach(section => observer.observe(section));
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', shortcut);
    };
  }, []);

  function select(id: string) {
    setActive(id);
    setMenuOpen(false);
  }

  return (
    <m3e-theme
      color="#D0AE82"
      variant="expressive"
      scheme="dark"
      motion="expressive"
      className={styles.m3eTheme}
    >
      <div className={styles.site}>
        <a className={styles.skipLink} href="#main-content">
          跳到正文
        </a>

        <m3e-app-bar size="small" className={styles.topBar}>
          <a slot="title" className={styles.brand} href="#overview" aria-label="DUI 文档首页">
            <span className={styles.brandEmblem} aria-hidden="true">
              <m3e-shape name="soft-burst" />
              <m3e-icon name="widgets" />
            </span>
            <span>DUI</span>
            <span className={styles.brandVersion}>v{version}</span>
          </a>

          <div slot="trailing" className={styles.barTrailing}>
            <nav className={styles.topNav} aria-label="站点导航">
              <m3e-button variant="text" size="small" href="#catalog">
                组件索引
              </m3e-button>
              <m3e-button variant="text" size="small" href="#conventions">
                MediaWiki
              </m3e-button>
              <m3e-button
                variant="text"
                size="small"
                href="https://github.com/DOORS-Chinese-Wiki/DUI"
              >
                GitHub
                <m3e-icon slot="trailing-icon" name="open_in_new" />
              </m3e-button>
            </nav>

            <div className={styles.searchShell}>
              <m3e-icon name="search" aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                className={styles.searchInput}
                aria-label="搜索组件文档"
                placeholder="搜索组件…"
                value={query}
                aria-keyshortcuts="/ Control+k Meta+k"
                title="按 /、Ctrl+K 或 ⌘K 搜索"
                onChange={event => {
                  setQuery(event.target.value);
                  setMenuOpen(Boolean(event.target.value));
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter' && entries[0]) {
                    const id = entries[0];
                    window.location.hash = id;
                    select(id);
                    searchRef.current?.blur();
                  }
                }}
              />
              <kbd className={styles.searchKbd}>/</kbd>
            </div>

            <div className={styles.headerActions}>{actions}</div>

            <button
              type="button"
              className={styles.menuToggle}
              aria-label={menuOpen ? '关闭文档导航' : '打开文档导航'}
              aria-expanded={menuOpen}
              aria-controls="docs-sidebar"
              onClick={() => setMenuOpen(open => !open)}
            >
              <m3e-icon name={menuOpen ? 'close' : 'menu'} />
            </button>
          </div>
        </m3e-app-bar>

        <div className={styles.frame}>
          <aside className={styles.sidebar} id="docs-sidebar" data-open={menuOpen}>
            <nav aria-label="组件文档导航" className={styles.sidebarNav}>
              {!needle ? (
                <div className={styles.navGroup}>
                  <h2 className={styles.navGroupTitle}>入门</h2>
                  <a href="#quick-start" onClick={() => select('overview')}>
                    React 引入
                  </a>
                  <a href="#conventions" onClick={() => select('overview')}>
                    MediaWiki 挂件
                  </a>
                  <a href="#catalog" onClick={() => select('overview')}>
                    组件索引
                  </a>
                </div>
              ) : null}
              {groups.map(group => (
                <div className={styles.navGroup} key={group}>
                  <h2 className={styles.navGroupTitle}>{group}</h2>
                  {entries
                    .filter(id => docPages[id].group === group)
                    .map(id => (
                      <a
                        key={id}
                        href={`#${id}`}
                        onClick={() => select(id)}
                        aria-current={active === id ? 'location' : undefined}
                      >
                        {docPages[id].title}
                      </a>
                    ))}
                </div>
              ))}
              {entries.length === 0 ? (
                <p role="status" className={styles.emptySearch}>
                  没有匹配的组件。
                </p>
              ) : null}
            </nav>
          </aside>

          <main className={styles.main} id="main-content">
            {children}
            <footer className={styles.footer}>
              <div className={styles.footerLinks}>
                <a href="https://github.com/DOORS-Chinese-Wiki/DUI">GitHub 仓库</a>
                <a href="https://github.com/DOORS-Chinese-Wiki/DUI/blob/main/docs/MEDIAWIKI.md">
                  MediaWiki 安装说明
                </a>
                <a href="https://github.com/DOORS-Chinese-Wiki/DUI/blob/main/LICENSE">
                  CC BY-SA 4.0 许可
                </a>
              </div>
              <a href="#overview" className={styles.backToTop}>
                <m3e-icon name="arrow_upward" />
                回到顶部
              </a>
            </footer>
          </main>

          <aside className={styles.toc} aria-label="本节目录">
            <p className={styles.tocTitle}>本节目录</p>
            {active === 'overview' || !currentPage ? (
              <nav aria-label="本节锚点">
                <a href="#quick-start">React 引入</a>
                <a href="#conventions">MediaWiki 挂件</a>
                <a href="#catalog">组件索引</a>
              </nav>
            ) : (
              <nav aria-label="本节锚点">
                <a href={`#${active}`}>{currentPage.title}</a>
                <a href={`#${active}-usage`}>引入方式</a>
                <a href={`#${active}-examples`}>交互演示</a>
                {currentPage.api.length > 0 ? <a href={`#${active}-api`}>参数说明</a> : null}
              </nav>
            )}
          </aside>
        </div>
      </div>
    </m3e-theme>
  );
}
