// components/shell/Footer.tsx

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-[#94A3B8] dark:border-white/[0.06] bg-white dark:bg-slate-950/80 text-xs text-[#475569] dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#059669]" />
        <span className="font-semibold text-[#0F172A] dark:text-slate-200">
          BEM El Rahma
        </span>
        <span className="text-slate-300 dark:text-slate-600">&bull;</span>
        <span>Portal Organisasi Mahasiswa</span>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-[#475569] dark:text-slate-500">
        <span>&copy; {new Date().getFullYear()} BEM STIKOM El Rahma</span>
      </div>
    </footer>
  );
}
