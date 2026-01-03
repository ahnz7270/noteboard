import type { MetadataRoute } from "next";

const basePathFromEnv = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim();
const basePath = basePathFromEnv === "/" ? "" : basePathFromEnv.replace(/\/+$/, "");

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NoteBoard",
    short_name: "Blackbird",
    description: "Official board management platform for Blackbird Company",
    start_url: `${basePath || ""}/`,
    display: "standalone",
    background_color: "#0B0B10",
    theme_color: "#DB2777",
    icons: [
      {
        src: `${basePath || ""}/window.svg`,
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
