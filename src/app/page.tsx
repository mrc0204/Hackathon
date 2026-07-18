"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Rooms from "@/components/Rooms";
import Facilities from "@/components/Facilities";
import FoodSection from "@/components/FoodSection";
import Gallery from "@/components/Gallery";
import WhyChooseUs from "@/components/WhyChooseUs";
import HostStory from "@/components/HostStory";
import Testimonials from "@/components/Testimonials";
import AiAssistant from "@/components/AiAssistant";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import BookingModal from "@/components/BookingModal";
import LoadingScreen from "@/components/LoadingScreen";
import { dbService, Room, ContactInfo, GalleryImage, DEFAULT_CONTACT, DEFAULT_ROOMS, DEFAULT_GALLERY } from "@/lib/db";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>(DEFAULT_ROOMS);
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);
  const [gallery, setGallery] = useState<GalleryImage[]>(DEFAULT_GALLERY);
  
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preselectedRoom, setPreselectedRoom] = useState("");
  const [dbLoading, setDbLoading] = useState(true);
  const [screenLoading, setScreenLoading] = useState(true);

  useEffect(() => {
    // 1. Subscribe to rooms data
    const unsubscribeRooms = dbService.subscribeRooms((data) => {
      if (data && data.length > 0) {
        setRooms(data);
      }
      setDbLoading(false);
    });

    // 2. Subscribe to contact configuration
    const unsubscribeContact = dbService.subscribeContact((data) => {
      if (data) {
        setContact(data);
      }
    });

    // 3. Subscribe to gallery
    const unsubscribeGallery = dbService.subscribeGallery((data) => {
      if (data && data.length > 0) {
        setGallery(data);
      }
    });

    return () => {
      unsubscribeRooms();
      unsubscribeContact();
      unsubscribeGallery();
    };
  }, []);

  // Automatically log out the admin after 2 seconds of going to the home page
  useEffect(() => {
    if (dbService.isAdminLoggedIn()) {
      const timer = setTimeout(() => {
        dbService.logoutAdmin().then(() => {
          console.log("Admin session cleared automatically after 2 seconds on the home page.");
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleOpenBooking = (roomId: string = "") => {
    setPreselectedRoom(roomId);
    setBookingOpen(true);
  };

  const showLoader = dbLoading || screenLoading;

  return (
    <>
      <AnimatePresence mode="wait">
        {showLoader && (
          <motion.div
            key="loader"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="fixed inset-0 z-50"
          >
            <LoadingScreen onFinished={() => setScreenLoading(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {!showLoader && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col min-h-screen"
        >
          {/* Header Navigation */}
          <Navbar />

          <main className="flex-1">
            {/* Hero Section */}
            <Hero />

            {/* Facilities Section (Amenities) */}
            <Facilities />

            {/* Food Section (Mess & Diet) */}
            <FoodSection />

            {/* Gallery Section (Masonry Tour) */}
            <Gallery gallery={gallery} />

            {/* Rooms Grid Section (Availability & Booking) */}
            <Rooms rooms={rooms} onBookClick={handleOpenBooking} />

            {/* Why Choose Us Section (Trust Pillars) */}
            <WhyChooseUs />

            {/* Host Story Section (Meet Rajesh Kumar) */}
            <HostStory />

            {/* Testimonials Section */}
            <Testimonials />

            {/* AI Assistant Section */}
            <AiAssistant />

            {/* Contact Section */}
            <Contact contact={contact} />
          </main>

          {/* Footer Navigation */}
          <Footer contact={contact} />

          {/* Booking Overlay Form with Calendar */}
          <BookingModal
            isOpen={bookingOpen}
            onClose={() => setBookingOpen(false)}
            rooms={rooms}
            preselectedRoomType={preselectedRoom}
          />
        </motion.div>
      )}
    </>
  );
}
