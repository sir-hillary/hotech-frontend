import type { SocialLinkPlacement } from "../../../types/socialLinks";

export type AdminSocialPlatform =
  | "linkedin"
  | "github"
  | "x"
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "whatsapp"
  | "telegram";

export type AdminSocialIconKey =
  | "linkedin"
  | "github"
  | "twitter"
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "whatsapp"
  | "telegram";

export interface AdminSocialLink {
  id: string;
  platform: AdminSocialPlatform;
  label: string;
  url: string;
  icon_key: AdminSocialIconKey;
  placement: SocialLinkPlacement;
  sort_order: number;
  is_active: boolean;
  click_count: string;
  created_at: string;
  updated_at: string;
}

export interface SocialLinkFields {
  platform: AdminSocialPlatform;
  label: string;
  url: string;
  icon_key: AdminSocialIconKey;
  placement: SocialLinkPlacement;
  is_active: boolean;
}

export interface AdminSocialLinksResponse {
  success: true;
  data: AdminSocialLink[];
}
