import type { LinksFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "@remix-run/react";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";

export const loader = ({ request }: { request: Request }) => {
  const url = new URL(request.url);
  const cookie = request.headers.get("Cookie") || "";
  const cookieShop = cookie.match(/pv_session=([^;]+)/)?.[1];
  const shop =
    url.searchParams.get("shop") ||
    (cookieShop ? decodeURIComponent(cookieShop) : "");
  const hasShop = Boolean(shop || url.searchParams.has("host"));
  return json({
    apiKey: process.env.SHOPIFY_API_KEY || "57d62966a240cef5174f6a276fe20dd7",
    hasShop,
  });
};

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

export default function App() {
  const { apiKey, hasShop } = useLoaderData<typeof loader>();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="shopify-api-key" content={apiKey} />
        {hasShop && (
          <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" />
        )}
        <script src="https://cdn.shopify.com/shopifycloud/polaris.js" />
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