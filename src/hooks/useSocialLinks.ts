import { useEffect, useState } from "react";
import type { IconType } from "react-icons";

import { companyLinkedIn, socialLinks as fallbackSocialLinks } from "../config/contact";
import { getSocialLinksByPlacement } from "../services/socialLinksService";
import type { SocialLinkPlacement } from "../types/socialLinks";

export interface SocialLinkView {
  id: string;
  label: string;
  url: string;
  iconKey?: string;
  fallbackIcon?: IconType;
}

const fallbackViews = (): SocialLinkView[] =>
  fallbackSocialLinks.map((link, index) => ({
    id: `fallback-${index}-${link.label}`,
    label: link.label,
    url: link.href,
    fallbackIcon: link.icon,
  }));

export const useSocialLinks = (
  placement: Extract<SocialLinkPlacement, "footer" | "contact">,
): SocialLinkView[] => {
  const [links, setLinks] = useState<SocialLinkView[]>(fallbackViews);

  useEffect(() => {
    const controller = new AbortController();

    void getSocialLinksByPlacement(placement, controller.signal)
      .then(({ data }) => {
        if (data.length > 0) {
          setLinks(
            data.map((link) => ({
              id: link.id,
              label: link.label,
              // Older API records can override the static link with a retired profile.
              url: /^https?:\/\/(?:www\.)?linkedin\.com\/in\/sirhillary-tech-13827a21b\/?(?:[?#].*)?$/i.test(link.url)
                ? companyLinkedIn
                : link.url,
              iconKey: link.icon_key,
            })),
          );
        }
      })
      .catch(() => {
        // Social links are supplementary; keep the static links on failure.
      });

    return () => controller.abort();
  }, [placement]);

  return links;
};
