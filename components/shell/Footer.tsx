// components/shell/Footer.tsx — Antigravity × Gemini Footer for BEM El Rahma

import AntigravitySpark from "../ui/AntigravitySpark";

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-[#CBD5E1] dark:border-white/[0.06] bg-white dark:bg-slate-950/80 text-xs text-[#64748B] dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#059669]" />
        <span className="font-semibold text-[#0F172A] dark:text-slate-200">
          BEM El Rahma
        </span>
        <span className="text-slate-300 dark:text-slate-600">&bull;</span>
        <span>Portal Organisasi Mahasiswa</span>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-[#64748B] dark:text-slate-500">
        <span>&copy; {new Date().getFullYear()} BEM STIKOM El Rahma</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-slate-900 border border-[#CBD5E1] dark:border-white/[0.08] font-semibold text-[#0F172A] dark:text-slate-300">
          <AntigravitySpark size={11} />
          <span>Built with Gemini &bull; Antigravity</span>
        </span>
      </div>
    </footer>
  );
}
