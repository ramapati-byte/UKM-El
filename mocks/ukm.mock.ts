// mocks/ukm.mock.ts — Data contoh Organisasi Singular BEM El Rahma

import type { UkmEntity } from "../types/ukm";

export const MOCK_UKMS: UkmEntity[] = [
  {
    id: "bem-el-rahma",
    ukmSlug: "bem-elrahma",
    nama: "Badan Eksekutif Mahasiswa El Rahma",
    singkatan: "BEM",
    visi: "Menjadi wadah pengembangan mahasiswa yang unggul, inovatif, dan berkontribusi positif untuk kemajuan kampus dan masyarakat.",
    misi: "Mengembangkan potensi mahasiswa melalui program kreatif, memperkuat kolaborasi, menjadi representasi aspirasi mahasiswa, dan menyelenggarakan kegiatan bermanfaat.",
    kategori: "bem",
    status: "verified",
    logoUrl: "/logo-bem.png",
    kontakPerson: "Ketua BEM El Rahma",
    email: "bemstikomelrahma25@gmail.com",
    noHp: "081234567801",
    mediaSosial: { instagram: "@bem_elrahma" },
    alamat: "Jl. DR. Sumeru No. 21G, Kebon Kalapa, Bogor Tengah, Kota Bogor 16125",
    createdAt: "2024-01-15T08:00:00",
    updatedAt: "2024-01-15T08:00:00",
  },
];
