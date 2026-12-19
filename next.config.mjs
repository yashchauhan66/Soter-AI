/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: process.cwd(),
  output: "standalone",
  // PDFKit's fontkit dependency uses an older, nested @swc/helpers release.
  // Keep it as a native Node dependency so Turbopack does not resolve those
  // imports against Next's incompatible top-level helper package.
  //
  // onnxruntime-node is a NATIVE addon (libonnxruntime.so.1 +
  // onnxruntime_binding.node). Bundling it drops those binaries from the
  // standalone trace, so the ML tier throws on load in production and the guard
  // silently degrades to rules-only. Keep it external so the real package —
  // binaries included — is required at runtime.
  serverExternalPackages: ["pdfkit", "onnxruntime-node"],
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // Tree-shake large icon/util barrels so only the icons actually used are bundled.
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Workspace packages are linked by npm into node_modules — no webpack alias needed.
  // tsconfig.paths points guard-core at src/ so type checking resolves.
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    return [
      // Keep method and body preservation for API traffic. Marketing GETs use
      // the brief's explicit 301, while API mutations retain the existing 308.
      {
        source: "/api/:path*",
        has: [{ type: "host", value: "www.soterai.in" }],
        destination: "https://soterai.in/api/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.soterai.in" }],
        destination: "https://soterai.in/:path*",
        statusCode: 301,
      },
      {
        source: "/windsurf-ai-security",
        destination: "/ai-platform-security",
        permanent: true,
      },
      // Retain the approved index destinations for trimmed deep links.
      { source: "/extensions", destination: "/integrations", statusCode: 301 },
      { source: "/partners", destination: "/partners/agency", statusCode: 301 },
      // Consolidate /benchmark into the stronger /benchmarks evidence hub (Phase 1 SEO).
      { source: "/benchmark", destination: "/benchmarks", statusCode: 301 },
      // Support standard /.well-known discovery paths for AI answer engines and crawlers.
      { source: "/.well-known/llms.txt", destination: "/llms.txt", statusCode: 301 },
      { source: "/.well-known/llms-full.txt", destination: "/llms-full.txt", statusCode: 301 },
      {
        source: "/integrations/:path*",
        has: [{ type: "host", value: "api.soterai.in" }],
        destination: "https://soterai.in/integrations/:path*",
        permanent: true,
      },
      // Keep api.soterai.in/api/* working untouched, but 301 all other non-API web pages to apex.
      {
        source: "/:path((?!api(?:/|$)|_next/|favicon\\.ico).*)",
        has: [{ type: "host", value: "api.soterai.in" }],
        destination: "https://soterai.in/:path",
        statusCode: 301,
      },
      // Redirect GitHub-style blob paths → /docs (bot/scraper traffic from aocr.org referrer spam)
      {
        source: "/docs/blob/:path*",
        destination: "/docs",
        permanent: false,
      },
      // Redirect bare /blob/* → actual GitHub repo (in case someone links directly)
      {
        source: "/blob/:path*",
        destination: "https://github.com/yashchauhan66/Soter-AI/blob/:path*",
        permanent: false,
      },
    ];
  },
  async headers() {
    const scriptSources = ["'self'", "'unsafe-inline'", "https://checkout.razorpay.com", "https://www.googletagmanager.com", "https://www.google-analytics.com", "https://static.cloudflareinsights.com"];
    if (process.env.NODE_ENV !== "production") scriptSources.push("'unsafe-eval'");
    const securityHeaders = [
      { key: "Content-Security-Policy", value: `default-src 'self'; script-src ${scriptSources.join(" ")}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.razorpay.com https://www.google-analytics.com; font-src 'self'; connect-src 'self' https://*.razorpay.com https://www.google-analytics.com https://www.googletagmanager.com https://analytics.google.com https://cloudflareinsights.com; frame-src https://*.razorpay.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://accounts.google.com` },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      securityHeaders.push({ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" });
    }
    const noIndexHeaders = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];

    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/agent-setup/:path*",
        headers: [
          { key: "Content-Type", value: "text/markdown; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=300" },
        ],
      },
      { source: "/:path*", has: [{ type: "host", value: "api.soterai.in" }], headers: noIndexHeaders },
      { source: "/admin/:path*", headers: noIndexHeaders },
      { source: "/dashboard/:path*", headers: noIndexHeaders },
      { source: "/signin", headers: noIndexHeaders },
      { source: "/signup", headers: noIndexHeaders },
      { source: "/forgot-password", headers: noIndexHeaders },
      { source: "/reset-password", headers: noIndexHeaders },
      { source: "/verify-email", headers: noIndexHeaders },
    ];
  },
};

export default nextConfig;
