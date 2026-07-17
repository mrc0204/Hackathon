"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldAlert, Home } from "lucide-react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 25,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Determine active section based on scroll position
      const sections = ["home", "facilities", "gallery", "rooms", "testimonials", "ai-assistant", "contact"];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      const id = href.substring(1);
      const element = document.getElementById(id);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: "smooth" });
        setIsOpen(false);
      }
    }
  };

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Facilities", href: "#facilities" },
    { name: "Gallery", href: "#gallery" },
    { name: "Rooms", href: "#rooms" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "Contact", href: "#contact" },
    { name: "AI Assistant", href: "#ai-assistant" },
  ];

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-bg-main/80 backdrop-blur-lg border-b border-border-main shadow-[0_4px_30px_rgba(0,0,0,0.02)] py-3.5"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          {/* Logo on Left */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-main to-secondary-main flex items-center justify-center text-white shadow-md shadow-primary-main/20 group-hover:scale-105 transition-all duration-300">
              <Home size={20} className="stroke-[2.5]" />
            </div>
            <span className="text-2xl tracking-tight text-text-main" style={{ fontFamily: 'Maybro, serif' }}>
              MQ<span className="text-primary-main">BoysPG</span>
            </span>
          </Link>

          {/* Centered Navigation Links */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const sectionId = link.href.substring(1);
              const isActive = activeSection === sectionId;
              
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className={`relative px-4.5 py-2 rounded-full text-[13px] tracking-widest uppercase transition-all duration-300 z-10 select-none ${
                    isActive
                      ? "text-text-main"
                      : "text-muted-main hover:text-text-main hover:-translate-y-[0.5px]"
                  }`}
                  style={{ fontFamily: 'Norway, sans-serif' }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeBubble"
                      className="absolute inset-0 bg-[#a96f56]/20 dark:bg-[#a96f56]/30 backdrop-blur-md border border-[#a96f56]/30 rounded-full shadow-[0_6px_16px_rgba(169,111,86,0.08),inset_0_3px_5px_rgba(255,255,255,0.45),inset_0_-2px_3px_rgba(0,0,0,0.1)] -z-10"
                      transition={{ 
                        type: "spring", 
                        stiffness: 200, 
                        damping: 18, 
                        mass: 0.8
                      }}
                    >
                      {/* Realistic top glare/reflection highlight */}
                      <div className="absolute inset-x-3.5 top-0.5 h-[5px] bg-white/30 rounded-full filter blur-[0.5px] pointer-events-none" />
                    </motion.div>
                  )}
                  {link.name}
                </a>
              );
            })}
          </div>

          {/* CTA & Controls on Right */}
          <div className="hidden md:flex items-center gap-5">
            <ThemeToggle />
            <Link
              href="/admin/login"
              className="flex items-center gap-1.5 px-4 py-2 border border-border-main hover:border-primary-main rounded-full text-[13px] font-bold uppercase text-text-main transition-all duration-300 cursor-pointer"
            >
              <ShieldAlert size={15} />
              Admin
            </Link>
            <a
              href="#rooms"
              onClick={(e) => handleScrollTo(e, "#rooms")}
              className="px-6 py-2.5 btn-premium text-[11px] font-extrabold uppercase tracking-widest rounded-full shadow-lg shadow-primary-main/20 hover:shadow-primary-main/30 hover:translate-y-[-1px] transition-all duration-300 cursor-pointer"
            >
              Book Now
            </a>
          </div>

          {/* Mobile Hamburger & Theme Switcher */}
          <div className="flex md:hidden items-center gap-4">
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative p-2.5 rounded-xl text-muted-main hover:bg-primary-main/5 transition-colors focus:outline-none"
              aria-label="Toggle menu"
            >
              <div className="w-6 h-5 relative flex flex-col justify-between items-center">
                <span className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 origin-left ${isOpen ? "rotate-45 translate-x-[2px] translate-y-[-1px]" : ""}`} />
                <span className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 ${isOpen ? "opacity-0 translate-x-4" : ""}`} />
                <span className={`w-6 h-[2px] bg-current rounded-full transition-all duration-300 origin-left ${isOpen ? "-rotate-45 translate-x-[2px] translate-y-[1px]" : ""}`} />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu with AnimatePresence */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden absolute top-full left-0 w-full bg-bg-main border-b border-border-main shadow-xl overflow-hidden flex flex-col px-6 py-6 gap-6"
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className={`text-[14px] uppercase tracking-wide py-1.5 transition-colors ${
                    activeSection === link.href.substring(1)
                      ? "text-primary-main"
                      : "text-text-main hover:text-primary-main"
                  }`}
                  style={{ fontFamily: 'Norway, sans-serif' }}
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="border-t border-border-main pt-6 flex flex-col gap-4">
              <Link
                href="/admin/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 border border-border-main text-text-main hover:border-primary-main rounded-full text-xs font-bold uppercase cursor-pointer"
              >
                <ShieldAlert size={15} />
                Admin Dashboard
              </Link>
              <a
                href="#rooms"
                onClick={(e) => handleScrollTo(e, "#rooms")}
                className="w-full text-center py-3.5 btn-premium text-xs font-extrabold uppercase tracking-widest rounded-full shadow-lg cursor-pointer"
              >
                Book Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll Progress Bar - Solid primary color under navbar */}
      <motion.div
        style={{ scaleX }}
        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary-main origin-left"
      />
    </nav>
  );
}
