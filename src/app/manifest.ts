import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hội Thánh Vision",
    short_name: "Vision",
    description: "Public church site and church management",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7fb",
    theme_color: "#4f46e5",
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
