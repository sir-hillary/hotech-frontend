const FALLBACK_SITE_URL = "https://hotechstudios.vercel.app";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

const normalizeSiteUrl = (value: string | undefined): string => {
  const trimmed = value?.trim().replace(/\/+$/, "");

  if (!trimmed) {
    return FALLBACK_SITE_URL;
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return FALLBACK_SITE_URL;
    }

    // Never emit a localhost origin in production metadata, even if the
    // deployed environment is misconfigured with a development URL.
    if (import.meta.env.PROD && LOCAL_HOSTS.has(url.hostname)) {
      return FALLBACK_SITE_URL;
    }

    return url.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
};

/**
 * Canonical public origin of the site. Sourced from VITE_SITE_URL when
 * explicitly configured, otherwise the production deployment origin.
 * Always normalized: no trailing slash, no placeholder text.
 */
export const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL);

/**
 * Absolute URL of the shared social-preview image. Uses the existing
 * public brand asset until a dedicated 1200×630 preview is supplied.
 */
export const SOCIAL_IMAGE_URL = `${SITE_URL}/favicon-500.png`;
export const SOCIAL_IMAGE_ALT = "Hotech logo";
export const SOCIAL_IMAGE_WIDTH = 500;
export const SOCIAL_IMAGE_HEIGHT = 500;
export const SOCIAL_IMAGE_TYPE = "image/png";
