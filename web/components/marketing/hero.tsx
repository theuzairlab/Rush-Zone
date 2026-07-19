"use client";

import { motion } from "framer-motion";

const FEATURES = [
  {
    title: "Tournaments",
    description: "Bracket-style competitions with FC entry fees, live rosters, and instant prize pools.",
  },
  {
    title: "1v1 Arena",
    description: "High-stakes custom duels with escrow-locked FC and admin-verified results.",
  },
  {
    title: "FC Wallet",
    description: "Deposit, withdraw, and send FC securely. Your competitive economy, built in.",
  },
  {
    title: "Clans & Community",
    description: "Build your squad, climb ranks, and stay connected with official admin broadcasts.",
  },
] as const;

export function MarketingHero() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-16">
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "var(--spark)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
        style={{ background: "var(--blue)" }}
      />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <span className="mb-4 inline-block rounded-full border border-[var(--spark)]/30 bg-[var(--spark-soft)] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--spark)]">
            Free Fire Esports Platform
          </span>
          <h1 className="mb-6 font-display text-5xl font-black leading-tight tracking-tight md:text-6xl">
            The premium esports OS for{" "}
            <span className="text-spark-gradient">competitive gamers</span>
          </h1>
          <p className="mb-10 max-w-xl text-lg leading-relaxed text-[var(--text-2)]">
            Rush Zone brings tournaments, clans, 1v1 challenges, and an FC wallet
            into one mobile-first competitive ecosystem — built for Pakistan and South
            Asia.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              id="download"
              href="#download"
              className="rounded-full bg-[var(--spark)] px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-lg shadow-[rgba(255,107,44,0.35)] transition-transform hover:scale-[1.02]"
            >
              Download App
            </a>
            <a
              href="#features"
              className="rounded-full border border-[var(--border-s)] px-8 py-4 text-sm font-bold text-[var(--text)] transition-colors hover:bg-[var(--bg-active)]"
            >
              Explore Features
            </a>
          </div>
        </motion.div>

        <motion.div
          id="features"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rz-card"
            >
              <h3 className="mb-2 font-display text-lg font-bold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--text-2)]">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
