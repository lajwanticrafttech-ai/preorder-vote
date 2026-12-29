import React, { createContext, useContext, useState, useEffect } from "react";

export type PlanTier = "free" | "growth" | "pro";

const PLAN_RANK: Record<PlanTier, number> = {
  free: 0,
  growth: 1,
  pro: 2,
};

export const PLAN_LABELS: Record<PlanTier, string> = {
  free: "Free",
  growth: "Growth",
  pro: "Pro",
};

interface MockPlanContextValue {
  activePlan: PlanTier;
  setActivePlan: (plan: PlanTier) => void;
  isTemplateUnlocked: (requiredPlan: PlanTier) => boolean;
}

const MockPlanContext = createContext<MockPlanContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "preorder_vote_mock_plan";

export function MockPlanProvider({ children }: { children: React.ReactNode }) {
  const [activePlan, setActivePlanState] = useState<PlanTier>("free");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as PlanTier | null;
      if (saved && saved in PLAN_RANK) {
        setActivePlanState(saved);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setActivePlan = (plan: PlanTier) => {
    setActivePlanState(plan);
    try {
      window.localStorage.setItem(STORAGE_KEY, plan);
    } catch {
      // Ignore storage errors
    }
  };

  const isTemplateUnlocked = (requiredPlan: PlanTier): boolean => {
    return PLAN_RANK[activePlan] >= PLAN_RANK[requiredPlan];
  };

  return (
    <MockPlanContext.Provider
      value={{ activePlan, setActivePlan, isTemplateUnlocked }}
    >
      {children}
    </MockPlanContext.Provider>
  );
}

export function useMockPlan(): MockPlanContextValue {
  const ctx = useContext(MockPlanContext);
  if (!ctx) {
    throw new Error("useMockPlan must be used within a MockPlanProvider");
  }
  return ctx;
}
