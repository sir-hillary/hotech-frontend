export interface RouteMetadata {
  title: string;
  description: string;
  /** Path appended to the site origin for canonical/OG URLs. `null` = no canonical. */
  canonicalPath: string | null;
  robots: string;
}

const PUBLIC_ROBOT = "index, follow";
const PRIVATE_ROBOT = "noindex, nofollow";

export const publicRouteMetadata: Record<string, RouteMetadata> = {
  "/": {
    title: "Hotech Studio | Web Systems & Digital Solutions",
    description:
      "Hotech builds practical web systems that replace manual and repetitive workflows with simple, reliable digital solutions for businesses.",
    canonicalPath: "/",
    robots: PUBLIC_ROBOT,
  },
  "/about": {
    title: "About Hotech Studio | Practical Systems for Real Problems",
    description:
      "Hotech is an independent software studio in Nairobi. We start with the problem and build practical web systems that simplify how businesses work.",
    canonicalPath: "/about",
    robots: PUBLIC_ROBOT,
  },
  "/services": {
    title: "Services | Hotech Studio — Web Systems, Automation & APIs",
    description:
      "Hotech builds business web systems, workflow automation, dashboards, backend APIs and data systems that replace manual, repetitive work.",
    canonicalPath: "/services",
    robots: PUBLIC_ROBOT,
  },
  "/portfolio": {
    title: "Portfolio | Selected Work by Hotech Studio",
    description:
      "Selected web applications and business systems built by Hotech — dashboards, management systems, e-commerce and practical AI features.",
    canonicalPath: "/portfolio",
    robots: PUBLIC_ROBOT,
  },
  "/contact": {
    title: "Contact Hotech Studio | Start a Conversation",
    description:
      "Tell Hotech what is slowing your business down. Share the problem you want to solve and we will help you find a practical next step.",
    canonicalPath: "/contact",
    robots: PUBLIC_ROBOT,
  },
};

export const notFoundMetadata: RouteMetadata = {
  title: "Page Not Found | Hotech Studio",
  description:
    "The page you requested could not be found. Return to the Hotech Studio homepage or contact us about your project.",
  canonicalPath: null,
  robots: PRIVATE_ROBOT,
};

export const adminMetadata: RouteMetadata = {
  title: "Admin | Hotech Studio",
  description: "Hotech Studio admin workspace.",
  canonicalPath: null,
  robots: PRIVATE_ROBOT,
};

export const adminLoginMetadata: RouteMetadata = {
  title: "Admin Sign In | Hotech Studio",
  description: "Sign in to the Hotech Studio admin workspace.",
  canonicalPath: null,
  robots: PRIVATE_ROBOT,
};

export const resolveRouteMetadata = (pathname: string): RouteMetadata => {
  if (pathname === "/admin/login") {
    return adminLoginMetadata;
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return adminMetadata;
  }

  return publicRouteMetadata[pathname] ?? notFoundMetadata;
};
