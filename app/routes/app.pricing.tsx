import React from "react";
import { useNavigate } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  Grid,
  Badge,
  Button,
  Text,
  BlockStack,
  InlineStack,
  List,
  Banner,
} from "@shopify/polaris";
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
    features: [
      "Paid refundable deposits ($5–$10 reservation flow)",
      "Referral / viral share tracking",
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
          <Banner tone="info" title={`Active Mock Plan: ${PLAN_LABELS[activePlan]}`}>
            <p>
              This is an interactive frontend plan switcher. Selecting any plan
              immediately updates which templates are unlocked in the Gallery and
              Detail pages.
            </p>
          </Banner>
        </Layout.Section>

        <Layout.Section>
          <Grid>
            {PLANS.map((plan) => {
              const isCurrent = activePlan === plan.tier;
              return (
                <Grid.Cell
                  key={plan.tier}
                  columnSpan={{ xs: 6, sm: 6, md: 4, lg: 4, xl: 4 }}
                >
                  <Card>
                    <BlockStack gap="400">
                      <InlineStack align="space-between" blockAlign="center">
                        <Text as="h2" variant="headingLg">
                          {plan.name}
                        </Text>
                        {isCurrent && <Badge tone="success">Current Plan</Badge>}
                      </InlineStack>

                      <Text as="p" variant="headingXl">
                        {plan.price}
                      </Text>

                      <Text as="p" variant="bodySm" tone="subdued">
                        {plan.description}
                      </Text>

                      <List type="bullet">
                        {plan.features.map((feat) => (
                          <List.Item key={feat}>{feat}</List.Item>
                        ))}
                      </List>

                      <Button
                        variant={isCurrent ? "secondary" : "primary"}
                        disabled={isCurrent}
                        fullWidth
                        onClick={() => setActivePlan(plan.tier)}
                      >
                        {isCurrent ? "Current Plan" : `Select ${plan.name}`}
                      </Button>
                    </BlockStack>
                  </Card>
                </Grid.Cell>
              );
            })}
          </Grid>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
