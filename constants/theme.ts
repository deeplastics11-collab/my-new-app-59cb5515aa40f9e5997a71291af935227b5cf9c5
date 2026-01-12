/**
 * DFMS Fleet Pro - Modern Theme System
 * Created by: Deon (Mr.Deee)
 * © 2026 All Rights Reserved
 * Premium design tokens for a sleek, professional fleet management app
 */

import { Platform } from 'react-native';

// Primary brand colors with gradients
export const GradientColors = {
  primary: ['#667eea', '#764ba2'] as const,
  secondary: ['#f093fb', '#f5576c'] as const,
  success: ['#11998e', '#38ef7d'] as const,
  warning: ['#F2994A', '#F2C94C'] as const,
  danger: ['#eb3349', '#f45c43'] as const,
  info: ['#4facfe', '#00f2fe'] as const,
  dark: ['#232526', '#414345'] as const,
  premium: ['#8E2DE2', '#4A00E0'] as const,
  ocean: ['#2193b0', '#6dd5ed'] as const,
  sunset: ['#fa709a', '#fee140'] as const,
  midnight: ['#0f0c29', '#302b63', '#24243e'] as const,
  aurora: ['#00d2ff', '#3a7bd5'] as const,
};

// Modern color palette
export const Colors = {
  light: {
    text: '#1a1a2e',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',
    background: '#f8fafc',
    backgroundSecondary: '#f1f5f9',
    card: '#ffffff',
    cardElevated: '#ffffff',
    tint: '#667eea',
    tintSecondary: '#764ba2',
    icon: '#64748b',
    iconActive: '#667eea',
    tabIconDefault: '#94a3b8',
    tabIconSelected: '#667eea',
    border: '#e2e8f0',
    borderLight: '#f1f5f9',
    success: '#10b981',
    successLight: '#d1fae5',
    warning: '#f59e0b',
    warningLight: '#fef3c7',
    danger: '#ef4444',
    dangerLight: '#fee2e2',
    info: '#3b82f6',
    infoLight: '#dbeafe',
    overlay: 'rgba(0, 0, 0, 0.5)',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  dark: {
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    background: '#0f172a',
    backgroundSecondary: '#1e293b',
    card: '#1e293b',
    cardElevated: '#334155',
    tint: '#818cf8',
    tintSecondary: '#a78bfa',
    icon: '#94a3b8',
    iconActive: '#818cf8',
    tabIconDefault: '#64748b',
    tabIconSelected: '#818cf8',
    border: '#334155',
    borderLight: '#1e293b',
    success: '#34d399',
    successLight: 'rgba(16, 185, 129, 0.2)',
    warning: '#fbbf24',
    warningLight: 'rgba(245, 158, 11, 0.2)',
    danger: '#f87171',
    dangerLight: 'rgba(239, 68, 68, 0.2)',
    info: '#60a5fa',
    infoLight: 'rgba(59, 130, 246, 0.2)',
    overlay: 'rgba(0, 0, 0, 0.7)',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
};

// Typography scale
export const Typography = {
  sizes: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  weights: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing scale (4px base)
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

// Border radius
export const BorderRadius = {
  none: 0,
  sm: 4,
  base: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

// Shadows
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  }),
};

// Animation durations
export const Animation = {
  fast: 150,
  normal: 250,
  slow: 400,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
};

// Font families
export const Fonts = Platform.select({
  ios: {
    sans: 'SF Pro Display',
    sansRounded: 'SF Pro Rounded',
    mono: 'SF Mono',
  },
  android: {
    sans: 'Roboto',
    sansRounded: 'Roboto',
    mono: 'Roboto Mono',
  },
  default: {
    sans: 'system-ui',
    sansRounded: 'system-ui',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    sansRounded: "'SF Pro Rounded', 'Nunito', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

// Status-specific colors for fleet operations
export const StatusColors = {
  active: '#10b981',
  inactive: '#6b7280',
  pending: '#f59e0b',
  error: '#ef4444',
  maintenance: '#8b5cf6',
  onRoute: '#3b82f6',
  idle: '#94a3b8',
  refueling: '#06b6d4',
};

// Vehicle health indicators
export const HealthColors = {
  excellent: '#10b981',
  good: '#22c55e',
  fair: '#f59e0b',
  poor: '#f97316',
  critical: '#ef4444',
};

// Quick action colors
export const ActionColors = {
  fuel: { bg: '#10b981', gradient: ['#11998e', '#38ef7d'] as const },
  mileage: { bg: '#3b82f6', gradient: ['#667eea', '#764ba2'] as const },
  dailyCheck: { bg: '#f59e0b', gradient: ['#F2994A', '#F2C94C'] as const },
  incident: { bg: '#ef4444', gradient: ['#eb3349', '#f45c43'] as const },
  repair: { bg: '#8b5cf6', gradient: ['#8E2DE2', '#4A00E0'] as const },
  roadside: { bg: '#06b6d4', gradient: ['#4facfe', '#00f2fe'] as const },
  inspection: { bg: '#84cc16', gradient: ['#56ab2f', '#a8e063'] as const },
  settings: { bg: '#64748b', gradient: ['#536976', '#292E49'] as const },
};
