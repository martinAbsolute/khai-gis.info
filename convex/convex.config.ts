import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config.js";
import authPassword from "@convex-dev/auth/components/password/convex.config.js";
import authUsername from "@convex-dev/auth/components/username/convex.config.js";

const app = defineApp({
  env: {
    /**
     * Public origin of the Next.js site this deployment serves, e.g.
     * https://khai-gis.info. With REVALIDATE_SECRET it lets content changes
     * (including scheduled publishing) refresh the site's cached pages.
     */
    SITE_URL: v.optional(v.string()),
    /** Shared secret for POST {SITE_URL}/api/revalidate. Same value in Vercel. */
    REVALIDATE_SECRET: v.optional(v.string()),
  },
});

// Convex Auth v2: the core (sessions, tokens) plus the username + password method.
app.use(auth);
app.use(authPassword);
app.use(authUsername);

export default app;
