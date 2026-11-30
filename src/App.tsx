import ScrollToTop from "./components/common/ScrollToTop";
import Navbar from "./components/navbar/Navbar";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Footer from "./components/Footer/Footer";
import About from "./pages/About";
import Services from "./components/Services/Services.js"
import Contact from "./pages/Contact.js";
import Projects from "./pages/Project.js";
import AdminHome from "./pages/AdminHome";
import AdminLogin from "./pages/AdminLogin";
import RequireAdmin from "./components/admin/RequireAdmin";

const App = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      <header className={isAdminRoute ? "hidden" : undefined}>
        <Navbar />
      </header>

      <ScrollToTop />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/portfolio" element={<Projects />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              <RequireAdmin>
                <AdminHome />
              </RequireAdmin>
            }
          />
        </Routes>
      </main>

      <footer className={isAdminRoute ? "hidden" : undefined}>
        <Footer />
      </footer>
    </>
  );
};

export default App;