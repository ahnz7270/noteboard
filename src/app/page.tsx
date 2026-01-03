"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { fadeInUp, staggerContainer, scaleUp } from "@/blackbirdtheme/animations";
import { Sparkles, Layers, ShieldCheck, Zap, Globe } from "lucide-react";
import { BackgroundNodes } from "@/components/background-nodes";

export default function Home() {
  const scrollToFeatures = () => {
    const features = document.getElementById('features');
    features?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden relative selection:bg-primary/30">
      {/* Background Elements */}
      <BackgroundNodes />
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(219,39,119,0.08),transparent_70%)]" />
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 group-hover:scale-110 transition-transform">
            <Zap className="w-6 h-6 text-primary" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">NoteBoard</span>
        </div>

        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" className="text-foreground/60 hover:text-primary hover:bg-primary/5">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild className="rounded-full px-6 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
            <Link href="/login">Get Started</Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 flex flex-col items-center text-center">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-8"
        >
          <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Redefining Board Management</span>
          </motion.div>

          <motion.h1 
            variants={fadeInUp}
            className="text-6xl md:text-8xl font-bold tracking-tighter text-foreground drop-shadow-sm"
          >
            NoteBoard
          </motion.h1>

          <motion.p 
            variants={fadeInUp}
            className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed font-medium"
          >
            A sophisticated workspace for Blackbird Company executives to orchestrate strategy, 
            share insights, and visualize the future of our digital ecosystem.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button asChild size="lg" className="h-14 px-10 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/20 hover:scale-105 transition-transform">
              <Link href="/login">Enter Portal</Link>
            </Button>
            <Button 
              onClick={scrollToFeatures}
              variant="outline" 
              size="lg" 
              className="h-14 px-10 rounded-2xl text-lg font-bold border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
            >
              View Showcase
            </Button>
          </motion.div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          id="features"
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full max-w-5xl"
        >
          {[
            { 
              title: 'Secure Governance', 
              icon: <ShieldCheck />, 
              desc: 'Enterprise-grade security for your most sensitive board discussions and documents.' 
            },
            { 
              title: 'Strategic Flow', 
              icon: <Layers />, 
              desc: 'Visualize complex organizational structures and project lifecycles with precision.' 
            },
            { 
              title: 'Global Access', 
              icon: <Globe />, 
              desc: 'Collaborate seamlessly across time zones with real-time synchronization.' 
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              variants={scaleUp}
              className="glass-effect p-8 rounded-3xl hover-glow group text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                {feature.icon}
              </div>
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-primary/20"> 
                {React.cloneElement(feature.icon, { className: 'w-6 h-6 text-primary' })}
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">{feature.title}</h3>
              <p className="text-sm text-foreground/60 leading-relaxed font-medium">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>

      {/* Footer Decoration */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
    </div>
  );
}
