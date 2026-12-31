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
  const [btnHover, setBtnHover] = useState(false);

  const featureChips = [
    "Vote on Drops",
    "Live Progress",
    "Preorder Unlocks",
    "Waitlists",
    "Variant Demand",
  ];

  const stats = [
    { top: "1-Click", bottom: "Publish Embed" },
    { top: "Live", bottom: "Voting Blocks" },
    { top: "Risk-Free", bottom: "Preorder Deposits" },
  ];

  const checkmarks = [
    "Instant theme voting widgets",
    "Live demand & goal tracking",
    "Secure Shopify OAuth",
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1c1614",
        color: "#faf5f0",
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
        .pv-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 56px;
          align-items: center;
        }
        .pv-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        @media (max-width: 900px) {
          .pv-grid {
            grid-template-columns: 1fr;
            gap: 36px;
          }
        }
        @media (max-width: 540px) {
          .pv-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Top Bar */}
      <header
        style={{
          borderBottom: "1px solid #443732",
          padding: "16px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "1140px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "8px",
                backgroundColor: "#28201d",
                border: "1px solid #443732",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#c2593f",
                fontWeight: 700,
                fontSize: "15px",
              }}
            >
              PV
            </div>
            <div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#faf5f0",
                  lineHeight: 1.2,
                }}
              >
                Preorder Vote
              </div>
              <div style={{ fontSize: "12px", color: "#c8bdb6" }}>
                Drop Demand &amp; Waitlists
              </div>
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "999px",
              backgroundColor: "#28201d",
              border: "1px solid #443732",
              fontSize: "12px",
              color: "#c8bdb6",
              fontWeight: 500,
            }}
          >
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "999px",
                backgroundColor: "#c2593f",
              }}
            />
            Shopify Embedded App
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          padding: "48px 24px",
        }}
      >
        <div
          className="pv-grid"
          style={{
            width: "100%",
            maxWidth: "1140px",
            margin: "0 auto",
          }}
        >
          {/* Left Column */}
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 12px",
                borderRadius: "999px",
                backgroundColor: "#28201d",
                border: "1px solid #443732",
                color: "#c8bdb6",
                fontSize: "12px",
                fontWeight: 500,
                marginBottom: "22px",
              }}
            >
              <span style={{ color: "#c2593f", fontWeight: 700 }}>+</span>
              Launch Community-Voted Drops on Your Store
            </div>

            <h1
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: "clamp(34px, 4.4vw, 52px)",
                fontWeight: 400,
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
                color: "#faf5f0",
                margin: "0 0 20px 0",
              }}
            >
              Let customers vote on upcoming drops before you launch
            </h1>

            <p
              style={{
                fontSize: "16px",
                lineHeight: 1.65,
                color: "#c8bdb6",
                margin: "0 0 26px 0",
                maxWidth: "560px",
              }}
            >
              Publish interactive voting widgets, collect early demand
              waitlists, and unlock risk-free preorders. Give your community
              the power to decide what gets made, directly inside Shopify.
            </p>

            {/* Compact Feature Chips */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "36px",
              }}
            >
              {featureChips.map((chip) => (
                <span
                  key={chip}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "999px",
                    backgroundColor: "#28201d",
                    border: "1px solid #443732",
                    color: "#faf5f0",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  {chip}
                </span>
              ))}
            </div>

            {/* 3-Column Bottom Stats Row */}
            <div
              className="pv-stats"
              style={{
                borderTop: "1px solid #443732",
                paddingTop: "24px",
              }}
            >
              {stats.map((item) => (
                <div key={item.top}>
                  <div
                    style={{
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      fontSize: "20px",
                      color: "#faf5f0",
                      marginBottom: "4px",
                    }}
                  >
                    {item.top}
                  </div>
                  <div style={{ fontSize: "13px", color: "#c8bdb6" }}>
                    {item.bottom}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Elevated Card */}
          <div
            style={{
              backgroundColor: "#28201d",
              border: "1px solid #443732",
              borderRadius: "12px",
              padding: "32px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "10px",
                  backgroundColor: "#1c1614",
                  border: "1px solid #443732",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                  color: "#c2593f",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 12l2 2 4-4" />
                  <path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7z" />
                </svg>
              </div>
              <h2
                style={{
                  margin: "0 0 6px 0",
                  fontSize: "20px",
                  fontWeight: 600,
                  color: "#faf5f0",
                }}
              >
                Open in Shopify Admin
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "#c8bdb6",
                  maxWidth: "320px",
                }}
              >
                Enter your Shopify store domain to launch Preorder Vote inside
                your admin dashboard.
              </p>
            </div>

            <Form method="post">
              <label
                htmlFor="shop"
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#faf5f0",
                  marginBottom: "8px",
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
                placeholder="your-store.myshopify.com"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  border: "1px solid #443732",
                  borderRadius: "8px",
                  backgroundColor: "#1c1614",
                  color: "#faf5f0",
                  fontSize: "14px",
                  marginBottom: "6px",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
              <div
                style={{
                  fontSize: "12px",
                  color: "#c8bdb6",
                  marginBottom: "16px",
                }}
              >
                e.g. your-store.myshopify.com
              </div>

              <button
                type="submit"
                onMouseEnter={() => setBtnHover(true)}
                onMouseLeave={() => setBtnHover(false)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: "8px",
                  backgroundColor: btnHover ? "#b04d35" : "#c2593f",
                  color: "#faf5f0",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background-color 150ms ease",
                }}
              >
                Open in Shopify Admin -&gt;
              </button>
            </Form>

            {actionData && "error" in actionData && (
              <p
                style={{
                  color: "#fca5a5",
                  marginTop: "12px",
                  marginBottom: 0,
                  fontSize: "13px",
                }}
              >
                {actionData.error}
              </p>
            )}

            <div
              style={{
                borderTop: "1px solid #443732",
                marginTop: "22px",
                paddingTop: "18px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {checkmarks.map((text) => (
                <div
                  key={text}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "13px",
                    color: "#c8bdb6",
                  }}
                >
                  <span style={{ color: "#c2593f", fontWeight: 700 }}>✓</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}