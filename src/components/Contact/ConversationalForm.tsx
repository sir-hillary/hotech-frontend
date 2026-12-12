import {
  useEffect,
  useReducer,
  useRef,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import { ArrowLeft, ArrowRight, Send, X } from "lucide-react";

import { services } from "../../data/services";
import type { ContactFormData } from "../../types/contact";
import { useContactSubmission } from "../../hooks/useContactSubmission";
import ConfirmationReceipt from "./ConfirmationReceipt";

const STEP_COUNT = 4;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MESSAGE_MIN_HEIGHT_PX = 112;
const MESSAGE_MAX_HEIGHT_PX = 176;

type StepIndex = 0 | 1 | 2 | 3;
type FieldName = "name" | "topic" | "email" | "message";

interface Answers {
  name: string;
  topic: string;
  email: string;
  message: string;
}

interface ConversationState {
  step: StepIndex;
  direction: 1 | -1;
  answers: Answers;
  /** Validation messages shown only after an invalid advance attempt. */
  errors: Partial<Record<FieldName, string>>;
  /** Capture of the submitted lead reference for the success view. */
  submittedLeadId: string | null;
}

type ConversationAction =
  | { type: "SET_ANSWER"; field: FieldName; value: string }
  | { type: "ADVANCE" }
  | { type: "BACK" }
  | { type: "GO_TO_STEP"; step: StepIndex }
  | { type: "SUBMIT_INVALID"; field: FieldName; message: string }
  | { type: "SUBMIT_SUCCESS"; leadId: string | null }
  | { type: "RESET" };

const initialState: ConversationState = {
  step: 0,
  direction: 1,
  answers: { name: "", topic: "", email: "", message: "" },
  errors: {},
  submittedLeadId: null,
};

const FIELD_BY_STEP: readonly [FieldName, FieldName, FieldName, FieldName] = [
  "name",
  "topic",
  "email",
  "message",
];

const validateField = (
  field: FieldName,
  answers: Answers,
): string | null => {
  switch (field) {
    case "name": {
      const value = answers.name.trim();
      if (value.length < 2) {
        return "Please enter your name (at least 2 characters).";
      }
      if (value.length > 100) {
        return "Please keep your name under 100 characters.";
      }
      return null;
    }
    case "topic":
      return services.some((service) => service.id === answers.topic)
        ? null
        : "Please choose a topic so we can help with the right thing.";
    case "email":
      return EMAIL_PATTERN.test(answers.email.trim())
        ? null
        : "Please enter a valid email address.";
    case "message": {
      const value = answers.message.trim();
      if (value.length < 10) {
        return "Please tell us a little more (at least 10 characters).";
      }
      if (value.length > 2000) {
        return "Please keep your message under 2,000 characters.";
      }
      return null;
    }
  }
};

const reducer = (
  state: ConversationState,
  action: ConversationAction,
): ConversationState => {
  switch (action.type) {
    case "SET_ANSWER": {
      const answers = { ...state.answers, [action.field]: action.value };
      // Silent while typing: only re-validate (to clear) a field that
      // already showed an error from a previous advance attempt.
      let errors = state.errors;
      if (errors[action.field]) {
        const validationError = validateField(action.field, answers);
        errors = { ...errors };
        if (validationError) {
          errors[action.field] = validationError;
        } else {
          delete errors[action.field];
        }
      }
      return { ...state, answers, errors };
    }
    case "ADVANCE": {
      const field = FIELD_BY_STEP[state.step];
      const validationError = validateField(field, state.answers);
      if (validationError) {
        return { ...state, errors: { ...state.errors, [field]: validationError } };
      }
      if (state.step >= STEP_COUNT - 1) {
        return state;
      }
      const errors = { ...state.errors };
      delete errors[field];
      return {
        ...state,
        step: (state.step + 1) as StepIndex,
        direction: 1,
        errors,
      };
    }
    case "BACK":
      if (state.step === 0) {
        return state;
      }
      return {
        ...state,
        step: (state.step - 1) as StepIndex,
        direction: -1,
        errors: {},
      };
    case "GO_TO_STEP":
      if (action.step >= state.step) {
        return state;
      }
      return { ...state, step: action.step, direction: -1, errors: {} };
    case "SUBMIT_INVALID":
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.message },
      };
    case "SUBMIT_SUCCESS":
      return { ...state, submittedLeadId: action.leadId, errors: {} };
    case "RESET":
      return initialState;
  }
};

const STEP_LABELS = [
  "Your name",
  "Enquiry topic",
  "Email address",
  "Your message",
] as const;

const ConversationalForm = () => {
  const shouldReduceMotion = useReducedMotion();
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    isSubmitting,
    isSubmitted,
    error: submissionError,
    submit,
    resetStatus,
  } = useContactSubmission({ autoDismiss: false });

  const shakeControls = useAnimationControls();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const topicRefs = useRef<Array<HTMLInputElement | null>>([]);
  const previousStepRef = useRef<StepIndex>(0);

  const { step, direction, answers, errors } = state;
  const activeField = FIELD_BY_STEP[step];
  const activeError = errors[activeField];
  const isLastStep = step === STEP_COUNT - 1;

  const focusActiveField = () => {
    const focusTarget =
      step === 0
        ? nameInputRef.current
        : step === 1
          ? (topicRefs.current.find((input) => input?.checked) ??
            topicRefs.current[0])
          : step === 2
            ? emailInputRef.current
            : messageRef.current;
    focusTarget?.focus();
  };

  // Move focus to the new step's field once its entrance has settled.
  useEffect(() => {
    if (previousStepRef.current === step) {
      return;
    }
    previousStepRef.current = step;
    const timer = window.setTimeout(
      focusActiveField,
      shouldReduceMotion ? 0 : 420,
    );
    return () => window.clearTimeout(timer);
    // focusActiveField reads the current step; re-run only on step change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, shouldReduceMotion]);

  // Auto-grow the message textarea between min/max heights.
  useEffect(() => {
    const textarea = messageRef.current;
    if (!textarea) {
      return;
    }
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(
      Math.max(textarea.scrollHeight, MESSAGE_MIN_HEIGHT_PX),
      MESSAGE_MAX_HEIGHT_PX,
    )}px`;
  }, [answers.message, step]);

  const triggerShake = () => {
    if (!shouldReduceMotion) {
      void shakeControls.start({
        x: [0, -10, 10, -6, 6, 0],
        transition: { duration: 0.4 },
      });
    }
  };

  const tryAdvance = () => {
    const validationError = validateField(activeField, answers);
    if (validationError) {
      dispatch({ type: "ADVANCE" });
      triggerShake();
      window.setTimeout(() => focusActiveField(), 0);
      return;
    }
    dispatch({ type: "ADVANCE" });
  };

  const handleSubmitMessage = async () => {
    const validationError = validateField("message", answers);
    if (validationError) {
      dispatch({
        type: "SUBMIT_INVALID",
        field: "message",
        message: validationError,
      });
      triggerShake();
      messageRef.current?.focus();
      return;
    }

    const data: ContactFormData = {
      name: answers.name.trim(),
      email: answers.email.trim(),
      company: "",
      service: answers.topic,
      message: answers.message.trim(),
      subject: answers.topic || "Website Project Inquiry",
      phone: "",
      budget: "",
    };

    const result = await submit(data);
    if (result?.success) {
      dispatch({ type: "SUBMIT_SUCCESS", leadId: result.leadId ?? null });
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLastStep) {
      void handleSubmitMessage();
    } else {
      tryAdvance();
    }
  };

  const handleMessageKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void handleSubmitMessage();
    }
  };

  const resetConversation = () => {
    resetStatus();
    dispatch({ type: "RESET" });
    window.setTimeout(() => nameInputRef.current?.focus(), 50);
  };

  const summaryValue = (field: FieldName): string => {
    if (field === "topic") {
      return (
        services.find((service) => service.id === answers.topic)?.title ??
        answers.topic
      );
    }
    return answers[field].trim();
  };

  const completedSteps = FIELD_BY_STEP.map((field, index) => ({
    index: index as StepIndex,
    label: STEP_LABELS[index as StepIndex],
    field,
  })).filter(
    (item) =>
      item.index < step && summaryValue(item.field).length > 0,
  );

  const slideVariants = {
    enter: (customDirection: number) => ({
      x: shouldReduceMotion ? 0 : customDirection >= 0 ? 48 : -48,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (customDirection: number) => ({
      x: shouldReduceMotion ? 0 : customDirection >= 0 ? -48 : 48,
      opacity: 0,
    }),
  };

  const springTransition = { type: "spring" as const, stiffness: 380, damping: 32 };

  const inputClassName =
    "w-full rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-bg)] px-4 py-3.5 text-[var(--hotech-text)] placeholder:text-[var(--hotech-text-subtle)] outline-none transition-all duration-300 focus:border-[var(--hotech-focus)] focus:ring-2 focus:ring-[var(--hotech-focus)]/15";

  const errorId = `conversational-${activeField}-error`;

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="lg:col-span-3"
      >
        <div className="rounded-3xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/70 p-6 shadow-sm backdrop-blur-xl transition-colors duration-300 sm:p-8 lg:p-10">
          <ConfirmationReceipt
            name={answers.name}
            topicLabel={
              services.find((service) => service.id === answers.topic)
                ?.title ?? answers.topic
            }
            email={answers.email.trim()}
            leadId={state.submittedLeadId}
            onReset={resetConversation}
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="lg:col-span-3"
    >
      <div className="rounded-3xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/70 p-6 shadow-sm backdrop-blur-xl transition-colors duration-300 sm:p-8 lg:p-10">
        <div className="mb-6">
          <p className="mb-2 text-sm font-medium text-[var(--hotech-accent)]">
            START A PROJECT
          </p>
          <h2 className="text-2xl font-bold text-[var(--hotech-text)] lg:text-3xl">
            Tell us what you are trying to solve.
          </h2>
          <p className="mt-2 text-sm text-[var(--hotech-text-muted)]" aria-hidden="true">
            Step {step + 1} of {STEP_COUNT}: {STEP_LABELS[step]}
          </p>
        </div>

        {completedSteps.length > 0 && (
          <ul
            aria-label="Your answers so far"
            className="mb-6 flex flex-wrap gap-2"
          >
            {completedSteps.map((item) => (
              <li key={item.field}>
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: "GO_TO_STEP", step: item.index })
                  }
                  aria-label={`Edit ${item.label}: ${summaryValue(item.field)}`}
                  className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-[var(--hotech-accent)]/30 bg-[var(--hotech-accent)]/10 px-3.5 py-2 text-sm text-[var(--hotech-text)] transition-colors hover:bg-[var(--hotech-accent)]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
                >
                  <span className="shrink-0 font-medium text-[var(--hotech-text-muted)]">
                    {item.label}:
                  </span>
                  <span className="truncate">{summaryValue(item.field)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleFormSubmit} noValidate>
          <motion.div animate={shakeControls}>
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={springTransition}
              >
                {step === 0 && (
                  <div>
                    <label
                      htmlFor="conversational-name"
                      className="mb-3 block text-lg font-semibold text-[var(--hotech-text)]"
                    >
                      What should we call you?
                    </label>
                    <input
                      ref={nameInputRef}
                      id="conversational-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={answers.name}
                      onChange={(event) =>
                        dispatch({
                          type: "SET_ANSWER",
                          field: "name",
                          value: event.target.value,
                        })
                      }
                      placeholder="Your name"
                      aria-invalid={Boolean(activeError)}
                      aria-describedby={activeError ? errorId : undefined}
                      className={inputClassName}
                    />
                  </div>
                )}

                {step === 1 && (
                  <fieldset>
                    <legend className="mb-3 text-lg font-semibold text-[var(--hotech-text)]">
                      What can we help with?
                    </legend>
                    <div className="flex flex-wrap gap-2.5">
                      {services.map((service, index) => (
                        <label
                          key={service.id}
                          className="cursor-pointer"
                        >
                          <input
                            ref={(element) => {
                              topicRefs.current[index] = element;
                            }}
                            type="radio"
                            name="topic"
                            value={service.id}
                            checked={answers.topic === service.id}
                            onChange={() =>
                              dispatch({
                                type: "SET_ANSWER",
                                field: "topic",
                                value: service.id,
                              })
                            }
                            aria-describedby={
                              activeError ? errorId : undefined
                            }
                            className="peer sr-only"
                          />
                          <span className="inline-flex min-h-11 items-center rounded-full border border-[var(--hotech-border)] bg-[var(--hotech-bg)] px-4 py-2.5 text-sm font-medium text-[var(--hotech-text)] transition-all duration-200 hover:border-[var(--hotech-accent)]/50 peer-checked:border-[var(--hotech-accent)] peer-checked:bg-[var(--hotech-accent)] peer-checked:font-semibold peer-checked:text-[#0b0f17] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--hotech-focus)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--hotech-surface)]">
                            {service.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <div>
                    <label
                      htmlFor="conversational-email"
                      className="mb-3 block text-lg font-semibold text-[var(--hotech-text)]"
                    >
                      How can we reach you by email?
                    </label>
                    <input
                      ref={emailInputRef}
                      id="conversational-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={answers.email}
                      onChange={(event) =>
                        dispatch({
                          type: "SET_ANSWER",
                          field: "email",
                          value: event.target.value,
                        })
                      }
                      placeholder="you@company.com"
                      aria-invalid={Boolean(activeError)}
                      aria-describedby={activeError ? errorId : undefined}
                      className={inputClassName}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <label
                      htmlFor="conversational-message"
                      className="mb-3 block text-lg font-semibold text-[var(--hotech-text)]"
                    >
                      What are you trying to achieve?
                    </label>
                    <textarea
                      ref={messageRef}
                      id="conversational-message"
                      name="message"
                      value={answers.message}
                      onChange={(event) =>
                        dispatch({
                          type: "SET_ANSWER",
                          field: "message",
                          value: event.target.value,
                        })
                      }
                      onKeyDown={handleMessageKeyDown}
                      placeholder="Tell us what you are currently doing, what is slowing you down, or what you would like to build..."
                      rows={4}
                      style={{ minHeight: MESSAGE_MIN_HEIGHT_PX }}
                      aria-invalid={Boolean(activeError)}
                      aria-describedby={
                        activeError
                          ? `${errorId} conversational-message-hint`
                          : "conversational-message-hint"
                      }
                      className={`${inputClassName} resize-none overflow-y-auto`}
                    />
                    <p
                      id="conversational-message-hint"
                      className="mt-2 text-xs text-[var(--hotech-text-subtle)]"
                    >
                      Press Ctrl+Enter to send. Enter starts a new line.
                    </p>
                  </div>
                )}

                {activeError && (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-3 text-sm font-medium text-red-500"
                  >
                    {activeError}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {submissionError && (
            <div
              role="alert"
              className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
            >
              <p>{submissionError}</p>
              <button
                type="button"
                onClick={resetStatus}
                aria-label="Dismiss message"
                className="shrink-0 rounded-md p-1 transition-colors hover:bg-red-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => dispatch({ type: "BACK" })}
                disabled={isSubmitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--hotech-text-muted)] transition-colors hover:text-[var(--hotech-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] disabled:opacity-60"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span aria-hidden="true" className="hidden sm:block" />
            )}

            {isLastStep ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-xl bg-[var(--hotech-accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f17] shadow-lg shadow-[var(--hotech-accent)]/20 transition-all duration-200 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hotech-surface)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0b0f17] border-t-transparent" aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Inquiry
                    <Send aria-hidden="true" className="h-4 w-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--hotech-accent)] px-6 py-3.5 text-sm font-semibold text-[#0b0f17] shadow-lg shadow-[var(--hotech-accent)]/20 transition-all duration-200 hover:shadow-xl hover:shadow-[var(--hotech-accent)]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hotech-surface)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                Continue
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-[var(--hotech-text-subtle)]">
            Your information is only used to respond to your inquiry.
          </p>
        </form>
      </div>
    </motion.div>
  );
};

export default ConversationalForm;
