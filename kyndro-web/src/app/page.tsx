"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Data ───

const PIPELINE_STEPS = [
  { label: "Resume parsed", sub: "12 skills · 4 domains · Senior", time: "11:48 PM" },
  { label: "Roles locked", sub: "3 target titles · Remote + NYC", time: "11:49 PM" },
  { label: "147 jobs scanned", sub: "LinkedIn · Greenhouse · Lever", time: "11:52 PM" },
  { label: "34 qualified", sub: "Above 60% match threshold", time: "11:58 PM" },
  { label: "Materials tailored", sub: "34 resume variants · 34 cover letters", time: "12:14 AM" },
  { label: "Applications sent", sub: "Human-paced · No duplicates", time: "12:31 AM" },
];

const MATCHED_ROLES = [
  { co: "Vercel", role: "Senior Backend Engineer", loc: "Remote", score: 94 },
  { co: "Stripe", role: "Staff Platform Engineer", loc: "San Francisco", score: 91 },
  { co: "Linear", role: "Senior Software Engineer", loc: "Remote", score: 88 },
  { co: "Figma", role: "Backend Engineer, Infra", loc: "New York", score: 85 },
  { co: "Resend", role: "Senior Rust Engineer", loc: "Remote", score: 82 },
];

const FEATURES = [
  {
    title: "Intelligent Matching",
    desc: "Weighted scoring across title, seniority, skills, domain, location, and comp. Not a vague AI percentage — decomposable and transparent.",
  },
  {
    title: "Precision Tailoring",
    desc: "Each application gets a resume variant with reordered bullets and adjusted emphasis. Your real experience, optimally presented.",
  },
  {
    title: "Safe Submission",
    desc: "Human-paced timing with randomized delays. Daily caps per platform. Extension runs in your real browser session — not a bot farm.",
  },
  {
    title: "Morning Intelligence",
    desc: "Wake up to a recap of everything that happened. Applications sent, recruiter opens, response predictions, and interview prep briefs.",
  },
];

const TRUST_POINTS = [
  "Never fabricates credentials or experience",
  "Skips roles below your match threshold",
  "Deduplicates across all platforms automatically",
  "Enforces salary floor, visa, and exclusion rules",
  "Rate-limited to stay under platform detection",
  "Full audit trail for every submission",
];

// ─── Network Visualization ───

function NetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<{ x: number; y: number; vx: number; vy: number; r: number; active: boolean }[]>([]);
  const frameRef = useRef<number>(0);

  const init = useCallback(() => {
    const nodes = [];
    for (let i = 0; i < 40; i++) {
      nodes.push({
        x: Math.random() * 1200,
        y: Math.random() * 700,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 1.5,
        active: Math.random() > 0.7,
      });
    }
    nodesRef.current = nodes;
  }, []);

  useEffect(() => {
    init();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      ctx.scale(2, 2);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      const nodes = nodesRef.current;

      // Update positions
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      });

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 180) {
            const alpha = (1 - dist / 180) * 0.08;
            ctx.strokeStyle = nodes[i].active || nodes[j].active
              ? `rgba(120, 200, 160, ${alpha * 2})`
              : `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        if (n.active) {
          ctx.fillStyle = "rgba(120, 200, 160, 0.5)";
          ctx.shadowColor = "rgba(120, 200, 160, 0.3)";
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      frameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [init]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.6 }}
    />
  );
}

// ─── Intersection Observer Hook ───

function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView };
}

// ─── Pipeline Demo ───

function PipelineDemo() {
  const { ref, inView } = useInView(0.3);
  const [step, setStep] = useState(-1);
  const [showRoles, setShowRoles] = useState(false);
  const [showRecap, setShowRecap] = useState(false);

  useEffect(() => {
    if (!inView) return;
    PIPELINE_STEPS.forEach((_, i) => {
      setTimeout(() => setStep(i), (i + 1) * 900);
    });
    setTimeout(() => setShowRoles(true), PIPELINE_STEPS.length * 900 + 600);
    setTimeout(() => setShowRecap(true), PIPELINE_STEPS.length * 900 + 3200);
  }, [inView]);

  return (
    <div ref={ref}>
      {/* Steps */}
      <div className="relative max-w-xl mx-auto mb-16">
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-white/[0.06] to-transparent" />

        {PIPELINE_STEPS.map((s, i) => (
          <div
            key={i}
            className="relative flex items-start gap-5 mb-5 transition-all duration-600"
            style={{
              opacity: i <= step ? 1 : 0.15,
              transform: i <= step ? "translateX(0)" : "translateX(12px)",
              transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div className={`relative z-10 mt-1 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all duration-500 ${
              i <= step
                ? "border-emerald-500/30 bg-emerald-500/10"
                : "border-white/[0.06] bg-white/[0.02]"
            }`}>
              {i <= step && (
                <div className="w-2 h-2 rounded-full bg-emerald-400/70" />
              )}
            </div>

            <div className="pb-1">
              <div className="flex items-baseline gap-3">
                <span className="text-[13px] font-medium text-white/80">{s.label}</span>
                <span className="text-[10px] text-white/20 font-mono">{s.time}</span>
              </div>
              <p className="text-[11px] text-white/30 mt-0.5">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Matched Roles */}
      {showRoles && (
        <div className="space-y-2.5">
          {MATCHED_ROLES.map((r, i) => (
            <div
              key={i}
              className="glass-card rounded-xl px-5 py-4 flex items-center justify-between animate-fade-up"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                  <span className="text-[13px] font-semibold text-white/40">{r.co[0]}</span>
                </div>
                <div>
                  <p className="text-[13px] font-medium text-white/80">{r.role}</p>
                  <p className="text-[11px] text-white/25">{r.co} · {r.loc}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16">
                  <div className="score-bar">
                    <div
                      className="score-fill"
                      style={{
                        width: `${r.score}%`,
                        background: r.score > 90
                          ? "rgba(120, 200, 160, 0.7)"
                          : r.score > 85
                          ? "rgba(120, 200, 160, 0.5)"
                          : "rgba(120, 200, 160, 0.35)",
                      }}
                    />
                  </div>
                </div>
                <span className="text-[11px] font-mono text-emerald-400/60 w-8 text-right">{r.score}%</span>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/[0.07] text-emerald-400/60 border border-emerald-500/10">
                  sent
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recap */}
      {showRecap && (
        <div className="mt-20 animate-fade-up delay-200">
          <div className="text-center mb-5">
            <span className="text-[10px] font-mono text-amber-400/40 tracking-[0.2em] uppercase">7:12 AM · Morning Recap</span>
          </div>

          <div className="glass-card rounded-2xl p-8 max-w-md mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] via-transparent to-emerald-500/[0.02] pointer-events-none" />

            <div className="relative">
              <p className="text-[13px] text-white/50 mb-6">While you slept, Kyndro worked.</p>

              <div className="grid grid-cols-4 gap-3">
                {[
                  { n: "34", l: "Sent" },
                  { n: "5", l: "Matched" },
                  { n: "2", l: "Opens" },
                  { n: "1", l: "Interview" },
                ].map((s) => (
                  <div key={s.l} className="text-center">
                    <p className="text-2xl font-semibold text-white/80">{s.n}</p>
                    <p className="text-[10px] text-white/25 mt-1">{s.l}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-white/[0.04]">
                <p className="text-[11px] text-white/25 text-center">
                  Interview prep ready — <span className="text-emerald-400/50">Vercel · Senior Backend</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ───

export default function Home() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient Blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      {/* ─── Nav ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50">
        <div className="glass border-b border-white/[0.04]">
          <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
            <span className="text-[15px] font-semibold tracking-tight text-white/90">
              Kyndro
            </span>

            <div className="hidden sm:flex items-center gap-8">
              <a href="#how" className="text-[12px] text-white/30 hover:text-white/60 transition-colors">How it works</a>
              <a href="#features" className="text-[12px] text-white/30 hover:text-white/60 transition-colors">Features</a>
              <a href="#pricing" className="text-[12px] text-white/30 hover:text-white/60 transition-colors">Pricing</a>
            </div>

            <a
              href="#waitlist"
              className="text-[11px] px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-white/60 hover:bg-white/[0.1] hover:text-white/80 transition-all"
            >
              Join Waitlist
            </a>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-14">
        <div className="absolute inset-0">
          <NetworkCanvas />
        </div>

        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" style={{ animation: "pulse-dot 2s ease infinite" }} />
              <span className="text-[11px] text-white/35 tracking-wide">Now accepting early access</span>
            </div>
          </div>

          <h1 className="animate-fade-up delay-100 text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] mb-6">
            Your job search,
            <br />
            <span className="text-gradient">on autopilot.</span>
          </h1>

          <p className="animate-fade-up delay-200 text-[15px] text-white/35 max-w-md mx-auto leading-relaxed mb-10">
            Set your preferences once. Kyndro finds matching roles, tailors your
            materials, and submits applications while you sleep.
          </p>

          <div className="animate-fade-up delay-300 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#autopilot"
              className="px-6 py-2.5 rounded-full bg-white/[0.9] text-[#0a0a0c] text-[13px] font-medium hover:bg-white transition-colors"
            >
              See it work
            </a>
            <a
              href="#waitlist"
              className="px-6 py-2.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[13px] text-white/50 hover:text-white/70 hover:border-white/[0.12] transition-all"
            >
              Join the waitlist
            </a>
          </div>
        </div>

        {/* Floating labels */}
        <div className="absolute top-[25%] left-[8%] hidden lg:block animate-fade-in delay-600">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400/40" />
            <span className="text-[10px] text-white/20">LinkedIn</span>
          </div>
        </div>
        <div className="absolute top-[40%] right-[10%] hidden lg:block animate-fade-in delay-700">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400/40" />
            <span className="text-[10px] text-white/20">Greenhouse</span>
          </div>
        </div>
        <div className="absolute bottom-[30%] left-[15%] hidden lg:block animate-fade-in delay-800">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04]">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400/40" />
            <span className="text-[10px] text-white/20">Lever</span>
          </div>
        </div>
      </section>

      {/* ─── Autopilot Demo ─── */}
      <section id="autopilot" className="relative py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-20">
            <span className="text-[10px] font-mono text-white/15 tracking-[0.25em] uppercase">Night Shift</span>
            <h2 className="text-3xl sm:text-[2.5rem] font-semibold mt-4 tracking-[-0.02em]">
              What happens while you rest
            </h2>
          </div>

          <PipelineDemo />
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how" className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-[2.5rem] font-semibold tracking-[-0.02em]">
              Three steps. Then sleep.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                n: "01",
                title: "Define your search",
                desc: "Upload resume. Set target roles, location, salary floor. Three minutes.",
              },
              {
                n: "02",
                title: "Kyndro takes over",
                desc: "Scans jobs, scores fit, tailors materials, submits at human pace. Nightly.",
              },
              {
                n: "03",
                title: "Wake up with momentum",
                desc: "Morning recap. Applications sent, recruiter opens, interview prep ready.",
              },
            ].map((s) => (
              <div key={s.n} className="glass-card rounded-2xl p-7">
                <span className="text-[10px] font-mono text-white/15">{s.n}</span>
                <h3 className="text-[15px] font-medium text-white/80 mt-4 mb-3">{s.title}</h3>
                <p className="text-[12px] text-white/30 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="relative py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-[2.5rem] font-semibold tracking-[-0.02em]">
              Built for precision
            </h2>
            <p className="text-[13px] text-white/25 mt-4 max-w-md mx-auto">
              Not more applications. Better ones, automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass-card rounded-2xl p-7">
                <h3 className="text-[14px] font-medium text-white/75 mb-3">{f.title}</h3>
                <p className="text-[12px] text-white/28 leading-[1.7]">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Trust points */}
          <div className="mt-12 glass-card rounded-2xl p-7">
            <h3 className="text-[13px] font-medium text-white/60 mb-5">Guardrails</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TRUST_POINTS.map((t) => (
                <div key={t} className="flex items-start gap-2.5">
                  <div className="w-1 h-1 rounded-full bg-emerald-400/40 mt-1.5 shrink-0" />
                  <span className="text-[11px] text-white/30 leading-relaxed">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pricing ─── */}
      <section id="pricing" className="relative py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-[2.5rem] font-semibold tracking-[-0.02em]">Pricing</h2>
            <p className="text-[13px] text-white/25 mt-4">Cancel the moment you land your job.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Free",
                price: "$0",
                sub: "forever",
                items: ["Resume Doctor", "Cover Letter Draft", "Interview Questions", "5 tracked jobs"],
                primary: false,
              },
              {
                name: "Pro",
                price: "$79",
                sub: "/month",
                items: ["50 auto-applications/day", "Tailored materials", "Full tracking", "Daily recaps", "Email sync"],
                primary: true,
              },
              {
                name: "Max",
                price: "$129",
                sub: "/month",
                items: ["150 auto-applications/day", "Everything in Pro", "Interview Rescue", "Recruiter Copilot", "Follow-Up Engine", "Weekly insights"],
                primary: false,
              },
            ].map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl p-7 relative ${
                  p.primary
                    ? "glass-card border-emerald-500/10 bg-gradient-to-b from-emerald-500/[0.03] to-transparent"
                    : "glass-card"
                }`}
              >
                {p.primary && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] px-3 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/15 text-emerald-400/60">
                    Popular
                  </span>
                )}
                <h3 className="text-[14px] font-medium text-white/70">{p.name}</h3>
                <div className="mt-3 mb-5">
                  <span className="text-3xl font-semibold text-white/85">{p.price}</span>
                  <span className="text-[11px] text-white/20 ml-1">{p.sub}</span>
                </div>
                <ul className="space-y-2.5 mb-7">
                  {p.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[11px] text-white/35">
                      <span className="text-emerald-400/40 mt-px">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="#waitlist"
                  className={`block w-full text-center py-2.5 rounded-full text-[12px] font-medium transition-all ${
                    p.primary
                      ? "bg-white/[0.9] text-[#0a0a0c] hover:bg-white"
                      : "bg-white/[0.04] border border-white/[0.06] text-white/40 hover:text-white/60 hover:border-white/[0.1]"
                  }`}
                >
                  {p.name === "Free" ? "Get started" : "Join waitlist"}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Waitlist ─── */}
      <section id="waitlist" className="relative py-32 px-6">
        <div className="relative max-w-md mx-auto text-center">
          <h2 className="text-3xl sm:text-[2.5rem] font-semibold tracking-[-0.02em] leading-tight mb-4">
            Set your search once.
            <br />
            <span className="text-gradient">Wake up with momentum.</span>
          </h2>
          <p className="text-[13px] text-white/25 mb-10">
            Kyndro launches soon. Be first.
          </p>

          {!joined ? (
            <form
              onSubmit={(e) => { e.preventDefault(); if (email.trim()) setJoined(true); }}
              className="flex gap-2.5 max-w-sm mx-auto"
            >
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-4 py-2.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[13px] text-white/80 placeholder:text-white/15 focus:outline-none focus:border-white/[0.15] transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-white/[0.9] text-[#0a0a0c] text-[12px] font-medium hover:bg-white transition-colors shrink-0"
              >
                Join
              </button>
            </form>
          ) : (
            <div className="glass-card rounded-xl p-6 animate-fade-in">
              <p className="text-emerald-400/70 text-[13px] font-medium mb-1">You&apos;re on the list.</p>
              <p className="text-[11px] text-white/25">
                We&apos;ll reach out at <span className="text-white/45">{email}</span>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-white/[0.03] py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[11px] text-white/15">Kyndro © 2026</span>
          <span className="text-[10px] text-white/10">Your most important career work happens after hours.</span>
        </div>
      </footer>
    </div>
  );
}
