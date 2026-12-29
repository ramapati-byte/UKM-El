"use client";

import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import api from "../../lib/axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import Card, { CardBody } from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Callout from "../../components/ui/Callout";
import AntigravitySpark from "../../components/ui/AntigravitySpark";
import {
  getDashboardPathByRole,
  getStoredToken,
  setSession,
  verifySession,
} from "../../lib/session";

interface ApiError {
  response?: { data?: { message?: string } };
}

interface GoogleResponse {
  access_token?: string;
  credential?: string;
}

function LoginContent() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sessionNotice, setSessionNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("reason") === "session_expired") {
        setSessionNotice("Sesi Anda telah berakhir atau tidak valid. Silakan masuk kembali.");
      }
      const rawRedirect = params.get("redirect");
      const safeRedirect =
        rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : null;
      setRedirectPath(safeRedirect);

      if (getStoredToken()) {
        verifySession().then((verified) => {
          if (verified) {
            if (safeRedirect && verified.role === "mahasiswa") {
              router.replace(safeRedirect);
            } else {
              router.replace(getDashboardPathByRole(verified.role));
            }
          }
        });
      }
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", {
        identifier: formData.identifier,
        password: formData.password,
        type: "mahasiswa",
      });
      setSession(res.data.token, res.data.user);
      Swal.fire({
        icon: "success",
        title: "Login Berhasil",
        text: "Selamat datang kembali di Portal BEM El Rahma!",
        timer: 1500,
        showConfirmButton: false,
      });
      router.push(redirectPath || "/mahasiswa/dashboard");
    } catch (err: unknown) {
      const message = (err as ApiError).response?.data?.message;
      setError(message || "Gagal login. Periksa kembali data Anda.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: GoogleResponse) => {
    try {
      const tokenToUse =
        credentialResponse.access_token || credentialResponse.credential;
      const res = await api.post("/auth/google", {
        token: tokenToUse,
        action: "login",
      });
      setSession(res.data.token, res.data.user);
      Swal.fire({
        icon: "success",
        title: "Login Berhasil",
        text: "Selamat datang kembali!",
        timer: 1500,
        showConfirmButton: false,
      });
      router.push(redirectPath || "/mahasiswa/dashboard");
    } catch (err: unknown) {
      const message = (err as ApiError).response?.data?.message;
      setError(message || "Gagal login via Google");
    }
  };

  const handleGoogleError = () => {
    setError("Login Google dibatalkan atau gagal.");
  };

  const login = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: handleGoogleError,
  });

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
              BEM El Rahma
            </h1>
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Masuk sebagai Mahasiswa ke Portal Kegiatan BEM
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

            <form onSubmit={handleManualLogin} className="space-y-4">
              <Input
                label="NIM atau Email"
                type="text"
                name="identifier"
                icon="bi-person"
                required
                value={formData.identifier}
                onChange={handleChange}
                placeholder="Masukkan NIM atau Email Anda"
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
                icon="bi-box-arrow-in-right"
                className="w-full"
              >
                {loading ? "Memproses..." : "Masuk Akun"}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-white/[0.08]" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white dark:bg-slate-900 text-xs font-medium text-slate-400 dark:text-slate-500">
                  Atau masuk dengan
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              icon="bi-google"
              className="w-full"
              onClick={() => login()}
            >
              Masuk dengan Google
            </Button>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline transition-colors"
              >
                Daftar di sini
              </Link>
            </p>
          </CardBody>
        </Card>

        <Callout variant="info" className="mt-5">
          Pengurus atau Admin BEM?{" "}
          <Link
            href="/login/admin"
            className="font-semibold underline underline-offset-2 hover:text-cyan-700 dark:hover:text-cyan-300"
          >
            Masuk melalui Portal Pengurus BEM
          </Link>
        </Callout>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <GoogleOAuthProvider
      clientId={
        process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "dummy_client_id_for_now"
      }
    >
      <LoginContent />
    </GoogleOAuthProvider>
  );
}
