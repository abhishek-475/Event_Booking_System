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

    let data;
    try {
        data = await res.json();
    } catch {
        throw new Error("The server did not return JSON. Is the backend running?");
    }

    if (res.status === 401 && token) {
        // The saved login is no longer valid, so sign out and show the login page.
        setToken(null);
        localStorage.removeItem("user");
        window.location.reload();
    }
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    return data;
}

export const api = {
    register: (body) => request("POST", "/api/auth/register", body),
    login: (body) => request("POST", "/api/auth/login", body),
    events: (query = "") => request("GET", `/api/events/search?${query}`),
    createEvent: (body) => request("POST", "/api/events", body),
    updateEvent: (id, body) => request("PUT", `/api/events/${id}`, body),
    deleteEvent: (id) => request("DELETE", `/api/events/${id}`),
    addSeats: (id, seats) => request("POST", `/api/events/${id}/add-seats`, { seats }),
    book: (id, tickets) => request("POST", `/api/events/${id}/book`, { tickets }),
    myBookings: () => request("GET", "/api/bookings/me"),
    cancel: (id) => request("POST", `/api/bookings/${id}/cancel`),
};