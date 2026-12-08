import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(
    JSON.parse(localStorage.getItem("customer")) || null
  );

  const [token, setToken] = useState(
    localStorage.getItem("token") || null
  );

  const login = (data) => {
    setCustomer(data.customer);
    setToken(data.token);

    localStorage.setItem("customer", JSON.stringify(data.customer));
    localStorage.setItem("token", data.token);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);

    localStorage.removeItem("customer");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        role: customer?.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}