import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface ConfirmationReceiptProps {
  name: string;
  topicLabel: string;
  email: string;
  leadId?: string | null;
  onReset: () => void;
}

/**
 * Shared post-submission receipt for both contact form modes.
 * Shown only after a confirmed submission (HTTP 201/200); the
 * leadId reference is displayed when the backend returns one.
 */
const ConfirmationReceipt = ({
  name,
  topicLabel,
  email,
  leadId,
  onReset,
}: ConfirmationReceiptProps) => {
  const shouldReduceMotion = useReducedMotion();
  const firstName = name.trim().split(/\s+/)[0] || "there";

  return (
    <div role="status" className="flex flex-col items-start gap-5">
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        className="h-14 w-14 text-emerald-500"
        fill="none"
      >
        <motion.circle
          cx="28"
          cy="28"
          r="25"
          stroke="currentColor"
          strokeWidth="3"
          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
        />
        <motion.path
          d="M17 29.5 L24.5 37 L39 20.5"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.4,
            delay: shouldReduceMotion ? 0 : 0.45,
            ease: "easeOut",
          }}
        />
      </motion.svg>

      <div>
        <h2 className="text-2xl font-bold text-[var(--hotech-text)] lg:text-3xl">
          Thank you, {firstName}.
        </h2>
        <p className="mt-2 max-w-xl leading-7 text-[var(--hotech-text-muted)]">
          We&apos;ve received your enquiry. The Hotech team will review what
          you&apos;ve shared and follow up by email.
        </p>
      </div>

      <dl className="w-full max-w-xl space-y-2 rounded-2xl border border-[var(--hotech-border)] bg-[var(--hotech-bg)]/60 p-4 text-sm">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <dt className="font-medium text-[var(--hotech-text-muted)]">Topic</dt>
          <dd className="text-[var(--hotech-text)]">{topicLabel}</dd>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <dt className="font-medium text-[var(--hotech-text-muted)]">Email</dt>
          <dd className="break-all text-[var(--hotech-text)]">{email}</dd>
        </div>
        {leadId && (
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <dt className="font-medium text-[var(--hotech-text-muted)]">
              Reference
            </dt>
            <dd className="font-mono text-[var(--hotech-text)]">{leadId}</dd>
          </div>
        )}
      </dl>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--hotech-text)] transition-all duration-200 hover:border-[var(--hotech-accent)]/40 hover:text-[var(--hotech-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
      >
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        Send another enquiry
      </button>
    </div>
  );
};

export default ConfirmationReceipt;
