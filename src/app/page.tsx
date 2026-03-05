"use client";

import Link from "next/link";
import { motion } from "motion/react";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const features = [
  {
    num: "01",
    color: "from-violet-500/20 to-violet-500/0",
    border: "border-violet-500/20",
    dot: "bg-violet-400",
    title: "Child profiles",
    description:
      "Each child gets a unique monster avatar, their own point ledger, and an optional PIN — so the family tablet stays sorted.",
  },
  {
    num: "02",
    color: "from-cyan-500/20 to-cyan-500/0",
    border: "border-cyan-500/20",
    dot: "bg-cyan-400",
    title: "Smart chores",
    description:
      "Assign by child, age range, or everyone. Set recurring tasks. Require a photo as proof. Auto-approve if you trust the chaos.",
  },
  {
    num: "03",
    color: "from-amber-500/20 to-amber-500/0",
    border: "border-amber-500/20",
    dot: "bg-amber-400",
    title: "Points & rewards",
    description:
      "Kids earn points for every completed chore. Create custom rewards they actually want, then approve redemptions from your dashboard.",
  },
];

const steps = [
  {
    n: "1",
    title: "Create your family",
    body: "Sign up, add your children with their names and ages. Each child gets a unique monster avatar generated just for them.",
    color: "rgba(124,58,237,0.2)",
    border: "rgba(124,58,237,0.25)",
  },
  {
    n: "2",
    title: "Set up chores",
    body: "Build a chore library — assign to everyone, specific kids, or age groups. Toggle recurring schedules and photo proof requirements.",
    color: "rgba(6,182,212,0.15)",
    border: "rgba(6,182,212,0.2)",
  },
  {
    n: "3",
    title: "Kids log in on the family tablet",
    body: "Open /family on any shared device, pick a name, and enter an optional PIN. Kids see only their own chores and rewards.",
    color: "rgba(236,72,153,0.15)",
    border: "rgba(236,72,153,0.2)",
  },
  {
    n: "4",
    title: "Review & reward",
    body: "Approve completions, watch point balances grow, and sign off on reward redemptions — all from your parent dashboard.",
    color: "rgba(234,179,8,0.12)",
    border: "rgba(234,179,8,0.2)",
  },
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. Mylo is completely free to use. No subscriptions, no credit card.",
  },
  {
    q: "How many children can I add?",
    a: "As many as you need. Each child gets their own profile, avatar, and point ledger.",
  },
  {
    q: "Can kids use it independently?",
    a: "Yes. Share the /family link or QR code on your TV or tablet. Kids log in with their name (and optional PIN) and see their own dashboard.",
  },
  {
    q: "What happens to photos kids upload?",
    a: "Proof photos are stored securely and only visible to the parent who manages that family.",
  },
];

export default function LandingPage() {
  return (
    <div
      className="relative min-h-screen text-white overflow-hidden selection:bg-violet-500/30"
      style={{ background: "oklch(0.18 0.005 285)" }}
    >
      {/* Dot grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.055) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Animated glows */}
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)" }}
        animate={{ y: [0, -18, 0], x: [0, 12, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(236,72,153,0.18) 0%, transparent 70%)" }}
        animate={{ y: [0, 22, 0], x: [0, -14, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(6,182,212,0.14) 0%, transparent 70%)" }}
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-6xl mx-auto">
        <motion.span
          className="font-semibold tracking-tight text-lg"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          Mylo
        </motion.span>
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          <Link
            href="/login"
            className="text-sm text-white/40 hover:text-white transition-colors"
          >
            Sign in
          </Link>
        </motion.div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center pt-24 pb-20 px-6">
        <motion.div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 text-xs text-violet-300/70 mb-10 bg-violet-500/[0.07]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          Built for families
        </motion.div>

        <motion.h1
          className="text-[clamp(3rem,10vw,6.5rem)] font-semibold tracking-tight leading-[1.02]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.07 }}
        >
          Family chores,{" "}
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            gamified.
          </span>
        </motion.h1>

        <motion.p
          className="mt-7 text-base sm:text-lg text-white/40 max-w-sm leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}
        >
          Assign chores, track completions, reward the wins. Your kids will
          actually want to help.
        </motion.p>

        <motion.div
          className="flex items-center gap-3 mt-10"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.22 }}
        >
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90 active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
              boxShadow: "0 0 32px rgba(124,58,237,0.4)",
            }}
          >
            Get started free
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M1 7h12M7 1l6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center px-5 py-2.5 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 text-sm transition-colors"
          >
            Sign in
          </Link>
        </motion.div>

        {/* Floating stat pills */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-3 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {[
            { label: "Free forever", dot: "bg-violet-400" },
            { label: "No credit card", dot: "bg-cyan-400" },
            { label: "Family-first design", dot: "bg-pink-400" },
          ].map((pill) => (
            <span
              key={pill.label}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.07] text-xs text-white/30"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <span className={`w-1 h-1 rounded-full ${pill.dot} opacity-70`} />
              {pill.label}
            </span>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: 0.25 }}
        >
          <p className="text-xs text-white/25 tracking-widest uppercase font-medium">Features</p>
          <h2 className="text-2xl font-semibold mt-2 tracking-tight">Everything you need</h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.num}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease, delay: 0.3 + i * 0.1 }}
            >
              <FeatureCard {...f} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: 0.3 }}
        >
          <p className="text-xs text-white/25 tracking-widest uppercase font-medium">Process</p>
          <h2 className="text-2xl font-semibold mt-2 tracking-tight">Up and running in minutes</h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.n}
              className="rounded-xl border p-6"
              style={{ background: step.color, borderColor: step.border }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease, delay: 0.35 + i * 0.08 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white/60 border border-white/10"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                >
                  {step.n}
                </span>
                <h3 className="font-medium text-white/90 text-[15px]">{step.title}</h3>
              </div>
              <p className="text-sm text-white/35 leading-relaxed pl-9">{step.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-24">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: 0.4 }}
        >
          <p className="text-xs text-white/25 tracking-widest uppercase font-medium">FAQ</p>
          <h2 className="text-2xl font-semibold mt-2 tracking-tight">Common questions</h2>
        </motion.div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={faq.q}
              className="rounded-xl border border-white/[0.07] p-5"
              style={{ background: "rgba(255,255,255,0.02)" }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease, delay: 0.45 + i * 0.07 }}
            >
              <p className="text-sm font-medium text-white/80 mb-1.5">{faq.q}</p>
              <p className="text-sm text-white/35 leading-relaxed">{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <motion.section
        className="relative z-10 max-w-5xl mx-auto px-6 pb-24"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease, delay: 0.6 }}
      >
        <div
          className="relative rounded-2xl border border-white/[0.07] p-14 text-center overflow-hidden"
          style={{ background: "rgba(124,58,237,0.06)" }}
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-violet-500/10 to-transparent" />
          <h2 className="text-3xl font-semibold tracking-tight relative">
            Ready to bring order to the chaos?
          </h2>
          <p className="mt-3 text-white/35 relative">
            Free to use. No credit card required.
          </p>
          <Link
            href="/login"
            className="relative mt-8 inline-flex items-center gap-2 px-7 py-3 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90 active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
              boxShadow: "0 0 24px rgba(124,58,237,0.35)",
            }}
          >
            Create your family
          </Link>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.05] px-8 py-6 max-w-6xl mx-auto flex items-center justify-between">
        <span className="text-sm text-white/20">Mylo</span>
        <span className="text-xs text-white/15">© {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}

function FeatureCard({
  num,
  color,
  border,
  dot,
  title,
  description,
}: {
  num: string;
  color: string;
  border: string;
  dot: string;
  title: string;
  description: string;
}) {
  return (
    <div
      className={`relative rounded-xl border ${border} p-6 overflow-hidden group hover:border-opacity-40 transition-all`}
      style={{ background: "rgba(255,255,255,0.02)" }}
    >
      {/* Card glow */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${color} opacity-60 group-hover:opacity-100 transition-opacity`}
      />
      <div className="relative">
        <div className="flex items-center gap-2 mb-4">
          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
          <p className="text-xs text-white/20 font-mono tabular-nums">{num}</p>
        </div>
        <h3 className="font-medium text-white/90 mb-2 text-[15px]">{title}</h3>
        <p className="text-sm text-white/35 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
