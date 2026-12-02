import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Balaji Dry Cleaners — Bhilwara",
    short_name: "Balaji Dry Cleans",
    description:
      "Premium dry cleaning, bridal wear care, steam ironing, and doorstep pickup in RK Colony, Bhilwara.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0B2540",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
