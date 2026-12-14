import path from "node:path";
import type { NextConfig } from "next";

if (process.env.VERCEL) {
  const configuredBackend = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!configuredBackend) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must be set in Vercel before building the frontend.");
  }
  const parsedBackend = new URL(configuredBackend);
  if (parsedBackend.protocol !== "https:" || ["localhost", "127.0.0.1"].includes(parsedBackend.hostname)) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL must be an HTTPS production backend URL on Vercel.");
  }
}

const backend = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000");
  } catch {
    return null;
  }
})();

/** Academy covers are served by the backend media route, so next/image must trust that host. */
const backendImagePatterns = backend
  ? [
      {
        protocol: backend.protocol.replace(":", "") as "http" | "https",
        hostname: backend.hostname,
        ...(backend.port ? { port: backend.port } : {}),
        pathname: "/api/academy/media/**",
      },
    ]
  : [];

/** Public R2 domain for academy images (same value as R2_PUBLIC_URL in the backend); next/image must trust it. */
const r2Public = (() => {
  try {
    return process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null;
  } catch {
    return null;
  }
})();
const r2ImagePatterns = r2Public
  ? [{ protocol: r2Public.protocol.replace(":", "") as "http" | "https", hostname: r2Public.hostname, pathname: "/academy/images/**" }]
  : [];

const isDev = process.env.NODE_ENV !== "production";

/**
 * In development, also trust the local backend ports this project uses. The env file can change while
 * `next dev` is running, but this config is only read at startup, so relying on the env var alone
 * breaks cover images ("hostname localhost is not configured") until a restart.
 */
const localDevPatterns = isDev
  ? ["5000", "5055", "3005"].map((port) => ({
      protocol: "http" as const,
      hostname: "localhost",
      port,
      pathname: "/api/academy/media/**",
    }))
  : [];

/** Next blocks image hosts that resolve to local IPs; allow it in dev, or when the backend itself is local. */
const backendIsLocal = isDev || (backend ? ["localhost", "127.0.0.1"].includes(backend.hostname) : false);

const nextConfig: NextConfig = {
  // Pin the Turbopack root to this app. The parent folder (mathias/) holds several repos and
  // no package.json, so Next infers it as the root and then fails to resolve "tailwindcss/..."
  // CSS imports (node_modules lives here, not in the parent).
  turbopack: { root: path.resolve(__dirname) },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "lh3.googleusercontent.com" }, ...backendImagePatterns, ...r2ImagePatterns, ...localDevPatterns],
    dangerouslyAllowLocalIP: backendIsLocal,
  },
};

export default nextConfig;
