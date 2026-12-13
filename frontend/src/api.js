// Keeps the JWT and adds it to every request.
let token = localStorage.getItem("token");

export function setToken(value) {
    token = value;
    if (value) localStorage.setItem("token", value);
    else localStorage.removeItem("token");
}

async function request(method, url, body) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    return data;
}

export const api = {
    register: (body) => request("POST", "/api/auth/register", body),
    login: (body) => request("POST", "/api/auth/login", body),
};