import type { MetadataRoute } from "next";

/**
 * Allows search engines to index public marketing & experience showcase pages
 * while strictly keeping private gifts (/g/), creator sessions, APIs, and
 * internal status pages out of search indexes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/photo-studio",
          "/gif-video-maker",
          "/experiences/tree-of-appreciation",
          "/experiences/new-year-wish-jar",
          "/privacy",
          "/terms",
          "/contact",
        ],
        disallow: ["/g/", "/api/", "/create/", "/status", "/design-system"],
      },
    ],
  };
}
