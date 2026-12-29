// components/shell/Footer.tsx

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="font-bold text-slate-700 dark:text-slate-200">
          BEM El Rahma
        </span>
        <span className="text-slate-300 dark:text-slate-700">&bull;</span>
        <span>Portal Event &amp; Kegiatan Mahasiswa</span>
      </div>

      <div className="text-[11px] text-slate-400 dark:text-slate-500">
        &copy; {new Date().getFullYear()} BEM STIKOM El Rahma
      </div>
    </footer>
  );
}
