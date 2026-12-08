
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(
    JSON.parse(localStorage.getItem("customer")) || null
  );

  const [token, setToken] = useState(
    localStorage.getItem("token") || null
  );

  const [role, setRole] = useState(
    localStorage.getItem("role") || null
  );

  const login = (data) => {
    setCustomer(data.customer);
    setToken(data.token);
    setRole(data.customer.role);

    localStorage.setItem("customer", JSON.stringify(data.customer));
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.customer.role);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);

    localStorage.removeItem("customer");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
