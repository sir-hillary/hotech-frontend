import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.js";
import { AdminAuthProvider } from "./features/admin/auth/AdminAuthContext";
import "./index.css";
import "./studio.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Hotech root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AdminAuthProvider>
        <App />
      </AdminAuthProvider>
    </BrowserRouter>
  </StrictMode>,
);