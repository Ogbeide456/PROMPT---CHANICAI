import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getPublicEnv();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/terms", "/privacy", "/unsubscribe"],
        disallow: ["/api/", "/waitlist/confirm", "/waitlist/unsubscribe"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
