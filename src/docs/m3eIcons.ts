import '@m3e/web/theme';
import '@m3e/web/app-bar';
import '@m3e/web/button';
import '@m3e/web/button-group';
import '@m3e/web/icon-button';
import '@m3e/web/icon';
import '@m3e/web/card';
import '@m3e/web/chips';
import '@m3e/web/heading';
import '@m3e/web/divider';
import '@m3e/web/callout';
import '@m3e/web/shape';
import '@m3e/web/tooltip';
import { registerIcon } from '@m3e/web/icon';

import searchSvg from '../../node_modules/@material-symbols/svg-400/outlined/search.svg?raw';
import menuSvg from '../../node_modules/@material-symbols/svg-400/outlined/menu.svg?raw';
import closeSvg from '../../node_modules/@material-symbols/svg-400/outlined/close.svg?raw';
import contentCopySvg from '../../node_modules/@material-symbols/svg-400/outlined/content_copy.svg?raw';
import checkSvg from '../../node_modules/@material-symbols/svg-400/outlined/check.svg?raw';
import downloadSvg from '../../node_modules/@material-symbols/svg-400/outlined/download.svg?raw';
import openInNewSvg from '../../node_modules/@material-symbols/svg-400/outlined/open_in_new.svg?raw';
import volumeUpSvg from '../../node_modules/@material-symbols/svg-400/outlined/volume_up.svg?raw';
import volumeOffSvg from '../../node_modules/@material-symbols/svg-400/outlined/volume_off.svg?raw';
import codeSvg from '../../node_modules/@material-symbols/svg-400/outlined/code.svg?raw';
import visibilitySvg from '../../node_modules/@material-symbols/svg-400/outlined/visibility.svg?raw';
import arrowUpwardSvg from '../../node_modules/@material-symbols/svg-400/outlined/arrow_upward.svg?raw';
import widgetsSvg from '../../node_modules/@material-symbols/svg-400/outlined/widgets.svg?raw';
import terminalSvg from '../../node_modules/@material-symbols/svg-400/outlined/terminal.svg?raw';
import infoSvg from '../../node_modules/@material-symbols/svg-400/outlined/info.svg?raw';
import menuBookSvg from '../../node_modules/@material-symbols/svg-400/outlined/menu_book.svg?raw';

const ICONS: ReadonlyArray<readonly [string, string]> = [
  ['search', searchSvg],
  ['menu', menuSvg],
  ['close', closeSvg],
  ['content_copy', contentCopySvg],
  ['check', checkSvg],
  ['download', downloadSvg],
  ['open_in_new', openInNewSvg],
  ['volume_up', volumeUpSvg],
  ['volume_off', volumeOffSvg],
  ['code', codeSvg],
  ['visibility', visibilitySvg],
  ['arrow_upward', arrowUpwardSvg],
  ['widgets', widgetsSvg],
  ['terminal', terminalSvg],
  ['info', infoSvg],
  ['menu_book', menuBookSvg],
];

let registered = false;

export function initDocsM3e(): void {
  if (registered) return;
  registered = true;
  for (const [name, svg] of ICONS) {
    const d = svg.match(/<path[^>]*\sd="([^"]+)"/)?.[1];
    if (!d) continue;
    registerIcon(name, 'outlined', {
      outlined: { viewBox: '0 -960 960 960', path: d },
      filled: { viewBox: '0 -960 960 960', path: d },
    });
  }
}
