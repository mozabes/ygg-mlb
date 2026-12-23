import { createTheme } from '@mozabes/ygg-sports/web';

export { THEME_CHOICES, type ThemeChoice } from '@mozabes/ygg-sports/web';

/** Light (the scorecard) unless the viewer picked otherwise. The bar colours match the page background. */
export const { storedTheme, isDark, applyTheme, initTheme, useTheme, useIsDark } = createTheme({
  key: 'ygg-mlb:theme',
  fallback: 'light',
  barColor: { dark: '#252c34', light: '#ece2ca' },
});
