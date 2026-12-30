import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// Hallmark "Manifesto" material for M.G. Mehta & Sons: a warm near-black sheet,
// warm off-white ink, Archivo headings over Public Sans, square edges, one red (the logo's).
const v = (c: string): [string, string] => [c, c]; // the sheet stays dark in both modes

export const manifestoTheme = defineTheme({
  name: 'manifesto',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': v('oklch(13% 0.01 60)'),
    '--color-background-surface': v('oklch(13% 0.01 60)'),
    '--color-background-card': v('oklch(17% 0.011 60)'),
    '--color-background-muted': v('oklch(17% 0.011 60)'),
    '--color-background-popover': v('oklch(17% 0.011 60)'),
    '--color-background-inverted': v('oklch(95% 0.014 85)'),
    '--color-text-primary': v('oklch(95% 0.014 85)'),
    '--color-text-secondary': v('oklch(84% 0.012 80)'),
    '--color-text-disabled': v('oklch(64% 0.016 65)'),
    '--color-text-accent': v('oklch(66% 0.22 28)'),
    '--color-accent': v('oklch(56% 0.228 28)'),
    '--color-accent-muted': v('oklch(49% 0.2 28)'),
    '--color-border': v('oklch(31% 0.014 60)'),
    '--color-border-control': v('oklch(84% 0.012 80)'),
    '--color-border-emphasized': v('oklch(95% 0.014 85)'),
    '--font-family-heading': '"Archivo", "Helvetica Neue", Arial, sans-serif',
    '--font-family-body': '"Public Sans", ui-sans-serif, system-ui, sans-serif',
    '--radius-element': '0px',
    '--radius-container': '0px',
    '--radius-inner': '0px',
    '--radius-page': '0px',
  },
});
