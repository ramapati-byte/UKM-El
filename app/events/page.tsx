// app/events/page.tsx — Halaman Publik Daftar Event & Agenda BEM El Rahma

import type { Metadata } from "next";
import EventsListClient from "./EventsListClient";

export const metadata: Metadata = {
  title: "Katalog Agenda & Event — BEM El Rahma",
  description:
    "Jelajahi dan ikuti berbagai seminar, workshop, dan kompetisi resmi Badan Eksekutif Mahasiswa (BEM) El Rahma.",
  keywords: ["event kampus", "seminar", "workshop", "BEM El Rahma", "kegiatan mahasiswa"],
  openGraph: {
    title: "Katalog Agenda & Event — BEM El Rahma",
    description: "Jelajahi berbagai agenda kegiatan dan kompetisi resmi BEM El Rahma.",
    type: "website",
  },
};

export default function EventsPage() {
  return <EventsListClient />;
}
