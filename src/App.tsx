import ScrollToTop from "./components/common/ScrollToTop";
import Navbar from "./components/navbar/Navbar";
import {
  Outlet,
  Route,
  Routes,
  useLocation,
  type Location,
} from "react-router-dom";
import Home from "./pages/Home";
import Footer from "./components/Footer/Footer";
import About from "./pages/About";
import Services from "./components/Services/Services.js"
import Contact from "./pages/Contact.js";
import Projects from "./pages/Project.js";
import AdminHome from "./features/admin/pages/AdminHome";
import AdminLogin from "./features/admin/pages/AdminLogin";
import AdminLayout from "./features/admin/layouts/AdminLayout";
import RequireAdmin from "./features/admin/auth/RequireAdmin";
import LeadsPage from "./features/admin/pages/LeadsPage";
import LeadDetailsPage from "./features/admin/pages/LeadDetailsPage";
import SocialLinksSettingsPage from "./features/admin/pages/SocialLinksSettingsPage";
import GitHubPortfolioPage from "./features/admin/pages/GitHubPortfolioPage";
import StudioProjects from "./features/admin/pages/StudioProjects";
import NotFound from "./pages/NotFound";
import { useRouteMetadata } from "./hooks/useRouteMetadata";

const App = () => {
  useRouteMetadata();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const routeState =
    typeof location.state === "object" && location.state !== null
      ? (location.state as Record<string, unknown>)
      : {};
  const backgroundLocation = isRouterLocation(routeState.backgroundLocation)
    ? routeState.backgroundLocation
    : undefined;

  const routeContent = (
    <>
      <Routes location={backgroundLocation ?? location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/portfolio" element={<Projects />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout>
                  <Outlet />
                </AdminLayout>
              </RequireAdmin>
            }
          >
            <Route index element={<AdminHome />} />
            <Route path="leads" element={<LeadsPage />} />
            <Route path="leads/:leadId" element={<LeadDetailsPage />} />
            <Route path="settings" element={<SocialLinksSettingsPage />} />
            <Route path="projects" element={<StudioProjects />} />
            <Route path="github" element={<GitHubPortfolioPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        {backgroundLocation && (
          <Routes>
            <Route
              path="/admin/leads/:leadId"
              element={
                <RequireAdmin>
                  <LeadDetailsPage />
                </RequireAdmin>
              }
            />
          </Routes>
        )}
    </>
  );

  return (
    <>
      {!isAdminRoute && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--hotech-surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--hotech-text)] focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[var(--hotech-focus)]"
        >
          Skip to main content
        </a>
      )}

      <div hidden={isAdminRoute}>
        <Navbar />
      </div>

      <ScrollToTop />

      {isAdminRoute ? (
        routeContent
      ) : (
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {routeContent}
        </main>
      )}

      <div hidden={isAdminRoute}>
        <Footer />
      </div>
    </>
  );
};

const isRouterLocation = (value: unknown): value is Location =>
  typeof value === "object" &&
  value !== null &&
  "pathname" in value &&
  typeof value.pathname === "string" &&
  "key" in value &&
  typeof value.key === "string";

export default App;