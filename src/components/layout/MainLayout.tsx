import React, { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { FloatingSocial } from './FloatingSocial';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { useScrollReveal } from '@/components/motion/useScrollReveal';

export function MainLayout({
  children,
  whatsappCourseName,
}: {
  children: React.ReactNode;
  whatsappCourseName?: string;
}) {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  useScrollReveal(mainRef);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      <ScrollProgress />
      <Header />
      <main ref={mainRef} id="main-content" className="flex-1">
        {/* Keyed by path so each new page slides in as the curtain lifts */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
      <Footer />
      <FloatingWhatsApp courseName={whatsappCourseName} />
      <FloatingSocial />
    </div>
  );
}
