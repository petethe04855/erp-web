import Link from "next/link";
export default function Page() {
  return (
    <section className="max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-md">
      <div className="h-1.5 w-full bg-gradient-to-r from-sidebar via-primary to-brand-accent" />
      <div className="p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-white p-1.5 shadow-sm">
            <img
              src="/chawy-mark.png"
              alt="CHAWY ERP"
              className="h-full w-full object-contain"
            />
          </div>
          <p className="text-xs font-bold tracking-[0.22em] text-primary">
            CHAWY / SECURITY
          </p>
        </div>
        <h1 className="text-xl font-bold text-foreground">จัดการรหัสผ่าน</h1>
        <p className="my-4 text-sm text-muted-foreground">
          กรุณาติดต่อผู้ดูแลระบบเพื่อเปลี่ยนรหัสผ่านบัญชี ERP
        </p>
        <Link
          href="/login"
          className="text-sm font-medium text-primary hover:text-primary-hover hover:underline"
        >
          ← กลับเข้าสู่ระบบ
        </Link>
      </div>
    </section>
  );
}
