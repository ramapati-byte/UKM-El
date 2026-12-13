"use client";

import api from "../../../lib/axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Card, { CardBody } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Callout from "../../../components/ui/Callout";
import AntigravitySpark from "../../../components/ui/AntigravitySpark";
import {
  getDashboardPathByRole,
  getStoredToken,
  setSession,
  verifySession,
} from "../../../lib/session";

interface ApiError {
  response?: { data?: { message?: string } };
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sessionNotice, setSessionNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("reason") === "session_expired") {
        setSessionNotice("Sesi Anda telah berakhir atau tidak valid. Silakan masuk kembali.");
      }
      if (getStoredToken()) {
        verifySession().then((verified) => {
          if (
            verified &&
            (verified.role === "superadmin" || verified.role === "penyelenggara")
          ) {
            router.replace(getDashboardPathByRole(verified.role));
          }
        });
      }
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", {
        identifier: formData.identifier,
        password: formData.password,
        type: "user",
      });
      setSession(res.data.token, res.data.user);

      if (res.data.user.role === "superadmin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/organizer/dashboard");
      }
    } catch (err: unknown) {
      const message = (err as ApiError).response?.data?.message;
      setError(
        message || "Gagal login. Periksa kembali email dan password Anda."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-antigravity-mesh text-slate-900 dark:text-slate-100 flex flex-col justify-center items-center py-12 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-antigravity-grid opacity-50 pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in-up">
        <div className="text-center mb-7">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="relative w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/[0.1] shadow-md flex items-center justify-center p-2.5 mb-3 group-hover:scale-105 transition-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-bem.png"
                alt="Logo BEM El Rahma"
                className="w-full h-full object-contain"
              />
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-xs">
                <AntigravitySpark size={12} />
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
              Portal Pengurus BEM
            </h1>
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Masuk sebagai Pengurus atau Admin Pusat BEM El Rahma
          </p>
        </div>

        <Card outline outlineColor="gemini">
          <CardBody className="space-y-5">
            {sessionNotice && !error && (
              <Callout variant="warning" title="Sesi Berakhir">
                {sessionNotice}
              </Callout>
            )}
            {error && (
              <Callout variant="danger" title="Login Gagal">
                {error}
              </Callout>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <Input
                label="Email Pengurus / Admin"
                type="email"
                name="identifier"
                icon="bi-envelope"
                required
                value={formData.identifier}
                onChange={handleChange}
                placeholder="bem@elrahma.ac.id"
              />

              <Input
                label="Password"
                type="password"
                name="password"
                icon="bi-lock"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />

              <Button
                type="submit"
                variant="gemini"
                size="lg"
                loading={loading}
                icon="bi-shield-lock"
                className="w-full"
              >
                {loading ? "Memproses..." : "Masuk Portal BEM"}
              </Button>
            </form>

            <Callout variant="info">
              Gunakan akun pengurus BEM atau admin pusat yang terdaftar pada sistem.
            </Callout>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Masuk sebagai{" "}
              <Link
                href="/login"
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline transition-colors"
              >
                Mahasiswa?
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
