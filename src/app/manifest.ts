import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hội Thánh Vision",
    short_name: "Vision",
    description: "Public church site and church management",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f5",
    theme_color: "#1e3a5f",
    lang: "vi",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
