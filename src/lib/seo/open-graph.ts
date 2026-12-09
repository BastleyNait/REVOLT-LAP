import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

/**
 * The store's share image (src/app/opengraph-image.tsx). A page that sets its
 * own `openGraph` replaces the layout's entirely, so without this the link
 * preview in WhatsApp/Facebook showed up with no picture.
 */
const DEFAULT_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "REVOLT — Laptops reacondicionadas en Perú",
};

/** openGraph + twitter for a page that has no picture of its own. */
export function pageSocial({ path, title, description }: { path: string; title: string; description: string }): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      locale: siteConfig.ogLocale,
      siteName: siteConfig.name,
      url: path,
      title,
      description,
      images: [DEFAULT_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_IMAGE.url] },
  };
}

/** Indexable, with large image previews (the layout default; pages that set robots must repeat it). */
export const INDEXABLE_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
} satisfies Metadata["robots"];
