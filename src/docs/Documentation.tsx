import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { version as duiVersion } from '../../package.json';
import { examples, type ExampleDefinition } from './examples/registry';
import { docOrder, docPages, quickStartCode, type DocId, type DocPage } from './catalog';
import { initDocsM3e } from './m3eIcons';
import styles from './Documentation.module.css';

initDocsM3e();

export interface DocumentationProps {
  headerActions?: ReactNode;
  specimen?: ReactNode;
}

const mediaWikiSnippet = `<div class="dui-widget" data-dui="achievement"
  data-dui-props='{"achievement":"welcome","subtitle":"Welcome to the Hotel!","unlocked":true}'>
</div>`;

const documentationGroups = Array.from(
  new Set(docOrder.map((id) => docPages[id].group)),
);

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

function CopyButton({
  code,
  label,
  buttonText = '复制',
}: {
  code: string;
  label: string;
  buttonText?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', 'true');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <span className={styles.copyAction}>
      <button
        type="button"
        className={styles.copyBtn}
        onClick={handleCopy}
        aria-label={`复制${label}代码`}
      >
        <m3e-icon name={status === 'copied' ? 'check' : 'content_copy'} aria-hidden="true" />
        <span>{status === 'copied' ? '已复制' : buttonText}</span>
      </button>
      <span className={styles.srOnly} role="status" aria-live="polite">
        {status === 'copied' ? '已复制' : status === 'failed' ? '复制失败' : ''}
      </span>
    </span>
  );
}

function CodeBlock({
  code,
  label,
  filename = 'example.tsx',
  showFilename = true,
}: {
  code: string;
  label: string;
  filename?: string;
  showFilename?: boolean;
}) {
  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeToolbar}>
        {showFilename ? <span>{filename}</span> : <span />}
        <CopyButton code={code} label={label} />
      </div>
      <pre tabIndex={0} aria-label={`${label}代码`}>
        <code>
          <HighlightedCode code={code} />
        </code>
      </pre>
    </div>
  );
}

function ExampleCard({
  id,
  title,
  symbol,
  example,
}: {
  id: DocId;
  title: string;
  symbol: string;
  example: ExampleDefinition;
}) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [fileIndex, setFileIndex] = useState(0);
  const previewTabRef = useRef<HTMLButtonElement>(null);
  const codeTabRef = useRef<HTMLButtonElement>(null);
  const fileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const Preview = example.Component;
  const files = example.files.map((file) => ({
    filename: file.filename,
    code: file.source,
    label: file.language === 'css' ? `${title}样式` : title,
  }));
  const activeFile = files[fileIndex] ?? files[0];

  const onModeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 'preview'
        : event.key === 'End'
          ? 'code'
          : tab === 'preview'
            ? 'code'
            : 'preview';
    setTab(next);
    (next === 'preview' ? previewTabRef : codeTabRef).current?.focus();
  };

  const onFileKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (files.length < 2) return;
    let next = fileIndex;
    if (event.key === 'ArrowRight') next = (fileIndex + 1) % files.length;
    else if (event.key === 'ArrowLeft') next = (fileIndex - 1 + files.length) % files.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = files.length - 1;
    else return;
    event.preventDefault();
    setFileIndex(next);
    fileTabRefs.current[next]?.focus();
  };

  return (
    <div className={styles.example} id={`${id}-example`}>
      <div className={styles.exampleToolbar}>
        <div
          className={styles.tabGroup}
          role="tablist"
          aria-label={`${title}示例视图`}
          onKeyDown={onModeKeyDown}
        >
          <button
            ref={previewTabRef}
            id={`${id}-preview-tab`}
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={tab === 'preview'}
            aria-controls={`${id}-preview-panel`}
            tabIndex={tab === 'preview' ? 0 : -1}
            onClick={() => setTab('preview')}
          >
            预览
          </button>
          <button
            ref={codeTabRef}
            id={`${id}-code-tab`}
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={tab === 'code'}
            aria-controls={`${id}-code-panel`}
            tabIndex={tab === 'code' ? 0 : -1}
            onClick={() => setTab('code')}
          >
            代码
          </button>
        </div>
        <span className={styles.exampleMeta}>{symbol}</span>
      </div>

      <div
        id={`${id}-preview-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-preview-tab`}
        hidden={tab !== 'preview'}
        className={styles.preview}
      >
        <Preview />
      </div>

      <div
        id={`${id}-code-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-code-tab`}
        hidden={tab !== 'code'}
        className={styles.sourceViewer}
      >
        {files.length > 1 && (
          <div
            className={styles.sourceFiles}
            role="tablist"
            aria-label={`${title}源文件`}
            onKeyDown={onFileKeyDown}
          >
            {files.map((file, index) => (
              <button
                key={file.filename}
                ref={(node) => {
                  fileTabRefs.current[index] = node;
                }}
                id={`${id}-file-${index}-tab`}
                type="button"
                role="tab"
                className={styles.fileTabBtn}
                aria-selected={index === fileIndex}
                aria-controls={`${id}-file-${index}-panel`}
                tabIndex={index === fileIndex ? 0 : -1}
                onClick={() => setFileIndex(index)}
              >
                {file.filename}
              </button>
            ))}
          </div>
        )}
        <div
          id={`${id}-file-${fileIndex}-panel`}
          role="tabpanel"
          aria-labelledby={files.length > 1 ? `${id}-file-${fileIndex}-tab` : `${id}-code-tab`}
        >
          <CodeBlock
            code={activeFile.code}
            label={activeFile.label}
            filename={activeFile.filename}
            showFilename={files.length <= 1}
          />
        </div>
      </div>
    </div>
  );
}

function ComponentSection({ id, page }: { id: DocId; page: DocPage }) {
  const example = examples[id];
  return (
    <section
      id={id}
      className={styles.docSection}
      aria-labelledby={`${id}-heading`}
    >
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleRow}>
            <h2 id={`${id}-heading`} className={styles.componentHeading}>
              {page.title}
            </h2>
            <code className={styles.symbolTag}>{page.component}</code>
            <a
              className={styles.anchorLink}
              href={`#${id}`}
              aria-label={`链接到 ${page.title}`}
            >
              #
            </a>
          </div>
          <p className={styles.lead}>{page.description}</p>
        </div>

        <div className={styles.importBar}>
          <pre className={styles.importLine}>
            <code>
              <HighlightedCode code={page.imports} />
            </code>
          </pre>
          <CopyButton
            code={page.imports}
            label={`${page.title}引入`}
            buttonText="复制"
          />
        </div>

        {page.note && <p className={styles.noteLine}>{page.note}</p>}

        <ExampleCard
          id={id}
          title={page.title}
          symbol={page.component}
          example={example}
        />

        <div className={styles.apiSection} id={`${id}-api`}>
          <h3 className={styles.subHeading}>参数说明</h3>
          {page.api.map((group) => (
            <div key={group.component} className={styles.apiGroup}>
              {page.api.length > 1 && (
                <h4 className={styles.apiGroupTitle}>{group.component}</h4>
              )}
              <div className={styles.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">属性</th>
                      <th scope="col">类型</th>
                      <th scope="col">默认值</th>
                      <th scope="col">说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.props.map((prop) => (
                      <tr key={prop.name}>
                        <th scope="row">{prop.name}</th>
                        <td>
                          <code>{prop.type}</code>
                        </td>
                        <td>
                          {prop.defaultValue ? <code>{prop.defaultValue}</code> : '—'}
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
      </div>
    </section>
  );
}

export function Documentation({ headerActions, specimen }: DocumentationProps) {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('全部');
  const [activeId, setActiveId] = useState<DocId>(docOrder[0]);
  const [navOpen, setNavOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredIds = useMemo(() => {
    if (!normalizedQuery) return docOrder;
    return docOrder.filter((id) => {
      const page = docPages[id];
      return [id, page.title, page.component, page.group, page.description]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const visibleGridIds = useMemo(() => {
    if (selectedGroup === '全部' || normalizedQuery) return filteredIds;
    return filteredIds.filter((id) => docPages[id].group === selectedGroup);
  }, [filteredIds, selectedGroup, normalizedQuery]);

  useEffect(() => {
    const syncHash = () => {
      const id = window.location.hash.replace(/^#/, '') as DocId;
      if (docOrder.includes(id)) {
        setActiveId(id);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'Escape' && navOpen) {
        setNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navOpen]);

  const navigateTo = (id: DocId) => {
    setActiveId(id);
    setNavOpen(false);
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`);
    }
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && filteredIds.length > 0) {
      event.preventDefault();
      navigateTo(filteredIds[0]);
    } else if (event.key === 'Escape') {
      setQuery('');
      searchInputRef.current?.blur();
    }
  };

  return (
    <m3e-theme className={styles.m3eTheme} color="#d0ae82" scheme="dark" motion="standard">
      <div className={styles.pageShell}>
        <a className={styles.skipLink} href="#main">
          跳到正文
        </a>

        <header className={`${styles.container} ${styles.siteHeader}`}>
          <a className={styles.brand} href="#top" aria-label="DUI 首页">
            <span className={styles.brandWordmark}>DUI</span>
            <span className={styles.brandMeta}>v{duiVersion}</span>
          </a>

          <div className={styles.headerActions}>
            <div className={styles.searchShell}>
              <m3e-icon name="search" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                className={styles.searchInput}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder="搜索组件..."
                aria-label="搜索组件文档"
              />
              <kbd className={styles.searchKbd} aria-hidden="true">
                /
              </kbd>
            </div>

            {headerActions}

            <a className={`${styles.actionBtn} ${styles.actionBtnPrimary}`} href="#install">
              <span>开始使用</span>
              <span className={styles.actionArrow} aria-hidden="true">
                ↓
              </span>
            </a>

            <button
              type="button"
              className={styles.menuToggle}
              aria-label="打开文档导航"
              aria-expanded={navOpen}
              aria-controls="dui-component-nav"
              onClick={() => setNavOpen((v) => !v)}
            >
              <m3e-icon name={navOpen ? 'close' : 'menu'} aria-hidden="true" />
            </button>
          </div>
        </header>

        <main id="main">
          <section className={`${styles.container} ${styles.hero}`} id="top">
            <h1 className={styles.heroTitle}>
              给 <span className={styles.doorsWord}>DOORS</span> 维基准备的界面组件
            </h1>
            <p className={styles.heroCopy}>
              DOORS 中文维基开源的界面组件库。把游戏里的面板、物品栏、商店卡片与成就横幅整理为 React 组件与 MediaWiki 挂件。
            </p>
            <div className={styles.features}>
              <article className={styles.feature}>
                <h3>游戏内还原</h3>
                <p>从边框粗细、配色层次到交互动效，对照 DOORS 实际界面比例制作，不额外套壳。</p>
              </article>
              <article className={styles.feature}>
                <h3>React 与维基双端</h3>
                <p>一套源码同时面向 React 19 项目与 MediaWiki 词条，词条里写上 data-dui 就能挂出组件。</p>
              </article>
              <article className={styles.feature}>
                <h3>细节就绪</h3>
                <p>内置键盘导航、焦点管理与无障碍语义，并附带可随时开关的游戏界面音效。</p>
              </article>
            </div>
          </section>

          {specimen && (
            <section className={styles.section} id="preview" aria-labelledby="preview-heading">
              <div className={styles.container}>
                <div className={styles.sectionHead}>
                  <h2 id="preview-heading" className={styles.sectionTitle}>
                    试一试
                  </h2>
                </div>
                {specimen}
              </div>
            </section>
          )}

          <section className={styles.section} id="catalog" aria-labelledby="catalog-heading">
            <div className={styles.container}>
              <div className={styles.catalogHead}>
                <h2 id="catalog-heading" className={styles.sectionTitle}>
                  组件一览
                </h2>
                <div className={styles.categoryBar} role="group" aria-label="按分类筛选组件">
                  {['全部', ...documentationGroups].map((group) => (
                    <button
                      key={group}
                      type="button"
                      className={`${styles.categoryBtn} ${selectedGroup === group ? styles.categoryBtnActive : ''}`}
                      aria-pressed={selectedGroup === group}
                      onClick={() => setSelectedGroup(group)}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>

              <nav
                id="dui-component-nav"
                className={styles.componentNav}
                data-open={navOpen ? 'true' : 'false'}
                aria-label="组件文档导航"
              >
                {visibleGridIds.length === 0 ? (
                  <p className={styles.emptyNav}>没有匹配的组件</p>
                ) : (
                  <div className={styles.directoryGrid}>
                    {visibleGridIds.map((id) => {
                      const page = docPages[id];
                      const isCurrent = activeId === id;
                      return (
                        <a
                          key={id}
                          href={`#${id}`}
                          className={`${styles.directoryCell} ${isCurrent ? styles.directoryCellActive : ''}`}
                          aria-current={isCurrent ? 'location' : undefined}
                          onClick={(event) => {
                            event.preventDefault();
                            navigateTo(id);
                          }}
                        >
                          <span className={styles.directoryCellTop}>
                            <strong className={styles.directoryCellTitle}>{page.title}</strong>
                            <code className={styles.directoryCellSymbol}>{page.component}</code>
                          </span>
                          <span className={styles.directoryCellSummary}>{page.description}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </nav>
            </div>
          </section>

          {docOrder.map((id) => (
            <ComponentSection key={id} id={id} page={docPages[id]} />
          ))}

          <section className={styles.section} id="install" aria-labelledby="install-heading">
            <div className={`${styles.container} ${styles.installGrid}`}>
              <div className={styles.installCopy}>
                <h2 id="install-heading">开始使用</h2>
                <p>
                  在 React 项目里直接按需导入组件；若用于 MediaWiki 站点，构建后引入 <code>dui.js</code> 与 <code>dui.css</code> 即可在词条里声明挂件。
                </p>
                <a
                  className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                  href="https://github.com/DOORS-Chinese-Wiki/DUI"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>查看仓库</span>
                  <span className={styles.actionArrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>

              <div className={styles.installOptions}>
                <div className={styles.installOptionBlock}>
                  <div className={styles.installOptionHead}>
                    <strong>React 引入</strong>
                    <span>本地开发执行 npm ci &amp;&amp; npm run dev</span>
                  </div>
                  <CodeBlock code={quickStartCode} label="React 引入" filename="src/App.tsx" />
                </div>

                <div className={styles.installOptionBlock}>
                  <div className={styles.installOptionHead}>
                    <strong>MediaWiki 挂件</strong>
                    <span>构建产物：npm run build:mediawiki</span>
                  </div>
                  <CodeBlock code={mediaWikiSnippet} label="MediaWiki 挂件" filename="Wikitext" />
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className={`${styles.container} ${styles.siteFooter}`}>
          <div className={styles.footerBrand}>
            <span className={styles.footerWordmark}>DUI</span>
            <span>DOORS 中文维基开源维护</span>
          </div>
          <div className={styles.footerLinks}>
            <a href="https://zh.doorsgame.wiki" target="_blank" rel="noreferrer">
              DOORS 中文维基
            </a>
            <a href="https://github.com/DOORS-Chinese-Wiki/DUI" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
              CC BY-SA 4.0
            </a>
            <a href="#top">回到顶部 ↑</a>
          </div>
        </footer>
      </div>
    </m3e-theme>
  );
}
