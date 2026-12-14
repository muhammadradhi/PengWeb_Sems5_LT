const Button = ({ children, onClick, type = "button", variant = "primary", className = "", disabled = false }) => {
  let warna = "bg-[#2186ff] text-white hover:bg-[#086bdc]";
  if (variant === "outline") {
    warna = "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50";
  }
  if (variant === "danger") {
    warna = "border border-red-200 bg-white text-red-600 hover:bg-red-50";
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-6 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${warna} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
