import type { MetadataRoute } from "next";
import { isNetlifyPreview, SITE_URL } from "./site";

export function getRobots(): MetadataRoute.Robots {
  if (isNetlifyPreview) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
