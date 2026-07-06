"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="glow left-1/4 top-10 h-96 w-96 bg-violet-600" />
      <div className="glow bottom-10 right-1/4 h-80 w-80 bg-indigo-600" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-strong relative w-full max-w-md rounded-2xl p-8"
      >
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-lg font-bold">
          <Sparkles className="h-5 w-5 text-primary" />
          Growventra<span className="text-gradient">AI</span>
        </Link>
        <h1 className="text-center text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </motion.div>
    </div>
  );
}
