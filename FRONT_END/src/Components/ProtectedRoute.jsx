import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Spinner from "./Atoms/Spinner";

export const ProtectedRoute = () => {
  const { user, memuat } = useAuth();
  const location = useLocation();

  if (memuat) return <Spinner teks="Memeriksa sesi..." />;
  if (!user) return <Navigate to="/login" replace state={{ dari: location.pathname }} />;
  return <Outlet />;
};

export const GuestRoute = () => {
  const { user, memuat } = useAuth();
  if (memuat) return <Spinner teks="Memeriksa sesi..." />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};
