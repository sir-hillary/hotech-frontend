import { apiClient } from "../api/client";
import type {
  SocialLink,
  SocialLinkPlacement,
  SocialLinksResponse,
} from "../types/socialLinks";

const placements: SocialLinkPlacement[] = [
  "footer",
  "contact",
  "both",
  "hidden",
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isSocialLink = (value: unknown): value is SocialLink =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.platform === "string" &&
  typeof value.label === "string" &&
  typeof value.url === "string" &&
  typeof value.icon_key === "string" &&
  typeof value.placement === "string" &&
  placements.includes(value.placement as SocialLinkPlacement) &&
  Number.isInteger(value.sort_order);

const isSocialLinksResponse = (
  value: unknown,
): value is SocialLinksResponse =>
  isRecord(value) &&
  value.success === true &&
  Array.isArray(value.data) &&
  value.data.every(isSocialLink);

const fetchSocialLinks = async (
  placement?: "footer" | "contact",
  signal?: AbortSignal,
): Promise<SocialLinksResponse> => {
  const { data } = await apiClient.get<unknown>("/api/social-links", {
    ...(placement ? { params: { placement } } : {}),
    ...(signal ? { signal } : {}),
  });

  if (!isSocialLinksResponse(data)) {
    throw new Error("The social links service returned an invalid response.");
  }

  return {
    success: true,
    data: data.data.map(
      ({ id, platform, label, url, icon_key, placement: linkPlacement, sort_order }) => ({
        id,
        platform,
        label,
        url,
        icon_key,
        placement: linkPlacement,
        sort_order,
      }),
    ),
  };
};

export const getSocialLinks = (
  signal?: AbortSignal,
): Promise<SocialLinksResponse> => fetchSocialLinks(undefined, signal);

export const getSocialLinksByPlacement = (
  placement: "footer" | "contact",
  signal?: AbortSignal,
): Promise<SocialLinksResponse> => fetchSocialLinks(placement, signal);
