import { redirect, type LoaderFunctionArgs } from "@remix-run/node";

export const loader = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const isEmbedded = url.searchParams.has("shop") || url.searchParams.has("host");
  const cookie = request.headers.get("Cookie") || "";
  const isAuthenticated = cookie.includes("pv_session=");

  if (isEmbedded || isAuthenticated) {
    return redirect("/app/templates");
  }

  return redirect("/login");
};
