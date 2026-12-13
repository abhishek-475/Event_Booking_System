import { useEffect, useState } from "react";
import { api } from "../api";
import { money, when } from "../format";

export default function BookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async () => {
        try {
            const list = await api.myBookings();
            setBookings(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    async function cancel(id) {
        if (!window.confirm("Cancel this booking?")) return;
        setError("");
        try {
            await api.cancel(id);
            await load();
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p className="text-center text-slate-500">Loading...</p>;

    return (
        <>
            <h2 className="mb-4 text-2xl font-extrabold text-slate-800">My Bookings</h2>

            {error && (
                <div role="alert" className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {bookings.length === 0 ? (
                <p className="rounded-2xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200">
                    You have no bookings yet.
                </p>
            ) : (
                <div className="space-y-3">
                    {bookings.map((b) => (
                        <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                            <div>
                                <div className="font-bold text-slate-800">{b.event.name}</div>
                                <div className="text-sm text-slate-500">
                                    {b.event.venue} - {when(b.event.startsAt)}
                                </div>
                                <div className="text-sm text-slate-500">
                                    {b.tickets} ticket(s) - {money(b.totalPrice)} - booked {when(b.bookedAt)}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${b.status === "confirmed"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-slate-200 text-slate-600"
                                        }`}
                                >
                                    {b.status}
                                </span>
                                {b.canCancel && (
                                    <button
                                        onClick={() => cancel(b.id)}
                                        className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}