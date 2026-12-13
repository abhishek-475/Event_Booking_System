import { useState } from "react";
import { useAuth } from "./auth.jsx";
import Navbar from "./components/Navbar.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import EventsPage from "./pages/EventsPage.jsx";
import BookingsPage from "./pages/BookingsPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

export default function App() {
  const { user } = useAuth();
  const [page, setPage] = useState("events");

  if (!user) return <AuthPage />;

  // Only admins can open the admin page.
  const current = page === "admin" && user.role !== "admin" ? "events" : page;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar page={current} setPage={setPage} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {current === "events" && <EventsPage />}
        {current === "bookings" && <BookingsPage />}
        {current === "admin" && <AdminPage />}
      </main>
    </div>
  );
}