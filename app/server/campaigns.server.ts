import { prisma } from "~/db.server";
import type { PreviewComponentKey } from "~/config/templates.config";

export type CampaignStatus =
  | "Draft"
  | "Upcoming"
  | "Voting Live"
  | "Voting Ended"
  | "Demand Validated"
  | "Manufacturing"
  | "Product Launched";

export type ManufacturingDecision =
  | "Pending"
  | "Approve for Manufacturing"
  | "Do Not Proceed"
  | "Keep Under Review";

export interface VariantCount {
  label: string;
  votes: number;
}

export interface CampaignRecord {
  id: string;
  productId: string;
  productTitle: string;
  productHandle: string;
  imageUrl: string;
  images: string[];
  description: string;
  templateKey: PreviewComponentKey;
  templateName: string;
  status: CampaignStatus;
  isPublished: boolean;
  manufacturingDecision: ManufacturingDecision;
  startDate: string;
  endDate: string;
  moqGoal: number;
  collectEmail: boolean;
  messageFieldEnabled?: boolean;
  messagePlaceholder?: string;
  countdownEnabled?: boolean;
  variantBreakdown?: boolean;
  automatedEmails?: boolean;
  depositEnabled?: boolean;
  depositAmount?: number;
  referralEnabled?: boolean;
  klaviyoEnabled?: boolean;
  whiteLabelUi?: boolean;
  sizes: string[];
  colors: string[];
  totalVotes: number;
  sizeVotes: VariantCount[];
  colorVotes: VariantCount[];
}

const DEFAULT_SHOP_DOMAIN = "preorder-vote-djf1blaz.myshopify.com";

async function ensureDefaultShop() {
  return prisma.shop.upsert({
    where: { shopDomain: DEFAULT_SHOP_DOMAIN },
    update: {},
    create: {
      shopDomain: DEFAULT_SHOP_DOMAIN,
      installationStatus: "installed",
      subscriptionPlan: "free",
    },
  });
}

function mapCampaignToRecord(
  c: {
    id: string;
    productId: string;
    productTitle: string;
    productHandle: string;
    imageUrl: string;
    imagesJson?: string;
    description: string;
    templateKey: string;
    templateName: string;
    status: string;
    isPublished: boolean;
    manufacturingDecision: string;
    startDate: string;
    endDate: string;
    moqGoal: number;
    collectEmail: boolean;
    messageFieldEnabled: boolean;
    messagePlaceholder: string;
    countdownEnabled: boolean;
    variantBreakdown: boolean;
    automatedEmails: boolean;
    depositEnabled: boolean;
    depositAmount: number;
    referralEnabled: boolean;
    klaviyoEnabled: boolean;
    whiteLabelUi: boolean;
    sizesJson: string;
    colorsJson: string;
  },
  votes: { selectedSize: string | null; selectedColor: string | null }[]
): CampaignRecord {
  const sizes: string[] = JSON.parse(c.sizesJson || '["S","M","L","XL"]');
  const colors: string[] = JSON.parse(
    c.colorsJson || '["Black","Olive","Sand"]'
  );
  const parsedImages: string[] = JSON.parse(c.imagesJson || "[]");
  const images =
    parsedImages.length > 0 ? parsedImages : c.imageUrl ? [c.imageUrl] : [];

  const sizeVotes = sizes.map((label) => ({
    label,
    votes: votes.filter((v) => v.selectedSize === label).length,
  }));
  const colorVotes = colors.map((label) => ({
    label,
    votes: votes.filter((v) => v.selectedColor === label).length,
  }));

  return {
    id: c.id,
    productId: c.productId,
    productTitle: c.productTitle,
    productHandle: c.productHandle,
    imageUrl: c.imageUrl,
    images,
    description: c.description,
    templateKey: c.templateKey as PreviewComponentKey,
    templateName: c.templateName,
    status: c.status as CampaignStatus,
    isPublished: c.isPublished,
    manufacturingDecision: c.manufacturingDecision as ManufacturingDecision,
    startDate: c.startDate,
    endDate: c.endDate,
    moqGoal: c.moqGoal,
    collectEmail: c.collectEmail,
    messageFieldEnabled: c.messageFieldEnabled,
    messagePlaceholder: c.messagePlaceholder,
    countdownEnabled: c.countdownEnabled,
    variantBreakdown: c.variantBreakdown,
    automatedEmails: c.automatedEmails,
    depositEnabled: c.depositEnabled,
    depositAmount: c.depositAmount,
    referralEnabled: c.referralEnabled,
    klaviyoEnabled: c.klaviyoEnabled,
    whiteLabelUi: c.whiteLabelUi,
    sizes,
    colors,
    totalVotes: votes.length,
    sizeVotes,
    colorVotes,
  };
}

export async function listCampaigns(): Promise<CampaignRecord[]> {
  const shop = await ensureDefaultShop();
  const rows = await prisma.campaign.findMany({
    where: { shopId: shop.id },
    include: { votes: { select: { selectedSize: true, selectedColor: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => mapCampaignToRecord(r, r.votes));
}

export async function getActiveCampaignForProduct(
  productId?: string | null,
  productHandle?: string | null
): Promise<CampaignRecord | undefined> {
  if (!productId && !productHandle) return undefined;

  const cleanId = productId?.replace(/^gid:\/\/shopify\/Product\//, "").trim();
  const cleanHandle = productHandle
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  const rows = await prisma.campaign.findMany({
    where: {
      isPublished: true,
      status: { in: ["Voting Live", "Upcoming"] },
    },
    include: { votes: { select: { selectedSize: true, selectedColor: true } } },
  });

  const row = rows.find((c) => {
    const dbId = c.productId.replace(/^gid:\/\/shopify\/Product\//, "").trim();
    const dbHandle = c.productHandle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    return (
      (cleanId && dbId === cleanId) ||
      (cleanHandle && dbHandle === cleanHandle)
    );
  });

  if (!row) return undefined;
  return mapCampaignToRecord(row, row.votes);
}

export async function createCampaign(input: {
  productId: string;
  productTitle: string;
  productHandle: string;
  imageUrl?: string;
  images?: string[];
  description?: string;
  templateKey: PreviewComponentKey;
  templateName: string;
  status: CampaignStatus;
  isPublished?: boolean;
  startDate: string;
  endDate: string;
  moqGoal: number;
  collectEmail: boolean;
  messageFieldEnabled?: boolean;
  messagePlaceholder?: string;
  countdownEnabled?: boolean;
  variantBreakdown?: boolean;
  automatedEmails?: boolean;
  depositEnabled?: boolean;
  depositAmount?: number;
  referralEnabled?: boolean;
  klaviyoEnabled?: boolean;
  whiteLabelUi?: boolean;
  sizes: string[];
  colors: string[];
}): Promise<CampaignRecord> {
  const shop = await ensureDefaultShop();
  const created = await prisma.campaign.create({
    data: {
      shopId: shop.id,
      productId: input.productId,
      productTitle: input.productTitle,
      productHandle: input.productHandle,
      imageUrl: input.imageUrl || input.images?.[0] || "",
      imagesJson: JSON.stringify(
        input.images && input.images.length > 0
          ? input.images
          : input.imageUrl
            ? [input.imageUrl]
            : []
      ),
      description: input.description || "",
      templateKey: input.templateKey,
      templateName: input.templateName,
      status: input.status,
      isPublished: input.isPublished ?? false,
      startDate: input.startDate,
      endDate: input.endDate,
      moqGoal: input.moqGoal,
      collectEmail: input.collectEmail,
      messageFieldEnabled: input.messageFieldEnabled ?? false,
      messagePlaceholder:
        input.messagePlaceholder || "Any color, fit, or fabric suggestions?",
      countdownEnabled: input.countdownEnabled ?? false,
      variantBreakdown: input.variantBreakdown ?? false,
      automatedEmails: input.automatedEmails ?? false,
      depositEnabled: input.depositEnabled ?? false,
      depositAmount: input.depositAmount ?? 5,
      referralEnabled: input.referralEnabled ?? false,
      klaviyoEnabled: input.klaviyoEnabled ?? false,
      whiteLabelUi: input.whiteLabelUi ?? false,
      sizesJson: JSON.stringify(input.sizes),
      colorsJson: JSON.stringify(input.colors),
    },
  });
  return mapCampaignToRecord(created, []);
}

export async function updateCampaign(
  id: string,
  updates: {
    productTitle?: string;
    productId?: string;
    productHandle?: string;
    imageUrl?: string;
    imagesJson?: string;
    moqGoal?: number;
    startDate?: string;
    endDate?: string;
    collectEmail?: boolean;
    messageFieldEnabled?: boolean;
    messagePlaceholder?: string;
    countdownEnabled?: boolean;
    variantBreakdown?: boolean;
    automatedEmails?: boolean;
    depositEnabled?: boolean;
    depositAmount?: number;
    referralEnabled?: boolean;
    klaviyoEnabled?: boolean;
    whiteLabelUi?: boolean;
  }
): Promise<CampaignRecord | undefined> {
  const updated = await prisma.campaign.update({
    where: { id },
    data: updates,
    include: { votes: { select: { selectedSize: true, selectedColor: true } } },
  });
  return mapCampaignToRecord(updated, updated.votes);
}

export async function deleteCampaign(id: string): Promise<boolean> {
  if (!id) return false;
  const result = await prisma.$transaction(async (tx) => {
    await tx.vote.deleteMany({ where: { campaignId: id } });
    return tx.campaign.deleteMany({ where: { id } });
  });
  return result.count > 0;
}

export async function duplicateCampaign(
  id: string
): Promise<CampaignRecord | undefined> {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) return undefined;
  const copy = await prisma.campaign.create({
    data: {
      shopId: existing.shopId,
      productId: `${existing.productId}-copy`,
      productTitle: `${existing.productTitle} (Copy)`,
      productHandle: `${existing.productHandle}-copy`,
      description: existing.description,
      templateKey: existing.templateKey,
      templateName: existing.templateName,
      status: "Draft",
      startDate: existing.startDate,
      endDate: existing.endDate,
      moqGoal: existing.moqGoal,
      collectEmail: existing.collectEmail,
      sizesJson: existing.sizesJson,
      colorsJson: existing.colorsJson,
    },
  });
  return mapCampaignToRecord(copy, []);
}

export async function updateCampaignLifecycle(
  id: string,
  updates: Partial<
    Pick<CampaignRecord, "status" | "isPublished" | "manufacturingDecision">
  >
): Promise<CampaignRecord | undefined> {
  if (!id) return undefined;
  try {
    const result = await prisma.campaign.updateMany({
      where: { id },
      data: updates,
    });
    if (result.count === 0) return undefined;

    const updated = await prisma.campaign.findUnique({
      where: { id },
      include: { votes: { select: { selectedSize: true, selectedColor: true } } },
    });
    return updated ? mapCampaignToRecord(updated, updated.votes) : undefined;
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "P2025"
    ) {
      return undefined;
    }
    throw err;
  }
}

export async function submitStorefrontVote(params: {
  campaignId: string;
  size?: string;
  color?: string;
  email?: string;
  suggestion?: string;
}): Promise<{ ok: boolean; error?: string; campaign?: CampaignRecord }> {
  const campaign = await prisma.campaign.findUnique({
    where: { id: params.campaignId },
  });

  if (!campaign) {
    return { ok: false, error: "Campaign not found." };
  }
  if (campaign.status !== "Voting Live") {
    return {
      ok: false,
      error: "Voting is not currently live for this campaign.",
    };
  }

  const normalizedEmail = params.email?.trim().toLowerCase() || null;
  if (campaign.collectEmail && !normalizedEmail) {
    return { ok: false, error: "Email is required to vote." };
  }

  if (normalizedEmail) {
    const existingVote = await prisma.vote.findUnique({
      where: {
        campaignId_voterEmail: {
          campaignId: campaign.id,
          voterEmail: normalizedEmail,
        },
      },
    });
    if (existingVote) {
      return {
        ok: false,
        error: "You have already voted in this campaign.",
      };
    }
  }

  await prisma.vote.create({
    data: {
      campaignId: campaign.id,
      selectedSize: params.size || null,
      selectedColor: params.color || null,
      voterEmail: normalizedEmail,
      emailConsent: Boolean(normalizedEmail),
      suggestion: params.suggestion?.trim() || "",
    },
  });

  const updated = await prisma.campaign.findUnique({
    where: { id: campaign.id },
    include: { votes: { select: { selectedSize: true, selectedColor: true } } },
  });

  if (!updated) {
    return { ok: false, error: "Campaign not found after vote." };
  }

  return { ok: true, campaign: mapCampaignToRecord(updated, updated.votes) };
}

export interface CustomerSuggestionRecord {
  id: string;
  campaignId: string;
  productTitle: string;
  suggestion: string;
  selectedSize: string | null;
  selectedColor: string | null;
  voterEmail: string | null;
  createdAt: string;
}

export async function listCustomerSuggestions(): Promise<
  CustomerSuggestionRecord[]
> {
  const rows = await prisma.vote.findMany({
    where: {
      suggestion: { not: "" },
    },
    include: {
      campaign: {
        select: { productTitle: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((r) => ({
    id: r.id,
    campaignId: r.campaignId,
    productTitle: r.campaign.productTitle,
    suggestion: r.suggestion,
    selectedSize: r.selectedSize,
    selectedColor: r.selectedColor,
    voterEmail: r.voterEmail,
    createdAt: r.createdAt.toISOString(),
  }));
}
