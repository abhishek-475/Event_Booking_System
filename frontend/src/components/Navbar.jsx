import { useAuth } from "../auth.jsx";

export default function Navbar({ page, setPage }) {
    const { user, logout } = useAuth();

    const tabs = [
        ["events", "Events"],
        ["bookings", "My Bookings"],
    ];
    if (user.role === "admin") tabs.push(["admin", "Admin"]);

    return (
        <header className="sticky top-0 z-10 bg-gradient-to-r from-indigo-700 to-fuchsia-600 text-white shadow">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
                <h1 className="text-xl font-extrabold">TicketHub</h1>
                <nav className="flex gap-1">
                    {tabs.map(([key, label]) => (
                        <button
                            key={key}
                            onClick={() => setPage(key)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${page === key ? "bg-white/25" : "hover:bg-white/15"
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </nav>
                <div className="flex items-center gap-3 text-sm">
                    <span className="hidden sm:inline">Hi, {user.name}</span>
                    <button onClick={logout} className="rounded-lg bg-white/20 px-3 py-1.5 hover:bg-white/30">
                        Log out
                    </button>
                </div>
            </div>
        </header>
    );
}