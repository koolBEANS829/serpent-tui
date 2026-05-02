// theme.ts — Color tokens for the Serpent TUI

export const colors = {
  teal: '#2DD4BF',
  amber: '#FBBF24',
  green: '#4ADE80',
  pink: '#F472B6',
  indigo: '#818CF8',
  orange: '#FB923C',
  gray: '#6B7280',
  red: '#EF4444',
  purple: '#A78BFA',
  blue: '#60A5FA',
  dimWhite: '#9CA3AF',
  white: '#F8FAFC',
  bg: '#0F172A',
  bgAlt: '#1E293B',
  border: '#334155',
} as const

// File extension → diamond icon color
export const fileTypeColor: Record<string, string> = {
  impulse: colors.teal,
  repeating: colors.purple,
  chain: colors.blue,
  py: colors.amber,
}

// File extension → human label
export const fileTypeLabel: Record<string, string> = {
  impulse: 'impulse',
  repeating: 'repeating',
  chain: 'chain',
  py: 'python',
}

// Syntax highlighting token types
export const syntaxColors = {
  verb: colors.teal,
  variable: colors.amber,
  string: colors.green,
  modifier: colors.pink,
  keyword: colors.indigo,
  number: colors.orange,
  comment: colors.gray,
  default: colors.dimWhite,
} as const

export const KEYWORDS = ['rep', 'detect', 'lex', 'log', 'when', 'delay'] as const
