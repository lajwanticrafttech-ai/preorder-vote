import React, { useState } from "react";
import { json, redirect, type ActionFunctionArgs } from "@remix-run/node";
import { Form, useActionData } from "@remix-run/react";
import {
  AppProvider,
  Page,
  Card,
  BlockStack,
  Text,
  TextField,
  Button,
  Banner,
} from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const rawShop = String(formData.get("shop") || "").trim().toLowerCase();
  const cleaned = rawShop.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

  if (!cleaned) {
    return json(
      { error: "Please enter your Shopify store domain (e.g. your-store.myshopify.com)." },
      { status: 400 }
    );
  }

  const normalizedShop = cleaned.includes(".")
    ? cleaned
    : `${cleaned}.myshopify.com`;
  const storeHandle = normalizedShop.replace(/\.myshopify\.com$/i, "");
  const apiKey =
    process.env.SHOPIFY_API_KEY || "57d62966a240cef5174f6a276fe20dd7";

  return redirect(
    `https://admin.shopify.com/store/${storeHandle}/oauth/install?client_id=${apiKey}`,
    {
      headers: {
        "Set-Cookie": `pv_session=${encodeURIComponent(normalizedShop)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
      },
    }
  );
};

export default function LoginPage() {
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("preorder-vote.myshopify.com");

  return (
    <AppProvider i18n={enTranslations}>
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <Page>
            <Card>
              <Form method="post">
                <BlockStack gap="400">
                  <BlockStack gap="100">
                    <Text as="h1" variant="headingLg">
                      PREORDER VOTE
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      Stop Guessing. Only Manufacture What Sells.
                    </Text>
                  </BlockStack>

                  {actionData?.error && (
                    <Banner tone="critical">{actionData.error}</Banner>
                  )}

                  <TextField
                    label="Shopify Store Domain"
                    name="shop"
                    value={shop}
                    onChange={setShop}
                    placeholder="your-store.myshopify.com"
                    autoComplete="off"
                  />

                  <Button submit variant="primary" fullWidth>
                    Log in to Dashboard
                  </Button>
                </BlockStack>
              </Form>
            </Card>
          </Page>
        </div>
      </div>
    </AppProvider>
  );
}
