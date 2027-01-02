import React from "react";

export default function PrivacyPolicyPage() {
  const sections = [
    {
      title: "1. Information We Collect",
      body: "When you install and use Preorder Vote on your Shopify store, we collect your store domain, campaign configurations (product titles, images, target MOQs, size/color options, and widget settings), and customer voting submissions (selected options, email addresses, and optional suggestions).",
    },
    {
      title: "2. How We Use Information",
      body: "We use this information solely to render interactive preorder voting widgets on your storefront, calculate live demand and MOQ progress, display analytics inside your Shopify Admin dashboard, and support launch notifications or waitlist alerts.",
    },
    {
      title: "3. Data Storage & Security",
      body: "Campaign and vote data is stored securely in our PostgreSQL database over encrypted connections. We do not sell, rent, or share merchant or customer data with third parties for advertising.",
    },
    {
      title: "4. Data Retention & Deletion",
      body: "We retain store and campaign data while the app is installed. Upon app uninstallation or upon a merchant/customer data-deletion request, associated store and customer records are deleted in accordance with Shopify data protection requirements.",
    },
    {
      title: "5. Contact Us",
      body: "If you have questions about this Privacy Policy or wish to request data deletion, please contact us through your Shopify Partner / App support email.",
    },
  ];

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#0a100c",
        color: "#ffffff",
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "48px 24px",
      }}
    >
      <div
        style={{
          maxWidth: "760px",
          margin: "0 auto",
          backgroundColor: "#121d17",
          border: "1px solid #233529",
          borderRadius: "12px",
          padding: "36px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            borderBottom: "1px solid #233529",
            paddingBottom: "20px",
            marginBottom: "28px",
          }}
        >
          <div>
            <h1
              style={{
                margin: "0 0 6px 0",
                fontSize: "26px",
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              Privacy Policy
            </h1>
            <p style={{ margin: 0, fontSize: "13px", color: "#94a89c" }}>
              Preorder Vote • Last updated: January 2027
            </p>
          </div>
          <a
            href="/"
            style={{
              fontSize: "13px",
              color: "#10b981",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            ← Back to Home
          </a>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          {sections.map((section) => (
            <section key={section.title}>
              <h2
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#ffffff",
                }}
              >
                {section.title}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "14px",
                  lineHeight: 1.65,
                  color: "#94a89c",
                }}
              >
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
