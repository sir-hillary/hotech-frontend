import { useEffect, useRef, useState } from "react";

import { contactAPI } from "../utils/api";
import type { ContactFormData } from "../types/contact";

export interface ContactSubmitSuccess {
  success: true;
  leadId?: string;
  qualificationStatus?: string;
}

export interface ContactSubmitFailure {
  success: false;
  error: string;
}

export type ContactSubmitResult = ContactSubmitSuccess | ContactSubmitFailure;

export interface UseContactSubmission {
  /** True while a submission request is in flight. */
  isSubmitting: boolean;
  /** True after a confirmed submission, until the success state auto-dismisses. */
  isSubmitted: boolean;
  /** User-facing error message, or null. Auto-dismisses like the classic form. */
  error: string | null;
  /**
   * Validates and submits normalized contact data via contactAPI.
   * Returns null when a submission is already in progress (duplicate
   * submissions are prevented). On confirmed success the stored
   * idempotency key is cleared; on any failure it is retained so an
   * unchanged retry reuses the same key.
   */
  submit: (data: ContactFormData) => Promise<ContactSubmitResult | null>;
  /** Clears success/error state immediately (e.g. when the user edits after a failure). */
  resetStatus: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface UseContactSubmissionOptions {
  /**
   * When true (default), success/error states auto-dismiss after a few
   * seconds (the original classic-form behaviour). When false, feedback
   * persists until the next submission or an explicit resetStatus().
   */
  autoDismiss?: boolean;
}

/**
 * Shared contact submission core for the classic form and the future
 * conversational form. Owns loading/success/error state, client-side
 * required-field validation, and the payload-keyed sticky
 * idempotency UUID: the same key is reused while the payload is
 * unchanged (including after ambiguous network failures) and a new
 * key is generated whenever the payload changes.
 */
export const useContactSubmission = (
  options: UseContactSubmissionOptions = {},
): UseContactSubmission => {
  const autoDismiss = options.autoDismiss ?? true;
  const submissionRef = useRef<{ payload: string; key: string } | null>(null);
  const submittingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const scheduleClear = (clear: () => void, delayMs: number) => {
    if (!autoDismiss) {
      return;
    }
    const timer = window.setTimeout(clear, delayMs);
    timersRef.current.push(timer);
  };

  const resetStatus = () => {
    setError(null);
    setIsSubmitted(false);
  };

  const submit = async (
    data: ContactFormData,
  ): Promise<ContactSubmitResult | null> => {
    if (submittingRef.current) {
      return null;
    }

    if (!data.name || !data.email || !data.message) {
      const message = "Please fill in your name, email address and message.";
      setError(message);
      scheduleClear(() => setError(null), 7000);
      return { success: false, error: message };
    }

    if (!EMAIL_PATTERN.test(data.email)) {
      const message = "Please enter a valid email address.";
      setError(message);
      scheduleClear(() => setError(null), 7000);
      return { success: false, error: message };
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setIsSubmitted(false);

    try {
      const payload = JSON.stringify(data);
      if (submissionRef.current?.payload !== payload) {
        submissionRef.current = { payload, key: crypto.randomUUID() };
      }

      const result = await contactAPI.sendMessage(
        data,
        submissionRef.current.key,
      );

      if (!result.success) {
        throw new Error(result.error || "Unable to send your message.");
      }

      submissionRef.current = null;
      setIsSubmitted(true);
      scheduleClear(() => setIsSubmitted(false), 6000);

      return {
        success: true,
        ...(result.leadId ? { leadId: result.leadId } : {}),
        ...(result.qualificationStatus
          ? { qualificationStatus: result.qualificationStatus }
          : {}),
      };
    } catch (err) {
      console.error("Contact form submission failed:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(message);
      scheduleClear(() => setError(null), 7000);

      return { success: false, error: message };
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, isSubmitted, error, submit, resetStatus };
};
