import { useCallback, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "../lib/api";
import { AuthContext } from "./auth-context";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [memuat, setMemuat] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get("/auth/me")
      .then(setUser)
      .catch(() => tokenStore.hapus())
      .finally(() => setMemuat(false));
  }, []);

  useEffect(() => {
    const keluar = () => setUser(null);
    window.addEventListener("auth:logout", keluar);
    return () => window.removeEventListener("auth:logout", keluar);
  }, []);

  const simpanSesi = useCallback(({ accessToken, user: dataUser }) => {
    tokenStore.set(accessToken);
    setUser(dataUser);
    return dataUser;
  }, []);

  const login = useCallback(
    async (email, password) => simpanSesi(await api.post("/auth/login", { email, password })),
    [simpanSesi],
  );

  const register = useCallback(async (data) => simpanSesi(await api.post("/auth/register", data)), [simpanSesi]);

  const logout = useCallback(() => {
    tokenStore.hapus();
    setUser(null);
  }, []);

  const ubahProfil = useCallback(async (data) => {
    const diperbarui = await api.patch("/users/me", data);
    setUser(diperbarui);
    return diperbarui;
  }, []);

  const nilai = useMemo(
    () => ({ user, memuat, login, register, logout, ubahProfil }),
    [user, memuat, login, register, logout, ubahProfil],
  );

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
