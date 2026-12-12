import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { services } from "../../data/services";

const ServicesPreview = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="services-preview-heading"
      className="border-y border-[var(--hotech-border)] bg-[var(--hotech-surface)]/30 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-2xl lg:mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
            What We Build
          </p>

          <h2
            id="services-preview-heading"
            className="text-3xl font-bold tracking-tight text-[var(--hotech-text)] sm:text-4xl"
          >
            From an inefficient process to a working system
          </h2>

          <p className="mt-4 leading-7 text-[var(--hotech-text-muted)]">
            We combine software development, automation, data and practical
            AI to create systems that solve real operational problems.
          </p>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.08 },
            },
          }}
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <motion.article
                key={service.id}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.5 },
                  },
                }}
                whileHover={{ y: shouldReduceMotion ? 0 : -5 }}
                className="group relative overflow-hidden rounded-2xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--hotech-accent)]/40 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/5"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-[var(--hotech-accent)]/10 opacity-60 blur-3xl transition-opacity group-hover:opacity-100"
                />

                <div className="relative">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div className="rounded-xl border border-[var(--hotech-accent)]/20 bg-[var(--hotech-accent)]/10 p-3 text-[var(--hotech-accent)] transition-colors group-hover:bg-[var(--hotech-accent)]/15">
                      <Icon aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <span className="rounded-full border border-[var(--hotech-border)] bg-[var(--hotech-bg)]/50 px-2.5 py-1 text-[11px] font-medium text-[var(--hotech-text-muted)]">
                      {service.category}
                    </span>
                  </div>

                  <h3 className="mb-3 text-xl font-semibold text-[var(--hotech-text)] transition-colors group-hover:text-[var(--hotech-accent)]">
                    {service.title}
                  </h3>

                  <p className="text-sm leading-6 text-[var(--hotech-text-muted)]">
                    {service.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        <div className="mt-10 text-center lg:mt-12">
          <Link
            to="/services"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 px-6 py-3 text-sm font-semibold text-[var(--hotech-text)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--hotech-accent)]/40 hover:bg-[var(--hotech-accent)]/5 hover:text-[var(--hotech-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
          >
            View All Services
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesPreview;
