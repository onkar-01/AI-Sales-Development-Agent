"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Search,
  Brain,
  Mail,
  Repeat,
  BarChart3,
  Inbox,
  ArrowRight,
  Check,
  ChevronDown,
  Users,
  Bot,
  Target,
  Zap,
  Megaphone,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PLANS } from "@/lib/plans";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5 },
};

// ---------------------------------------------------------------- Navbar
function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-2xl glass px-5 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Sparkles className="h-5 w-5 text-primary" />
          Growventra<span className="text-gradient">AI</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button variant="gradient" asChild>
            <Link href="/signup">Start free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------- Hero
function Hero() {
  return (
    <section className="relative overflow-hidden pb-24 pt-40">
      <div className="glow left-1/4 top-0 h-96 w-96 bg-violet-600" />
      <div className="glow right-1/4 top-32 h-80 w-80 bg-indigo-600" />
      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <motion.div {...fadeUp}>
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-primary" /> Multi-agent AI · Built for B2B outbound
          </span>
        </motion.div>
        <motion.h1
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl"
        >
          Your AI Sales Development Agent that <span className="text-gradient">never sleeps</span>
        </motion.h1>
        <motion.p
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
        >
          Growventra AI finds your ideal leads, researches every company, writes personalized cold
          emails, and runs follow-up sequences — so your team only talks to prospects who reply.
        </motion.p>
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button variant="gradient" size="lg" asChild>
            <Link href="/signup">
              Find my first leads <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="#how">See how it works</a>
          </Button>
        </motion.div>
        <motion.p {...fadeUp} transition={{ duration: 0.5, delay: 0.4 }} className="mt-4 text-xs text-muted-foreground">
          Free plan · No credit card required
        </motion.p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Problem
function Problem() {
  const problems = [
    { stat: "70%", text: "of an SDR's day is spent on research and data entry — not selling." },
    { stat: "8+ hrs", text: "to hand-research and write 20 truly personalized cold emails." },
    { stat: "<1%", text: "reply rates for generic, spray-and-pray outbound campaigns." },
  ];
  return (
    <section className="relative py-20">
      <div className="mx-auto max-w-6xl px-4">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Outbound is broken. Everyone knows it.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Hiring SDRs is expensive. Doing it yourself steals founder time. Automation tools blast
            templates that land in spam. There&apos;s a better way.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {problems.map((p, i) => (
            <motion.div key={i} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.1 }} className="glass rounded-2xl p-6 text-center">
              <p className="text-4xl font-extrabold text-gradient">{p.stat}</p>
              <p className="mt-3 text-sm text-muted-foreground">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- How it works
function HowItWorks() {
  const steps = [
    { icon: Target, title: "Describe your ICP", text: `Tell the agent who you sell to in plain English: "SaaS companies in India, 10–50 employees, who need website development."` },
    { icon: Search, title: "Agent finds leads", text: "The LeadResearchAgent analyzes your ICP, builds a search strategy, and returns scored companies with decision makers." },
    { icon: Brain, title: "Deep company research", text: "The CompanyAnalysisAgent reads their website and produces an intelligence report: pains, opportunities, personalization hooks." },
    { icon: Mail, title: "Personalized emails", text: "The EmailWriterAgent turns research into cold emails that reference what actually matters to each prospect." },
    { icon: Repeat, title: "Automated follow-ups", text: "Day 1, 3, 7, 14 — the FollowUpAgent writes a polite, value-first sequence that stops the moment they reply." },
    { icon: BarChart3, title: "Track & book meetings", text: "Replies sync from Gmail, the pipeline updates itself, and analytics show what's converting." },
  ];
  return (
    <section id="how" className="relative py-20">
      <div className="glow left-0 top-1/3 h-96 w-96 bg-fuchsia-700" />
      <div className="relative mx-auto max-w-6xl px-4">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">How your AI SDR works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Five specialized agents chained into one pipeline — from a one-line ICP to booked meetings.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div key={i} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.08 }} className="glass rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs font-semibold text-muted-foreground">STEP {i + 1}</span>
              </div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Demo workflow
function DemoWorkflow() {
  return (
    <section className="relative py-20">
      <div className="mx-auto max-w-5xl px-4">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">From ICP to inbox in minutes</h2>
        </motion.div>
        <motion.div {...fadeUp} className="glass-strong mt-10 overflow-hidden rounded-2xl">
          <div className="border-b border-white/10 px-5 py-3 text-xs text-muted-foreground">AI Research Agent</div>
          <div className="space-y-4 p-6 font-mono text-sm">
            <p className="text-violet-300">
              &gt; &quot;Find SaaS companies in India with 10-50 employees who need website development services&quot;
            </p>
            <div className="space-y-2 text-muted-foreground">
              <p><span className="text-emerald-400">✓</span> ICP analyzed — early-stage SaaS, IN, 10–50 employees, buyer: Founder / Head of Growth</p>
              <p><span className="text-emerald-400">✓</span> Search strategy generated — 5 sources, 12 keywords</p>
              <p><span className="text-emerald-400">✓</span> 8 companies found · scored 62–91 · decision makers identified</p>
              <p><span className="text-emerald-400">✓</span> Research report ready for &quot;Acme CRM&quot; — 4 pain points, 3 hooks</p>
              <p><span className="text-emerald-400">✓</span> 3 email variants drafted — friendly · professional · short</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/30 p-4 font-sans text-sm">
              <p className="text-xs text-muted-foreground">Subject: <span className="text-foreground">quick idea for your onboarding flow</span></p>
              <p className="mt-2 text-muted-foreground">
                Hey Rahul — noticed Acme CRM just expanded the product team. Growth like that usually
                exposes the website: your signup flow still routes through three pages. We rebuilt a
                similar flow for a Pune SaaS and lifted trial conversions 22%. Worth a 15-minute look?
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Features
function Features() {
  const features = [
    { icon: Search, title: "AI Lead Finder", text: "Natural-language ICP → scored lead list with decision makers." },
    { icon: Brain, title: "Company Intelligence", text: "Website-grounded research reports for every prospect." },
    { icon: Mail, title: "Email Generator", text: "Three tones, subject lines, CTAs — saved to your library." },
    { icon: Repeat, title: "Follow-up Sequences", text: "4-touch sequences that feel human, not robotic." },
    { icon: Megaphone, title: "Campaign Manager", text: "Group leads, attach sequences, track every status." },
    { icon: Inbox, title: "Gmail Sync", text: "Send from your own Gmail. Replies update your pipeline." },
    { icon: BarChart3, title: "Analytics", text: "Open, reply, and conversion rates plus best-performing copy." },
    { icon: Users, title: "Team Workspaces", text: "Shared leads, campaigns, and AI history across your team." },
  ];
  return (
    <section id="features" className="relative py-20">
      <div className="glow right-0 top-1/4 h-96 w-96 bg-indigo-700" />
      <div className="relative mx-auto max-w-6xl px-4">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything an SDR does. Automated.</h2>
        </motion.div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div key={i} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }} className="glass rounded-2xl p-5">
              <f.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Pricing
function Pricing() {
  const order: (keyof typeof PLANS)[] = ["free", "starter", "growth", "scale"];
  return (
    <section id="pricing" className="relative py-20">
      <div className="mx-auto max-w-6xl px-4">
        <motion.div {...fadeUp} className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Simple pricing that scales with you</h2>
          <p className="mt-3 text-muted-foreground">Start free. Upgrade when the replies start coming in.</p>
        </motion.div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {order.map((key, i) => {
            const plan = PLANS[key];
            const featured = key === "growth";
            return (
              <motion.div
                key={key}
                {...fadeUp}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={cn(
                  "glass relative flex flex-col rounded-2xl p-6",
                  featured && "border-primary/50 shadow-lg shadow-violet-900/30"
                )}
              >
                {featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-0.5 text-xs font-semibold">
                    Most popular
                  </span>
                )}
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="mt-2">
                  <span className="text-3xl font-extrabold">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/mo</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" /> {f}
                    </li>
                  ))}
                </ul>
                <Button variant={featured ? "gradient" : "outline"} className="mt-6 w-full" asChild>
                  <Link href="/signup">{plan.price === 0 ? "Start free" : "Get started"}</Link>
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- FAQ
function FAQ() {
  const faqs = [
    { q: "Where do the leads come from?", a: "The LeadResearchAgent analyzes your ICP and generates candidate companies with likely decision makers. Contact emails are placeholders to verify — connect a data provider (e.g. Apollo) for verified contacts, or import your own lists via CSV." },
    { q: "Will emails send from my address?", a: "Yes. Connect Gmail with OAuth and every email sends from your own account, so deliverability and replies stay with you. Nothing sends without your explicit action." },
    { q: "How is this different from a template tool?", a: "Templates swap in {first_name}. Growventra AI researches each company first, then writes the email from that research — the personalization is real, which is why reply rates are higher." },
    { q: "Which AI models power the agents?", a: "Anthropic's Claude models drive all five agents. Each agent has its own system prompt, input/output schema, validation, and automatic error recovery." },
    { q: "Can my team share a workspace?", a: "Yes — leads, campaigns, emails, and AI history are workspace-scoped, and paid plans include multiple seats." },
    { q: "Is there a free plan?", a: "Yes: 25 AI-found leads, 50 generated emails, and 10 research reports per month, forever free." },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-4">
        <motion.h2 {...fadeUp} className="text-center text-3xl font-bold sm:text-4xl">
          Frequently asked questions
        </motion.h2>
        <div className="mt-10 space-y-3">
          {faqs.map((f, i) => (
            <motion.div key={i} {...fadeUp} transition={{ duration: 0.35, delay: i * 0.05 }} className="glass overflow-hidden rounded-xl">
              <button
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium"
                onClick={() => setOpen(open === i ? null : i)}
              >
                {f.q}
                <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open === i && "rotate-180")} />
              </button>
              {open === i && <p className="px-5 pb-4 text-sm text-muted-foreground">{f.a}</p>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- CTA + Footer
function CTA() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="glow left-1/3 top-0 h-96 w-96 bg-violet-600" />
      <div className="relative mx-auto max-w-3xl px-4 text-center">
        <motion.div {...fadeUp}>
          <Bot className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
            Hire your AI SDR <span className="text-gradient">today</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Your first 25 leads, researched and written for, are free. It takes two minutes to see it work.
          </p>
          <Button variant="gradient" size="lg" className="mt-8" asChild>
            <Link href="/signup">
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row">
        <p className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" /> Growventra AI © {new Date().getFullYear()}
        </p>
        <div className="flex gap-6">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <Link href="/login" className="hover:text-foreground">Log in</Link>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navbar />
      <Hero />
      <Problem />
      <HowItWorks />
      <DemoWorkflow />
      <Features />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}
