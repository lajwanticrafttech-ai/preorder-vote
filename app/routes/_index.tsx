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
  const isEmbedded =
    url.searchParams.has("shop") || url.searchParams.has("host");

  if (isEmbedded) {
    return redirect("/app/templates");
  }

  return json({});
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const rawShop = String(formData.get("shop") || "")
    .trim()
    .toLowerCase();
  const cleaned = rawShop.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

  if (!cleaned) {
    return json(
      {
        error:
          "Please enter your shop domain (e.g. my-shop-domain.myshopify.com).",
      },
      { status: 400 }
    );
  }

  const normalizedShop = cleaned.includes(".")
    ? cleaned
    : `${cleaned}.myshopify.com`;

  const isValidShop = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(
    normalizedShop
  );
  if (!isValidShop) {
    return json(
      {
        error:
          "Enter a valid Shopify domain like my-shop-domain.myshopify.com.",
      },
      { status: 400 }
    );
  }

  const storeHandle = normalizedShop.replace(/\.myshopify\.com$/i, "");
  const apiKey =
    process.env.SHOPIFY_API_KEY || "57d62966a240cef5174f6a276fe20dd7";
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");
  const secureAttr = isHttps ? "; Secure" : "";

  return redirect(
    `https://admin.shopify.com/store/${storeHandle}/oauth/install?client_id=${apiKey}`,
    {
      headers: {
        "Set-Cookie": `pv_session=${encodeURIComponent(normalizedShop)}; Path=/; HttpOnly; SameSite=Lax${secureAttr}; Max-Age=86400`,
      },
    }
  );
};

export default function Index() {
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("");

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#F8FAFC",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: "12px",
          padding: "24px",
        }}
      >
        <h1 style={{ margin: "0 0 6px", fontSize: "22px" }}>PREORDER VOTE</h1>
        <p style={{ margin: "0 0 18px", color: "#4B5563", fontSize: "14px" }}>
          Stop Guessing. Only Manufacture What Sells.
        </p>

        <Form method="post">
          <label
            htmlFor="shop"
            style={{
              display: "block",
              fontSize: "13px",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            Shop domain
          </label>
          <input
            id="shop"
            name="shop"
            type="text"
            value={shop}
            onChange={(e) => setShop(e.target.value)}
            placeholder="my-shop-domain.myshopify.com"
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid #CBD5E1",
              borderRadius: "8px",
              marginBottom: "12px",
              boxSizing: "border-box",
            }}
          />
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px 14px",
              border: "none",
              borderRadius: "8px",
              background: "#111827",
              color: "#FFFFFF",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Log in
          </button>
        </Form>

        {actionData && "error" in actionData && (
          <p style={{ color: "#B91C1C", marginTop: "12px", fontSize: "13px" }}>
            {actionData.error}
          </p>
        )}
      </div>
    </main>
  );
}