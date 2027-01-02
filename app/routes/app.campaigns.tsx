import React, { useState } from "react";
import { json, type ActionFunctionArgs } from "@remix-run/node";
import {
  useLoaderData,
  useNavigate,
  useNavigation,
  useSubmit,
} from "@remix-run/react";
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
  ProgressBar,
  Modal,
  Divider,
  TextField,
  Select,
  Checkbox,
  Banner,
} from "@shopify/polaris";
import {
  TEMPLATES_REGISTRY,
  type PreviewComponentKey,
} from "~/config/templates.config";
import {
  createCampaign,
  deleteCampaign,
  duplicateCampaign,
  listCampaigns,
  listCustomerSuggestions,
  updateCampaignLifecycle,
  type CampaignRecord,
  type CampaignStatus,
  type ManufacturingDecision,
} from "~/server/campaigns.server";
import { useMockPlan } from "~/hooks/useMockPlan";

export const loader = async () => {
  try {
    const [campaigns, suggestions] = await Promise.all([
      listCampaigns(),
      listCustomerSuggestions(),
    ]);
    return json({ campaigns, suggestions });
  } catch (err) {
    console.error("[app.campaigns] Failed to load campaigns:", err);
    return json({ campaigns: [], suggestions: [] });
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "create") {
    const templateKey = formData.get("templateKey") as PreviewComponentKey;
    const template = TEMPLATES_REGISTRY.find(
      (t) => t.previewComponentKey === templateKey
    );
    await createCampaign({
      productId: String(formData.get("productId") || Date.now()),
      productTitle: String(formData.get("productTitle") || "New Product"),
      productHandle: String(formData.get("productHandle") || "new-product"),
      imageUrl: String(formData.get("imageUrl") || ""),
      templateKey,
      templateName: template ? template.name : "Minimalist Free Vote Poll",
      status: (formData.get("status") as CampaignStatus) || "Voting Live",
      isPublished: formData.get("isPublished") === "true",
      startDate: String(formData.get("startDate") || "2026-12-26"),
      endDate: String(formData.get("endDate") || "2027-01-15"),
      moqGoal: Number(formData.get("moqGoal") || 200),
      collectEmail: formData.get("collectEmail") === "true",
      sizes: String(formData.get("sizes") || "S,M,L,XL")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      colors: String(formData.get("colors") || "Black,Olive,Sand")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    });
    return json({ ok: true });
  }

  if (intent === "toggle-publish") {
    const id = String(formData.get("id") || "");
    const publish = formData.get("publish") === "true";
    const updated = await updateCampaignLifecycle(id, {
      isPublished: publish,
      status: publish ? "Voting Live" : "Draft",
    });
    if (!updated) {
      return json(
        { ok: false, error: "Campaign not found or already deleted." },
        { status: 404 }
      );
    }
    return json({ ok: true });
  }

  if (intent === "lifecycle") {
    const id = String(formData.get("id") || "");
    const status = formData.get("status") as CampaignStatus | null;
    const manufacturingDecision = formData.get(
      "manufacturingDecision"
    ) as ManufacturingDecision | null;

    const updated = await updateCampaignLifecycle(id, {
      ...(status ? { status } : {}),
      ...(manufacturingDecision ? { manufacturingDecision } : {}),
    });
    if (!updated) {
      return json(
        { ok: false, error: "Campaign not found or already deleted." },
        { status: 404 }
      );
    }
    return json({ ok: true });
  }

  if (intent === "delete") {
    const id = String(formData.get("id") || "");
    const deleted = await deleteCampaign(id);
    if (!deleted) {
      return json(
        { ok: false, error: "Campaign not found or already deleted." },
        { status: 404 }
      );
    }
    return json({ ok: true });
  }

  if (intent === "duplicate") {
    const id = String(formData.get("id"));
    await duplicateCampaign(id);
    return json({ ok: true });
  }

  return json({ ok: false }, { status: 400 });
};

export default function CampaignsPage() {
  const { campaigns, suggestions } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const submit = useSubmit();
  const isSubmitting = navigation.state !== "idle";
  const { activePlan } = useMockPlan();

  const [selectedCampaign, setSelectedCampaign] =
    useState<CampaignRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const [productTitle, setProductTitle] = useState("");
  const [productId, setProductId] = useState("");
  const [productHandle, setProductHandle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [templateKey, setTemplateKey] = useState<PreviewComponentKey>(
    "minimalist-free-vote"
  );
  const [moqGoal, setMoqGoal] = useState("200");
  const [startDate, setStartDate] = useState("2026-12-26");
  const [endDate, setEndDate] = useState("2027-01-15");
  const [sizes, setSizes] = useState("S, M, L, XL");
  const [colors, setColors] = useState("Black, Olive, Sand");
  const [collectEmail, setCollectEmail] = useState(true);

  const totalVotes = campaigns.reduce((sum, c) => sum + c.totalVotes, 0);
  const totalGoal = campaigns.reduce((sum, c) => sum + c.moqGoal, 0) || 1;
  const avgProgress = Math.round((totalVotes / totalGoal) * 100);

  const handleCreate = () => {
    const fd = new FormData();
    fd.append("intent", "create");
    fd.append("productTitle", productTitle || "Upcoming Product");
    fd.append("productId", productId || String(Date.now()));
    fd.append(
      "productHandle",
      productHandle ||
        (productTitle || "upcoming-product")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
    );
    fd.append("imageUrl", imageUrl);
    fd.append("templateKey", templateKey);
    fd.append("moqGoal", moqGoal);
    fd.append("startDate", startDate);
    fd.append("endDate", endDate);
    fd.append("sizes", sizes);
    fd.append("colors", colors);
    fd.append("collectEmail", String(collectEmail));
    fd.append("status", "Voting Live");
    fd.append("isPublished", "true");
    submit(fd, { method: "post" });
    setCreateOpen(false);
    setProductTitle("");
    setProductId("");
    setProductHandle("");
    setImageUrl("");
  };

  const updateLifecycle = (
    id: string,
    status?: CampaignStatus,
    manufacturingDecision?: ManufacturingDecision
  ) => {
    const fd = new FormData();
    fd.append("intent", "lifecycle");
    fd.append("id", id);
    if (status) fd.append("status", status);
    if (manufacturingDecision)
      fd.append("manufacturingDecision", manufacturingDecision);
    submit(fd, { method: "post" });
    setSelectedCampaign(null);
  };

  return (
    <Page
      title="Campaigns & Lifecycle"
      subtitle="Manage pre-launch voting, analyze demand, decide manufacturing, and launch products."
      primaryAction={{
        content: "Create Campaign",
        onAction: () => setCreateOpen(true),
      }}
      secondaryActions={[
        {
          content: "Browse Templates",
          onAction: () => navigate("/app/templates"),
        },
      ]}
    >
      <Layout>
        <Layout.Section>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
              gap: "12px",
            }}
          >
            <Card>
              <BlockStack gap="100">
                <Text as="p" variant="bodySm" tone="subdued">
                  Total Customer Votes
                </Text>
                <Text as="p" variant="headingXl">
                  {totalVotes}
                </Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="100">
                <Text as="p" variant="bodySm" tone="subdued">
                  Total Campaigns
                </Text>
                <Text as="p" variant="headingXl">
                  {campaigns.length}
                </Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="100">
                <Text as="p" variant="bodySm" tone="subdued">
                  Overall MOQ Progress
                </Text>
                <Text as="p" variant="headingXl">
                  {avgProgress}%
                </Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="100">
                <Text as="p" variant="bodySm" tone="subdued">
                  Launched Products
                </Text>
                <Text as="p" variant="headingXl">
                  {
                    campaigns.filter((c) => c.status === "Product Launched")
                      .length
                  }
                </Text>
              </BlockStack>
            </Card>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setSuggestionsOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setSuggestionsOpen(true);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <Card>
                <BlockStack gap="100">
                  <Text as="p" variant="bodySm" tone="subdued">
                    Customer Suggestions
                  </Text>
                  <Text as="p" variant="headingXl">
                    {suggestions.length}
                  </Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    View all messages &rarr;
                  </Text>
                </BlockStack>
              </Card>
            </div>
          </div>
        </Layout.Section>

        <Layout.Section>
          <BlockStack gap="400">
            {campaigns.map((camp) => {
              const pct = Math.min(
                100,
                Math.round((camp.totalVotes / (camp.moqGoal || 1)) * 100)
              );
              const statusTone =
                camp.status === "Product Launched" ||
                camp.status === "Demand Validated"
                  ? "success"
                  : camp.status === "Voting Live" ||
                      camp.status === "Manufacturing"
                    ? "info"
                    : "attention";

              return (
                <Card key={camp.id}>
                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <InlineStack gap="300" blockAlign="center">
                        {camp.imageUrl && (
                          <img
                            src={camp.imageUrl}
                            alt={camp.productTitle}
                            style={{
                              width: "52px",
                              height: "52px",
                              borderRadius: "8px",
                              objectFit: "cover",
                              border: "1px solid #e5e7eb",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <BlockStack gap="100">
                          <Text as="h3" variant="headingMd">
                            {camp.productTitle}
                          </Text>
                          <Text as="p" variant="bodySm" tone="subdued">
                            Template: {camp.templateName} • Product ID:{" "}
                            {camp.productId} • Decision:{" "}
                            {camp.manufacturingDecision}
                          </Text>
                        </BlockStack>
                      </InlineStack>
                      {camp.isPublished ? (
                        <Badge tone="success">Published • Live</Badge>
                      ) : (
                        <Badge tone={statusTone}>{camp.status}</Badge>
                      )}
                    </InlineStack>

                    <ProgressBar progress={pct} size="small" tone="primary" />

                    <InlineStack align="space-between" blockAlign="center" wrap gap="200">
                      <Text as="p" variant="bodySm" tone="subdued">
                        {camp.totalVotes} / {camp.moqGoal} votes ({pct}% of MOQ)
                      </Text>
                      <InlineStack gap="200" wrap>
                        {camp.isPublished ? (
                          <Button
                            size="slim"
                            disabled={isSubmitting}
                            onClick={() => {
                              if (isSubmitting) return;
                              const fd = new FormData();
                              fd.append("intent", "toggle-publish");
                              fd.append("id", camp.id);
                              fd.append("publish", "false");
                              submit(fd, { method: "post" });
                            }}
                          >
                            Unpublish
                          </Button>
                        ) : (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              if (isSubmitting) return;
                              const fd = new FormData();
                              fd.append("intent", "toggle-publish");
                              fd.append("id", camp.id);
                              fd.append("publish", "true");
                              submit(fd, { method: "post" });
                            }}
                            style={{
                              padding: "5px 12px",
                              borderRadius: "8px",
                              border: "none",
                              backgroundColor: isSubmitting
                                ? "#86EFAC"
                                : "#16A34A",
                              color: "#FFFFFF",
                              fontSize: "12px",
                              fontWeight: 600,
                              cursor: isSubmitting ? "not-allowed" : "pointer",
                            }}
                          >
                            Publish to Storefront
                          </button>
                        )}
                        <Button
                          size="slim"
                          onClick={() => setSelectedCampaign(camp)}
                        >
                          Analyze &amp; Manage Lifecycle
                        </Button>
                        <Button
                          size="slim"
                          disabled={isSubmitting}
                          onClick={() => {
                            if (isSubmitting) return;
                            const fd = new FormData();
                            fd.append("intent", "duplicate");
                            fd.append("id", camp.id);
                            submit(fd, { method: "post" });
                          }}
                        >
                          Duplicate
                        </Button>
                        <Button
                          size="slim"
                          tone="critical"
                          disabled={isSubmitting}
                          onClick={() => {
                            if (isSubmitting) return;
                            const fd = new FormData();
                            fd.append("intent", "delete");
                            fd.append("id", camp.id);
                            submit(fd, { method: "post" });
                          }}
                        >
                          Delete
                        </Button>
                      </InlineStack>
                    </InlineStack>
                  </BlockStack>
                </Card>
              );
            })}
          </BlockStack>
        </Layout.Section>
      </Layout>

      <Modal
        open={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        title={
          selectedCampaign
            ? `${selectedCampaign.productTitle} — Demand & Lifecycle`
            : "Campaign Details"
        }
        primaryAction={{
          content: "Close",
          onAction: () => setSelectedCampaign(null),
        }}
      >
        <Modal.Section>
          {selectedCampaign && (
            <BlockStack gap="400">
              <Banner tone="info" title="Demand Analysis Note">
                <p>
                  Votes indicate customer interest and help guide your
                  manufacturing decision; they do not guarantee final purchases.
                </p>
              </Banner>

              <Text as="p" variant="bodyMd">
                <strong>Status:</strong> {selectedCampaign.status} •{" "}
                <strong>MOQ:</strong> {selectedCampaign.totalVotes} /{" "}
                {selectedCampaign.moqGoal} (
                {Math.round(
                  (selectedCampaign.totalVotes /
                    (selectedCampaign.moqGoal || 1)) *
                    100
                )}
                %)
              </Text>

              <Divider />

              <BlockStack gap="200">
                <Text as="h4" variant="headingSm">
                  Size-wise Demand
                </Text>
                {selectedCampaign.sizeVotes.map((item) => {
                  const pct = selectedCampaign.totalVotes
                    ? Math.round(
                        (item.votes / selectedCampaign.totalVotes) * 100
                      )
                    : 0;
                  return (
                    <div key={item.label}>
                      <InlineStack align="space-between">
                        <Text as="span" variant="bodySm">
                          Size {item.label}
                        </Text>
                        <Text as="span" variant="bodySm">
                          {pct}% ({item.votes})
                        </Text>
                      </InlineStack>
                      <ProgressBar progress={pct} size="small" />
                    </div>
                  );
                })}
              </BlockStack>

              <Divider />

              <BlockStack gap="200">
                <Text as="h4" variant="headingSm">
                  Color-wise Demand
                </Text>
                {selectedCampaign.colorVotes.map((item) => {
                  const pct = selectedCampaign.totalVotes
                    ? Math.round(
                        (item.votes / selectedCampaign.totalVotes) * 100
                      )
                    : 0;
                  return (
                    <div key={item.label}>
                      <InlineStack align="space-between">
                        <Text as="span" variant="bodySm">
                          {item.label}
                        </Text>
                        <Text as="span" variant="bodySm">
                          {pct}% ({item.votes})
                        </Text>
                      </InlineStack>
                      <ProgressBar progress={pct} size="small" />
                    </div>
                  );
                })}
              </BlockStack>

              <Divider />

              <BlockStack gap="200">
                <Text as="h4" variant="headingSm">
                  Manufacturing Decision &amp; Launch
                </Text>
                <InlineStack gap="200" wrap>
                  <Button
                    size="slim"
                    onClick={() =>
                      updateLifecycle(selectedCampaign.id, "Voting Live")
                    }
                  >
                    Set Voting Live
                  </Button>
                  <Button
                    size="slim"
                    onClick={() =>
                      updateLifecycle(selectedCampaign.id, "Voting Ended")
                    }
                  >
                    Pause / End Voting
                  </Button>
                  <Button
                    size="slim"
                    variant="primary"
                    onClick={() =>
                      updateLifecycle(
                        selectedCampaign.id,
                        "Manufacturing",
                        "Approve for Manufacturing"
                      )
                    }
                  >
                    Approve for Manufacturing
                  </Button>
                  <Button
                    size="slim"
                    onClick={() =>
                      updateLifecycle(
                        selectedCampaign.id,
                        "Voting Ended",
                        "Keep Under Review"
                      )
                    }
                  >
                    Keep Under Review
                  </Button>
                  <Button
                    size="slim"
                    tone="critical"
                    onClick={() =>
                      updateLifecycle(
                        selectedCampaign.id,
                        "Voting Ended",
                        "Do Not Proceed"
                      )
                    }
                  >
                    Do Not Proceed
                  </Button>
                  <Button
                    size="slim"
                    variant="primary"
                    onClick={() =>
                      updateLifecycle(selectedCampaign.id, "Product Launched")
                    }
                  >
                    Launch Product (Restore Add to Cart)
                  </Button>
                </InlineStack>
              </BlockStack>
            </BlockStack>
          )}
        </Modal.Section>
      </Modal>

      <Modal
        open={suggestionsOpen}
        onClose={() => setSuggestionsOpen(false)}
        title="Customer Suggestions"
        primaryAction={{
          content: "Close",
          onAction: () => setSuggestionsOpen(false),
        }}
      >
        <Modal.Section>
          {activePlan === "free" ? (
            <Banner
              tone="info"
              title="Upgrade to Growth or Pro to view customer suggestions."
              action={{
                content: "Upgrade Plan",
                onAction: () => {
                  setSuggestionsOpen(false);
                  navigate("/app/pricing");
                },
              }}
            >
              <p>
                Unlock customer feedback messages, size/color preferences, and
                contact details.
              </p>
            </Banner>
          ) : suggestions.length === 0 ? (
            <Text as="p" variant="bodyMd" tone="subdued">
              No customer suggestions submitted yet.
            </Text>
          ) : (
            <BlockStack gap="300">
              {suggestions.map((s) => (
                <Card key={s.id}>
                  <BlockStack gap="150">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="h4" variant="headingSm">
                        {s.productTitle}
                      </Text>
                      <Text as="span" variant="bodySm" tone="subdued">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </Text>
                    </InlineStack>
                    <Text as="p" variant="bodyMd">
                      {s.suggestion}
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      {[
                        s.selectedSize ? `Size: ${s.selectedSize}` : null,
                        s.selectedColor ? `Color: ${s.selectedColor}` : null,
                        s.voterEmail ? `Email: ${s.voterEmail}` : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </Text>
                  </BlockStack>
                </Card>
              ))}
            </BlockStack>
          )}
        </Modal.Section>
      </Modal>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Pre-Launch Voting Campaign"
        primaryAction={{
          content: "Save & Publish",
          onAction: handleCreate,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setCreateOpen(false),
          },
        ]}
      >
        <Modal.Section>
          <BlockStack gap="300">
            <TextField
              label="Shopify Product Title"
              value={productTitle}
              onChange={setProductTitle}
              placeholder="e.g. Heavyweight Boxy Hoodie"
              autoComplete="off"
            />
            <TextField
              label="Shopify Product ID"
              value={productId}
              onChange={setProductId}
              placeholder="e.g. 8001001001"
              autoComplete="off"
            />
            <TextField
              label="Product Handle"
              value={productHandle}
              onChange={setProductHandle}
              placeholder="e.g. heavyweight-boxy-hoodie"
              autoComplete="off"
            />
            <BlockStack gap="200">
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Product Image
              </Text>
              <InlineStack gap="300" blockAlign="center" wrap>
                <label
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    backgroundColor: "#ffffff",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setImageUrl(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Product preview"
                    style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: "8px",
                      objectFit: "cover",
                      border: "1px solid #e5e7eb",
                    }}
                  />
                )}
              </InlineStack>
              <TextField
                label="Or paste Image URL"
                value={imageUrl}
                onChange={setImageUrl}
                placeholder="https://..."
                autoComplete="off"
              />
            </BlockStack>
            <Select
              label="Voting Template"
              options={TEMPLATES_REGISTRY.map((t) => ({
                label: `${t.name} (${t.requiredPlan.toUpperCase()})`,
                value: t.previewComponentKey,
              }))}
              value={templateKey}
              onChange={(val) => setTemplateKey(val as PreviewComponentKey)}
            />
            <TextField
              label="MOQ Target"
              type="number"
              value={moqGoal}
              onChange={setMoqGoal}
              autoComplete="off"
            />
            <InlineStack gap="200">
              <TextField
                label="Start Date"
                type="date"
                value={startDate}
                onChange={setStartDate}
                autoComplete="off"
              />
              <TextField
                label="End Date"
                type="date"
                value={endDate}
                onChange={setEndDate}
                autoComplete="off"
              />
            </InlineStack>
            <TextField
              label="Sizes (comma-separated)"
              value={sizes}
              onChange={setSizes}
              autoComplete="off"
            />
            <TextField
              label="Colors (comma-separated)"
              value={colors}
              onChange={setColors}
              autoComplete="off"
            />
            <Checkbox
              label="Require customer email to vote"
              checked={collectEmail}
              onChange={setCollectEmail}
            />
          </BlockStack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}

export function ErrorBoundary() {
  const navigate = useNavigate();
  return (
    <Page
      title="Campaigns & Lifecycle"
      backAction={{
        content: "Templates Gallery",
        onAction: () => navigate("/app/templates"),
      }}
    >
      <Banner tone="critical" title="Unable to load campaigns">
        <p>
          An unexpected error occurred while loading your campaigns. Please try
          again or return to the Templates Gallery.
        </p>
      </Banner>
    </Page>
  );
}
