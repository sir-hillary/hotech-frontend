import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import WhatsAppCTA from "../common/whatsappCTA";

const FinalCTA = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)] p-8 text-center shadow-sm sm:p-12 lg:p-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--hotech-accent)]/5 via-transparent to-[var(--hotech-accent-secondary)]/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--hotech-accent)]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[var(--hotech-accent-secondary)]/10 blur-3xl"
        />

        <div className="relative">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
            Start Your Project
          </p>

          <h2
            id="final-cta-heading"
            className="text-3xl font-bold tracking-tight text-[var(--hotech-text)] sm:text-4xl"
          >
            Have a problem worth solving?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[var(--hotech-text-muted)]">
            Tell us what is slowing your business, school or organization
            down, what you want to automate, or what you want to build.
            We&apos;ll help you figure out the practical next step.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/contact"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--hotech-accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f17] shadow-lg shadow-[var(--hotech-accent)]/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hotech-surface)] sm:w-auto"
            >
              Start a Project
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <WhatsAppCTA
              variant="subtle"
              message="Hi Hotech, I'd like to discuss a project and explore how you can help me build a practical digital system."
            >
              Chat on WhatsApp
            </WhatsAppCTA>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default FinalCTA;
