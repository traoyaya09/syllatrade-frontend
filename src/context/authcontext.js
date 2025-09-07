import React, { createContext, useEffect, useState } from "react";
import { useDispatch } from "react-redux";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // <-- NEW

  useEffect(() => {
    const savedUser = localStorage.getItem("userInfo");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      dispatch({
        type: "auth/loginSuccess",
        payload: { token: savedToken, user: JSON.parse(savedUser) },
      });
    }

    setLoading(false); // <-- signal that AuthContext finished loading
  }, [dispatch]);

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("userInfo", JSON.stringify(userData));
    localStorage.setItem("token", jwtToken);

    dispatch({
      type: "auth/loginSuccess",
      payload: { token: jwtToken, user: userData },
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("userInfo");
    localStorage.removeItem("token");
    dispatch({ type: "auth/logout" });
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
