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

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim();
  const name = url.searchParams.get("name")?.trim().toLowerCase();

  const campaigns = await listCampaigns();

  if (!id && !name) {
    const published = campaigns
      .filter((c) => c.isPublished)
      .map((c) => ({
        id: c.id,
        productId: c.productId,
        productTitle: c.productTitle,
        imageUrl: c.imageUrl,
        description: c.description,
        status: c.status,
        moqGoal: c.moqGoal,
        endDate: c.endDate,
        collectEmail: c.collectEmail,
        sizes: c.sizes,
        colors: c.colors,
        totalVotes: c.totalVotes,
        sizeVotes: c.sizeVotes,
        colorVotes: c.colorVotes,
      }));
    return json({ found: true, campaigns: published }, { headers: CORS_HEADERS });
  }

  const campaign = campaigns.find((c) => {
    if (id && (c.id === id || c.productId === id)) return true;
    if (name && c.productTitle.toLowerCase().includes(name)) return true;
    return false;
  });

  if (!campaign) {
    return json(
      { found: false, campaign: null },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return json(
    {
      found: true,
      campaign: {
        id: campaign.id,
        productId: campaign.productId,
        productTitle: campaign.productTitle,
        imageUrl: campaign.imageUrl,
        status: campaign.status,
        moqGoal: campaign.moqGoal,
        endDate: campaign.endDate,
        collectEmail: campaign.collectEmail,
        sizes: campaign.sizes,
        colors: campaign.colors,
        totalVotes: campaign.totalVotes,
        sizeVotes: campaign.sizeVotes,
        colorVotes: campaign.colorVotes,
      },
    },
    { headers: CORS_HEADERS }
  );
};
