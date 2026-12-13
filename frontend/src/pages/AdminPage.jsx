import { useEffect, useState } from "react";
import { api } from "../api";
import { money, when } from "../format";

const blank = {
    code: "",
    name: "",
    venue: "",
    category: "concert",
    startsAt: "",
    price: "",
    seatsAvailable: "",
};

// Turns an ISO date into the value a datetime-local input expects.
const toLocalInput = (iso) => {
    const d = new Date(iso);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};

export default function AdminPage() {
    const [events, setEvents] = useState([]);
    const [form, setForm] = useState(blank);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const load = async () => {
        try {
            const list = await api.events();
            setEvents(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        load();
    }, []);

    async function save(e) {
        e.preventDefault();
        setError("");
        setSuccess("");
        const body = {
            code: form.code,
            name: form.name,
            venue: form.venue,
            category: form.category,
            startsAt: new Date(form.startsAt).toISOString(),
            price: Number(form.price),
            seatsAvailable: Number(form.seatsAvailable),
        };
        try {
            if (editingId) await api.updateEvent(editingId, body);
            else await api.createEvent(body);
            setSuccess(editingId ? "Event updated" : "Event created");
            setForm(blank);
            setEditingId(null);
            load();
        } catch (err) {
            setError(err.message);
        }
    }

    function edit(ev) {
        setEditingId(ev.id);
        setForm({
            code: ev.code,
            name: ev.name,
            venue: ev.venue,
            category: ev.category,
            startsAt: toLocalInput(ev.startsAt),
            price: ev.price,
            seatsAvailable: ev.seatsAvailable,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function remove(ev) {
        if (!window.confirm(`Delete "${ev.name}"? Its bookings will be removed too.`)) return;
        setError("");
        setSuccess("");
        try {
            await api.deleteEvent(ev.id);
            setSuccess("Event deleted");
            load();
        } catch (err) {
            setError(err.message);
        }
    }

    async function addSeats(ev) {
        const input = window.prompt(`How many seats to add to "${ev.name}"?`, "10");
        if (input === null) return;
        setError("");
        setSuccess("");
        try {
            await api.addSeats(ev.id, Number(input));
            setSuccess("Seats added");
            load();
        } catch (err) {
            setError(err.message);
        }
    }

    const box = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
    const small = "rounded-lg border border-slate-300 px-2 py-1 text-sm";

    return (
        <>
            <h2 className="mb-4 text-2xl font-extrabold text-slate-800">Manage events</h2>

            {error && <div role="alert" className="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</div>}
            {success && <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{success}</div>}

            <form onSubmit={save} className="mb-8 grid gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-3">
                <h3 className="font-bold sm:col-span-2 lg:col-span-3">
                    {editingId ? "Edit event" : "Add a new event"}
                </h3>
                <input className={box} placeholder="Event code (unique)" value={form.code} onChange={set("code")} required />
                <input className={box} placeholder="Name" value={form.name} onChange={set("name")} required />
                <input className={box} placeholder="Venue" value={form.venue} onChange={set("venue")} required />
                <select className={box} value={form.category} onChange={set("category")}>
                    <option value="concert">concert</option>
                    <option value="conference">conference</option>
                    <option value="sports">sports</option>
                    <option value="theatre">theatre</option>
                </select>
                <input className={box} type="datetime-local" value={form.startsAt} onChange={set("startsAt")} required />
                <input className={box} type="number" min="0" placeholder="Ticket price" value={form.price} onChange={set("price")} required />
                <input className={box} type="number" min="0" placeholder="Seats available" value={form.seatsAvailable} onChange={set("seatsAvailable")} required />
                <div className="flex gap-2 sm:col-span-2">
                    <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
                        {editingId ? "Save changes" : "Create event"}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                            onClick={() => {
                                setEditingId(null);
                                setForm(blank);
                            }}
                        >
                            Cancel edit
                        </button>
                    )}
                </div>
            </form>

            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-4 py-3">Code</th>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">When</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Seats</th>
                            <th className="px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((ev) => (
                            <tr key={ev.id} className="border-t border-slate-100">
                                <td className="px-4 py-3 font-mono text-xs">{ev.code}</td>
                                <td className="px-4 py-3 font-medium">{ev.name}</td>
                                <td className="px-4 py-3">{when(ev.startsAt)}</td>
                                <td className="px-4 py-3">{money(ev.price)}</td>
                                <td className="px-4 py-3">{ev.seatsAvailable}</td>
                                <td className="space-x-2 whitespace-nowrap px-4 py-3">
                                    <button className={small} onClick={() => edit(ev)}>Edit</button>
                                    <button className={small} onClick={() => addSeats(ev)}>+ Seats</button>
                                    <button className="rounded-lg bg-rose-600 px-2 py-1 text-sm text-white" onClick={() => remove(ev)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        {events.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                                    No upcoming events yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}