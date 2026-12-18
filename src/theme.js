import { createTheme } from '@mui/material/styles'

// KooKit design tokens. Palette from the reference board (ink, lavender, mist, white)
// with the logo's blue as the single accent.
export const tokens = {
  ink: '#1A1626',
  inkSoft: '#4A4658',
  lavender: '#E3E2F7',
  lavenderDeep: '#CFCDEE',
  mist: '#F4F4F4',
  white: '#FFFFFF',
  line: '#E4E3EC',
  blue: '#2347D0',
  sky: '#DCEBFA',
  sage: '#E3E8D6',
  blush: '#F4E2E6',
  ok: '#1E7A4C',
  okBg: '#E4F3EA',
  bad: '#B3261E',
  badBg: '#FBE7E6',
}
export const TILE_BG = [tokens.lavender, tokens.sky, tokens.sage, tokens.blush]
export const spring = { type: 'spring', bounce: 0, duration: 0.4 }
export const ease = [0.22, 1, 0.36, 1]

const font = '"Satoshi", "Anuphan", system-ui, sans-serif'

export const theme = createTheme({
  palette: {
    primary: { main: tokens.ink, contrastText: '#fff' },
    secondary: { main: tokens.blue, contrastText: '#fff' },
    success: { main: tokens.ok },
    error: { main: tokens.bad },
    background: { default: tokens.mist, paper: tokens.white },
    text: { primary: tokens.ink, secondary: tokens.inkSoft },
    divider: tokens.line,
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: font,
    h1: { fontWeight: 800, fontSize: 'clamp(2.75rem, 7.2vw, 6.25rem)', lineHeight: 1.02, letterSpacing: '-0.035em' },
    h2: { fontWeight: 800, fontSize: 'clamp(2rem, 4.2vw, 3.5rem)', lineHeight: 1.08, letterSpacing: '-0.03em' },
    h3: { fontWeight: 700, fontSize: 'clamp(1.4rem, 2.2vw, 1.75rem)', lineHeight: 1.2, letterSpacing: '-0.015em' },
    h4: { fontWeight: 700, fontSize: '1.2rem', lineHeight: 1.3, letterSpacing: '-0.01em' },
    body1: { fontSize: '1.0625rem', lineHeight: 1.7 },
    body2: { fontSize: '0.9375rem', lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem', letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { WebkitFontSmoothing: 'antialiased' },
        '::selection': { background: tokens.lavenderDeep },
        ':focus-visible': { outline: `2px solid ${tokens.blue}`, outlineOffset: 2 },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999, paddingInline: 26, minHeight: 50,
          transition: 'transform 120ms ease-out, background-color 160ms, border-color 160ms, color 160ms',
          '&:active': { transform: 'scale(0.97)' },
        },
        sizeSmall: { minHeight: 38, paddingInline: 16, fontSize: '0.9rem' },
        outlined: { borderWidth: 1.5, borderColor: tokens.ink, '&:hover': { borderWidth: 1.5, background: tokens.ink, color: '#fff' } },
        contained: { '&:hover': { background: '#000' } },
        text: { paddingInline: 12, '&:hover': { background: 'rgba(26,22,38,0.06)' } },
      },
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 16, border: `1px solid ${tokens.line}`, boxShadow: '0 20px 40px -20px rgba(26,22,38,.25)' } } },
  },
})
