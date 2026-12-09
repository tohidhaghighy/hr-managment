import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.tagline} ${SITE.name}`,
    short_name: SITE.name,
    description: SITE.description,
    lang: SITE.language,
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf5",
    theme_color: "#ea580c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
