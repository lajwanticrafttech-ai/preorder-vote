import type { LoaderFunctionArgs } from "@remix-run/node";
import { json, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";
import { NavMenu } from "@shopify/app-bridge-react";
import { AppProvider } from "@shopify/shopify-app-remix/react";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import { MockPlanProvider } from "~/context/MockPlanContext";
import { ADMIN_THEME } from "~/config/themes.config";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const hasEmbeddedParams =
    url.searchParams.has("shop") || url.searchParams.has("host");
  const cookie = request.headers.get("Cookie") || "";
  const hasSessionCookie = /(?:^|;\s*)pv_session=[^;]+/.test(cookie);

  if (!hasEmbeddedParams && !hasSessionCookie) {
    return redirect("/");
  }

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
        <a href="/app/pricing">Pricing & Plans</a>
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