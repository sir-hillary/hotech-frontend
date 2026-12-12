import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Send, X } from "lucide-react";

import { services } from "../../data/services";
import type { ContactFormData } from "../../types/contact";
import { useContactSubmission } from "../../hooks/useContactSubmission";
import ConfirmationReceipt from "./ConfirmationReceipt";

interface ReceiptData {
  name: string;
  topicLabel: string;
  email: string;
  leadId: string | null;
}

const ClassicContactForm = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const {
    isSubmitting: loading,
    isSubmitted: done,
    error,
    submit,
    resetStatus,
  } = useContactSubmission({ autoDismiss: false });
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const data: ContactFormData = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      company: String(formData.get("company") ?? "").trim(),
      service: String(formData.get("service") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
      subject: String(
        formData.get("subject") ??
          formData.get("service") ??
          "Website Project Inquiry",
      ).trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      budget: String(formData.get("budget") ?? "").trim(),
    };

    const result = await submit(data);

    if (result?.success) {
      setReceipt({
        name: data.name,
        topicLabel:
          services.find((service) => service.id === data.service)?.title ??
          data.service,
        email: data.email,
        leadId: result.leadId ?? null,
      });
      formRef.current?.reset();
    }
  };

  const resetForAnother = () => {
    setReceipt(null);
    resetStatus();
    formRef.current?.reset();
    window.setTimeout(() => {
      document.getElementById("name")?.focus();
    }, 50);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="lg:col-span-3"
    >
      <div
        className="
          p-6 sm:p-8 lg:p-10
          rounded-3xl
          border border-hotech-border
          bg-hotech-surface
          shadow-sm
          transition-colors duration-300
        "
      >
        {done && receipt ? (
          <ConfirmationReceipt
            name={receipt.name}
            topicLabel={receipt.topicLabel}
            email={receipt.email}
            leadId={receipt.leadId}
            onReset={resetForAnother}
          />
        ) : (
          <>
        <div className="mb-8">
          <p className="text-sm font-medium text-hotech-accent mb-2">
            START A PROJECT
          </p>

          <h2 className="text-2xl lg:text-3xl font-bold text-hotech-text">
            Tell us what you are trying to solve.
          </h2>

          <p className="mt-3 text-hotech-text-muted leading-relaxed">
            You don't need a technical specification. Tell us what is
            happening today, what you would like to improve, and we'll
            help you work out the next step.
          </p>
        </div>

        <form ref={formRef} onSubmit={sendEmail} className="space-y-6">
          {/* Name + Email */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="name"
                className="block mb-2 text-sm font-medium text-hotech-text-muted"
              >
                Your name *
              </label>

              <input
                id="name"
                name="name"
                autoComplete="name"
                type="text"
                required
                placeholder="John Doe"
                className="
                  w-full px-4 py-3.5 rounded-xl
                  border border-hotech-border
                  bg-hotech-bg
                  text-hotech-text
                  placeholder:text-hotech-text-subtle
                  outline-none
                  focus:border-hotech-focus
                  focus:ring-2 focus:ring-hotech-focus/15
                  transition-all duration-300
                "
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block mb-2 text-sm font-medium text-hotech-text-muted"
              >
                Email address *
              </label>

              <input
                id="email"
                name="email"
                autoComplete="email"
                type="email"
                required
                placeholder="you@company.com"
                className="
                  w-full px-4 py-3.5 rounded-xl
                  border border-hotech-border
                  bg-hotech-bg
                  text-hotech-text
                  placeholder:text-hotech-text-subtle
                  outline-none
                  focus:border-hotech-focus
                  focus:ring-2 focus:ring-hotech-focus/15
                  transition-all duration-300
                "
              />
            </div>
          </div>

          {/* Company */}
          <div>
            <label
              htmlFor="company"
              className="block mb-2 text-sm font-medium text-hotech-text-muted"
            >
              Business / organization
            </label>

            <input
              id="company"
              name="company"
              autoComplete="organization"
              type="text"
              placeholder="Your business, school, organization, or name"
              className="
                w-full px-4 py-3.5 rounded-xl
                border border-hotech-border
                bg-hotech-bg
                text-hotech-text
                placeholder:text-hotech-text-subtle
                outline-none
                focus:border-hotech-focus
                focus:ring-2 focus:ring-hotech-focus/15
                transition-all duration-300
              "
            />
          </div>

          {/* Service */}
          <div>
            <label
              htmlFor="service"
              className="block mb-2 text-sm font-medium text-hotech-text-muted"
            >
              What can we help with?
            </label>

            <select
              id="service"
              name="service"
              required
              defaultValue=""
              className="
                w-full px-4 py-3.5 rounded-xl
                border border-hotech-border
                bg-hotech-bg
                text-hotech-text
                outline-none
                focus:border-hotech-focus
                focus:ring-2 focus:ring-hotech-focus/15
                transition-all duration-300
              "
            >
              <option value="" disabled>
                Select an area
              </option>

              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title}
                </option>
              ))}
            </select>
          </div>
          {/* Phone + Budget */}

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="phone"
                className="block mb-2 text-sm font-medium text-hotech-text-muted"
              >
                Phone (optional)
              </label>
              <input
                id="phone"
                name="phone"
                autoComplete="tel"
                type="tel"
                inputMode="tel"
                pattern="^(?:\+?254|0)[17]\d{8}$"
                placeholder="07XX XXX XXX"
                className="w-full px-4 py-3.5 rounded-xl border border-hotech-border bg-hotech-bg text-hotech-text placeholder:text-hotech-text-subtle outline-none focus:border-hotech-focus focus:ring-2 focus:ring-hotech-focus/15 transition-all duration-300"
              />
            </div>
            <div>
              <label
                htmlFor="budget"
                className="block mb-2 text-sm font-medium text-hotech-text-muted"
              >
                Budget in KES (optional)
              </label>
              <input
                id="budget"
                name="budget"
                type="number"
                min="0"
                step="1000"
                placeholder="e.g. 50000"
                className="w-full px-4 py-3.5 rounded-xl border border-hotech-border bg-hotech-bg text-hotech-text placeholder:text-hotech-text-subtle outline-none focus:border-hotech-focus focus:ring-2 focus:ring-hotech-focus/15 transition-all duration-300"
              />
            </div>
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="message"
              className="block mb-2 text-sm font-medium text-hotech-text-muted"
            >
              What are you trying to solve? *
            </label>

            <textarea
              id="message"
              name="message"
              rows={7}
              required
              placeholder="Tell us what you're currently doing, what is slowing you down, or what you'd like to build..."
              className="
                w-full px-4 py-3.5 rounded-xl
                border border-hotech-border
                bg-hotech-bg
                text-hotech-text
                placeholder:text-hotech-text-subtle
                resize-none
                outline-none
                focus:border-hotech-focus
                focus:ring-2 focus:ring-hotech-focus/15
                transition-all duration-300
              "
            />
          </div>

          {/* Error */}
                  {error && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="
                        flex items-start justify-between gap-3
                        p-4 rounded-xl
                        border border-red-500/20
                        bg-red-500/10
                        text-sm text-red-500
                      "
                    >
                      <p>{error}</p>
                      <button
                        type="button"
                        onClick={resetStatus}
                        aria-label="Dismiss message"
                        className="shrink-0 rounded-md p-1 transition-colors hover:bg-red-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
                      >
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </motion.div>
                  )}

                  {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.01 }}
            whileTap={{ scale: loading ? 1 : 0.99 }}
            className="
              w-full
              flex items-center justify-center gap-3
              px-6 py-4
              rounded-xl
              bg-hotech-accent
              text-white
              font-semibold
              hover:brightness-95
              disabled:opacity-60
              disabled:cursor-not-allowed
              transition-all duration-300
              hover:shadow-lg
              hover:shadow-hotech-accent/20
            "
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Inquiry
                <Send className="w-4 h-4" />
              </>
            )}
          </motion.button>

          <p className="text-xs text-center text-hotech-text-subtle">
            Your information is only used to respond to your inquiry.
          </p>
        </form>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default ClassicContactForm;
