import type { HeadersFunction, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { boundary } from "@shopify/shopify-app-remix/server";
import { NavMenu } from "@shopify/app-bridge-react";
import { AppProvider } from "@shopify/shopify-app-remix/react";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import { authenticate } from "~/shopify.server";
import { MockPlanProvider } from "~/context/MockPlanContext";
import { ADMIN_THEME } from "~/config/themes.config";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  return json({
    apiKey: process.env.SHOPIFY_API_KEY || "57d62966a240cef5174f6a276fe20dd7",
  });
};

export default function AppLayout() {
  const { apiKey } = useLoaderData<typeof loader>();

  return (
    <AppProvider isEmbeddedApp apiKey={apiKey}>
      <NavMenu>
        <a href="/app" rel="home">
          Home
        </a>
        <a href="/app/templates">Templates Gallery</a>
        <a href="/app/campaigns">Active Campaigns</a>
        <a href="/app/pricing">Pricing &amp; Plans</a>
      </NavMenu>

      <MockPlanProvider>
        <main
          style={{
            minHeight: "100vh",
            backgroundColor: ADMIN_THEME.mainBg,
            paddingBottom: "32px",
          }}
        >
          <Outlet />
        </main>
      </MockPlanProvider>
    </AppProvider>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};