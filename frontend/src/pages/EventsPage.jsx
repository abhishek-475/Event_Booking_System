import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import BookModal from "../components/BookModal.jsx";
import EventCard from "../components/EventCard.jsx";

const empty = {
    name: "",
    venue: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    from: "",
    to: "",
};

export default function EventsPage() {
    const [filters, setFilters] = useState(empty);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [booking, setBooking] = useState(null);

    const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

    const load = useCallback(async (f) => {
        setLoading(true);
        setError("");
        try {
            const params = new URLSearchParams();
            Object.entries(f).forEach(([key, value]) => {
                if (!value) return;
                const isDate = key === "from" || key === "to";
                params.set(key, isDate ? new Date(value).toISOString() : value);
            });
            const list = await api.events(params.toString());
            setEvents(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load(empty);
    }, [load]);

    const box = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

    return (
        <>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    load(filters);
                }}
                className="mb-8 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4"
            >
                <input className={box} placeholder="Search by name" value={filters.name} onChange={set("name")} />
                <input className={box} placeholder="Venue" value={filters.venue} onChange={set("venue")} />
                <select className={box} value={filters.category} onChange={set("category")}>
                    <option value="">All categories</option>
                    <option value="concert">Concert</option>
                    <option value="conference">Conference</option>
                    <option value="sports">Sports</option>
                    <option value="theatre">Theatre</option>
                </select>
                <div className="flex gap-2">
                    <input className={box} type="number" min="0" placeholder="Min price" value={filters.minPrice} onChange={set("minPrice")} />
                    <input className={box} type="number" min="0" placeholder="Max price" value={filters.maxPrice} onChange={set("maxPrice")} />
                </div>
                <label className="text-xs text-slate-500">
                    From
                    <input className={box} type="datetime-local" value={filters.from} onChange={set("from")} />
                </label>
                <label className="text-xs text-slate-500">
                    To
                    <input className={box} type="datetime-local" value={filters.to} onChange={set("to")} />
                </label>
                <div className="flex items-end gap-2 lg:col-span-2">
                    <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
                        Search
                    </button>
                    <button
                        type="button"
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                        onClick={() => {
                            setFilters(empty);
                            load(empty);
                        }}
                    >
                        Clear
                    </button>
                </div>
            </form>

            {error && <div role="alert" className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</div>}
            {success && <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{success}</div>}

            {loading ? (
                <p className="text-center text-slate-500">Loading events...</p>
            ) : events.length === 0 ? (
                <p className="rounded-2xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200">
                    No upcoming events match your search.
                </p>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((ev) => (
                        <EventCard key={ev.id} event={ev} onBook={setBooking} />
                    ))}
                </div>
            )}

            {booking && (
                <BookModal
                    event={booking}
                    onClose={() => setBooking(null)}
                    onBooked={(message) => {
                        setBooking(null);
                        setSuccess(message);
                        load(filters);
                    }}
                />
            )}
        </>
    );
}