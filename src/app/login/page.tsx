"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface Captcha {
  id: string;
  image: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("ayu@example.com");
  const [password, setPassword] = useState("password123");
  const [captcha, setCaptcha] = useState<Captcha | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const loadCaptcha = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/captcha", { cache: "no-store" });
      const body = await res.json();
      if (body?.data?.id) setCaptcha(body.data as Captcha);
    } catch {
      setCaptcha(null);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- ambil tantangan captcha sekali saat halaman dibuka
    void loadCaptcha();
  }, [loadCaptcha]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!captcha) {
      setError("Captcha belum siap, muat ulang.");
      return;
    }
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        captcha_id: captcha.id,
        captcha_answer: captchaAnswer,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error?.message ?? "Gagal masuk");
      setCaptchaAnswer("");
      await loadCaptcha();
      return;
    }
    startTransition(() => {
      router.push("/");
      router.refresh();
    });
  }

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[44%_56%]">
      <section className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white">
            <span className="h-3.5 w-3.5 rounded-sm bg-brand" />
          </span>
          <span className="text-xl font-bold tracking-tight">OptiTask</span>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Pantau setiap penugasan dan progres tim IT dalam satu tempat.
          </h1>
          <p className="text-sm text-brand-soft">
            Pencatatan berjenjang Assignment → Activity, linimasa berurutan, dan pengesahan
            penyelesaian terverifikasi.
          </p>
          <ul className="space-y-2 rounded-2xl bg-white/10 p-5 text-[13px]">
            <li>• Penomoran otomatis ASG-xxxxx &amp; ACT-xxxxx bebas bentrok</li>
            <li>• State machine 9 status tetap + validasi urutan langkah</li>
            <li>• Dashboard KPI real-time sesuai cakupan peran RBAC</li>
          </ul>
        </div>

        <p className="text-xs text-brand-soft">
          Capstone Project · Clean-room · 100% Data Sintetis
        </p>
      </section>

      <section className="flex items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-[420px] rounded-2xl border border-line bg-surface p-8 shadow-lg">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Masuk ke akun Anda</h2>
          <p className="mt-1 text-xs text-muted">
            Gunakan akun demo sintetis untuk mencoba alur Admin, Manager, atau PIC.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-[11px] font-semibold text-foreground">Alamat e-mail</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-foreground">Kata sandi</span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
              />
            </label>

            <div>
              <span className="text-[11px] font-semibold text-foreground">Verifikasi captcha</span>
              <div className="mt-1.5 flex items-center gap-2">
                {captcha ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={captcha.image}
                    alt="Soal captcha aritmetika, hasilnya diisi di kotak sebelah"
                    width={180}
                    height={56}
                    className="rounded-lg border border-line"
                  />
                ) : (
                  <span className="grid h-14 w-[180px] place-items-center rounded-lg border border-line bg-canvas text-[11px] text-faint">
                    memuat…
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCaptchaAnswer("");
                    void loadCaptcha();
                  }}
                  className="rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink-2 transition-colors hover:bg-hover"
                >
                  Ganti
                </button>
              </div>
              <input
                inputMode="numeric"
                pattern="[0-9]*"
                required
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                placeholder="Hasil hitungan"
                className="mt-2 w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[13px] text-foreground focus:outline-2 focus:outline-brand"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-status-can">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:opacity-50"
            >
              {pending ? "Memproses..." : "Masuk ke Workspace"}
            </button>
          </form>

          <div className="mt-5 rounded-lg border border-brand-soft bg-brand-tint p-3 text-[11px] text-ink-2">
            <div className="font-semibold text-brand-deep">Akun Demo (kata sandi: password123)</div>
            <div className="mt-1 space-y-0.5">
              <div>
                Admin: <code className="font-mono">ayu@example.com</code>
              </div>
              <div>
                Manager: <code className="font-mono">bagas@example.com</code>
              </div>
              <div>
                PIC: <code className="font-mono">damar@example.com</code>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
