// hooks/useOrg.ts — Hook konteks organisasi singular BEM El Rahma

"use client";

import { useCallback } from "react";
import { BEM_ORGANIZATION } from "../lib/tenant";

export function useOrg() {
  const setUk = useCallback((_id: string, _slug: string) => {}, []);
  const clearUk = useCallback(() => {}, []);

  return {
    ukmId: BEM_ORGANIZATION.id,
    ukmSlug: BEM_ORGANIZATION.slug,
    loaded: true,
    setUk,
    clearUk,
    isMultiTenant: false,
  };
}
