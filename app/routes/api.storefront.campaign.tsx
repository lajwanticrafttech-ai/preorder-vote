import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { getActiveCampaignForProduct } from "~/server/campaigns.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const productId = url.searchParams.get("productId");
  const productHandle = url.searchParams.get("handle");

  const campaign = await getActiveCampaignForProduct(productId, productHandle);
  if (!campaign) {
    return json({ active: false, campaign: null }, { headers: CORS_HEADERS });
  }

  // Anti-bias: do NOT return vote counts or percentages before voting
  return json(
    {
      active: true,
      campaign: {
        id: campaign.id,
        productId: campaign.productId,
        productTitle: campaign.productTitle,
        imageUrl: campaign.imageUrl,
        description: campaign.description,
        endDate: campaign.endDate,
        templateKey: campaign.templateKey,
        status: campaign.status,
        moqGoal: campaign.moqGoal,
        collectEmail: campaign.collectEmail,
        sizes: campaign.sizes,
        colors: campaign.colors,
      },
    },
    { headers: CORS_HEADERS }
  );
};
