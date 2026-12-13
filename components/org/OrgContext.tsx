// components/org/OrgContext.tsx — Konteks Organisasi Singular: BEM El Rahma

"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UkmEntity } from "../../types/ukm";
import { BEM_ORGANIZATION } from "../../lib/tenant";

export interface OrgContextType {
  ukmId: string | null;
  ukmSlug: string | null;
  ukmData: UkmEntity | null;
  setUk: (id: string, slug: string, data?: UkmEntity) => void;
  clearUk: () => void;
  isMultiTenant: boolean;
}

const DEFAULT_BEM_ENTITY: UkmEntity = {
  id: BEM_ORGANIZATION.id,
  ukmSlug: BEM_ORGANIZATION.slug,
  nama: BEM_ORGANIZATION.name,
  singkatan: BEM_ORGANIZATION.shortName,
  visi: BEM_ORGANIZATION.description,
  kategori: "bem",
  status: "verified",
  email: BEM_ORGANIZATION.email,
  alamat: BEM_ORGANIZATION.address,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

const OrgContext = createContext<OrgContextType | undefined>(undefined);

export function OrgProvider({ children }: { children: ReactNode }) {
  return (
    <OrgContext.Provider
      value={{
        ukmId: BEM_ORGANIZATION.id,
        ukmSlug: BEM_ORGANIZATION.slug,
        ukmData: DEFAULT_BEM_ENTITY,
        setUk: () => {},
        clearUk: () => {},
        isMultiTenant: false,
      }}
    >
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg harus digunakan di dalam OrgProvider");
  return ctx;
}
