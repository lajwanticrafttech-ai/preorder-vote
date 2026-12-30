import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { submitStorefrontVote } from "~/server/campaigns.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const loader = ({ request }: LoaderFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  return json({ ok: true }, { headers: CORS_HEADERS });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const body = (await request.json()) as {
      campaignId?: string;
      size?: string;
      color?: string;
      email?: string;
      message?: string;
      suggestion?: string;
    };

    if (!body.campaignId) {
      return json(
        { ok: false, error: "campaignId is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const email = (body.email || "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json(
        { ok: false, error: "Valid email is required to vote." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const result = await submitStorefrontVote({
      campaignId: body.campaignId,
      size: body.size,
      color: body.color,
      email: body.email,
      suggestion: body.suggestion || body.message || "",
    });

    if (!result.ok || !result.campaign) {
      return json(
        { ok: false, error: result.error || "Unable to submit vote." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const c = result.campaign;
    return json(
      {
        ok: true,
        results: {
          totalVotes: c.totalVotes,
          moqGoal: c.moqGoal,
          sizeVotes: c.sizeVotes,
          colorVotes: c.colorVotes,
        },
      },
      { headers: CORS_HEADERS }
    );
  } catch {
    return json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400, headers: CORS_HEADERS }
    );
  }
};
