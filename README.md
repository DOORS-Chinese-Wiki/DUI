<div align="center">

<img src="docs/dui-banner.png" alt="DUI" width="100%" />

# DUI

**React & MediaWiki UI component library maintained by DOORS Chinese Wiki**

**English** | [简体中文](README_zh-CN.md)

[![License](https://img.shields.io/badge/License-CC%20BY--SA%204.0-B96C00?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-24-2F1B15?style=flat-square)](#local-development)
[![MediaWiki](https://img.shields.io/badge/Target-React%20%7C%20MediaWiki-5C3A21?style=flat-square)](#mediawiki-integration)

[Docs](https://doors-chinese-wiki.github.io/DUI/) · [Lobby Demo](https://doors-chinese-wiki.github.io/DUI/#lobby) · [MediaWiki Guide](docs/MEDIAWIKI.md) · [Download Package](https://doors-chinese-wiki.github.io/DUI/downloads/dui-mediawiki-0.1.2.zip)

</div>

<br>

## Local Development

Requires **Node.js 24**:

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal to browse the component docs. To test a single button, replace `src/App.tsx` with:

```tsx
import { Button, Icon } from './components';

export default function App() {
  return (
    <Button leadingIcon={<Icon name="items" size={20} />}>
      Open Inventory
    </Button>
  );
}
```

When copying a component into another React project, copy its paired CSS module and import `src/styles/global.css` at your app entry point.

## MediaWiki Integration

Once DUI is installed on a wiki, paste the snippet below into a page to render a single-slot inventory with a lighter:

```html
<div class="dui-widget" data-dui="inventory"
     data-dui-props='{"items":[{"id":"lighter","icon":"lighter","file":"File:Icon lighter2.png"}]}'>
  There is a lighter in the inventory.
</div>
```

`file` points to the local wiki filename, and `icon` is the fallback icon if the file is missing. See [MediaWiki Installation Guide](docs/MEDIAWIKI.md) for Miraheze and self-hosted setup steps.

## Scripts

Components live under `src/components/`. Doc previews and code tabs share the same source files in `src/docs/examples/` (register new examples in `registry.ts`).

| Command | Purpose |
| :--- | :--- |
| `npm run storybook` | Preview components in Storybook |
| `npm run check` | Run unit tests and build docs and Storybook |
| `npm run test:e2e` | Run browser E2E tests (screenshot baselines use Windows Chrome) |
| `npm run test:mediawiki` | Build and test the MediaWiki bundle |
| `npm run pack:mediawiki` | Package ZIP and TGZ archives into `artifacts/` |
| `npm run pack:miraheze` | Generate source pages for Miraheze Developers Wiki |
| `npm run build:pages` | Build docs and downloadable packages into `dist/` |

Run `npx playwright install chrome` before the first browser test run. See [GitHub Pages Deployment](docs/PAGES.md) for publishing details.

## License

Original code and documentation are licensed under [CC BY-SA 4.0](LICENSE). Attribution is required, and adapted versions must indicate changes and use the same or a compatible license.

DOORS icons, fonts, audio, and logos remain subject to their respective rights holders' terms. Third-party dependency licenses are bundled with release packages. See [Asset Credits](docs/ASSETS.md).
