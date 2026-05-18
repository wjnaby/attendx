/**
 * AttendX Mobile Theme
 */

export const colors = {
  brand: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    900: '#0c4a6e',
  },
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
  emerald: { 500: '#10b981', 50: '#ecfdf5' },
  amber: { 500: '#f59e0b', 50: '#fffbeb' },
  red: { 500: '#ef4444', 50: '#fef2f2' },
};

export const theme = {
  light: {
    background: colors.slate[50],
    card: '#ffffff',
    border: colors.slate[100],
    text: colors.slate[900],
    textSecondary: colors.slate[500],
    textMuted: colors.slate[400],
    input: '#ffffff',
    inputBorder: colors.slate[200],
  },
  dark: {
    background: colors.slate[950],
    card: colors.slate[900],
    border: colors.slate[800],
    text: '#ffffff',
    textSecondary: colors.slate[400],
    textMuted: colors.slate[600],
    input: colors.slate[800],
    inputBorder: colors.slate[700],
  },
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };
export const shadow = {
  card: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
};
