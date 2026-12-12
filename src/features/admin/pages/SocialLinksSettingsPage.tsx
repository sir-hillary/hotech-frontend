import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Globe2,
  Link2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import SocialLinkIcon from "../../../components/common/SocialLinkIcon";
import SocialLinkForm from "../components/settings/SocialLinkForm";
import {
  createAdminSocialLink,
  deleteAdminSocialLink,
  getAdminSocialLinks,
  reorderAdminSocialLinks,
  setAdminSocialLinkActive,
  SocialLinksApiError,
  updateAdminSocialLink,
} from "../services/socialLinksService";
import type {
  AdminSocialLink,
  SocialLinkFields,
} from "../types/socialLinks";

const sortLinks = (links: AdminSocialLink[]): AdminSocialLink[] =>
  [...links].sort(
    (left, right) =>
      left.sort_order - right.sort_order ||
      left.created_at.localeCompare(right.created_at) ||
      left.id.localeCompare(right.id),
  );

const formatTimestamp = (value: string): string => {
  const timestamp = new Date(value);
  return Number.isNaN(timestamp.getTime())
    ? "Unknown"
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(timestamp);
};

const asSafeError = (
  error: unknown,
  fallback: string,
): SocialLinksApiError =>
  error instanceof SocialLinksApiError
    ? error
    : new SocialLinksApiError(fallback);

const SocialLinksSettingsPage = () => {
  const [links, setLinks] = useState<AdminSocialLink[]>([]);
  const savedLinksRef = useRef<AdminSocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formSaving, setFormSaving] = useState(false);
  const [formApiError, setFormApiError] =
    useState<SocialLinksApiError | null>(null);
  const [busyLinkId, setBusyLinkId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<
    string | null
  >(null);

  const loadLinks = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(null);

    try {
      const response = await getAdminSocialLinks(signal);
      if (signal?.aborted) return null;

      const nextLinks = sortLinks(response.data);
      setLinks(nextLinks);
      savedLinksRef.current = nextLinks;
      return nextLinks;
    } catch (error) {
      if (!signal?.aborted) {
        setLoadError(
          asSafeError(error, "Unable to load social links. Please try again.")
            .message,
        );
      }
      return null;
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadLinks(controller.signal);
    return () => controller.abort();
  }, [loadLinks]);

  const savedOrder = savedLinksRef.current.map(({ id }) => id);
  const currentOrder = links.map(({ id }) => id);
  const orderIsDirty =
    savedOrder.length !== currentOrder.length ||
    savedOrder.some((id, index) => id !== currentOrder[index]);

  const editingLink =
    formMode === "edit"
      ? links.find((link) => link.id === editingId) ?? null
      : null;

  const handleSave = async (fields: SocialLinkFields) => {
    if (formSaving) return;

    setFormSaving(true);
    setFormApiError(null);
    setActionError(null);
    setSuccessMessage(null);

    try {
      const savedLink =
        formMode === "edit" && editingId
          ? await updateAdminSocialLink(editingId, fields)
          : await createAdminSocialLink(fields);

      const nextLinks = sortLinks(
        formMode === "edit"
          ? links.map((link) => (link.id === savedLink.id ? savedLink : link))
          : [...links, savedLink],
      );
      setLinks(nextLinks);
      savedLinksRef.current = nextLinks;
      setFormMode(null);
      setEditingId(null);
      setFormApiError(null);
      setSuccessMessage(
        formMode === "edit"
          ? "Social link updated."
          : "Social link created.",
      );
    } catch (error) {
      setFormApiError(
        asSafeError(
          error,
          formMode === "edit"
            ? "Unable to update the social link. Please try again."
            : "Unable to create the social link. Please try again.",
        ),
      );
    } finally {
      setFormSaving(false);
    }
  };

  const handleStatusChange = async (link: AdminSocialLink) => {
    setBusyLinkId(link.id);
    setActionError(null);
    setSuccessMessage(null);

    try {
      const updatedLink = await setAdminSocialLinkActive(
        link.id,
        !link.is_active,
      );
      setLinks((current) =>
        current.map((item) => (item.id === link.id ? updatedLink : item)),
      );
      savedLinksRef.current = savedLinksRef.current.map((item) =>
        item.id === link.id ? updatedLink : item,
      );
      setSuccessMessage(
        updatedLink.is_active
          ? `${updatedLink.label} activated.`
          : `${updatedLink.label} deactivated.`,
      );
    } catch (error) {
      setActionError(
        asSafeError(
          error,
          "Unable to update the social link status. Please try again.",
        ).message,
      );
    } finally {
      setBusyLinkId(null);
    }
  };

  const handleDelete = async (link: AdminSocialLink) => {
    setBusyLinkId(link.id);
    setActionError(null);
    setSuccessMessage(null);

    try {
      await deleteAdminSocialLink(link.id);
      const nextLinks = links.filter((item) => item.id !== link.id);
      setLinks(nextLinks);
      savedLinksRef.current = savedLinksRef.current.filter(
        (item) => item.id !== link.id,
      );
      setDeleteConfirmationId(null);
      setSuccessMessage(`${link.label} deleted.`);
    } catch (error) {
      setActionError(
        asSafeError(
          error,
          "Unable to delete the social link. Please try again.",
        ).message,
      );
    } finally {
      setBusyLinkId(null);
    }
  };

  const moveLink = (index: number, offset: -1 | 1) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= links.length) return;

    const nextLinks = [...links];
    const currentLink = nextLinks[index];
    const targetLink = nextLinks[targetIndex];
    if (!currentLink || !targetLink) return;
    nextLinks[index] = targetLink;
    nextLinks[targetIndex] = currentLink;
    setLinks(nextLinks.map((link, order) => ({ ...link, sort_order: order })));
    setActionError(null);
    setSuccessMessage(null);
  };

  const handleSaveOrder = async () => {
    if (!orderIsDirty || reordering) return;

    setReordering(true);
    setActionError(null);
    setSuccessMessage(null);
    const orderedIds = links.map(({ id }) => id);

    try {
      await reorderAdminSocialLinks(orderedIds);
      const nextLinks = links.map((link, sort_order) => ({
        ...link,
        sort_order,
      }));
      setLinks(nextLinks);
      savedLinksRef.current = nextLinks;
      setSuccessMessage("Social link order saved.");
    } catch (error) {
      const safeError = asSafeError(
        error,
        "Unable to save the social link order. Please try again.",
      );
      const refreshedLinks = await loadLinks();
      if (!refreshedLinks) setLinks(savedLinksRef.current);
      setActionError(safeError.message);
    } finally {
      setReordering(false);
    }
  };

  const startCreate = () => {
    setFormApiError(null);
    setFormMode("create");
    setEditingId(null);
    setActionError(null);
    setSuccessMessage(null);
  };

  const startEdit = (link: AdminSocialLink) => {
    setFormApiError(null);
    setFormMode("edit");
    setEditingId(link.id);
    setActionError(null);
    setSuccessMessage(null);
  };

  const closeForm = () => {
    if (formSaving) return;
    setFormMode(null);
    setEditingId(null);
    setFormApiError(null);
  };

  const requestBusy =
    Boolean(busyLinkId) || reordering || loading || formSaving || formMode !== null;
  const controlsBusy = requestBusy || deleteConfirmationId !== null;

  return (
    <div>
      <section className="mb-7 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-200">Settings</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Social links
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Manage the public profiles shown in the website footer and Contact
            page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadLinks()}
            disabled={controlsBusy || orderIsDirty}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.045] px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-200/25 hover:bg-cyan-200/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-50"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={startCreate}
            disabled={controlsBusy || orderIsDirty}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3.5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add social link
          </button>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-100 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadLinks()}
            disabled={controlsBusy || orderIsDirty}
            className="w-fit rounded-lg px-2 py-1 font-medium text-rose-100 underline decoration-rose-100/40 underline-offset-4 hover:decoration-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-100"
          >
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-4 py-3 text-sm text-rose-100"
        >
          {actionError}
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="mb-5 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-4 py-3 text-sm text-emerald-100"
        >
          {successMessage}
        </p>
      )}

      {formMode && (
        <section
          aria-labelledby="social-link-form-title"
          className="mb-6 rounded-xl border border-cyan-200/15 bg-[#101b2b]/90 p-4 shadow-lg shadow-black/10 sm:p-6"
        >
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200">
              {formMode === "edit" ? "Edit profile" : "New profile"}
            </p>
            <h3
              id="social-link-form-title"
              className="mt-1 text-lg font-semibold text-white"
            >
              {formMode === "edit" ? "Update social link" : "Add a social link"}
            </h3>
          </div>
          <SocialLinkForm
            key={formMode === "edit" ? editingId : "create"}
            {...(editingLink ? { initialLink: editingLink } : {})}
            saving={formSaving}
            apiError={formApiError}
            onSave={handleSave}
            onCancel={closeForm}
            onClearApiError={() => setFormApiError(null)}
          />
        </section>
      )}

      <section
        aria-labelledby="social-links-list-title"
        className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1828]/90"
      >
        <header className="flex flex-col gap-3 border-b border-white/[0.08] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h3
              id="social-links-list-title"
              className="text-sm font-semibold text-slate-100"
            >
              All social links
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Inactive and hidden profiles remain available here for
              administration.
            </p>
          </div>
          <span className="text-xs tabular-nums text-slate-500">
            {links.length} {links.length === 1 ? "link" : "links"}
          </span>
        </header>

        {loading && links.length === 0 ? (
          <div role="status" className="px-5 py-12 text-center text-sm text-slate-400">
            <span className="mx-auto mb-3 block h-5 w-5 animate-spin rounded-full border-2 border-cyan-200/20 border-t-cyan-200" />
            Loading social links…
          </div>
        ) : links.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Globe2
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-slate-500"
            />
            <h4 className="mt-3 text-sm font-semibold text-slate-200">
              No social links yet
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Add a profile to make it available on the public website.
            </p>
            <button
              type="button"
              onClick={startCreate}
              disabled={controlsBusy}
              className="mt-4 rounded-lg border border-cyan-200/20 px-3 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-200/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50"
            >
              Add the first link
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.07]">
            {links.map((link, index) => {
              const isConfirmingDelete =
                deleteConfirmationId === link.id;
              const rowBusy = requestBusy;

              return (
                <li
                  key={link.id}
                  className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.035] text-cyan-100">
                      <SocialLinkIcon
                        iconKey={link.icon_key}
                        className="h-5 w-5"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-slate-100">
                          {link.label}
                        </h4>
                        <span className="rounded-md border border-white/10 bg-white/[0.035] px-1.5 py-0.5 text-[10px] capitalize text-slate-400">
                          {link.platform === "x" ? "X" : link.platform}
                        </span>
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] ${
                            link.is_active
                              ? "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200"
                              : "border-slate-400/15 bg-slate-400/[0.05] text-slate-400"
                          }`}
                        >
                          {link.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-xs text-slate-400 underline decoration-slate-500/30 underline-offset-2 hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200"
                      >
                        <span className="truncate">{link.url}</span>
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0"
                        />
                      </a>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span className="capitalize">
                          Placement: {link.placement}
                        </span>
                        <span>Position: {link.sort_order + 1}</span>
                        <span>{link.click_count} clicks</span>
                        <span>Created {formatTimestamp(link.created_at)}</span>
                        <span>Updated {formatTimestamp(link.updated_at)}</span>
                      </div>
                    </div>
                  </div>

                  {isConfirmingDelete ? (
                    <div
                      role="group"
                      aria-label={`Confirm deleting ${link.label}`}
                      className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-300/15 bg-rose-300/[0.04] p-2 lg:justify-end"
                    >
                      <span className="mr-1 text-xs text-rose-100">
                        Delete this link?
                      </span>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmationId(null)}
                        disabled={rowBusy}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(link)}
                        disabled={rowBusy}
                        className="rounded-lg border border-rose-300/20 bg-rose-300/[0.08] px-3 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-300/[0.14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-200 disabled:cursor-wait disabled:opacity-50"
                      >
                        {rowBusy ? "Deleting…" : "Confirm delete"}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                      <span className="mr-1 hidden text-[10px] uppercase tracking-wider text-slate-600 sm:inline">
                        Order
                      </span>
                      <button
                        type="button"
                        onClick={() => moveLink(index, -1)}
                        disabled={controlsBusy || index === 0}
                        aria-label={`Move ${link.label} up`}
                        title="Move up"
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowUp aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLink(index, 1)}
                        disabled={controlsBusy || index === links.length - 1}
                        aria-label={`Move ${link.label} down`}
                        title="Move down"
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowDown aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(link)}
                        disabled={controlsBusy || orderIsDirty}
                        aria-label={`Edit ${link.label}`}
                        title="Edit link"
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.05] hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleStatusChange(link)}
                        disabled={controlsBusy || orderIsDirty}
                        aria-label={`${link.is_active ? "Deactivate" : "Activate"} ${link.label}`}
                        title={link.is_active ? "Deactivate" : "Activate"}
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/[0.05] hover:text-cyan-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-30"
                      >
                        {busyLinkId === link.id ? (
                          <RefreshCw
                            aria-hidden="true"
                            className="h-4 w-4 animate-spin"
                          />
                        ) : link.is_active ? (
                          <ToggleRight
                            aria-hidden="true"
                            className="h-4 w-4 text-emerald-200"
                          />
                        ) : (
                          <ToggleLeft aria-hidden="true" className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmationId(link.id)}
                        disabled={controlsBusy || orderIsDirty}
                        aria-label={`Delete ${link.label}`}
                        title="Delete link"
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-rose-300/20 hover:bg-rose-300/[0.06] hover:text-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-200 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {orderIsDirty && (
          <div className="flex flex-col gap-3 border-t border-cyan-200/10 bg-cyan-200/[0.035] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-cyan-100">
              Order changes are not saved yet. Other actions are paused until
              you save or discard them.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLinks(savedLinksRef.current)}
                disabled={reordering}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => void handleSaveOrder()}
                disabled={reordering}
                className="rounded-lg bg-cyan-300 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-100 disabled:cursor-wait disabled:opacity-60"
              >
                {reordering ? "Saving order…" : "Save order"}
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
        <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
        Public website links are served from this managed list.
      </p>
    </div>
  );
};

export default SocialLinksSettingsPage;
