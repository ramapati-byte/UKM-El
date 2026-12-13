// components/shell/Footer.tsx — Antigravity × Gemini Footer for BEM El Rahma

import AntigravitySpark from "../ui/AntigravitySpark";

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-slate-200/70 dark:border-white/[0.06] bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          BEM El Rahma
        </span>
        <span className="text-slate-300 dark:text-slate-600">&bull;</span>
        <span>Portal Organisasi Mahasiswa</span>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500">
        <span>&copy; {new Date().getFullYear()} BEM STIKOM El Rahma</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-white/[0.08] font-semibold text-slate-600 dark:text-slate-300">
          <AntigravitySpark size={11} />
          <span>Built with Gemini &bull; Antigravity</span>
        </span>
      </div>
    </footer>
  );
}
