import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';

export function MainLayout({
  children,
  whatsappCourseName,
}: {
  children: React.ReactNode;
  whatsappCourseName?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp courseName={whatsappCourseName} />
    </div>
  );
}
