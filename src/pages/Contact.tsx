import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock3,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

import { brand } from "../data/brand";
import { contactInfo } from "../config/contact";
import ClassicContactForm from "../components/Contact/ClassicContactForm";
import ConversationalForm from "../components/Contact/ConversationalForm";
import WhatsAppCTA from "../components/common/whatsappCTA";
import { useSocialLinks } from "../hooks/useSocialLinks";
import SocialLinkIcon from "../components/common/SocialLinkIcon";

const processSteps = [
  {
    number: "01",
    title: "Tell us the problem",
    description:
      "Explain what is currently slowing you down, whether it is a manual process, scattered information, or a system you want to improve.",
  },
  {
    number: "02",
    title: "We understand the workflow",
    description:
      "We look at the problem before recommending technology, so the solution fits the way your business actually works.",
  },
  {
    number: "03",
    title: "We propose a practical solution",
    description:
      "You get a clear direction on what should be built, improved, automated, or integrated.",
  },
  {
    number: "04",
    title: "We build and refine",
    description:
      "Once we agree on the direction, we turn the idea into a useful, maintainable digital system.",
  },
];

type ContactFormMode = "conversational" | "classic";

const Contact = () => {
  const socialLinks = useSocialLinks("contact");
  const [formMode, setFormMode] =
    useState<ContactFormMode>("conversational");
  return (
    <div className="min-h-screen bg-hotech-bg text-hotech-text overflow-hidden transition-colors duration-300">
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-28 pb-16 lg:pt-36 lg:pb-24">
        {/* Ambient brand glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-hotech-accent/10 blur-3xl" />

          <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-hotech-accent-secondary/5 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="
              inline-flex items-center gap-2
              px-4 py-2 mb-6
              rounded-full
              border border-hotech-accent/20
              bg-hotech-accent/5
            "
          >
            <Sparkles className="w-4 h-4 text-hotech-accent" />

            <span className="text-sm font-medium text-hotech-text-muted">
              Let's solve a real problem
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="
              text-4xl sm:text-5xl lg:text-6xl xl:text-7xl
              font-bold tracking-tight
            "
          >
            Let's turn your{" "}
            <span className="text-hotech-accent">idea into a system.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="
              max-w-3xl mx-auto mt-6
              text-lg sm:text-xl
              text-hotech-text-muted
              leading-relaxed
            "
          >
            {brand.belief} Tell us what you are trying to improve, automate, or
            build and we will help you find a practical way forward.
          </motion.p>
        </div>
      </section>

      {/* =========================================================
          CONTACT / FORM
      ========================================================= */}
      <section className="relative px-4 sm:px-6 lg:px-8 pb-20 lg:pb-28">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
            {/* =====================================================
                CONTACT INFORMATION
            ===================================================== */}
            <motion.aside
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-2 space-y-6"
            >
              <div
                className="
                  p-6 lg:p-8
                  rounded-3xl
                  border border-hotech-border
                  bg-hotech-surface
                  shadow-sm
                  transition-colors duration-300
                "
              >
                <div className="mb-8">
                  <p className="text-sm font-medium text-hotech-accent mb-2">
                    START HERE
                  </p>

                  <h2 className="text-2xl lg:text-3xl font-bold text-hotech-text">
                    Have a problem worth solving?
                  </h2>

                  <p className="mt-3 text-hotech-text-muted leading-relaxed">
                    You do not need to know exactly what technology you need.
                    Start by telling us what is not working.
                  </p>
                </div>

                <div className="mb-6">
                  <WhatsAppCTA
                    message="Hi Hotech, I'd like to discuss a project. I have a problem I'd like help solving."
                    className="w-full"
                  >
                    Chat on WhatsApp
                  </WhatsAppCTA>

                  <p className="mt-3 text-xs text-center text-hotech-text-subtle">
                    Prefer a quick conversation? Start here.
                  </p>
                </div>

                <div className="space-y-4">
                  {contactInfo.map((info, index) => (
                    <motion.a
                      key={index}
                      href={info.href}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.2 + index * 0.1,
                      }}
                      className="
                        group flex items-start gap-4
                        p-4 rounded-2xl
                        border border-hotech-border
                        bg-hotech-surface-elevated
                        hover:border-hotech-accent/30
                        hover:bg-hotech-accent/5
                        transition-all duration-300
                      "
                    >
                      <div
                        className="
  p-3 rounded-xl
  border border-hotech-border
  bg-hotech-surface-elevated
  hover:border-hotech-accent/30
  hover:bg-hotech-accent/10
  transition-all duration-300
"
                      >
                        <info.icon className="w-5 h-5 text-hotech-accent" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wider text-hotech-text-subtle mb-1">
                          {info.label}
                        </p>

                        <p className="text-sm font-medium text-hotech-text-muted group-hover:text-hotech-accent transition-colors">
                          {info.text}
                        </p>
                      </div>
                    </motion.a>
                  ))}
                </div>

                {/* Social links */}
                <div className="mt-8 pt-8 border-t border-hotech-border">
                  <p className="text-sm font-medium text-hotech-text-muted mb-4">
                    Connect with HOTECH
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social) => (
                      <motion.a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        className="
                          p-3 rounded-xl
                          border border-hotech-border
                          bg-hotech-surface-elevated
                          hover:border-hotech-accent/30
                          hover:bg-hotech-accent/10
                          transition-all duration-300
                        "
                      >
                        <SocialLinkIcon
                          {...(social.iconKey
                            ? { iconKey: social.iconKey }
                            : {})}
                          {...(social.fallbackIcon
                            ? { fallbackIcon: social.fallbackIcon }
                            : {})}
                          className="
                            w-5 h-5
                            text-hotech-text-subtle
                            group-hover:text-hotech-accent
                            transition-colors
                          "
                        />
                      </motion.a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Philosophy */}
              <div
                className="
                  p-6 lg:p-8
                  rounded-3xl
                  border border-hotech-accent/20
                  bg-hotech-surface
                  relative overflow-hidden
                "
              >
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-hotech-accent/10 blur-3xl" />

                <div className="relative">
                  <MessageSquare className="w-7 h-7 text-hotech-accent mb-5" />

                  <p className="text-lg font-semibold text-hotech-text leading-relaxed">
                    "{brand.belief}"
                  </p>

                  <p className="mt-4 text-sm text-hotech-text-muted leading-relaxed">
                    {brand.positioning}
                  </p>
                </div>
              </div>
            </motion.aside>

            {/* =====================================================
                FORM
            ===================================================== */}
            <div className="lg:col-span-3">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-hotech-text-muted">
                  {formMode === "conversational"
                    ? "Prefer a traditional form?"
                    : "Prefer guided questions?"}
                </p>
                <div
                  role="group"
                  aria-label="Contact form style"
                  className="inline-flex rounded-full border border-hotech-border bg-hotech-surface p-1"
                >
                  <button
                    type="button"
                    aria-pressed={formMode === "conversational"}
                    onClick={() => setFormMode("conversational")}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] ${
                      formMode === "conversational"
                        ? "bg-[var(--hotech-accent)] text-[#0b0f17]"
                        : "text-[var(--hotech-text-muted)] hover:text-[var(--hotech-text)]"
                    }`}
                  >
                    Guided
                  </button>
                  <button
                    type="button"
                    aria-pressed={formMode === "classic"}
                    onClick={() => setFormMode("classic")}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] ${
                      formMode === "classic"
                        ? "bg-[var(--hotech-accent)] text-[#0b0f17]"
                        : "text-[var(--hotech-text-muted)] hover:text-[var(--hotech-text)]"
                    }`}
                  >
                    Classic
                  </button>
                </div>
              </div>

              {/* Both forms stay mounted so switching modes preserves
                  each form's unfinished answers and submission state. */}
              <div hidden={formMode === "classic"}>
                <ConversationalForm />
              </div>
              <div hidden={formMode === "conversational"}>
                <ClassicContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PROCESS
      ========================================================= */}
      <section
        className="
          px-4 sm:px-6 lg:px-8
          py-20
          border-y border-hotech-border
          bg-hotech-surface/40
        "
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-12">
            <p className="text-sm font-medium text-hotech-accent mb-3">
              WHAT HAPPENS NEXT
            </p>

            <h2 className="text-3xl lg:text-4xl font-bold text-hotech-text">
              From problem to practical solution.
            </h2>

            <p className="mt-4 text-hotech-text-muted text-lg">
              No unnecessary complexity. We first understand the problem, then
              determine where technology can actually help.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                }}
                className="
                  relative p-6 rounded-2xl
                  border border-hotech-border
                  bg-hotech-surface
                  hover:border-hotech-accent/30
                  transition-all duration-300
                "
              >
                <span className="text-sm font-mono text-hotech-accent">
                  {step.number}
                </span>

                <h3 className="mt-5 text-lg font-semibold text-hotech-text">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm text-hotech-text-muted leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          BOTTOM CTA
      ========================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-5xl mx-auto">
          <div
            className="
              relative overflow-hidden
              p-8 sm:p-10 lg:p-14
              rounded-3xl
              border border-hotech-accent/20
              bg-hotech-surface
              text-center
            "
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-hotech-accent/10 blur-3xl" />

            <div className="relative">
              <Clock3 className="w-8 h-8 text-hotech-accent mx-auto mb-5" />

              <p className="text-sm font-medium tracking-wide text-hotech-accent mb-3">
                NOT READY TO FILL OUT THE FORM?
              </p>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-hotech-text">
                Start with a conversation.
              </h2>

              <p className="max-w-2xl mx-auto mt-4 text-hotech-text-muted leading-relaxed">
                That's okay. You don't need to have everything figured out. Tell
                us what you're trying to improve, automate, or build, and we'll
                help you work out the next step.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-7">
                <WhatsAppCTA message="Hi Hotech, I'd like to discuss a project. I'm not completely sure what solution I need yet.">
                  Chat on WhatsApp
                </WhatsAppCTA>

                <Link
                  to="/portfolio"
                  className="
    inline-flex items-center justify-center gap-2
    px-6 py-3
    rounded-xl
    border border-hotech-border
    bg-hotech-surface-elevated
    text-hotech-text-muted
    font-medium
    hover:border-hotech-accent/40
    hover:text-hotech-accent
    transition-all duration-300
  "
                >
                  Explore Our Work
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <p className="mt-5 text-xs text-hotech-text-subtle">
                Prefer to see what we build first? Explore our work.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
