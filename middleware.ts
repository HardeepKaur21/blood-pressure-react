import { next, rewrite } from "@vercel/functions";

const stableURL = "https://blood-pressure-react.vercel.app";

export const config = {
  matcher: ["/", "/assets/:path*", "/favicon.svg"],
};

export default function middleware(request: Request) {
  const incoming = new URL(request.url);
  if (incoming.origin === stableURL) return next();

  const cookies = request.headers.get("cookie") || "";

  const existingGroup = cookies
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("canary_group="))
    ?.split("=")[1];

  let group: "stable" | "canary";

  if (existingGroup === "stable" || existingGroup === "canary") {
    group = existingGroup;
  } else {
    group = Math.random() < 0.1 ? "canary" : "stable";
  }

  let response: Response;

  if (group === "stable") {
    const destination = new URL(stableURL);
    destination.pathname = incoming.pathname;
    destination.search = incoming.search;
    // Keep preview credentials and assignment cookies on the preview host.
    const upstreamHeaders = new Headers();
    for (const name of ["accept", "accept-language"]) {
      const value = request.headers.get(name);
      if (value) upstreamHeaders.set(name, value);
    }
    response = rewrite(destination, { request: { headers: upstreamHeaders } });
  } else {
    response = next();
  }

  response.headers.set("x-canary-group", group);

  if (incoming.pathname === "/") {
    response.headers.append(
      "Set-Cookie",
      `canary_group=${group}; Path=/; Max-Age=3600; SameSite=Lax; Secure`,
    );
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}
