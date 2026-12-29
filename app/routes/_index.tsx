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
      { error: "Please enter your shop domain (e.g. my-shop-domain.myshopify.com)." },
      { status: 400 }
    );
  }

  return redirect("/app/templates", {
    headers: {
      "Set-Cookie": `pv_session=${encodeURIComponent(shop)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
    },
  });
};

export default function Index() {
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("preorder-vote.myshopify.com");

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
            style={{ display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}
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
