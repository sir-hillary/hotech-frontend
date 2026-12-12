import { ArrowRight, Home } from "lucide-react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[var(--hotech-bg)] px-4 py-24 text-[var(--hotech-text)] sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--hotech-accent)]">
          Error 404
        </p>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Page not found
        </h1>

        <p className="mx-auto mt-5 max-w-md leading-7 text-[var(--hotech-text-muted)]">
          The page you are looking for does not exist or may have moved.
          You can return to the homepage or get in touch about your project.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--hotech-accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--hotech-accent)]/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Back to Home
          </Link>

          <Link
            to="/contact"
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--hotech-border)] bg-[var(--hotech-surface)]/60 px-6 py-3 text-sm font-semibold text-[var(--hotech-text)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--hotech-accent)]/40 hover:text-[var(--hotech-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hotech-focus)]"
          >
            Contact Hotech
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
