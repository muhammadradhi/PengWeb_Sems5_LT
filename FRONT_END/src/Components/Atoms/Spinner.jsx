const Spinner = ({ teks = "Memuat data..." }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500" role="status">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-[#2186ff]" />
    {teks}
  </div>
);

export default Spinner;
