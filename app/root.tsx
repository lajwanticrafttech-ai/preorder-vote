import { json, type LinksFunction } from "@remix-run/node";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "@remix-run/react";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: polarisStyles },
  {
    rel: "preconnect",
    href: "https://cdn.shopify.com/",
  },
  {
    rel: "stylesheet",
    href: "https://cdn.shopify.com/static/fonts/inter/v4/styles.css",
  },
];

export const loader = async ({ request }: { request: Request }) => {
  const url = new URL(request.url);
  const host = url.searchParams.get("host") || "";
  let shop = url.searchParams.get("shop") || "";

  if (!shop && host) {
    try {
      const decoded = Buffer.from(host, "base64").toString("utf8");
      const match = decoded.match(/([a-z0-9-]+\.myshopify\.com)/i);
      if (match) shop = match[1];
    } catch {
      // ignore invalid base64 host
    }
  }

  if (!shop) {
    const cookie = request.headers.get("Cookie") || "";
    const cookieShop = cookie.match(/pv_session=([^;]+)/)?.[1];
    shop =
      (cookieShop ? decodeURIComponent(cookieShop) : "") ||
      process.env.SHOP ||
      "";
  }

  const isEmbedded =
    url.pathname.startsWith("/app") ||
    url.searchParams.has("shop") ||
    url.searchParams.has("host") ||
    url.searchParams.has("id_token");

  return json({
    apiKey: process.env.SHOPIFY_API_KEY || "57d62966a240cef5174f6a276fe20dd7",
    shop,
    isEmbedded,
  });
};

export default function App() {
  const { apiKey, shop, isEmbedded } = useLoaderData<typeof loader>();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="shopify-api-key" content={apiKey} />
        {isEmbedded && (
          <script
            src="https://cdn.shopify.com/shopifycloud/app-bridge.js"
            data-shop={shop || undefined}
          ></script>
        )}
        <script src="https://cdn.shopify.com/shopifycloud/polaris.js"></script>
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}