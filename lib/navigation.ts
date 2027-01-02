// lib/navigation.ts — Definisi menu navigasi per role (Clean & Focused)

export interface NavItem {
  href: string;
  icon: string;
  label: string;
  permission?: string;
  children?: NavItem[];
}

export interface NavSection {
  section: string;
  items: NavItem[];
}

// ─── Menu Organizer (Pengurus BEM / Panitia) ──────────────

export const ORGANIZER_NAV: NavSection[] = [
  {
    section: "MENU UTAMA",
    items: [
      { href: "/organizer/dashboard", icon: "bi-grid-1x2", label: "Dashboard" },
      { href: "/organizer/events", icon: "bi-calendar-event", label: "Kelola Event", permission: "event.view" },
      { href: "/organizer/create-event", icon: "bi-plus-circle", label: "Buat Event", permission: "event.create" },
      { href: "/organizer/events/calendar", icon: "bi-calendar3", label: "Kalender BEM", permission: "event.view" },
      { href: "/organizer/pendaftar", icon: "bi-people", label: "Pendaftar", permission: "event.view" },
      { href: "/organizer/tim", icon: "bi-person-badge", label: "Tim Panitia", permission: "event.committee.manage" },
    ],
  },
  {
    section: "ORGANISASI BEM",
    items: [
      { href: "/organizer/members", icon: "bi-people-fill", label: "Anggota BEM" },
      { href: "/organizer/recruitment", icon: "bi-person-plus", label: "Open Recruitment" },
      { href: "/organizer/programs", icon: "bi-diagram-3", label: "Program Kerja", permission: "program.view" },
      { href: "/organizer/announcements", icon: "bi-megaphone", label: "Pengumuman", permission: "announcement.view" },
      { href: "/organizer/diskusi", icon: "bi-chat-dots", label: "Diskusi Kelas" },
    ],
  },
  {
    section: "ADMINISTRASI",
    items: [
      { href: "/organizer/finance", icon: "bi-cash-coin", label: "Keuangan BEM", permission: "finance.view" },
      { href: "/organizer/letters", icon: "bi-envelope", label: "Surat Menyurat", permission: "letter.view" },
      { href: "/organizer/inventory", icon: "bi-box-seam", label: "Inventaris", permission: "inventory.view" },
      { href: "/organizer/inventory/loans", icon: "bi-journal-bookmark", label: "Peminjaman", permission: "loan.view" },
      { href: "/organizer/documents", icon: "bi-folder", label: "Dokumen", permission: "document.view" },
    ],
  },
];

// ─── Menu Admin Pusat BEM (Superadmin) ─────────────────────

export const ADMIN_NAV: NavSection[] = [
  {
    section: "MENU UTAMA",
    items: [
      { href: "/admin/dashboard", icon: "bi-grid-1x2", label: "Dashboard" },
      { href: "/admin/events", icon: "bi-calendar-check", label: "Kelola Event", permission: "event.view" },
      { href: "/admin/mahasiswa", icon: "bi-mortarboard", label: "Mahasiswa" },
      { href: "/admin/users", icon: "bi-people-fill", label: "Pengurus & Akun" },
    ],
  },
  {
    section: "TATA KELOLA",
    items: [
      { href: "/admin/ukm", icon: "bi-building", label: "Profil & Kabinet", permission: "ukm.view" },
      { href: "/admin/ranking", icon: "bi-trophy", label: "Keaktifan & Kinerja", permission: "ranking.view" },
      { href: "/admin/roles", icon: "bi-shield-check", label: "Roles & Permission", permission: "role.view" },
      { href: "/admin/audit", icon: "bi-journal-text", label: "Audit Log", permission: "audit.view" },
      { href: "/admin/arsip", icon: "bi-archive", label: "Arsip Kegiatan" },
    ],
  },
];

// ─── Menu Mahasiswa ──────────────────────────────────────

export const MAHASISWA_NAV: NavSection[] = [
  {
    section: "MENU UTAMA",
    items: [
      { href: "/mahasiswa/dashboard", icon: "bi-grid-1x2", label: "Dashboard" },
      { href: "/mahasiswa/katalog", icon: "bi-calendar-event", label: "Katalog Event" },
    ],
  },
  {
    section: "AKTIVITAS",
    items: [
      { href: "/mahasiswa/tiket", icon: "bi-ticket-perforated", label: "Aktivitas" },
    ],
  },
  {
    section: "AKUN",
    items: [
      { href: "/mahasiswa/kartu-anggota", icon: "bi-credit-card-2-front", label: "Keanggotaan / KTA" },
      { href: "/mahasiswa/profil", icon: "bi-person", label: "Profil Saya" },
    ],
  },
];

/** Ambil navigasi berdasarkan role */
export function getNavByRole(role: string): NavSection[] {
  switch (role) {
    case "superadmin":
      return ADMIN_NAV;
    case "penyelenggara":
      return ORGANIZER_NAV;
    case "mahasiswa":
      return MAHASISWA_NAV;
    default:
      return [];
  }
}
