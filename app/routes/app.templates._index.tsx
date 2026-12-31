import React, { useState, useMemo } from "react";
import { useNavigate } from "@remix-run/react";
import {
  Page,
  Layout,
  Grid,
  Badge,
  Button,
  Text,
  InlineStack,
  Icon,
  Modal,
  TextField,
  Select,
} from "@shopify/polaris";
import { LockIcon, SearchIcon } from "@shopify/polaris-icons";
import {
  TEMPLATES_REGISTRY,
  type PreviewComponentKey,
  type TemplateCategory,
  type TemplateConfig,
} from "~/config/templates.config";
import {
  PLAN_LABELS,
  useMockPlan,
  type PlanTier,
} from "~/hooks/useMockPlan";

type FilterOption = "all" | TemplateCategory;

export default function TemplatesGalleryPage() {
  const navigate = useNavigate();
  const { activePlan, isTemplateUnlocked } = useMockPlan();

  const [filter, setFilter] = useState<FilterOption>("all");
  const [planFilter, setPlanFilter] = useState<"all" | PlanTier>("all");
  const [sortBy, setSortBy] = useState<"popular" | "name" | "plan">("popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [lockedTemplate, setLockedTemplate] = useState<TemplateConfig | null>(
    null
  );

  const counts = useMemo(() => {
    return {
      all: TEMPLATES_REGISTRY.length,
      "Free Vote": TEMPLATES_REGISTRY.filter((t) => t.category === "Free Vote")
        .length,
      "Variant Poll": TEMPLATES_REGISTRY.filter(
        (t) => t.category === "Variant Poll"
      ).length,
      "Paid Deposit": TEMPLATES_REGISTRY.filter(
        (t) => t.category === "Paid Deposit"
      ).length,
    };
  }, []);

  const filteredTemplates = useMemo(() => {
    const list = TEMPLATES_REGISTRY.filter((t) => {
      if (filter !== "all" && t.category !== filter) return false;
      if (planFilter !== "all" && t.requiredPlan !== planFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "plan") {
      const order: Record<PlanTier, number> = { free: 0, growth: 1, pro: 2 };
      return [...list].sort(
        (a, b) => order[a.requiredPlan] - order[b.requiredPlan]
      );
    }
    return list;
  }, [filter, planFilter, searchQuery, sortBy]);

  const filterTabs: { label: string; value: FilterOption }[] = [
    { label: `All Templates (${counts.all})`, value: "all" },
    { label: `Free Vote (${counts["Free Vote"]})`, value: "Free Vote" },
    { label: `Variant Demand (${counts["Variant Poll"]})`, value: "Variant Poll" },
    {
      label: `Paid Deposits & VIP (${counts["Paid Deposit"]})`,
      value: "Paid Deposit",
    },
  ];

  return (
    <Page fullWidth>
      <Layout>
        <Layout.Section>
          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span style={{ fontSize: "13px", color: "#6D7175" }}>
                  Apps / preorder vote / Templates
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: "999px",
                    backgroundColor: "#E4E5E7",
                    color: "#202223",
                  }}
                >
                  {TEMPLATES_REGISTRY.length} templates
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate("/app/pricing")}
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "4px 10px",
                    borderRadius: "999px",
                    backgroundColor: "#E3F5EC",
                    color: "#0F6B3C",
                    border: "1px solid #B7E4CC",
                    cursor: "pointer",
                  }}
                >
                  Plan: {PLAN_LABELS[activePlan]}
                </button>
                <a
                  href="/app/campaigns"
                  style={{
                    fontSize: "13px",
                    color: "#4B5563",
                    textDecoration: "none",
                    fontWeight: 500,
                  }}
                >
                  Documentation
                </a>
                <a
                  href="/app/pricing"
                  style={{
                    fontSize: "13px",
                    color: "#4B5563",
                    textDecoration: "none",
                    fontWeight: 500,
                  }}
                >
                  Need custom design?
                </a>
              </div>
            </div>

            <h1
              style={{
                fontSize: "24px",
                fontWeight: 600,
                color: "#1A1A1A",
                margin: "0 0 4px 0",
                lineHeight: 1.25,
              }}
            >
              Choose your voting template
            </h1>
            <p style={{ fontSize: "14px", color: "#6D7175", margin: 0 }}>
              Deploy interactive pre-order voting widgets to test demand,
              collect emails, and take deposits directly on your product pages.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {filterTabs.map((tab) => {
                const active = filter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setFilter(tab.value)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor: "pointer",
                      border: active
                        ? "1px solid #202223"
                        : "1px solid #E1E3E5",
                      backgroundColor: active ? "#202223" : "#FFFFFF",
                      color: active ? "#FFFFFF" : "#202223",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <div style={{ width: "200px" }}>
                <TextField
                  label="Search templates"
                  labelHidden
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search templates..."
                  prefix={<Icon source={SearchIcon} />}
                  autoComplete="off"
                />
              </div>

              <div style={{ width: "120px" }}>
                <Select
                  label="Filter"
                  labelHidden
                  options={[
                    { label: "Filter", value: "all" },
                    { label: "Free", value: "free" },
                    { label: "Growth", value: "growth" },
                    { label: "Pro", value: "pro" },
                  ]}
                  value={planFilter}
                  onChange={(v) => setPlanFilter(v as "all" | PlanTier)}
                />
              </div>

              <div style={{ width: "150px" }}>
                <Select
                  label="Sort by"
                  labelHidden
                  options={[
                    { label: "Sort by: Popular", value: "popular" },
                    { label: "Sort by: Name", value: "name" },
                    { label: "Sort by: Plan", value: "plan" },
                  ]}
                  value={sortBy}
                  onChange={(v) =>
                    setSortBy(v as "popular" | "name" | "plan")
                  }
                />
              </div>

              <div
                style={{
                  display: "inline-flex",
                  border: "1px solid #E1E3E5",
                  borderRadius: "6px",
                  overflow: "hidden",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <button
                  type="button"
                  title="Grid view"
                  onClick={() => setViewMode("grid")}
                  style={{
                    padding: "6px 10px",
                    border: "none",
                    cursor: "pointer",
                    backgroundColor:
                      viewMode === "grid" ? "#202223" : "#FFFFFF",
                    color: viewMode === "grid" ? "#FFFFFF" : "#6D7175",
                    fontSize: "13px",
                    lineHeight: 1,
                  }}
                >
                  ⊞
                </button>
                <button
                  type="button"
                  title="List view"
                  onClick={() => setViewMode("list")}
                  style={{
                    padding: "6px 10px",
                    border: "none",
                    borderLeft: "1px solid #E1E3E5",
                    cursor: "pointer",
                    backgroundColor:
                      viewMode === "list" ? "#202223" : "#FFFFFF",
                    color: viewMode === "list" ? "#FFFFFF" : "#6D7175",
                    fontSize: "13px",
                    lineHeight: 1,
                  }}
                >
                  ☰
                </button>
              </div>
            </div>
          </div>
        </Layout.Section>

        <Layout.Section>
          <Grid>
            {filteredTemplates.map((template) => (
              <Grid.Cell
                key={template.id}
                columnSpan={
                  viewMode === "list"
                    ? { xs: 6, sm: 6, md: 6, lg: 12, xl: 12 }
                    : { xs: 6, sm: 3, md: 3, lg: 4, xl: 4 }
                }
              >
                <TemplateGalleryCard
                  template={template}
                  unlocked={isTemplateUnlocked(template.requiredPlan)}
                  onPreview={() => {
                    if (isTemplateUnlocked(template.requiredPlan)) {
                      navigate(`/app/templates/${template.id}`);
                    } else {
                      setLockedTemplate(template);
                    }
                  }}
                  onUpgrade={() => navigate("/app/pricing")}
                />
              </Grid.Cell>
            ))}
          </Grid>
        </Layout.Section>
      </Layout>

      <Modal
        open={Boolean(lockedTemplate)}
        onClose={() => setLockedTemplate(null)}
        title={
          lockedTemplate
            ? `Unlock ${lockedTemplate.name}`
            : "Upgrade Plan Required"
        }
        primaryAction={{
          content: "Upgrade Plan",
          onAction: () => {
            setLockedTemplate(null);
            navigate("/app/pricing");
          },
        }}
        secondaryActions={[
          {
            content: "Preview Anyway",
            onAction: () => {
              if (lockedTemplate) {
                const targetId = lockedTemplate.id;
                setLockedTemplate(null);
                navigate(`/app/templates/${targetId}`);
              }
            },
          },
        ]}
      >
        <Modal.Section>
          {lockedTemplate && (
            <Text as="p" variant="bodyMd">
              This template requires the{" "}
              <strong>{PLAN_LABELS[lockedTemplate.requiredPlan]} Plan</strong>.
              Upgrade your plan to unlock and publish it on your storefront.
            </Text>
          )}
        </Modal.Section>
      </Modal>
    </Page>
  );
}

function TemplateThumbnail({
  componentKey,
  unlocked,
}: {
  componentKey: PreviewComponentKey;
  unlocked: boolean;
}) {
  const lockBadge = !unlocked && (
    <span
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: "999px",
        padding: "4px",
        border: "1px solid #E1E3E5",
        display: "inline-flex",
      }}
    >
      <Icon source={LockIcon} tone="subdued" />
    </span>
  );

  if (componentKey === "minimalist-free-vote") {
    return (
      <div
        style={{
          height: "160px",
          borderRadius: "6px",
          backgroundColor: "#F6F6F7",
          border: "1px solid #E1E3E5",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <InlineStack align="space-between" blockAlign="center">
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              backgroundColor: "#DCFCE7",
              color: "#166534",
            }}
          >
            Free Vote
          </span>
          <span style={{ fontSize: "10px", color: "#6D7175", fontWeight: 600 }}>
            +142 votes
          </span>
        </InlineStack>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#202223"
            strokeWidth="1.6"
          >
            <path d="M6 4l3-2h6l3 2 3 4-3 2v10H6V10L3 8l3-4z" />
          </svg>
          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
            {["S", "M", "L", "XL", "XXL"].map((s) => (
              <span
                key={s}
                style={{
                  padding: "2px 6px",
                  borderRadius: "4px",
                  fontSize: "10px",
                  fontWeight: 600,
                  border: "1px solid #E1E3E5",
                  backgroundColor: s === "M" ? "#202223" : "#FFFFFF",
                  color: s === "M" ? "#FFFFFF" : "#202223",
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: "6px 10px",
            borderRadius: "6px",
            backgroundColor: "#202223",
            color: "#FFFFFF",
            fontSize: "10px",
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          Vote Now to Greenlight
        </div>
      </div>
    );
  }

  if (componentKey === "streetwear-drop-countdown") {
    return (
      <div
        style={{
          height: "160px",
          borderRadius: "6px",
          backgroundColor: "#1A1A1A",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          color: "#FFFFFF",
        }}
      >
        <InlineStack align="space-between" blockAlign="center">
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              backgroundColor: "#10B981",
              color: "#FFFFFF",
            }}
          >
            Free Vote
          </span>
          <span style={{ fontSize: "10px", color: "#A1A1AA", fontWeight: 600 }}>
            Ends soon
          </span>
        </InlineStack>

        <div
          style={{
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            textAlign: "center",
          }}
        >
          03d : 12h : 00m
        </div>

        <div>
          <div
            style={{
              height: "6px",
              borderRadius: "999px",
              backgroundColor: "#333333",
              overflow: "hidden",
              marginBottom: "4px",
            }}
          >
            <div
              style={{
                width: "72%",
                height: "100%",
                backgroundColor: "#10B981",
              }}
            />
          </div>
          <div style={{ fontSize: "10px", color: "#D4D4D8" }}>
            72% towards MOQ goal
          </div>
        </div>
      </div>
    );
  }

  if (componentKey === "variant-demand-grid") {
    return (
      <div
        style={{
          height: "160px",
          borderRadius: "6px",
          backgroundColor: "#F0F4F8",
          border: "1px solid #E1E3E5",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <InlineStack align="space-between" blockAlign="center">
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              backgroundColor: "#DBEAFE",
              color: "#1E40AF",
            }}
          >
            Variant Demand
          </span>
          {lockBadge}
        </InlineStack>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {[
            { label: "Black • S/M/L", pct: 45 },
            { label: "Cream • S/M/L", pct: 35 },
            { label: "Navy • S/M/L", pct: 20 },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "10px",
                color: "#1E40AF",
              }}
            >
              <span style={{ width: "74px", fontWeight: 600 }}>
                {row.label}
              </span>
              <div
                style={{
                  flex: 1,
                  height: "6px",
                  borderRadius: "999px",
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${row.pct}%`,
                    height: "100%",
                    backgroundColor: "#2563EB",
                  }}
                />
              </div>
              <span style={{ fontWeight: 700 }}>{row.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (componentKey === "waitlist-fallback-discount") {
    return (
      <div
        style={{
          height: "160px",
          borderRadius: "6px",
          backgroundColor: "#F0F4F8",
          border: "1px solid #E1E3E5",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <InlineStack align="space-between" blockAlign="center">
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              backgroundColor: "#DBEAFE",
              color: "#1E40AF",
            }}
          >
            Variant Demand
          </span>
          {lockBadge}
        </InlineStack>

        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            color: "#1E40AF",
          }}
        >
          Goal Missed? Get 15% Off
        </div>

        <div style={{ display: "flex", gap: "6px" }}>
          <div
            style={{
              flex: 1,
              padding: "5px 8px",
              borderRadius: "4px",
              backgroundColor: "#FFFFFF",
              border: "1px solid #CBD5E1",
              fontSize: "10px",
              color: "#6D7175",
            }}
          >
            you@email.com
          </div>
          <div
            style={{
              padding: "5px 10px",
              borderRadius: "4px",
              backgroundColor: "#202223",
              color: "#FFFFFF",
              fontSize: "10px",
              fontWeight: 600,
            }}
          >
            Join Waitlist
          </div>
        </div>
      </div>
    );
  }

  if (componentKey === "split-screen-paid-deposit") {
    return (
      <div
        style={{
          height: "160px",
          borderRadius: "6px",
          backgroundColor: "#FAF5FF",
          border: "1px solid #E9D5FF",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <InlineStack align="space-between" blockAlign="center">
          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              backgroundColor: "#F3E8FF",
              color: "#581C87",
            }}
          >
            Paid Deposit
          </span>
          {lockBadge}
        </InlineStack>

        <div style={{ display: "flex", gap: "8px" }}>
          <div
            style={{
              flex: 1,
              padding: "10px 8px",
              borderRadius: "6px",
              backgroundColor: "#FFFFFF",
              border: "1px solid #E9D5FF",
              textAlign: "center",
              fontSize: "10px",
              fontWeight: 600,
              color: "#581C87",
            }}
          >
            Free Vote ($0)
          </div>
          <div
            style={{
              flex: 1,
              padding: "10px 8px",
              borderRadius: "6px",
              backgroundColor: "#9333EA",
              textAlign: "center",
              fontSize: "10px",
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            $5 Deposit
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        height: "160px",
        borderRadius: "6px",
        backgroundColor: "#1E1035",
        padding: "10px 12px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        color: "#FFFFFF",
      }}
    >
      <InlineStack align="space-between" blockAlign="center">
        <span
          style={{
            fontSize: "10px",
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: "999px",
            backgroundColor: "#FACC15",
            color: "#1E1035",
          }}
        >
          VIP Early Access
        </span>
        {lockBadge}
      </InlineStack>

      <div style={{ fontSize: "11px", color: "#E9D5FF", fontWeight: 600 }}>
        Reserve with $5–$10 &amp; Share for VIP Priority
      </div>
    </div>
  );
}

function TemplateGalleryCard({
  template,
  unlocked,
  onPreview,
  onUpgrade,
}: {
  template: TemplateConfig;
  unlocked: boolean;
  onPreview: () => void;
  onUpgrade: () => void;
}) {
  const planBadgeTone =
    template.requiredPlan === "free"
      ? "success"
      : template.requiredPlan === "growth"
        ? "info"
        : "attention";

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E1E3E5",
        borderRadius: "8px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        gap: "12px",
        boxSizing: "border-box",
      }}
    >
      <TemplateThumbnail
        componentKey={template.previewComponentKey}
        unlocked={unlocked}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "8px",
        }}
      >
        <span
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#1A1A1A",
            lineHeight: 1.3,
          }}
        >
          {template.name}
        </span>
        <Badge tone={planBadgeTone}>
          {PLAN_LABELS[template.requiredPlan]}
        </Badge>
      </div>

      <p
        style={{
          fontSize: "13px",
          color: "#6D7175",
          margin: 0,
          lineHeight: 1.45,
        }}
      >
        {template.description}
      </p>

      <div style={{ marginTop: "auto", paddingTop: "6px" }}>
        {template.requiredPlan === "free" ? (
          <button
            type="button"
            onClick={onPreview}
            style={{
              width: "100%",
              padding: "8px 14px",
              borderRadius: "6px",
              border: "none",
              backgroundColor: "#10B981",
              color: "#FFFFFF",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Preview Design
          </button>
        ) : (
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              onClick={onPreview}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #E1E3E5",
                backgroundColor: "#FFFFFF",
                color: "#202223",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Preview Design
            </button>
            {!unlocked && (
              <button
                type="button"
                onClick={onUpgrade}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "none",
                  backgroundColor:
                    template.requiredPlan === "growth" ? "#2563EB" : "#9333EA",
                  color: "#FFFFFF",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {`Upgrade to ${PLAN_LABELS[template.requiredPlan]}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
