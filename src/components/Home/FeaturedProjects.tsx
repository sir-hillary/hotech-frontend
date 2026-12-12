import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ExternalLink, Github } from "lucide-react";
import { Link } from "react-router-dom";

import { projects } from "../../data/projects";

const FeaturedProjects = () => {
  const shouldReduceMotion = useReducedMotion();
  const featuredProjects = projects.filter((project) => project.featured);

  return (
    <section
      aria-labelledby="featured-projects-heading"
      className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-2xl lg:mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
            Selected Work
          </p>

          <h2
            id="featured-projects-heading"
            className="text-3xl font-bold tracking-tight text-[var(--hotech-text)] sm:text-4xl"
          >
            Featured projects
          </h2>

          <p className="mt-4 leading-7 text-[var(--hotech-text-muted)]">
            A selection of web applications, AI systems, and business tools
            designed to simplify workflows and organize information.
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
          {featuredProjects.map((project) => (
            <motion.article
              key={project.id}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5 },
                },
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)] transition-all duration-300 hover:border-[var(--hotech-accent)]/40 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/5"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[var(--hotech-surface-elevated)]">
                <img
                  src={project.image}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    shouldReduceMotion ? "" : "group-hover:scale-105"
                  }`}
                />

                <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  {project.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-semibold text-[var(--hotech-text)]">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[var(--hotech-text-muted)]">
                  {project.description}
                </p>

                <ul
                  aria-label={`${project.title} technologies`}
                  className="mb-5 mt-5 flex flex-wrap gap-2"
                >
                  {project.techStack.map((technology) => (
                    <li
                      key={technology}
                      className="rounded-lg border border-[var(--hotech-border)] bg-[var(--hotech-bg)] px-2.5 py-1 text-xs text-[var(--hotech-text-muted)]"
                    >
                      {technology}
                    </li>
                  ))}
                </ul>

                {(project.demoUrl || project.repositoryUrl) && (
                  <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[var(--hotech-border)] pt-5">
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--hotech-accent)] px-4 py-2.5 text-sm font-semibold text-[#0b0f17] transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hotech-focus)]"
                      >
                        <ExternalLink aria-hidden="true" className="h-4 w-4" />
                        Live Demo
                      </a>
                    )}

                    {project.repositoryUrl && (
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)] px-4 py-2.5 text-sm font-medium text-[var(--hotech-text)] transition hover:border-[var(--hotech-accent)]/40 hover:text-[var(--hotech-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hotech-focus)]"
                      >
                        <Github aria-hidden="true" className="h-4 w-4" />
                        Source Code
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>

        <div className="mt-10 text-center lg:mt-12">
          <Link
            to="/portfolio"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 px-6 py-3 text-sm font-semibold text-[var(--hotech-text)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--hotech-accent)]/40 hover:bg-[var(--hotech-accent)]/5 hover:text-[var(--hotech-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
          >
            Explore All Projects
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

export default FeaturedProjects;
