import type { PlanTier } from "~/context/MockPlanContext";

export interface PlanFeatureSet {
  maxActiveCampaigns: number;
  freeVotes: boolean;
  emailCapture: boolean;
  antiBiasReveal: boolean;
  basicBranding: boolean;
  countdownTimers: boolean;
  variantBreakdown: boolean;
  automatedEmails: boolean;
  refundableDeposits: boolean;
  referralTracking: boolean;
  klaviyoSmsIntegrations: boolean;
  whiteLabelUi: boolean;
  customMessageField: boolean;
  allowedTiers: PlanTier[];
}

export const PLAN_FEATURES: Record<PlanTier, PlanFeatureSet> = {
  free: {
    maxActiveCampaigns: 1,
    freeVotes: true,
    emailCapture: true,
    antiBiasReveal: true,
    basicBranding: true,
    countdownTimers: false,
    variantBreakdown: false,
    automatedEmails: false,
    refundableDeposits: false,
    referralTracking: false,
    klaviyoSmsIntegrations: false,
    whiteLabelUi: false,
    customMessageField: false,
    allowedTiers: ["free"],
  },
  growth: {
    maxActiveCampaigns: Infinity,
    freeVotes: true,
    emailCapture: true,
    antiBiasReveal: true,
    basicBranding: true,
    countdownTimers: true,
    variantBreakdown: true,
    automatedEmails: true,
    refundableDeposits: false,
    referralTracking: false,
    klaviyoSmsIntegrations: false,
    whiteLabelUi: false,
    customMessageField: false,
    allowedTiers: ["free", "growth"],
  },
  pro: {
    maxActiveCampaigns: Infinity,
    freeVotes: true,
    emailCapture: true,
    antiBiasReveal: true,
    basicBranding: true,
    countdownTimers: true,
    variantBreakdown: true,
    automatedEmails: true,
    refundableDeposits: true,
    referralTracking: true,
    klaviyoSmsIntegrations: true,
    whiteLabelUi: true,
    customMessageField: true,
    allowedTiers: ["free", "growth", "pro"],
  },
};

export function hasPlanFeature(
  plan: PlanTier,
  feature: keyof Omit<PlanFeatureSet, "maxActiveCampaigns" | "allowedTiers">
): boolean {
  return Boolean(PLAN_FEATURES[plan][feature]);
}
