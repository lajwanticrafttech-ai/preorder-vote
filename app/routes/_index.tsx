import React, { useState } from "react";
import {
  json,
  redirect,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from "@remix-run/node";
import { Form, useActionData } from "@remix-run/react";

export const loader = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const isEmbedded = url.searchParams.has("shop") || url.searchParams.has("host");
  const cookie = request.headers.get("Cookie") || "";
  const isAuthenticated = cookie.includes("pv_session=");

  if (isEmbedded || isAuthenticated) {
    return redirect("/app/templates");
  }

  return json({});
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const shop = String(formData.get("shop") || "").trim();

  if (!shop) {
    return json(
      { error: "Please enter your shop domain (e.g: my-shop-domain.myshopify.com)." },
      { status: 400 }
    );
  }

  const cleanShop = shop
    .replace(/^https?:\/\//i, "")
    .replace(/\.myshopify\.com.*$/i, "")
    .replace(/\/.*$/, "")
    .trim();

  return redirect(
    `https://admin.shopify.com/store/${encodeURIComponent(cleanShop)}/apps/preorder-vote`,
    {
      headers: {
        "Set-Cookie": `pv_session=${encodeURIComponent(shop)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
      },
    }
  );
};

export default function IndexLoginPage() {
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("");

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FFFFFF",
        color: "#111827",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: "720px", textAlign: "center" }}>
        <h1
          style={{
            fontSize: "40px",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            margin: "0 0 10px 0",
            color: "#111827",
          }}
        >
          Preorder Vote
        </h1>

        <p
          style={{
            fontSize: "16px",
            color: "#4B5563",
            margin: "0 0 32px 0",
          }}
        >
          Stop Guessing. Only Manufacture What Sells.
        </p>

        <Form
          method="post"
          style={{
            maxWidth: "460px",
            margin: "0 auto 48px auto",
            textAlign: "left",
          }}
        >
          <label
            htmlFor="shop-domain-input"
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 600,
              color: "#374151",
              marginBottom: "6px",
            }}
          >
            Shop domain
          </label>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              id="shop-domain-input"
              name="shop"
              type="text"
              value={shop}
              onChange={(e) => setShop(e.target.value)}
              placeholder="my-shop-domain.myshopify.com"
              style={{
                flex: 1,
                padding: "10px 12px",
                fontSize: "14px",
                borderRadius: "6px",
                border: "1px solid #D1D5DB",
                color: "#111827",
                backgroundColor: "#FFFFFF",
                outline: "none",
              }}
            />
            <button
              type="submit"
              style={{
                padding: "10px 18px",
                fontSize: "14px",
                fontWeight: 600,
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#111827",
                color: "#FFFFFF",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Log in
            </button>
          </div>

          <div
            style={{
              fontSize: "12px",
              color: "#6B7280",
              marginTop: "6px",
            }}
          >
            e.g: my-shop-domain.myshopify.com
          </div>

          {actionData?.error && (
            <div
              style={{
                fontSize: "12px",
                color: "#DC2626",
                marginTop: "8px",
              }}
            >
              {actionData.error}
            </div>
          )}
        </Form>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "24px",
            textAlign: "left",
          }}
        >
          <div style={{ fontSize: "13px", lineHeight: 1.5, color: "#4B5563" }}>
            <strong style={{ color: "#111827" }}>Preorder Voting.</strong> Let
            customers vote on upcoming products before you manufacture them.
          </div>
          <div style={{ fontSize: "13px", lineHeight: 1.5, color: "#4B5563" }}>
            <strong style={{ color: "#111827" }}>Smart Demand Insights.</strong>{" "}
            Identify top-selling ideas and avoid dead stock automatically.
          </div>
          <div style={{ fontSize: "13px", lineHeight: 1.5, color: "#4B5563" }}>
            <strong style={{ color: "#111827" }}>Shopify Integration.</strong>{" "}
            Track votes and preorder performance directly inside Shopify Admin.
          </div>
        </div>
      </div>
    </div>
  );
}
