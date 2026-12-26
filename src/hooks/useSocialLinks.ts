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
          const views: SocialLinkView[] = data.map((link) => ({
            id: link.id,
            label: link.label,
            url: link.url,
            iconKey: link.icon_key,
          }));

          // Production settings can omit LinkedIn or reference a retired profile.
          const linkedIn = data.findIndex(
            (link) => link.platform.toLowerCase() === "linkedin" ||
              /^(?:https?:)?\/\/(?:[a-z]+\.)?linkedin\.com\//i.test(link.url),
          );
          if (linkedIn === -1) {
            views.push({
              id: "company-linkedin",
              label: "Hotech Studios on LinkedIn",
              url: companyLinkedIn,
              iconKey: "linkedin",
            });
          } else if (views[linkedIn]) {
            views[linkedIn].url = companyLinkedIn;
          }
          setLinks(views);
        }
      })
      .catch(() => {
        // Social links are supplementary; keep the static links on failure.
      });

    return () => controller.abort();
  }, [placement]);

  return links;
};
