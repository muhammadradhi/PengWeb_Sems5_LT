import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";
import { GuestRoute, ProtectedRoute } from "./Components/ProtectedRoute";
import Spinner from "./Components/Atoms/Spinner";

const LandingPage = lazy(() => import("./Pages/LandingPage"));
const LoginPage = lazy(() => import("./Pages/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/RegisterPage"));
const Dashboard = lazy(() => import("./Pages/DashboardPage"));
const Pesanan = lazy(() => import("./Pages/Pesanan"));
const Menu = lazy(() => import("./Pages/Menu"));
const Riwayat = lazy(() => import("./Pages/Riwayat"));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Spinner teks="Memuat halaman..." />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/pesanan" element={<Pesanan />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/riwayat-transaksi" element={<Riwayat />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
