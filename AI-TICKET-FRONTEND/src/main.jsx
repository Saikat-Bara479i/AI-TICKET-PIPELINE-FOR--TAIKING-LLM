import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./index.css";
import CheckAuth from "./components/check-auth.jsx";
import Navbar from "./components/navbar.jsx";
import Admin from "./pages/admin.jsx";
import Login from "./pages/login.jsx";
import SetupAdmin from "./pages/setup-admin.jsx";
import Signup from "./pages/signup.jsx";
import TicketDetailsPage from "./pages/ticket.jsx";
import Tickets from "./pages/tickets.jsx";

function ProtectedWithNavbar({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <CheckAuth protectedRoute={true}>
              <ProtectedWithNavbar>
                <Tickets />
              </ProtectedWithNavbar>
            </CheckAuth>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <CheckAuth protectedRoute={true}>
              <ProtectedWithNavbar>
                <TicketDetailsPage />
              </ProtectedWithNavbar>
            </CheckAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <CheckAuth protectedRoute={true}>
              <ProtectedWithNavbar>
                <Admin />
              </ProtectedWithNavbar>
            </CheckAuth>
          }
        />
        <Route
          path="/login"
          element={
            <CheckAuth protectedRoute={false}>
              <Login />
            </CheckAuth>
          }
        />
        <Route
          path="/signup"
          element={
            <CheckAuth protectedRoute={false}>
              <Signup />
            </CheckAuth>
          }
        />
        <Route
          path="/setup-admin"
          element={
            <CheckAuth protectedRoute={false}>
              <SetupAdmin />
            </CheckAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
