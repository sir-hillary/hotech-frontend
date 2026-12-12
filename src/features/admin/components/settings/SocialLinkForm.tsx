import { useState, type FormEvent } from "react";

import SocialLinkIcon from "../../../../components/common/SocialLinkIcon";
import type {
  AdminSocialLink,
  AdminSocialPlatform,
  SocialLinkFields,
} from "../../types/socialLinks";
import { SocialLinksApiError } from "../../services/socialLinksService";

const platformOptions = {
  linkedin: {
    label: "LinkedIn",
    iconKey: "linkedin",
    domains: ["linkedin.com"],
  },
  github: {
    label: "GitHub",
    iconKey: "github",
    domains: ["github.com"],
  },
  x: {
    label: "X",
    iconKey: "twitter",
    domains: ["x.com", "twitter.com"],
  },
  facebook: {
    label: "Facebook",
    iconKey: "facebook",
    domains: ["facebook.com", "fb.com"],
  },
  instagram: {
    label: "Instagram",
    iconKey: "instagram",
    domains: ["instagram.com"],
  },
  youtube: {
    label: "YouTube",
    iconKey: "youtube",
    domains: ["youtube.com", "youtu.be"],
  },
  tiktok: {
    label: "TikTok",
    iconKey: "tiktok",
    domains: ["tiktok.com"],
  },
  whatsapp: {
    label: "WhatsApp",
    iconKey: "whatsapp",
    domains: ["wa.me", "whatsapp.com"],
  },
  telegram: {
    label: "Telegram",
    iconKey: "telegram",
    domains: ["t.me", "telegram.me", "telegram.org"],
  },
} as const satisfies Record<
  AdminSocialPlatform,
  { label: string; iconKey: string; domains: string[] }
>;

const placements = [
  { value: "footer", label: "Footer" },
  { value: "contact", label: "Contact page" },
  { value: "both", label: "Footer and contact" },
  { value: "hidden", label: "Hidden" },
] as const;

const emptyValues: SocialLinkFields = {
  platform: "linkedin",
  label: "",
  url: "",
  icon_key: "linkedin",
  placement: "footer",
  is_active: true,
};

const fieldsFromLink = (link?: AdminSocialLink | null): SocialLinkFields =>
  link
    ? {
        platform: link.platform,
        label: link.label,
        url: link.url,
        icon_key: link.icon_key,
        placement: link.placement,
        is_active: link.is_active,
      }
    : emptyValues;

const validateFields = (
  fields: SocialLinkFields,
): Partial<Record<keyof SocialLinkFields, string>> => {
  const errors: Partial<Record<keyof SocialLinkFields, string>> = {};
  const label = fields.label.trim();

  if (!label) errors.label = "Enter a label.";
  else if (label.length > 100) {
    errors.label = "Labels must be 100 characters or fewer.";
  }

  const urlValue = fields.url.trim();
  if (!urlValue) {
    errors.url = "Enter a profile URL.";
  } else if (urlValue.length > 2048) {
    errors.url = "URLs must be 2,048 characters or fewer.";
  } else {
    try {
      const url = new URL(urlValue);
      if (url.protocol !== "https:") {
        errors.url = "Use an HTTPS URL.";
      } else if (url.username || url.password) {
        errors.url = "URLs cannot contain embedded credentials.";
      } else {
        const allowedDomains = platformOptions[fields.platform].domains;
        const isAllowedHost = allowedDomains.some(
          (domain) =>
            url.hostname === domain || url.hostname.endsWith(`.${domain}`),
        );
        if (!isAllowedHost) {
          errors.url = `Use a supported ${platformOptions[fields.platform].label} profile hostname.`;
        }
      }
    } catch {
      errors.url = "Enter a valid absolute URL.";
    }
  }

  if (fields.icon_key !== platformOptions[fields.platform].iconKey) {
    errors.icon_key = "The selected icon does not match this platform.";
  }

  return errors;
};

const fieldClassName =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-[#07111f] px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-200/40 focus:ring-2 focus:ring-cyan-200/10";

const errorClassName = "mt-1.5 text-xs text-rose-200";

const SocialLinkForm = ({
  initialLink,
  saving,
  apiError,
  onSave,
  onCancel,
  onClearApiError,
}: {
  initialLink?: AdminSocialLink | null;
  saving: boolean;
  apiError: SocialLinksApiError | null;
  onSave: (fields: SocialLinkFields) => Promise<void>;
  onCancel: () => void;
  onClearApiError: () => void;
}) => {
  const [values, setValues] = useState<SocialLinkFields>(() =>
    fieldsFromLink(initialLink),
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof SocialLinkFields, string>>
  >({});

  const changeField = <Field extends keyof SocialLinkFields>(
    field: Field,
    value: SocialLinkFields[Field],
  ) => {
    onClearApiError();
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handlePlatformChange = (platform: AdminSocialPlatform) => {
    onClearApiError();
    setValues((current) => ({
      ...current,
      platform,
      icon_key: platformOptions[platform].iconKey as SocialLinkFields["icon_key"],
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.platform;
      delete next.icon_key;
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fieldErrors = validateFields(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    void onSave({ ...values, label: values.label.trim(), url: values.url.trim() });
  };

  const fieldError = (
    field: keyof SocialLinkFields,
  ): string | undefined =>
    errors[field] ?? apiError?.fieldErrors[field]?.[0];

  const inputErrorProps = (field: keyof SocialLinkFields) => {
    const error = fieldError(field);
    return {
      "aria-invalid": Boolean(error),
      ...(error ? { "aria-describedby": `${field}-error` } : {}),
    };
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {apiError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300/20 bg-rose-300/[0.07] px-3 py-2.5 text-sm text-rose-100"
        >
          {apiError.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="social-platform"
            className="text-xs font-medium text-slate-300"
          >
            Platform
          </label>
          <select
            id="social-platform"
            value={values.platform}
            onChange={(event) =>
              handlePlatformChange(event.target.value as AdminSocialPlatform)
            }
            className={fieldClassName}
            {...inputErrorProps("platform")}
          >
            {Object.entries(platformOptions).map(([platform, option]) => (
              <option key={platform} value={platform}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldError("platform") && (
            <p id="platform-error" className={errorClassName}>
              {fieldError("platform")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="social-label"
            className="text-xs font-medium text-slate-300"
          >
            Link label
          </label>
          <input
            id="social-label"
            value={values.label}
            onChange={(event) => changeField("label", event.target.value)}
            maxLength={100}
            autoComplete="off"
            className={fieldClassName}
            placeholder="Hotech on LinkedIn"
            {...inputErrorProps("label")}
          />
          {fieldError("label") && (
            <p id="label-error" className={errorClassName}>
              {fieldError("label")}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="social-url"
            className="text-xs font-medium text-slate-300"
          >
            Profile URL
          </label>
          <input
            id="social-url"
            type="text"
            inputMode="url"
            value={values.url}
            onChange={(event) => changeField("url", event.target.value)}
            maxLength={2048}
            autoComplete="url"
            className={fieldClassName}
            placeholder="https://www.linkedin.com/in/your-profile"
            {...inputErrorProps("url")}
          />
          {fieldError("url") && (
            <p id="url-error" className={errorClassName}>
              {fieldError("url")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="social-icon-key"
            className="text-xs font-medium text-slate-300"
          >
            Icon key
          </label>
          <input
            id="social-icon-key"
            value={values.icon_key}
            readOnly
            className={`${fieldClassName} cursor-not-allowed text-slate-400`}
            {...inputErrorProps("icon_key")}
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Set by the selected platform.
          </p>
          {fieldError("icon_key") && (
            <p id="icon_key-error" className={errorClassName}>
              {fieldError("icon_key")}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="social-placement"
            className="text-xs font-medium text-slate-300"
          >
            Placement
          </label>
          <select
            id="social-placement"
            value={values.placement}
            onChange={(event) =>
              changeField(
                "placement",
                event.target.value as SocialLinkFields["placement"],
              )
            }
            className={fieldClassName}
            {...inputErrorProps("placement")}
          >
            {placements.map((placement) => (
              <option key={placement.value} value={placement.value}>
                {placement.label}
              </option>
            ))}
          </select>
          {fieldError("placement") && (
            <p id="placement-error" className={errorClassName}>
              {fieldError("placement")}
            </p>
          )}
        </div>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2.5 text-sm text-slate-200">
        <input
          type="checkbox"
          checked={values.is_active}
          onChange={(event) => changeField("is_active", event.target.checked)}
          className="h-4 w-4 accent-cyan-300"
        />
        Active
      </label>

      <div className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-[#07111f]/70 px-3 py-3">
        <SocialLinkIcon
          iconKey={values.icon_key}
          className="h-5 w-5 shrink-0 text-cyan-200"
        />
        <span className="truncate text-sm text-slate-200">
          {values.label.trim() || "Social link preview"}
        </span>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-white/[0.08] pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-100 disabled:cursor-wait disabled:opacity-60"
        >
          {saving
            ? "Saving…"
            : initialLink
              ? "Save changes"
              : "Create social link"}
        </button>
      </div>
    </form>
  );
};

export default SocialLinkForm;
