"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles, Layers, MousePointer2 } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { fadeInUp, staggerContainer, scaleUp } from './animations';

const ExampleComponent: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="p-8 space-y-12 max-w-4xl mx-auto">
      {/* Theme Toggle Section */}
      <motion.section 
        variants={fadeInUp}
        initial="initial"
        animate="animate"
        className="text-center space-y-4"
      >
        <h1 className="text-4xl font-bold tracking-tight">Blackbird Theme</h1>
        <p className="text-muted-foreground">
          A baseline for modern, dark-first, animated user interfaces.
        </p>
        <button
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-all active:scale-95"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
        </button>
      </motion.section>

      {/* Feature Grid */}
      <motion.div 
        variants={staggerContainer}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {[
          { title: 'Glassmorphism', icon: <Sparkles />, desc: 'Soft blurs and subtle borders for a premium feel.' },
          { title: 'Animations', icon: <Layers />, desc: 'Fluid Framer Motion transitions for every element.' },
          { title: 'Interactivity', icon: <MousePointer2 />, desc: 'Responsive hover states and tactile feedback.' }
        ].map((feature, i) => (
          <motion.div
            key={i}
            variants={scaleUp}
            className="glass-effect p-6 rounded-2xl hover-glow cursor-default group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              {React.cloneElement(feature.icon as React.ReactElement<{ className?: string }>, { className: 'w-6 h-6' })}
            </div>
            <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {feature.desc}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Floating Elements Demo */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold">Native Animations</h2>
        <div className="flex flex-wrap gap-4">
          <div className="animate-float glass-effect px-8 py-4 rounded-xl">
            Floating Element
          </div>
          <div className="relative overflow-hidden glass-effect px-8 py-4 rounded-xl">
            <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12" />
            Shimmer Effect
          </div>
        </div>
      </section>
    </div>
  );
};

export default ExampleComponent;
