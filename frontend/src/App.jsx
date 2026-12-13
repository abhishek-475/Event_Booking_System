import { useState } from "react";
import { useAuth } from "./auth.jsx";
import Navbar from "./components/Navbar.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import EventsPage from "./pages/EventsPage.jsx";

export default function App() {
  const { user } = useAuth();
  const [page, setPage] = useState("events");

  if (!user) return <AuthPage />;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar page={page} setPage={setPage} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {page === "events" && <EventsPage />}
        {page !== "events" && (
          <p className="text-slate-500">This page is coming next.</p>
        )}
      </main>
    </div>
  );
}