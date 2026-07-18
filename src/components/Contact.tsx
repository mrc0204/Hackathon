"use client";

import React, { useState } from "react";
import { Phone, Mail, MapPin, User, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { ContactInfo } from "@/lib/db";

interface ContactProps {
  contact: ContactInfo;
}

export default function Contact({ contact }: ContactProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Pre-configured WhatsApp text
  const waMessage = encodeURIComponent(
    "Hi PGOS! I visited your website and would like to check availability and book a room. Could you please guide me?"
  );
  
  // Construct dynamic WhatsApp Link
  const whatsappUrl = `https://wa.me/${contact.whatsapp}?text=${waMessage}`;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone.replace(/[\s()-]/g, ""))) {
      newErrors.phone = "Please enter a valid 10-digit mobile number";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (!formData.message.trim()) newErrors.message = "Message is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    // Mock submit process
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setSubmitSuccess(false), 5000);
    }, 1500);
  };

  return (
    <section id="contact" className="py-24 bg-bg-main relative overflow-hidden scroll-mt-20">
      
      {/* Decorative Blob */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-main/5 text-xs font-extrabold uppercase tracking-widest text-primary-main">
            <Mail size={12} />
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight">
            Connect With Us
          </h2>
          <p className="text-muted-main text-base sm:text-lg leading-relaxed">
            Have queries about hostel facilities or ready to book? Send us a message or contact us directly.
          </p>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch overflow-hidden w-full py-4">
          
          {/* Left Column: Direct Info card sliding in from the left */}
          <motion.div
            initial={{ opacity: 0, x: -120 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="bg-card-main rounded-3xl border border-border-main p-6.5 shadow-[0_4px_30px_rgba(0,0,0,0.02)] space-y-6 flex flex-col justify-between"
          >
            <div>
              <h3 className="font-poppins font-bold text-lg text-text-main mb-6">
                Direct Contact Details
              </h3>
              
              <div className="space-y-4">
                {/* Manager Name */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-bg-main text-text-main flex items-center justify-center border border-border-main shrink-0 shadow-sm">
                    <User size={18} />
                  </div>
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-widest text-muted-main">Warden & Owner</span>
                    <span className="text-sm font-bold text-text-main">{contact.ownerName}</span>
                  </div>
                </div>

                {/* Call Now */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 flex items-center justify-center border border-border-main shrink-0 shadow-sm">
                    <Phone size={18} />
                  </div>
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-widest text-muted-main">Phone Support</span>
                    <a href={`tel:${contact.phone}`} className="text-sm font-bold text-text-main hover:text-primary-main transition-colors">
                      {contact.phone}
                    </a>
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-bg-main text-text-main flex items-center justify-center border border-border-main shrink-0 shadow-sm">
                    <Mail size={18} />
                  </div>
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-widest text-muted-main">Email Support</span>
                    <a href={`mailto:${contact.email}`} className="text-sm font-bold text-text-main hover:text-primary-main transition-colors">
                      {contact.email}
                    </a>
                  </div>
                </div>

                {/* Physical Location */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-bg-main text-text-main flex items-center justify-center border border-border-main shrink-0 shadow-sm">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-widest text-muted-main">PG Address</span>
                    <span className="text-[12px] font-bold text-text-main leading-relaxed">
                      {contact.address}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Actions */}
            <div className="flex gap-3 pt-6 border-t border-border-main">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
              >
                <MessageCircle size={16} className="fill-white" />
                WhatsApp
              </a>
              <a
                href={`tel:${contact.phone}`}
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-border-main hover:border-primary-main hover:bg-primary-main/5 text-text-main text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                <Phone size={16} />
                Call Support
              </a>
            </div>
          </motion.div>

          {/* Right Column: Embedded Google Map sliding in from the right */}
          <motion.div
            initial={{ opacity: 0, x: 120 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl overflow-hidden border border-border-main shadow-[0_4px_30px_rgba(0,0,0,0.02)] min-h-[320px] bg-slate-200"
          >
            <iframe
              title="PGOS Map Location"
              src={contact.mapsLink}
              className="w-full h-full border-0 min-h-[320px]"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
