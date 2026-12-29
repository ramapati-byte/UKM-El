// components/shell/Footer.tsx

export default function Footer() {
  return (
    <footer className="mt-auto px-6 py-4 border-t border-line bg-header text-xs text-ink-2 flex flex-col sm:flex-row items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="font-bold text-ink">
          BEM El Rahma
        </span>
        <span className="text-line-strong">&bull;</span>
        <span>Portal Event &amp; Kegiatan Mahasiswa</span>
      </div>

      <div className="text-[11px] text-ink-muted">
        &copy; {new Date().getFullYear()} BEM STIKOM El Rahma
      </div>
    </footer>
  );
}
