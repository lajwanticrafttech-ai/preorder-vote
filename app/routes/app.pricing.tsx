import React from "react";
import { useNavigate } from "@remix-run/react";
import { Page, Layout, Badge, Button, Text } from "@shopify/polaris";
import {
  PLAN_LABELS,
  useMockPlan,
  type PlanTier,
} from "~/context/MockPlanContext";

interface PlanDefinition {
  tier: PlanTier;
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
}

const PLANS: PlanDefinition[] = [
  {
    tier: "free",
    name: "Free",
    price: "$0/month",
    description: "Validate your first product concept with zero risk.",
    features: [
      "1 active campaign",
      "Free votes + email capture",
      "Post-vote live percentage reveal (anti-bias)",
      "Basic branding & Free templates unlocked",
    ],
  },
  {
    tier: "growth",
    name: "Growth",
    price: "$29/month",
    description: "Track variant-level demand and automate follow-ups.",
    features: [
      "Unlimited campaigns",
      "Countdown timers",
      "Size & color variant demand breakdown",
      "Automated Goal Met / Goal Missed emails",
      "Unlocks Free + Growth templates",
    ],
  },
  {
    tier: "pro",
    name: "Pro",
    price: "$79/month",
    description: "Capture refundable deposits and scale viral referrals.",
    popular: true,
    features: [
      "Paid refundable deposits ($5–$10 reservation flow)",
      "Custom Customer Message / Suggestion field",
      "Klaviyo / SMS integrations",
      "White-label storefront UI",
      "Unlocks all templates (Free + Growth + Pro)",
    ],
  },
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { activePlan, setActivePlan } = useMockPlan();

  return (
    <Page
      title="Pricing & Plans"
      subtitle="Switch plans below to test unlocking and locking templates across the app."
      backAction={{
        content: "Templates Gallery",
        onAction: () => navigate("/app/templates"),
      }}
    >
      <Layout>
        <Layout.Section>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              border: "1px solid #E5E7EB",
              backgroundColor: "#F9FAFB",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "13px", color: "#374151" }}>
              <strong>Active Mock Plan: {PLAN_LABELS[activePlan]}</strong> —
              Selecting a plan immediately updates template &amp; feature access.
            </span>
            <Badge tone="success">{PLAN_LABELS[activePlan]}</Badge>
          </div>
        </Layout.Section>

        <Layout.Section>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
              alignItems: "stretch",
            }}
          >
            {PLANS.map((plan) => {
              const isCurrent = activePlan === plan.tier;
              const isPro = plan.tier === "pro";

              return (
                <div
                  key={plan.tier}
                  style={{
                    backgroundColor: isPro ? "#F8FFFB" : "#FFFFFF",
                    border: isPro
                      ? "1.5px solid #14A85B"
                      : "1px solid #E5E7EB",
                    borderRadius: "14px",
                    padding: "24px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "20px",
                    boxSizing: "border-box",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "12px",
                      }}
                    >
                      <Text as="h2" variant="headingLg">
                        {plan.name}
                      </Text>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {plan.popular && (
                          <Badge tone="success">Most Popular</Badge>
                        )}
                        {isCurrent && <Badge tone="info">Current Plan</Badge>}
                      </div>
                    </div>

                    <div style={{ marginBottom: "10px" }}>
                      <Text as="p" variant="headingXl">
                        {plan.price}
                      </Text>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#6B7280",
                          marginTop: "2px",
                        }}
                      >
                        Billed monthly
                      </div>
                    </div>

                    <p
                      style={{
                        fontSize: "13px",
                        color: "#4B5563",
                        margin: "0 0 16px 0",
                        lineHeight: 1.45,
                      }}
                    >
                      {plan.description}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {plan.features.map((feat) => (
                        <div
                          key={feat}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "8px",
                            fontSize: "13px",
                            color: "#1F2937",
                            lineHeight: 1.4,
                          }}
                        >
                          <span
                            style={{
                              color: "#14A85B",
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            ✓
                          </span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Button
                      variant={isCurrent ? "secondary" : "primary"}
                      disabled={isCurrent}
                      fullWidth
                      onClick={() => setActivePlan(plan.tier)}
                    >
                      {isCurrent ? "Current Plan" : `Select ${plan.name}`}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
