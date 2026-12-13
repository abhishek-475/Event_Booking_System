import { useState } from "react";
import { api } from "../api";
import { money } from "../format";

export default function BookModal({ event, onClose, onBooked }) {
    const [tickets, setTickets] = useState(1);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function confirm() {
        setError("");
        setBusy(true);
        try {
            await api.book(event.id, Number(tickets));
            onBooked(`Booked ${tickets} ticket(s) for ${event.name}!`);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-lg font-bold">Book tickets</h2>
                <p className="text-sm text-slate-500">{event.name}</p>

                {error && (
                    <div role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                        {error}
                    </div>
                )}

                <label className="mt-4 block text-sm font-medium">
                    Number of tickets (max {event.seatsAvailable})
                </label>
                <input
                    type="number"
                    min="1"
                    max={event.seatsAvailable}
                    value={tickets}
                    onChange={(e) => setTickets(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <p className="mt-3 text-sm">
                    Total: <strong>{money(event.price * (Number(tickets) || 0))}</strong>
                </p>

                <div className="mt-5 flex justify-end gap-2">
                    <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                        Cancel
                    </button>
                    <button onClick={confirm} disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {busy ? "Booking..." : "Confirm"}
                    </button>
                </div>
            </div>
        </div>
    );
}