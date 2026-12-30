import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { listCampaigns } from "~/server/campaigns.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const all = await listCampaigns();
    const published = all
      .filter((c) => c.isPublished)
      .map((c) => ({
        id: c.id,
        productId: c.productId,
        productTitle: c.productTitle,
        productHandle: c.productHandle,
        productImageUrl: c.imageUrl,
        productImages: c.images,
        targetMoq: c.moqGoal,
        moqGoal: c.moqGoal,
        countdown: c.endDate,
        badge: c.status,
        templateKey: c.templateKey,
        sizes: c.sizes,
        colors: c.colors,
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
        totalVotes: c.totalVotes,
        sizeVotes: c.sizeVotes,
        colorVotes: c.colorVotes,
      }));

    return json({ ok: true, campaigns: published }, { headers: CORS_HEADERS });
  } catch (err) {
    console.error("[api.public.campaigns] Error:", err);
    return json(
      { ok: false, campaigns: [], error: "Failed to load campaigns" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
};
