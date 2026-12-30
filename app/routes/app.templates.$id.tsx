import React, { useState, useMemo, useEffect } from "react";
import { json, redirect, type ActionFunctionArgs } from "@remix-run/node";
import {
  useActionData,
  useLoaderData,
  useNavigate,
  useParams,
  useRouteError,
  useSubmit,
  isRouteErrorResponse,
} from "@remix-run/react";
import {
  createCampaign,
  listCampaigns,
  updateCampaign,
  updateCampaignLifecycle,
} from "~/server/campaigns.server";
import {
  Page,
  Layout,
  Card,
  Badge,
  Button,
  Text,
  BlockStack,
  InlineStack,
  Banner,
  Modal,
  List,
  Divider,
  TextField,
  Select,
} from "@shopify/polaris";

export const loader = async () => {
  try {
    const campaigns = await listCampaigns();
    return json({ campaigns });
  } catch (err) {
    console.error("[app.templates.$id] Failed to load campaigns:", err);
    return json({ campaigns: [] });
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const formData = await request.formData();
    const campaignId = String(formData.get("campaignId") || "");
    const productTitle = String(formData.get("productTitle") || "New Product");
    const imageUrl = String(formData.get("imageUrl") || "");
    const imagesRaw = String(formData.get("imagesJson") || "[]");
    let images: string[] = [];
    try {
      images = JSON.parse(imagesRaw);
    } catch {
      images = imageUrl ? [imageUrl] : [];
    }
    const primaryImage = images[0] || imageUrl || "";
    const description = String(formData.get("description") || "");
    const templateKey = String(
      formData.get("templateKey") || "minimalist-free-vote"
    ) as import("~/config/templates.config").PreviewComponentKey;
    const templateName = String(
      formData.get("templateName") || "Minimalist Free Vote Poll"
    );
    const moqMatch = description.match(/\d+/);
    const moqGoal = moqMatch ? Number(moqMatch[0]) : 150;

    if (campaignId) {
      await updateCampaign(campaignId, {
        productTitle,
        imageUrl: primaryImage,
        imagesJson: JSON.stringify(images),
        moqGoal,
      });
      await updateCampaignLifecycle(campaignId, {
        isPublished: true,
        status: "Voting Live",
      });
    } else {
      const slug = productTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      await createCampaign({
        productId: String(Date.now()),
        productTitle,
        productHandle: slug || "upcoming-product",
        imageUrl: primaryImage,
        images,
        description,
        templateKey,
        templateName,
        status: "Voting Live",
        isPublished: true,
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        moqGoal,
        collectEmail: true,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "Olive", "Sand"],
      });
    }

    const url = new URL(request.url);
    const preserved = new URLSearchParams();
    ["shop", "host", "embedded"].forEach((k) => {
      const v = url.searchParams.get(k);
      if (v) preserved.set(k, v);
    });
    const qs = preserved.toString();
    return redirect(qs ? `/app/campaigns?${qs}` : "/app/campaigns");
  } catch (err) {
    console.error("[app.templates.$id] Save & Publish failed:", err);
    const message =
      err instanceof Error ? err.message : "Failed to save & publish campaign.";
    return json({ ok: false, error: message }, { status: 400 });
  }
};
import {
  getTemplateById,
  TEMPLATES_REGISTRY,
  type MockVoteStats,
} from "~/config/templates.config";
import { PLAN_LABELS, useMockPlan } from "~/context/MockPlanContext";
import { TemplatePreviewRenderer } from "~/components/templates/TemplatePreviewRenderer";

export default function TemplateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const submit = useSubmit();
  const actionData = useActionData<typeof action>();
  const { campaigns } = useLoaderData<typeof loader>();
  const { isTemplateUnlocked } = useMockPlan();

  const template = getTemplateById(id) ?? TEMPLATES_REGISTRY[0];
  const [selectedCampaignId, setSelectedCampaignId] = useState("");

  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("Black");
  const [email, setEmail] = useState("");
  const [depositAmount, setDepositAmount] = useState<0 | 5 | 10>(0);
  const [matrixSizes, setMatrixSizes] = useState<
    { label: string; votes: number }[]
  >([]);
  const [matrixColors, setMatrixColors] = useState<
    { label: string; hex: string; votes: number }[]
  >([]);
  const [newSizeLabel, setNewSizeLabel] = useState("");
  const [newColorLabel, setNewColorLabel] = useState("");
  const [newColorHex, setNewColorHex] = useState("#111827");
  const [productImages, setProductImages] = useState<string[]>(
    template?.defaultPreview.imageUrl ? [template.defaultPreview.imageUrl] : []
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const productImage = productImages[0] || "";
  const [productName, setProductName] = useState(
    template?.defaultPreview.productName || ""
  );
  const [countdownText, setCountdownText] = useState(
    template?.defaultPreview.countdownText || ""
  );
  const [statusBadge, setStatusBadge] = useState(
    template?.defaultPreview.statusBadge || ""
  );
  const [subtitleText, setSubtitleText] = useState(
    template?.defaultPreview.subtitleText || ""
  );

  useEffect(() => {
    if (!template) return;
    const storageKey = `preorder_vote_template_images_${template.id}`;
    let initialImages = template.defaultPreview.imageUrl
      ? [template.defaultPreview.imageUrl]
      : [];
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          initialImages = parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setProductImages(initialImages);
    setNewImageUrl("");

    const defaultSizes = template.defaultMockVotes.variants
      .filter((v) => v.group === "size")
      .map((v) => ({ label: v.label, votes: v.votes }));
    const defaultColors = template.defaultMockVotes.variants
      .filter((v) => v.group === "color")
      .map((v, i) => ({
        label: v.label,
        hex: ["#111827", "#4d7c0f", "#d6d3d1"][i % 3],
        votes: v.votes,
      }));
    let initialSizes = defaultSizes;
    let initialColors = defaultColors;
    try {
      const savedMatrix = window.localStorage.getItem(
        `preorder_vote_template_matrix_${template.id}`
      );
      if (savedMatrix) {
        const parsed = JSON.parse(savedMatrix);
        if (Array.isArray(parsed.sizes)) initialSizes = parsed.sizes;
        if (Array.isArray(parsed.colors)) initialColors = parsed.colors;
      }
    } catch {
      // Ignore storage errors
    }
    setMatrixSizes(initialSizes);
    setMatrixColors(initialColors);
    setProductName(template.defaultPreview.productName);
    setCountdownText(template.defaultPreview.countdownText);
    setStatusBadge(template.defaultPreview.statusBadge);
    setSubtitleText(template.defaultPreview.subtitleText);
    setHasVoted(false);
    setExtraVotes([]);
    setEmail("");
  }, [template]);

  useEffect(() => {
    if (!template) return;
    try {
      window.localStorage.setItem(
        `preorder_vote_template_images_${template.id}`,
        JSON.stringify(productImages)
      );
    } catch {
      // Ignore storage errors
    }
  }, [productImages, template]);
  const [extraVotes, setExtraVotes] = useState<{ size: string; color: string }[]>(
    []
  );
  const [useModalOpen, setUseModalOpen] = useState(false);

  useEffect(() => {
    if (!template) return;
    try {
      window.localStorage.setItem(
        `preorder_vote_template_matrix_${template.id}`,
        JSON.stringify({ sizes: matrixSizes, colors: matrixColors })
      );
    } catch {
      // Ignore storage errors
    }
  }, [matrixSizes, matrixColors, template]);

  const computedStats: MockVoteStats = useMemo(() => {
    if (!template) {
      return { totalVotes: 0, moqGoal: 100, variants: [] };
    }
    const base = template.defaultMockVotes;
    const sizeVariants = matrixSizes.map((s) => ({
      id: `size-${s.label.toLowerCase()}`,
      label: s.label,
      group: "size" as const,
      votes:
        s.votes +
        extraVotes.filter((ev) => ev.size === s.label).length,
    }));
    const colorVariants = matrixColors.map((c) => ({
      id: `color-${c.label.toLowerCase()}`,
      label: c.label,
      group: "color" as const,
      votes:
        c.votes +
        extraVotes.filter((ev) => ev.color === c.label).length,
    }));
    const totalBase =
      sizeVariants.reduce((sum, v) => sum + v.votes, 0) || base.totalVotes;
    return {
      totalVotes: totalBase,
      moqGoal: base.moqGoal,
      variants: [...sizeVariants, ...colorVariants],
    };
  }, [template, matrixSizes, matrixColors, extraVotes]);

  if (!template) {
    return (
      <Page
        title="Template Not Found"
        backAction={{
          content: "Back to Templates",
          onAction: () => navigate("/app/templates"),
        }}
      >
        <Banner tone="critical" title="Template not found">
          <p>The requested template does not exist in the registry.</p>
        </Banner>
      </Page>
    );
  }

  const unlocked = isTemplateUnlocked(template.requiredPlan);

  const handleSubmitVote = () => {
    setExtraVotes((prev) => [
      ...prev,
      { size: selectedSize, color: selectedColor },
    ]);
    setHasVoted(true);
  };

  const handleSaveAndPublish = () => {
    const fd = new FormData();
    fd.append("campaignId", selectedCampaignId);
    fd.append("productTitle", productName || template.name);
    fd.append("imageUrl", productImages[0] || "");
    fd.append("imagesJson", JSON.stringify(productImages));
    fd.append("description", subtitleText);
    fd.append("templateKey", template.previewComponentKey);
    fd.append("templateName", template.name);
    submit(fd, { method: "post" });
  };

  const handleResetPreview = () => {
    const defaultImgs = template.defaultPreview.imageUrl
      ? [template.defaultPreview.imageUrl]
      : [];
    try {
      window.localStorage.removeItem(
        `preorder_vote_template_images_${template.id}`
      );
      window.localStorage.removeItem(
        `preorder_vote_template_matrix_${template.id}`
      );
    } catch {
      // Ignore storage errors
    }
    setMatrixSizes(
      template.defaultMockVotes.variants
        .filter((v) => v.group === "size")
        .map((v) => ({ label: v.label, votes: v.votes }))
    );
    setMatrixColors(
      template.defaultMockVotes.variants
        .filter((v) => v.group === "color")
        .map((v, i) => ({
          label: v.label,
          hex: ["#111827", "#4d7c0f", "#d6d3d1"][i % 3],
          votes: v.votes,
        }))
    );
    setHasVoted(false);
    setExtraVotes([]);
    setEmail("");
    setProductImages(defaultImgs);
    setNewImageUrl("");
    setProductName(template.defaultPreview.productName);
    setCountdownText(template.defaultPreview.countdownText);
    setStatusBadge(template.defaultPreview.statusBadge);
    setSubtitleText(template.defaultPreview.subtitleText);
  };

  return (
    <Page
      title={template.name}
      subtitle={template.description}
      backAction={{
        content: "Templates Gallery",
        onAction: () => navigate("/app/templates"),
      }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <BlockStack gap="200">
                <InlineStack align="space-between" blockAlign="center" wrap gap="200">
                  <InlineStack gap="200" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Template Details
                    </Text>
                    <Badge
                      tone={
                        template.requiredPlan === "free"
                          ? "success"
                          : template.requiredPlan === "growth"
                            ? "info"
                            : "attention"
                      }
                    >
                      {`${PLAN_LABELS[template.requiredPlan]} Plan`}
                    </Badge>
                  </InlineStack>

                  {unlocked ? (
                    <InlineStack gap="200">
                      <Button
                        variant="secondary"
                        onClick={handleSaveAndPublish}
                      >
                        Use This Template
                      </Button>
                      <Button
                        variant="primary"
                        onClick={handleSaveAndPublish}
                      >
                        Save &amp; Publish
                      </Button>
                    </InlineStack>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={() => navigate("/app/pricing")}
                    >
                      Upgrade Plan to Unlock
                    </Button>
                  )}
                </InlineStack>

                <Text as="p" variant="bodySm" tone="subdued">
                  {template.description}
                </Text>
                {actionData && "error" in actionData && actionData.error && (
                  <Banner tone="critical" title="Save & Publish Error">
                    <p>{actionData.error}</p>
                  </Banner>
                )}
              </BlockStack>

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  Custom Size &amp; Variant Matrix (Local Preview)
                </Text>
                <InlineStack gap="200" wrap blockAlign="end">
                  <div style={{ width: "140px" }}>
                    <TextField
                      label="Add Size"
                      value={newSizeLabel}
                      onChange={setNewSizeLabel}
                      placeholder="e.g. XXL"
                      autoComplete="off"
                    />
                  </div>
                  <Button
                    size="slim"
                    onClick={() => {
                      const lbl = newSizeLabel.trim();
                      if (!lbl) return;
                      setMatrixSizes((prev) => [
                        ...prev,
                        { label: lbl, votes: 10 },
                      ]);
                      setNewSizeLabel("");
                    }}
                  >
                    + Add Size
                  </Button>
                  <div style={{ width: "140px" }}>
                    <TextField
                      label="Add Color"
                      value={newColorLabel}
                      onChange={setNewColorLabel}
                      placeholder="e.g. Navy"
                      autoComplete="off"
                    />
                  </div>
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    style={{ width: "34px", height: "34px", border: "none" }}
                  />
                  <Button
                    size="slim"
                    onClick={() => {
                      const lbl = newColorLabel.trim();
                      if (!lbl) return;
                      setMatrixColors((prev) => [
                        ...prev,
                        { label: lbl, hex: newColorHex, votes: 10 },
                      ]);
                      setNewColorLabel("");
                    }}
                  >
                    + Add Color
                  </Button>
                </InlineStack>

                <InlineStack gap="200" wrap>
                  {matrixSizes.map((s, idx) => (
                    <div
                      key={`${s.label}-${idx}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 8px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        background: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      <strong>{s.label}</strong>
                      <input
                        type="number"
                        value={s.votes}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value || 0));
                          setMatrixSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, votes: val } : item
                            )
                          );
                        }}
                        style={{ width: "52px", fontSize: "12px" }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMatrixSizes((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        style={{ color: "#DC2626", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {matrixColors.map((c, idx) => (
                    <div
                      key={`${c.label}-${idx}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 8px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        background: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      <span
                        style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "999px",
                          backgroundColor: c.hex,
                          border: "1px solid #9ca3af",
                        }}
                      />
                      <strong>{c.label}</strong>
                      <input
                        type="number"
                        value={c.votes}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value || 0));
                          setMatrixColors((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, votes: val } : item
                            )
                          );
                        }}
                        style={{ width: "52px", fontSize: "12px" }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMatrixColors((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        style={{ color: "#DC2626", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </InlineStack>
              </BlockStack>

              <Divider />

              <InlineStack align="space-between" blockAlign="center" wrap gap="200">
                <InlineStack gap="200" wrap>
                  <Button
                    variant={!hasVoted ? "primary" : "secondary"}
                    onClick={() => setHasVoted(false)}
                  >
                    Before Voting
                  </Button>
                  <Button
                    variant={hasVoted ? "primary" : "secondary"}
                    onClick={() => setHasVoted(true)}
                  >
                    After Voting (Reveal Percentages)
                  </Button>
                  <Button variant="secondary" onClick={handleSubmitVote}>
                    Simulate Vote
                  </Button>
                  <Button variant="tertiary" onClick={handleResetPreview}>
                    Reset Preview
                  </Button>
                </InlineStack>

                <InlineStack gap="200">
                  <Button
                    size="slim"
                    variant={viewport === "desktop" ? "primary" : "secondary"}
                    onClick={() => setViewport("desktop")}
                  >
                    Desktop
                  </Button>
                  <Button
                    size="slim"
                    variant={viewport === "mobile" ? "primary" : "secondary"}
                    onClick={() => setViewport("mobile")}
                  >
                    Mobile
                  </Button>
                </InlineStack>
              </InlineStack>

              <Select
                label={`Load Campaign (${campaigns.length} found)`}
                options={[
                  { label: "Template Default", value: "" },
                  ...campaigns.map((c) => ({
                    label: `${c.productTitle} (MOQ: ${c.moqGoal})`,
                    value: c.id,
                  })),
                ]}
                value={selectedCampaignId}
                onChange={(val) => {
                  setSelectedCampaignId(val);
                  const found = campaigns.find((c) => c.id === val);
                  if (found) {
                    setProductName(found.productTitle);
                    if (found.images && found.images.length > 0) {
                      setProductImages(found.images);
                    } else if (found.imageUrl) {
                      setProductImages([found.imageUrl]);
                    }
                    setSubtitleText(
                      `Target MOQ: ${found.moqGoal} units. Cast your vote to unlock live demand.`
                    );
                  } else if (template) {
                    handleResetPreview();
                  }
                }}
              />

              <BlockStack gap="200">
                <InlineStack gap="200" blockAlign="end" wrap>
                  <div style={{ flex: 1, minWidth: "220px" }}>
                    <TextField
                      label={`Product Images (${productImages.length}/4)`}
                      value={newImageUrl}
                      onChange={setNewImageUrl}
                      placeholder="Paste image URL (https://...)"
                      autoComplete="off"
                    />
                  </div>
                  <Button
                    disabled={!newImageUrl.trim() || productImages.length >= 4}
                    onClick={() => {
                      const trimmed = newImageUrl.trim();
                      if (!trimmed || productImages.length >= 4) return;
                      setProductImages((prev) => [...prev, trimmed]);
                      setNewImageUrl("");
                    }}
                  >
                    Add URL
                  </Button>
                  <label
                    style={{
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                      backgroundColor: "#ffffff",
                      fontSize: "13px",
                      fontWeight: 500,
                      cursor:
                        productImages.length >= 4 ? "not-allowed" : "pointer",
                      opacity: productImages.length >= 4 ? 0.5 : 1,
                    }}
                  >
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      disabled={productImages.length >= 4}
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file || productImages.length >= 4) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            setProductImages((prev) =>
                              [...prev, reader.result as string].slice(0, 4)
                            );
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </InlineStack>

                {productImages.length > 0 && (
                  <InlineStack gap="200" wrap>
                    {productImages.map((img, idx) => (
                      <div
                        key={`${img}-${idx}`}
                        style={{
                          border:
                            idx === 0
                              ? "2px solid #16A34A"
                              : "1px solid #e5e7eb",
                          borderRadius: "8px",
                          padding: "4px",
                          backgroundColor: "#ffffff",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <img
                          src={img}
                          alt={`Product ${idx + 1}`}
                          style={{
                            width: "56px",
                            height: "56px",
                            objectFit: "cover",
                            borderRadius: "6px",
                          }}
                        />
                        <div style={{ display: "flex", gap: "4px" }}>
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setProductImages((prev) => {
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [
                                    next[idx],
                                    next[idx - 1],
                                  ];
                                  return next;
                                });
                              }}
                              style={{
                                fontSize: "10px",
                                padding: "2px 5px",
                                cursor: "pointer",
                              }}
                            >
                              ←
                            </button>
                          )}
                          {idx < productImages.length - 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setProductImages((prev) => {
                                  const next = [...prev];
                                  [next[idx], next[idx + 1]] = [
                                    next[idx + 1],
                                    next[idx],
                                  ];
                                  return next;
                                });
                              }}
                              style={{
                                fontSize: "10px",
                                padding: "2px 5px",
                                cursor: "pointer",
                              }}
                            >
                              →
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setProductImages((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            style={{
                              fontSize: "10px",
                              padding: "2px 5px",
                              color: "#DC2626",
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </InlineStack>
                )}
              </BlockStack>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "12px",
                }}
              >
                <TextField
                  label="Product Name"
                  value={productName}
                  onChange={setProductName}
                  autoComplete="off"
                />
                <TextField
                  label="Countdown / Ends In"
                  value={countdownText}
                  onChange={setCountdownText}
                  autoComplete="off"
                />
                <TextField
                  label="Tag / Status Badge"
                  value={statusBadge}
                  onChange={setStatusBadge}
                  autoComplete="off"
                />
                <TextField
                  label="Target MOQ / Subtitle"
                  value={subtitleText}
                  onChange={setSubtitleText}
                  autoComplete="off"
                />
              </div>

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  Custom Size &amp; Variant Matrix (Local Preview)
                </Text>
                <InlineStack gap="200" wrap blockAlign="end">
                  <div style={{ width: "140px" }}>
                    <TextField
                      label="Add Size"
                      value={newSizeLabel}
                      onChange={setNewSizeLabel}
                      placeholder="e.g. XXL"
                      autoComplete="off"
                    />
                  </div>
                  <Button
                    size="slim"
                    onClick={() => {
                      const lbl = newSizeLabel.trim();
                      if (!lbl) return;
                      setMatrixSizes((prev) => [
                        ...prev,
                        { label: lbl, votes: 10 },
                      ]);
                      setNewSizeLabel("");
                    }}
                  >
                    + Add Size
                  </Button>
                  <div style={{ width: "140px" }}>
                    <TextField
                      label="Add Color"
                      value={newColorLabel}
                      onChange={setNewColorLabel}
                      placeholder="e.g. Navy"
                      autoComplete="off"
                    />
                  </div>
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    style={{ width: "34px", height: "34px", border: "none" }}
                  />
                  <Button
                    size="slim"
                    onClick={() => {
                      const lbl = newColorLabel.trim();
                      if (!lbl) return;
                      setMatrixColors((prev) => [
                        ...prev,
                        { label: lbl, hex: newColorHex, votes: 10 },
                      ]);
                      setNewColorLabel("");
                    }}
                  >
                    + Add Color
                  </Button>
                </InlineStack>

                <InlineStack gap="200" wrap>
                  {matrixSizes.map((s, idx) => (
                    <div
                      key={`${s.label}-${idx}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 8px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        background: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      <strong>{s.label}</strong>
                      <input
                        type="number"
                        value={s.votes}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value || 0));
                          setMatrixSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, votes: val } : item
                            )
                          );
                        }}
                        style={{ width: "52px", fontSize: "12px" }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMatrixSizes((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        style={{ color: "#DC2626", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {matrixColors.map((c, idx) => (
                    <div
                      key={`${c.label}-${idx}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 8px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        background: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      <span
                        style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "999px",
                          backgroundColor: c.hex,
                          border: "1px solid #9ca3af",
                        }}
                      />
                      <strong>{c.label}</strong>
                      <input
                        type="number"
                        value={c.votes}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value || 0));
                          setMatrixColors((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, votes: val } : item
                            )
                          );
                        }}
                        style={{ width: "52px", fontSize: "12px" }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMatrixColors((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        style={{ color: "#DC2626", cursor: "pointer" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </InlineStack>
              </BlockStack>

              <Divider />

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "16px",
                  backgroundColor: "#f3f4f6",
                  borderRadius: "10px",
                }}
              >
                <div
                  style={{
                    width: viewport === "mobile" ? "375px" : "100%",
                    maxWidth: "100%",
                    transition: "width 0.25s ease",
                  }}
                >
                  <TemplatePreviewRenderer
                    componentKey={template.previewComponentKey}
                    hasVoted={hasVoted}
                    stats={computedStats}
                    selectedSize={selectedSize}
                    selectedColor={selectedColor}
                    email={email}
                    depositAmount={depositAmount}
                    productImage={productImage}
                    productImages={productImages}
                    customSizes={matrixSizes.map((s) => s.label)}
                    customColors={matrixColors.map((c) => ({
                      label: c.label,
                      hex: c.hex,
                    }))}
                    productName={productName}
                    countdownText={countdownText}
                    statusBadge={statusBadge}
                    subtitleText={subtitleText}
                    onSelectSize={setSelectedSize}
                    onSelectColor={setSelectedColor}
                    onChangeEmail={setEmail}
                    onChangeDeposit={setDepositAmount}
                    onSubmitVote={handleSubmitVote}
                  />
                </div>
              </div>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>

      <Modal
        open={useModalOpen}
        onClose={() => setUseModalOpen(false)}
        title="Template Ready for Campaign Setup"
        primaryAction={{
          content: "Go to Campaigns",
          onAction: () => {
            setUseModalOpen(false);
            navigate("/app/campaigns");
          },
        }}
        secondaryActions={[
          {
            content: "Close",
            onAction: () => setUseModalOpen(false),
          },
        ]}
      >
        <Modal.Section>
          <Text as="p" variant="bodyMd">
            <strong>{template.name}</strong> is unlocked on your current plan
            and ready to be attached to a storefront product campaign.
          </Text>
        </Modal.Section>
      </Modal>
    </Page>
  );
}

export function ErrorBoundary() {
  const navigate = useNavigate();
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "An unexpected error occurred while loading this template.";

  return (
    <Page
      title="Template Preview Error"
      backAction={{
        content: "Templates Gallery",
        onAction: () => navigate("/app/templates"),
      }}
    >
      <Banner tone="critical" title="Unable to load template preview">
        <p>{message}</p>
      </Banner>
    </Page>
  );
}
