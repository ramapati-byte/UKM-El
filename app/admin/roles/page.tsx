"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/shell/AppShell";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Callout from "@/components/ui/Callout";
import api from "@/lib/api";
import { getPermissions, type UserRole, type Permission } from "@/lib/permissions";

const ALL_ROLES: UserRole[] = ["superadmin", "penyelenggara", "mahasiswa"];

const ALL_PERMISSIONS: Permission[] = [
  "event.view", "event.create", "event.edit", "event.delete", "event.approve", "event.reject",
  "ukm.view", "ukm.create", "ukm.edit", "ukm.verify",
  "letter.view", "letter.create", "letter.edit",
  "finance.view", "finance.create", "finance.approve",
  "inventory.view", "inventory.create", "inventory.edit",
  "loan.view", "loan.create", "loan.approve",
  "program.view", "program.create", "program.edit",
  "document.view", "document.create", "document.edit",
  "announcement.view", "announcement.create", "announcement.edit",
  "ranking.view", "role.view", "audit.view",
];

export default function RolesPage() {
  const [roleMap, setRoleMap] = useState<Record<UserRole, Permission[]>>({
    superadmin: getPermissions("superadmin"),
    penyelenggara: getPermissions("penyelenggara"),
    mahasiswa: getPermissions("mahasiswa"),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "danger"; text: string } | null>(null);

  useEffect(() => {
    api
      .get<{ data?: Partial<Record<UserRole, Permission[]>> }>("/admin/roles")
      .then((res) => {
        if (res.data?.data) {
          setRoleMap({
            superadmin: res.data.data.superadmin || getPermissions("superadmin"),
            penyelenggara: res.data.data.penyelenggara || getPermissions("penyelenggara"),
            mahasiswa: res.data.data.mahasiswa || getPermissions("mahasiswa"),
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = (role: UserRole, perm: Permission) => {
    if (role === "superadmin") return; // Superadmin selalu memiliki akses penuh
    setRoleMap((prev) => {
      const current = prev[role] || [];
      const exists = current.includes(perm);
      return {
        ...prev,
        [role]: exists ? current.filter((p) => p !== perm) : [...current, perm],
      };
    });
    setNotice(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await Promise.all([
        api.put("/admin/roles/penyelenggara", { permissions: roleMap.penyelenggara }),
        api.put("/admin/roles/mahasiswa", { permissions: roleMap.mahasiswa }),
      ]);
      setNotice({ type: "success", text: "Konfigurasi permission role berhasil disimpan ke database." });
    } catch {
      setNotice({ type: "danger", text: "Gagal menyimpan konfigurasi role ke server." });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    setRoleMap({
      superadmin: getPermissions("superadmin"),
      penyelenggara: getPermissions("penyelenggara"),
      mahasiswa: getPermissions("mahasiswa"),
    });
    setNotice(null);
  };

  return (
    <AppShell
      title="Roles & Permission"
      subtitle="Matriks role dan izin akses dinamis"
      role="superadmin"
      breadcrumbs={[
        { label: "Dashboard", href: "/admin/dashboard" },
        { label: "Roles & Permission" },
      ]}
    >
      <div className="space-y-5">
        <PageHeader
          title="Manajemen Role & Permission"
          subtitle="Klik status izin pada role Penyelenggara atau Mahasiswa untuk mengubah hak akses, lalu simpan."
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleResetDefault} disabled={loading || saving}>
                Reset Default
              </Button>
              <Button variant="primary" size="sm" icon="bi-save" onClick={handleSave} loading={saving} disabled={loading}>
                Simpan Perubahan
              </Button>
            </div>
          }
        />

        {notice && (
          <Callout variant={notice.type === "success" ? "success" : "danger"}>
            {notice.text}
          </Callout>
        )}

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-2xs">
          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">Memuat matriks permission...</div>
          ) : (
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800">
                  <th className="p-3 text-left text-slate-700 dark:text-slate-200 font-bold sticky left-0 bg-slate-100 dark:bg-slate-800">
                    Role
                  </th>
                  {ALL_PERMISSIONS.map((p) => (
                    <th key={p} className="p-3 text-center text-slate-600 dark:text-slate-300 font-semibold text-xs whitespace-nowrap">
                      {p}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_ROLES.map((role) => {
                  const locked = role === "superadmin";
                  const perms = roleMap[role] || [];
                  return (
                    <tr key={role} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-3 text-slate-900 dark:text-white font-bold capitalize sticky left-0 bg-white dark:bg-slate-900 whitespace-nowrap">
                        {role}
                        {locked && (
                          <span className="ml-2 text-[10px] font-normal text-slate-400">(Terkunci)</span>
                        )}
                      </td>
                      {ALL_PERMISSIONS.map((perm) => {
                        const allowed = perms.includes(perm);
                        return (
                          <td key={perm} className="p-3 text-center">
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => handleToggle(role, perm)}
                              className={`transition-transform ${locked ? "cursor-not-allowed opacity-80" : "cursor-pointer hover:scale-105"}`}
                              title={locked ? "Superadmin memiliki seluruh akses" : `Toggle ${perm} untuk ${role}`}
                            >
                              <Badge variant={allowed ? "success" : "secondary"} className="text-xs">
                                {allowed ? "Ya" : "Tidak"}
                              </Badge>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
