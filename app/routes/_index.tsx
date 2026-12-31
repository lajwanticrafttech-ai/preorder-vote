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
    url.searchParams.has("shop") ||
    url.searchParams.has("host") ||
    url.searchParams.has("id_token");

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
    { label: "Vote on Drops", dot: "#10b981" },
    { label: "Live Progress", dot: "#34d399" },
    { label: "Preorder Unlocks", dot: "#10b981" },
    { label: "Waitlists", dot: "#2dd4bf" },
    { label: "Variant Demand", dot: "#34d399" },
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
        backgroundColor: "#0a100c",
        backgroundImage:
          "linear-gradient(to right, rgba(35, 53, 41, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(35, 53, 41, 0.25) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        color: "#ffffff",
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
          borderBottom: "1px solid #233529",
          padding: "16px 24px",
          backgroundColor: "rgba(10, 16, 12, 0.85)",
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
                width: "36px",
                height: "36px",
                borderRadius: "9px",
                backgroundColor: "#121d17",
                border: "1px solid #233529",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#10b981",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 12l2 2 4-4" />
                <rect x="4" y="4" width="16" height="16" rx="3" />
              </svg>
            </div>
            <div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#ffffff",
                  lineHeight: 1.2,
                }}
              >
                Preorder Vote
              </div>
              <div style={{ fontSize: "12px", color: "#94a89c" }}>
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
              backgroundColor: "#121d17",
              border: "1px solid #233529",
              fontSize: "12px",
              color: "#94a89c",
              fontWeight: 500,
            }}
          >
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "999px",
                backgroundColor: "#10b981",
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
                backgroundColor: "#0c2418",
                border: "1px solid #233529",
                color: "#34d399",
                fontSize: "12px",
                fontWeight: 600,
                marginBottom: "22px",
              }}
            >
              <span>+</span>
              Launch Community-Voted Drops on Your Store
            </div>

            <h1
              style={{
                fontSize: "clamp(34px, 4.4vw, 50px)",
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: "-0.025em",
                color: "#ffffff",
                margin: "0 0 20px 0",
              }}
            >
              Let customers vote on upcoming drops before you launch
            </h1>

            <p
              style={{
                fontSize: "16px",
                lineHeight: 1.65,
                color: "#94a89c",
                margin: "0 0 26px 0",
                maxWidth: "560px",
              }}
            >
              Publish interactive voting widgets, collect early demand
              waitlists, and unlock risk-free preorders. Give your community
              the power to decide what gets made, directly inside Shopify.
            </p>

            {/* Tag Chips Row */}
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
                  key={chip.label}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "6px 12px",
                    borderRadius: "999px",
                    backgroundColor: "#0c2418",
                    border: "1px solid #233529",
                    color: "#ffffff",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "999px",
                      backgroundColor: chip.dot,
                    }}
                  />
                  {chip.label}
                </span>
              ))}
            </div>

            {/* 3-Column Stats Row */}
            <div
              className="pv-stats"
              style={{
                borderTop: "1px solid #233529",
                paddingTop: "24px",
              }}
            >
              {stats.map((item) => (
                <div key={item.top}>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                      color: "#ffffff",
                      marginBottom: "4px",
                    }}
                  >
                    {item.top}
                  </div>
                  <div style={{ fontSize: "13px", color: "#94a89c" }}>
                    {item.bottom}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Dark Container Card */}
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              backgroundColor: "#121d17",
              border: "1px solid #233529",
              borderRadius: "12px",
              padding: "32px",
            }}
          >
            {/* Subtle 4-point star accent in bottom right */}
            <svg
              width="72"
              height="72"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                position: "absolute",
                right: "-10px",
                bottom: "-10px",
                color: "#233529",
                opacity: 0.45,
                pointerEvents: "none",
              }}
            >
              <path
                d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                fill="currentColor"
              />
            </svg>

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
                  backgroundColor: "#0c2418",
                  border: "1px solid #233529",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                  color: "#10b981",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 12l2 2 4-4" />
                  <rect x="4" y="4" width="16" height="16" rx="3" />
                </svg>
              </div>
              <h2
                style={{
                  margin: "0 0 6px 0",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#ffffff",
                }}
              >
                Open in Shopify Admin
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "#94a89c",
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
                  color: "#ffffff",
                  marginBottom: "8px",
                }}
              >
                Shop domain
              </label>
              <div style={{ position: "relative", marginBottom: "6px" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a89c",
                    display: "flex",
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 9l1-5h16l1 5" />
                    <path d="M4 9v11h16V9" />
                    <path d="M9 20v-6h6v6" />
                  </svg>
                </span>
                <input
                  id="shop"
                  name="shop"
                  type="text"
                  value={shop}
                  onChange={(e) => setShop(e.target.value)}
                  placeholder="your-store.myshopify.com"
                  style={{
                    width: "100%",
                    padding: "11px 14px 11px 38px",
                    border: "1px solid #233529",
                    borderRadius: "8px",
                    backgroundColor: "#0a100c",
                    color: "#ffffff",
                    fontSize: "14px",
                    boxSizing: "border-box",
                    outline: "none",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#94a89c",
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
                  backgroundColor: btnHover ? "#047857" : "#059669",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background-color 150ms ease",
                }}
              >
                Open in Shopify Admin →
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
                borderTop: "1px solid #233529",
                marginTop: "22px",
                paddingTop: "18px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                position: "relative",
                zIndex: 1,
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
                    color: "#94a89c",
                  }}
                >
                  <span style={{ color: "#10b981", fontWeight: 700 }}>✓</span>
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