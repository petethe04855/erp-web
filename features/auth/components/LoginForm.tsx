"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "../hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useAuth();
  // Shown after the first-login password reset flow returns the user here.
  // Read the query param after mount so SSR and the first client render
  // agree (avoids a hydration mismatch from a server/client branch).
  const [resetJustDone, setResetJustDone] = useState(false);
  useEffect(() => {
    setResetJustDone(
      new URLSearchParams(window.location.search).get("reset") === "success",
    );
  }, []);
  return (
    <section className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-md">
      <div className="h-1.5 w-full bg-gradient-to-r from-sidebar via-primary to-brand-accent" />
      <div className="p-8 sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white p-1.5 shadow-sm">
            <img
              src="/chawy-mark.png"
              alt="CHAWY ERP"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-primary">
              CHAWY / WORKSPACE
            </p>
            <p className="text-[10px] text-muted-foreground">Executive ERP v2</p>
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          เข้าสู่ระบบ
        </h1>
        <p className="text-sm text-muted-foreground mt-2 mb-8">
          ใช้บัญชีเดียวกับระบบ ERP เดิม
        </p>
        {resetJustDone && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-success p-3 text-xs font-medium text-success-foreground mb-5"
          >
            ตั้งรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่ของคุณ
          </p>
        )}
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            login.mutate({ email, password });
          }}
        >
          <label className="block text-sm font-medium text-foreground">
            อีเมล
            <Input
              className="mt-2"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-foreground">
            รหัสผ่าน
            <Input
              className="mt-2"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {login.error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-danger p-3 text-sm text-danger-foreground"
            >
              {login.error.message}
            </p>
          )}
          <Button className="w-full" disabled={login.isPending}>
            {login.isPending ? "กำลังตรวจสอบ…" : "เข้าสู่ Workspace →"}
          </Button>
        </form>
        <div className="mt-5 text-xs text-muted-foreground">
          <Link
            href="/forgot-password"
            className="font-medium text-primary hover:text-primary-hover hover:underline"
          >
            ลืมรหัสผ่าน?
          </Link>
        </div>
      </div>
    </section>
  );
}
