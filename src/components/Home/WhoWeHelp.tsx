import { motion, useReducedMotion } from "framer-motion";
import { MonitorSmartphone, Network, Repeat, Workflow } from "lucide-react";

const problems = [
  {
    icon: Repeat,
    title: "Repetitive manual work",
    description:
      "The same tasks done by hand, every day — copying, checking and following up instead of being handled by a system.",
  },
  {
    icon: Network,
    title: "Scattered information",
    description:
      "Records and updates spread across disconnected tools and people, so finding the current picture takes effort.",
  },
  {
    icon: Workflow,
    title: "Inefficient processes",
    description:
      "Workflows that grew around manual routines, where time and effort are easily lost between steps.",
  },
  {
    icon: MonitorSmartphone,
    title: "A practical way forward",
    description:
      "A digital system shaped around how your organization already works, built to be used and maintained.",
  },
];

const WhoWeHelp = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="who-we-help-heading"
      className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-2xl lg:mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
            Who We Help
          </p>

          <h2
            id="who-we-help-heading"
            className="text-3xl font-bold tracking-tight text-[var(--hotech-text)] sm:text-4xl"
          >
            The problems we help you solve
          </h2>

          <p className="mt-4 leading-7 text-[var(--hotech-text-muted)]">
            Hotech works with businesses, schools and other organizations
            whose day-to-day work still depends on manual routines. We start
            with the problem, then build the system around it.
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
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {problems.map((problem) => {
            const Icon = problem.icon;

            return (
              <motion.article
                key={problem.title}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.5 },
                  },
                }}
                whileHover={{ y: shouldReduceMotion ? 0 : -5 }}
                className="group rounded-2xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-[var(--hotech-accent)]/40 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/5"
              >
                <div className="mb-5 inline-flex rounded-xl border border-[var(--hotech-accent)]/20 bg-[var(--hotech-accent)]/10 p-3 text-[var(--hotech-accent)] transition-colors group-hover:bg-[var(--hotech-accent)]/15">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </div>

                <h3 className="mb-2 text-lg font-semibold text-[var(--hotech-text)]">
                  {problem.title}
                </h3>

                <p className="text-sm leading-6 text-[var(--hotech-text-muted)]">
                  {problem.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default WhoWeHelp;
