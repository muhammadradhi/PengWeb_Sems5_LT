import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import AsistenAI from "../Components/Organisms/AsistenAI";

const navItems = [
  { label: "Beranda", path: "/dashboard" },
  { label: "Pesanan", path: "/pesanan" },
  { label: "Menu", path: "/menu" },
  { label: "Riwayat Transaksi", path: "/riwayat-transaksi" },
];

const DashboardLayout = ({ children, className = "bg-gray-50 text-gray-900" }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [profilTerbuka, setProfilTerbuka] = useState(false);

  const isOpen = user?.isOpen;

  const keluar = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className={`min-h-screen ${className}`}>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white print:hidden">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 sm:px-12">
          <Link to="/dashboard" className="shrink-0">
            <span className="text-2xl font-semibold tracking-tight text-[#111111]">Warung</span>
          </Link>

          <nav className="order-3 flex w-full items-center gap-6 overflow-x-auto sm:order-none sm:w-auto sm:flex-1 sm:justify-center sm:gap-7">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`relative shrink-0 py-5 text-sm transition-colors ${
                  location.pathname === item.path
                    ? "font-semibold text-[#303630] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#536258]"
                    : "font-medium text-gray-500 hover:text-gray-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="relative flex shrink-0 items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-gray-800">{user?.namaWarung}</p>
              <p className={`flex items-center justify-end gap-1 text-xs ${isOpen ? "text-blue-600" : "text-gray-500"}`}>
                <span className={`h-2 w-2 rounded-full ${isOpen ? "bg-blue-500" : "bg-gray-400"}`} />
                {isOpen ? "Toko Buka" : "Toko Tutup"}
              </p>
            </div>

            <button
              type="button"
              aria-label="Profil pengguna"
              aria-expanded={profilTerbuka}
              onClick={() => setProfilTerbuka((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2186ff] text-white transition hover:bg-[#086bdc]"
            >
              <ion-icon name="person-outline" className="text-xl" />
            </button>

            {profilTerbuka && (
              <div className="absolute right-0 top-12 w-64 rounded-lg border border-gray-200 bg-white p-4 text-left shadow-xl">
                <p className="text-sm font-semibold text-gray-900">{user?.nama}</p>
                <p className="truncate text-xs text-gray-500">{user?.email}</p>
                <p className="mt-1 text-xs text-gray-500">{user?.alamat}</p>
                <button
                  type="button"
                  onClick={keluar}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <ion-icon name="log-out-outline" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {children}

      <AsistenAI />
    </div>
  );
};

export default DashboardLayout;
