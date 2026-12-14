const Alert = ({ children, jenis = "error", className = "" }) => {
  if (!children) return null;

  let warna = "border-red-200 bg-red-50 text-red-700";
  let ikon = "alert-circle-outline";
  if (jenis === "info") {
    warna = "border-blue-200 bg-blue-50 text-blue-700";
    ikon = "information-circle-outline";
  }

  return (
    <div role="alert" className={`flex items-start gap-2 rounded-md border px-3.5 py-3 text-sm ${warna} ${className}`}>
      <ion-icon name={ikon} className="mt-0.5 shrink-0 text-base" />
      <span>{children}</span>
    </div>
  );
};

export default Alert;
