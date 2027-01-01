import { useState } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Plus,
  Github,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import Hero from "../components/Hero/Hero";
import BackToTop from "../components/common/BackToTop";
import { usePortfolio } from "../features/githubPortfolio/usePortfolio";
import ProjectCover from "../components/portfolio/ProjectCover";
import { services } from "../data/services";
import { createWhatsAppLink } from "../utils/whatsapp";

const steps = [
  [
    "Discovery",
    "Show us how your team works. Together we identify the bottleneck and agree on what success looks like.",
  ],
  [
    "Prototype",
    "Walk through an interactive design with your team before we commit to the build.",
  ],
  [
    "Development",
    "Try working features in stages, from the first database connection to the final interface.",
  ],
  [
    "Launch & support",
    "We test the critical paths, deploy the product and help your team get comfortable using it.",
  ],
];

function Showcase() {
  const [index, setIndex] = useState(0);
  const { portfolio, loadingPortfolio, portfolioError, retry } = usePortfolio();
  const work = portfolio.filter((p) => p.featured);
  const project = work[index];
  if (!project)
    return (
      <section id="selected-work" className="studio-wrap py-14" role="status">
        {loadingPortfolio ? (
          "Loading work…"
        ) : portfolioError ? (
          <button className="plain-link" onClick={retry}>
            Retry loading work
          </button>
        ) : (
          <Link className="plain-link" to="/portfolio">
            Browse portfolio <ArrowUpRight size={18} />
          </Link>
        )}
      </section>
    );
  const change = (delta: number) =>
    setIndex((i) => (i + delta + work.length) % work.length);
  return (
    <section
      className="studio-wrap studio-block"
      id="selected-work"
      aria-labelledby="show-title"
    >
      <div className="work-head">
        <div>
          <p className="eyeline">Selected work</p>
          <h2 id="show-title">
            Projects in focus<i>.</i>
          </h2>
        </div>
        <Link className="plain-link" to="/portfolio">
          All projects <ArrowUpRight size={18} />
        </Link>
      </div>
      <div
        className="work-stage"
        aria-roledescription="carousel"
        role="group"
        aria-label="Featured projects"
      >
        <ProjectCover key={project.id} project={project} />
        <div className="work-panel">
          <div aria-live="polite" aria-atomic="true">
            <small>{project.category}</small>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <ul>
              {project.techStack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="work-links">
              {project.demoUrl && (
                <a href={project.demoUrl} target="_blank" rel="noreferrer">
                  Live demo <ArrowUpRight size={17} />
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={16} /> Source
                </a>
              )}
            </div>
          </div>
          {work.length > 1 && (
            <div className="work-controls">
              <span>
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(work.length).padStart(2, "0")}
              </span>
              <button aria-label="Previous project" onClick={() => change(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next project" onClick={() => change(1)}>
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Capabilities() {
  const [open, setOpen] = useState<string | null>(services[0]?.id ?? null);
  return (
    <section
      className="studio-wrap studio-block studio-services"
      aria-labelledby="cap-title"
    >
      <div>
        <p className="eyeline">Capabilities</p>
        <h2 id="cap-title">
          What we build<i>.</i>
        </h2>
        <p>
          For businesses, schools and organizations working across spreadsheets,
          inboxes and disconnected tools.
        </p>
        <Link className="plain-link" to="/services">
          Explore services <ArrowUpRight size={18} />
        </Link>
      </div>
      <div>
        {services.map(({ title, icon: Icon, id, description, features }) => (
          <div className="service-row" key={id}>
            <h3>
              <button
                aria-expanded={open === id}
                aria-controls={id}
                onClick={() => setOpen(open === id ? null : id)}
              >
                <Icon />
                {title}
                <Plus />
              </button>
            </h3>
            <div id={id} hidden={open !== id}>
              <p>{description}</p>
              <ul>
                {features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="studio-home">
      <Hero />
      <Showcase />
      <Capabilities />
      <section
        className="studio-wrap studio-block"
        aria-labelledby="process-title"
      >
        <p className="eyeline">Our process</p>
        <h2 id="process-title">
          From idea to launch<i>.</i>
        </h2>
        <ol className="studio-steps">
          {steps.map(([title, description], i) => (
            <li key={title}>
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="studio-close">
        <div className="studio-wrap">
          <p className="eyeline">Start a conversation</p>
          <h2>
            What would you like
            <br /> to simplify<i>?</i>
          </h2>
          <div className="studio-actions">
            <Link className="solid-link" to="/contact">
              Start a project <ArrowUpRight size={18} />
            </Link>
            <a
              className="plain-link"
              href={createWhatsAppLink()}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
      <BackToTop />
    </div>
  );
}
