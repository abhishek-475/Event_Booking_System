import { money, when } from "../format";

export default function EventCard({ event, onBook }) {
    const started = new Date(event.startsAt) <= new Date();
    const soldOut = event.seatsAvailable === 0;
    const label = started ? "Started" : soldOut ? "Sold out" : "Book";

    return (
        <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:shadow-md">
            <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                    {event.category}
                </span>
                <span className="text-xs text-slate-400">{event.code}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800">{event.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
            <p className="text-sm text-slate-500">{when(event.startsAt)}</p>
            <div className="mt-4 flex items-end justify-between">
                <div>
                    <div className="text-xl font-extrabold text-indigo-600">
                        {money(event.price)}
                    </div>
                    <div className="text-xs text-slate-500">
                        {soldOut ? "Sold out" : `${event.seatsAvailable} seats left`}
                    </div>
                </div>
                <button
                    disabled={started || soldOut}
                    onClick={() => onBook(event)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {label}
                </button>
            </div>
        </article>
    );
}