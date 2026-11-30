type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

const movedPages: Readonly<Record<string, string>> = {
  "/index-en.html": "/index-en",
  "/index-en/": "/index-en",
  "/news/": "/news",
};

export default {
  fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    if (request.method === "GET" || request.method === "HEAD") {
      const destination = movedPages[url.pathname];
      if (destination) {
        url.pathname = destination;
        return Response.redirect(url, 308);
      }
    }
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      return env.ASSETS.fetch(new Request(new URL("/admin-shell", url), request));
    }
    if ((request.method === "GET" || request.method === "HEAD") && /^\/google[a-f0-9]+\.html$/.test(url.pathname)) {
      return env.ASSETS.fetch(new Request(new URL(url.pathname.slice(0, -5), url), request));
    }
    return env.ASSETS.fetch(request);
  },
};
