import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { resolveRouteMetadata } from "../config/seo";
import {
  SITE_URL,
  SOCIAL_IMAGE_ALT,
  SOCIAL_IMAGE_HEIGHT,
  SOCIAL_IMAGE_TYPE,
  SOCIAL_IMAGE_URL,
  SOCIAL_IMAGE_WIDTH,
} from "../config/site";

const upsertMeta = (
  attribute: "name" | "property",
  key: string,
  content: string,
): void => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
};

const upsertCanonical = (href: string | null): void => {
  let element = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );

  if (href === null) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);
};

/**
 * Keeps document title and SEO/social meta tags in sync with the current
 * route. Public routes get their own title, description and canonical URL;
 * admin and unknown routes get noindex metadata and no canonical, so they
 * never inherit public-page metadata.
 */
export const useRouteMetadata = (): void => {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = resolveRouteMetadata(pathname);
    const pageUrl = `${SITE_URL}${pathname === "/" ? "/" : pathname}`;

    document.title = metadata.title;

    upsertMeta("name", "description", metadata.description);
    upsertMeta("name", "robots", metadata.robots);

    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:title", metadata.title);
    upsertMeta("property", "og:description", metadata.description);
    upsertMeta("property", "og:url", pageUrl);
    upsertMeta("property", "og:image", SOCIAL_IMAGE_URL);
    upsertMeta("property", "og:image:alt", SOCIAL_IMAGE_ALT);
    upsertMeta("property", "og:image:width", String(SOCIAL_IMAGE_WIDTH));
    upsertMeta("property", "og:image:height", String(SOCIAL_IMAGE_HEIGHT));
    upsertMeta("property", "og:image:type", SOCIAL_IMAGE_TYPE);

    upsertMeta("name", "twitter:card", "summary");
    upsertMeta("name", "twitter:title", metadata.title);
    upsertMeta("name", "twitter:description", metadata.description);
    upsertMeta("name", "twitter:image", SOCIAL_IMAGE_URL);
    upsertMeta("name", "twitter:image:alt", SOCIAL_IMAGE_ALT);

    upsertCanonical(
      metadata.canonicalPath === null
        ? null
        : `${SITE_URL}${metadata.canonicalPath}`,
    );
  }, [pathname]);
};
