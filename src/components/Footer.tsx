"use client";

import React from "react";
import Link from "next/link";
import { 
  Home, 
  Phone, 
  Mail, 
  MapPin,
  ArrowUp,
  MessageCircle
} from "lucide-react";
import { ContactInfo } from "@/lib/db";

interface FooterProps {
  contact: ContactInfo;
}

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export default function Footer({ contact }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", href: "#home" },
    { name: "Facilities", href: "#facilities" },
    { name: "Gallery", href: "#gallery" },
    { name: "Rooms", href: "#rooms" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "AI Assistant", href: "#ai-assistant" },
    { name: "Contact", href: "#contact" },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fbLink = contact.facebookLink || "#";
  const igLink = contact.instagramLink || "#";
  const waLink = contact.whatsappLink || "#";

  return (
    <footer className="bg-[#3a2d26] text-[#f5f2eb]/80 border-t border-[#4a3a31] relative">
      {/* Upper Footer */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          
          {/* Column 1: Brand details & Social Handlers */}
          <div className="lg:col-span-5 space-y-6">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#d5987d] to-[#ECC272] flex items-center justify-center text-[#3a2d26] shadow-md shadow-primary-main/20">
                <Home size={18} className="stroke-[2.5]" />
              </div>
              <span className="text-2xl tracking-tight text-[#f5f2eb]" style={{ fontFamily: 'Maybro, serif' }}>
                MQ<span className="text-[#d5987d]">BoysPG</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-[#f5f2eb]/60 leading-relaxed font-sans font-medium">
              MQBoysPG is dedicated to providing high-quality, secure, and comfortable co-living spaces for boys and young professionals.
            </p>
            
            {/* Social Handlers */}
            <div className="flex items-center gap-3 text-[#f5f2eb]/60">
              <a 
                href={fbLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-3 rounded-xl bg-[#48382f] border border-[#59463b] hover:bg-[#a96f56] hover:border-[#a96f56] hover:text-white transition-all duration-300" 
                aria-label="Facebook"
              >
                <FacebookIcon />
              </a>
              <a 
                href={igLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-3 rounded-xl bg-[#48382f] border border-[#59463b] hover:bg-[#a96f56] hover:border-[#a96f56] hover:text-white transition-all duration-300" 
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
              <a 
                href={waLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-3 rounded-xl bg-[#48382f] border border-[#59463b] hover:bg-[#a96f56] hover:border-[#a96f56] hover:text-white transition-all duration-300 flex items-center justify-center" 
                aria-label="WhatsApp"
              >
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3 space-y-5">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#f5f2eb] font-poppins">
              Quick Links
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm font-sans font-semibold">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a 
                    href={link.href} 
                    className="hover:text-[#d5987d] transition-colors duration-200"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div className="lg:col-span-4 space-y-5">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#f5f2eb] font-poppins">
              Contact Info
            </h4>
            <ul className="space-y-4.5 text-xs sm:text-sm font-sans font-semibold">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="text-[#d5987d] shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-[#d5987d] shrink-0" />
                <a href={`tel:${contact.phone}`} className="hover:text-[#d5987d] transition-colors">
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-[#d5987d] shrink-0" />
                <a href={`mailto:${contact.email}`} className="hover:text-[#d5987d] transition-colors">
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Lower Footer */}
      <div className="border-t border-[#4a3a31] bg-[#2f231d] py-6">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#f5f2eb]/50 font-medium">
          <p>© {currentYear} MQBoysPG. All rights reserved.</p>
          
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-[#d5987d] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#d5987d] transition-colors">Terms of Service</a>
            
            {/* Back to Top Scroll Button */}
            <button
              onClick={scrollToTop}
              className="p-2.5 rounded-xl bg-[#48382f] hover:bg-primary-main text-[#f5f2eb]/70 hover:text-white border border-[#59463b] transition-all cursor-pointer focus:outline-none shadow-lg"
              aria-label="Scroll back to top"
            >
              <ArrowUp size={14} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
