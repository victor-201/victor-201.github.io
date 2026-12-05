/**
 * functions/_middleware.ts
 * Cloudflare Pages middleware — SPA deep-link fallback.
 *
 * Pages Functions take over routing for the whole project, so the
 * `_redirects` SPA rewrite does not run for requests handled here
 * (see Cloudflare's note on _redirects + Functions). Serve the app shell
 * for client-side routes while leaving API and asset requests untouched.
 */

type AssetsFetcher = {
  fetch: (input: RequestInfo | URL) => Promise<Response>;
};

type Context = {
  request: Request;
  next: (input?: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  env: { ASSETS: AssetsFetcher };
};

export const onRequest = async (context: Context): Promise<Response> => {
  const response = await context.next();
  if (response.status !== 404 || context.request.method !== "GET") {
    return response;
  }

  const url = new URL(context.request.url);
  const isApi = url.pathname.startsWith("/api/");
  const isAsset = url.pathname.split("/").pop()?.includes(".") ?? false;

  if (isApi || isAsset) {
    return response;
  }

  // "/" is the pretty path for index.html, so it also applies Pages redirects.
  return context.env.ASSETS.fetch(new URL("/", url));
};
