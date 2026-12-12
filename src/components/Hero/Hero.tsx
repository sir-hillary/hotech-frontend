import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Layers3,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import { brand } from "../../data/brand";
import WhatsAppCTA from "../../components/common/whatsappCTA";

const Hero = () => {
  const shouldReduceMotion = useReducedMotion();
  const capabilities = [
    { icon: Code2, label: "Custom Web Systems" },
    { icon: Zap, label: "Workflow Automation" },
    { icon: Layers3, label: "Business Dashboards" },
  ];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-[var(--hotech-bg)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[-16rem] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-[var(--hotech-accent)]/10 blur-[120px]" />
        <div className="absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-[var(--hotech-accent-secondary)]/10 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(var(--hotech-text)_1px,transparent_1px),linear-gradient(90deg,var(--hotech-text)_1px,transparent_1px)] [background-size:60px_60px]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--hotech-bg)] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-14 pt-28 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8 lg:pb-24 lg:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/70 px-3.5 py-2 text-xs font-semibold tracking-wide text-[var(--hotech-text-muted)] shadow-sm backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--hotech-accent)]"
              />
              <span className="truncate">{brand.tagline}</span>
            </div>

            <h1
              id="hero-heading"
              className="text-4xl font-bold leading-[1.05] tracking-tight text-[var(--hotech-text)] sm:text-5xl md:text-6xl xl:text-7xl"
            >
              Build smarter.
              <span className="block bg-gradient-to-r from-[var(--hotech-accent)] via-[var(--hotech-accent-secondary)] to-[var(--hotech-accent)] bg-clip-text pb-2 text-transparent">
                Work simpler.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-7 text-[var(--hotech-text-muted)] sm:text-lg sm:leading-8">
              {brand.positioning}
            </p>

            <p className="mt-3 text-sm font-medium leading-6 text-[var(--hotech-text-muted)] sm:text-base">
              For startups, small and medium-sized businesses, schools, and
              other organizations.
            </p>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
              {capabilities.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-sm font-medium text-[var(--hotech-text-muted)]"
                  >
                    <Icon
                      aria-hidden="true"
                      className="h-4 w-4 text-[var(--hotech-accent)]"
                    />
                    {item.label}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/contact"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--hotech-accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f17] shadow-lg shadow-[var(--hotech-accent)]/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hotech-bg)] sm:w-auto"
              >
                Start a Project
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:pl-2">
                <WhatsAppCTA
                  variant="subtle"
                  message="Hi Hotech, I'd like to discuss a project and explore how you can help me build a practical digital system."
                >
                  Chat on WhatsApp
                </WhatsAppCTA>

                <Link
                  to="/portfolio"
                  className="group inline-flex items-center gap-1.5 rounded-lg py-2 text-sm font-medium text-[var(--hotech-text-muted)] transition-colors hover:text-[var(--hotech-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hotech-bg)]"
                >
                  Explore Our Work
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>

            <p className="mt-7 max-w-xl border-l-2 border-[var(--hotech-accent)]/40 pl-4 text-sm italic leading-6 text-[var(--hotech-text-muted)]">
              {brand.belief}
            </p>
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative mx-auto w-full max-w-xl lg:ml-auto"
          >
            <div
              aria-hidden="true"
              className="absolute inset-10 rounded-[2rem] bg-[var(--hotech-accent)]/15 blur-3xl"
            />

            <div className="relative rounded-[2rem] border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/75 p-5 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-7">
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-2">
                <div className="flex min-h-20 flex-1 items-center justify-center rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-bg)]/60 px-3 py-4 text-center text-sm font-semibold text-[var(--hotech-text)]">
                  Everyday work
                </div>

                <ArrowRight
                  aria-hidden="true"
                  className="mx-auto h-4 w-4 rotate-90 text-[var(--hotech-accent)] sm:rotate-0"
                />

                <div className="flex min-h-20 flex-1 items-center justify-center rounded-xl border border-[var(--hotech-accent)]/30 bg-[var(--hotech-accent)]/10 px-3 py-4 text-center text-sm font-semibold text-[var(--hotech-text)]">
                  Practical digital systems
                </div>

                <ArrowRight
                  aria-hidden="true"
                  className="mx-auto h-4 w-4 rotate-90 text-[var(--hotech-accent-secondary)] sm:rotate-0"
                />

                <div className="flex min-h-20 flex-1 items-center justify-center rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-bg)]/60 px-3 py-4 text-center text-sm font-semibold text-[var(--hotech-text)]">
                  Simpler operations
                </div>
              </div>
              <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[var(--hotech-text-muted)]">
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4 text-[var(--hotech-accent)]"
                />
                Practical solutions shaped around real needs
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
