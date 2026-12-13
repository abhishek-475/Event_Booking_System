import { useState } from "react";
import { useAuth } from "../auth.jsx";

export default function AuthPage() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            if (mode === "login") await login(form.email, form.password);
            else await register(form.name, form.email, form.password);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-700 to-fuchsia-500 p-4">
            <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-2xl">
                <h1 className="text-center text-2xl font-extrabold text-slate-800">
                    TicketHub
                </h1>
                <p className="text-center text-sm text-slate-500">
                    {mode === "login" ? "Welcome back" : "Create your account"}
                </p>

                {error && (
                    <div role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                        {error}
                    </div>
                )}

                {mode === "register" && (
                    <input className={input} placeholder="Full name" value={form.name} onChange={set("name")} required />
                )}
                <input className={input} type="email" placeholder="Email" value={form.email} onChange={set("email")} required />
                <input className={input} type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set("password")} required />

                <button disabled={busy} className="w-full rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                    {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
                </button>

                <p className="text-center text-sm text-slate-500">
                    {mode === "login" ? "New here? " : "Already registered? "}
                    <button type="button" className="font-semibold text-indigo-600" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
                        {mode === "login" ? "Create an account" : "Log in"}
                    </button>
                </p>
            </form>
        </div>
    );
}