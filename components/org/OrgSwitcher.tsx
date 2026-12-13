// components/org/OrgSwitcher.tsx — Badge Organisasi Singular BEM El Rahma

"use client";

import AntigravitySpark from "../ui/AntigravitySpark";

export default function OrgSwitcher() {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/60 text-xs font-bold text-slate-700 dark:text-slate-200">
      <AntigravitySpark size={12} />
      <span>BEM El Rahma</span>
    </div>
  );
}
