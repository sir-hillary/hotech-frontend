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

const App = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const routeState =
    typeof location.state === "object" && location.state !== null
      ? (location.state as Record<string, unknown>)
      : {};
  const backgroundLocation = isRouterLocation(routeState.backgroundLocation)
    ? routeState.backgroundLocation
    : undefined;

  return (
    <>
      <header className={isAdminRoute ? "hidden" : undefined}>
        <Navbar />
      </header>

      <ScrollToTop />

      <main>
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
            <Route path="github" element={<GitHubPortfolioPage />} />
          </Route>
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
      </main>

      <footer className={isAdminRoute ? "hidden" : undefined}>
        <Footer />
      </footer>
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