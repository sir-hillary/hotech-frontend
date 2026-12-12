import { motion, useReducedMotion } from "framer-motion";

import { processSteps } from "../../data/process";

const ProcessPreview = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="process-preview-heading"
      className="border-y border-[var(--hotech-border)] bg-[var(--hotech-surface)]/30 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
            How We Work
          </p>

          <h2
            id="process-preview-heading"
            className="text-3xl font-bold tracking-tight text-[var(--hotech-text)] sm:text-4xl"
          >
            A simple process. A useful outcome.
          </h2>

          <p className="mt-4 leading-7 text-[var(--hotech-text-muted)]">
            Good systems begin with understanding the problem. We keep the
            process clear from discovery through delivery.
          </p>
        </div>

        <motion.ol
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.08 },
            },
          }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {processSteps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.li
                key={step.step}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.5 },
                  },
                }}
                className="group rounded-2xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--hotech-accent)]/40 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/5"
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div className="rounded-xl border border-[var(--hotech-accent)]/20 bg-[var(--hotech-accent)]/10 p-3 text-[var(--hotech-accent)] transition-colors group-hover:bg-[var(--hotech-accent)]/15">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </div>

                  <span
                    aria-hidden="true"
                    className="font-mono text-sm font-semibold text-[var(--hotech-accent)]"
                  >
                    {step.step}
                  </span>
                </div>

                <h3 className="mb-2 text-lg font-semibold text-[var(--hotech-text)]">
                  <span className="sr-only">Step {step.step}: </span>
                  {step.title}
                </h3>

                <p className="text-sm leading-6 text-[var(--hotech-text-muted)]">
                  {step.description}
                </p>
              </motion.li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
};

export default ProcessPreview;
