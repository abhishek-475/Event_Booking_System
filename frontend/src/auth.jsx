import { createContext, useContext, useState } from "react";
import { api, setToken } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() =>
        JSON.parse(localStorage.getItem("user") || "null")
    );

    const login = async (email, password) => {
        const data = await api.login({ email, password });
        setToken(data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
    };

    const register = async (name, email, password) => {
        await api.register({ name, email, password });
        await login(email, password);
    };

    const logout = () => {
        setToken(null);
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}