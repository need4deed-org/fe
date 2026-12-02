import type { MetadataRoute } from "next";
import { apiPrefix, siteURL } from "@/config/constants";
import { APP_SECTIONS } from "@/constants/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        `/${apiPrefix}/`,
        ...APP_SECTIONS.map((section) => `/*/${section}`),
        "/*/verify-email",
        "/*/reset-password",
      ],
    },
    sitemap: `${siteURL}/sitemap.xml`,
  };
}
