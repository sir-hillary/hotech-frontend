import axios from "axios";

import { apiClient } from "../../../api/client";
import type {
  AdminSocialLink,
  AdminSocialLinksResponse,
  SocialLinkFields,
} from "../types/socialLinks";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const placements = ["footer", "contact", "both", "hidden"] as const;
const platforms = [
  "linkedin",
  "github",
  "x",
  "facebook",
  "instagram",
  "youtube",
  "tiktok",
  "whatsapp",
  "telegram",
] as const;
const iconKeys = [
  "linkedin",
  "github",
  "twitter",
  "facebook",
  "instagram",
  "youtube",
  "tiktok",
  "whatsapp",
  "telegram",
] as const;

const isAdminSocialLink = (value: unknown): value is AdminSocialLink =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.platform === "string" &&
  platforms.includes(value.platform as (typeof platforms)[number]) &&
  typeof value.label === "string" &&
  typeof value.url === "string" &&
  typeof value.icon_key === "string" &&
  iconKeys.includes(value.icon_key as (typeof iconKeys)[number]) &&
  typeof value.placement === "string" &&
  placements.includes(value.placement as (typeof placements)[number]) &&
  Number.isInteger(value.sort_order) &&
  typeof value.is_active === "boolean" &&
  typeof value.click_count === "string" &&
  typeof value.created_at === "string" &&
  typeof value.updated_at === "string";

export class SocialLinksApiError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "SocialLinksApiError";
  }
}

const readFieldErrors = (
  value: unknown,
): Record<string, string[]> => {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([field, messages]) =>
      Array.isArray(messages)
        ? [[field, messages.filter((message): message is string => typeof message === "string")]]
        : [],
    ),
  );
};

const getSafeApiError = (
  error: unknown,
  fallback: string,
): SocialLinksApiError => {
  if (error instanceof SocialLinksApiError) return error;

  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return new SocialLinksApiError(
        "Your admin session has expired. Please sign in again.",
      );
    }

    if (error.response?.status === 400 && isRecord(error.response.data)) {
      const { message, errors } = error.response.data;
      return new SocialLinksApiError(
        typeof message === "string" ? message : "Please check the submitted fields.",
        readFieldErrors(errors),
      );
    }

    if (error.response && error.response.status >= 500) {
      return new SocialLinksApiError(
        "The social links service is temporarily unavailable. Please try again.",
      );
    }

    if (error.request && !error.response) {
      return new SocialLinksApiError(
        "Could not reach the social links service. Please try again.",
      );
    }
  }

  return new SocialLinksApiError(fallback);
};

const withSafeApiErrors = async <Result>(
  fallback: string,
  request: () => Promise<Result>,
): Promise<Result> => {
  try {
    return await request();
  } catch (error) {
    throw getSafeApiError(error, fallback);
  }
};

const parseAdminLinks = (value: unknown): AdminSocialLink[] => {
  if (
    !isRecord(value) ||
    value.success !== true ||
    !Array.isArray(value.data) ||
    !value.data.every(isAdminSocialLink)
  ) {
    throw new SocialLinksApiError(
      "The server returned an invalid social links response.",
    );
  }
  return value.data;
};

const parseAdminLink = (value: unknown): AdminSocialLink => {
  if (
    !isRecord(value) ||
    value.success !== true ||
    !isAdminSocialLink(value.data)
  ) {
    throw new SocialLinksApiError(
      "The server returned an invalid social link response.",
    );
  }
  return value.data;
};

export const getAdminSocialLinks = async (
  signal?: AbortSignal,
): Promise<AdminSocialLinksResponse> =>
  withSafeApiErrors("Unable to load social links. Please try again.", async () => {
    const { data } = await apiClient.get<unknown>(
      "/api/admin/social-links",
      signal ? { signal } : undefined,
    );
    return { success: true, data: parseAdminLinks(data) };
  });

export const createAdminSocialLink = async (
  fields: SocialLinkFields,
): Promise<AdminSocialLink> =>
  withSafeApiErrors("Unable to create the social link. Please try again.", async () => {
    const { data } = await apiClient.post<unknown>(
      "/api/admin/social-links",
      fields,
    );
    return parseAdminLink(data);
  });

export const updateAdminSocialLink = async (
  id: string,
  fields: SocialLinkFields,
): Promise<AdminSocialLink> =>
  withSafeApiErrors("Unable to update the social link. Please try again.", async () => {
    const { data } = await apiClient.patch<unknown>(
      `/api/admin/social-links/${encodeURIComponent(id)}`,
      fields,
    );
    return parseAdminLink(data);
  });

export const setAdminSocialLinkActive = async (
  id: string,
  isActive: boolean,
): Promise<AdminSocialLink> =>
  withSafeApiErrors("Unable to update the social link status. Please try again.", async () => {
    const { data } = await apiClient.patch<unknown>(
      `/api/admin/social-links/${encodeURIComponent(id)}`,
      { is_active: isActive },
    );
    return parseAdminLink(data);
  });

export const deleteAdminSocialLink = (
  id: string,
): Promise<void> =>
  withSafeApiErrors("Unable to delete the social link. Please try again.", async () => {
    const { data } = await apiClient.delete<unknown>(
      `/api/admin/social-links/${encodeURIComponent(id)}`,
    );
    if (!isRecord(data) || data.success !== true) {
      throw new SocialLinksApiError(
        "The server did not confirm the social link deletion.",
      );
    }
  });

export const reorderAdminSocialLinks = (
  orderedIds: string[],
): Promise<void> =>
  withSafeApiErrors("Unable to save the social link order. Please try again.", async () => {
    const { data } = await apiClient.put<unknown>(
      "/api/admin/social-links/reorder",
      { orderedIds },
    );
    if (
      !isRecord(data) ||
      data.success !== true ||
      !isRecord(data.data)
    ) {
      throw new SocialLinksApiError(
        "The server did not confirm the social link order.",
      );
    }

    const returnedIds = data.data.orderedIds;
    if (
      !Array.isArray(returnedIds) ||
      !returnedIds.every((id) => typeof id === "string") ||
      returnedIds.length !== orderedIds.length ||
      !orderedIds.every((id, index) => returnedIds[index] === id)
    ) {
      throw new SocialLinksApiError(
        "The server did not confirm the social link order.",
      );
    }
  });
