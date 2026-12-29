import type { PlanTier } from "~/context/MockPlanContext";

export interface PlanThemePalette {
  primary: string;
  secondary: string;
  lightBg: string;
  cardBg: string;
  text: string;
  accent: string;
  border: string;
  darkBg?: string;
}

export const ADMIN_THEME = {
  mainBg: "#F8FAFC",
  cardBg: "#FFFFFF",
  sidebarBg: "#171923",
  sidebarText: "#E2E8F0",
  sidebarMuted: "#94A3B8",
  primaryPurple: "#7C3AED",
  primaryPurpleHover: "#6D28D9",
  border: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
} as const;

export const PLAN_THEMES: Record<PlanTier, PlanThemePalette> = {
  free: {
    primary: "#16A34A",
    secondary: "#15803D",
    lightBg: "#DCFCE7",
    cardBg: "#F0FDF4",
    text: "#166534",
    accent: "#86EFAC",
    border: "#BBF7D0",
  },
  growth: {
    primary: "#2563EB",
    secondary: "#1D4ED8",
    lightBg: "#DBEAFE",
    cardBg: "#EFF6FF",
    text: "#1E40AF",
    accent: "#60A5FA",
    border: "#BFDBFE",
  },
  pro: {
    primary: "#9333EA",
    secondary: "#7E22CE",
    lightBg: "#F3E8FF",
    cardBg: "#FAF5FF",
    text: "#581C87",
    accent: "#FACC15",
    darkBg: "#1E1035",
    border: "#E9D5FF",
  },
};
