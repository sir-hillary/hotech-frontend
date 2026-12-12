export type SocialLinkPlacement = "footer" | "contact" | "both" | "hidden";

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon_key: string;
  placement: SocialLinkPlacement;
  sort_order: number;
}

export interface SocialLinksResponse {
  success: true;
  data: SocialLink[];
}
