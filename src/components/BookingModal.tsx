"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, User, Phone, Mail, MessageSquare, CheckCircle, Loader, ChevronLeft, ChevronRight, Clock, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { dbService, Room } from "@/lib/db";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: Room[];
  preselectedRoomType?: string;
}

export default function BookingModal({
  isOpen,
  onClose,
  rooms,
  preselectedRoomType = "",
}: BookingModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "+91",
    email: "",
    roomType: "",
    message: "",
  });

  // Calendar States
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [stayDuration, setStayDuration] = useState<number>(6); // Default 6 months

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        phone: "+91",
        roomType: preselectedRoomType || (rooms.length > 0 ? rooms[0].id : ""),
      }));
      setSelectedDate(null);
      setStayDuration(6);
      setCurrentMonth(new Date());
      setSubmitSuccess(false);
      setErrors({});
      setErrorMessage("");
    }
  }, [isOpen, preselectedRoomType, rooms]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    
    const cleanPhone = formData.phone.replace(/[\s()+-]/g, "");
    const localPhone = cleanPhone.startsWith("91") && cleanPhone.length > 10 ? cleanPhone.substring(2) : cleanPhone;
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!formData.phone.trim() || formData.phone.trim() === "+91") {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(localPhone)) {
      newErrors.phone = "Please enter a valid 10-digit mobile number";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Please enter a valid email address";
      }
    }

    if (!formData.roomType) newErrors.roomType = "Room occupancy type is required";
    if (!selectedDate) {
      newErrors.moveInDate = "Please select a move-in date on the calendar";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const dateStr = selectedDate ? selectedDate.toISOString().split("T")[0] : "";
      
      const selectedRoom = rooms.find(r => r.id === formData.roomType);
      const sharingTypeName = selectedRoom ? selectedRoom.name : formData.roomType;

      await dbService.bookRoom({
        full_name: formData.name,
        mobile_number: formData.phone,
        email: formData.email || undefined,
        sharing_type: sharingTypeName,
        preferred_move_in_date: dateStr,
        expected_stay_duration: stayDuration,
        message: formData.message || undefined,
      });

      // Show toast
      setToastMsg("Reservation submitted successfully. Our team will contact you shortly.");
      setTimeout(() => setToastMsg(""), 4000);

      setSubmitSuccess(true);
      // Reset form
      setFormData({
        name: "",
        phone: "+91",
        email: "",
        roomType: "",
        message: "",
      });
      setSelectedDate(null);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calendar Calculation Helpers
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleMonthNav = (direction: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1));
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const daysCells = [];

    // Empty padding slots
    for (let i = 0; i < firstDay; i++) {
      daysCells.push(<div key={`empty-${i}`} className="h-9" />);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const isPast = dateObj < today;
      const isBooked = false;
      const isSelected = selectedDate && selectedDate.toDateString() === dateObj.toDateString();
      const isSelectable = !isPast && !isBooked;

      daysCells.push(
        <button
          key={`day-${day}`}
          type="button"
          disabled={!isSelectable}
          onClick={() => setSelectedDate(dateObj)}
          className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold font-sans transition-all cursor-pointer ${
            isSelected
              ? "bg-secondary-main text-white shadow-md shadow-secondary-main/20 scale-105"
              : isSelectable
                ? "bg-bg-main text-text-main hover:bg-primary-main hover:text-white"
                : isBooked
                  ? "bg-rose-50 dark:bg-rose-950/20 text-rose-300 dark:text-rose-800 cursor-not-allowed border border-dashed border-rose-100 dark:border-rose-950/40"
                  : "text-slate-300 dark:text-slate-700 cursor-not-allowed" // past date
          }`}
        >
          {day}
        </button>
      );
    }
    return daysCells;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <AnimatePresence>
      {toastMsg && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-55 px-6 py-3 bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-xl flex items-center gap-2">
          <CheckCircle size={14} />
          {toastMsg}
        </div>
      )}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.45 }}
            className="relative w-full max-w-4xl bg-card-main rounded-3xl shadow-2xl border border-border-main overflow-hidden z-10 grid grid-cols-1 md:grid-cols-12 gap-0"
          >
            {/* Close Trigger Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl bg-bg-main hover:bg-border-main/50 text-muted-main transition-colors duration-200 focus:outline-none z-20 cursor-pointer"
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            {submitSuccess ? (
              /* Success layout */
              <div className="col-span-12 p-10 md:p-16 text-center flex flex-col items-center justify-center space-y-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30"
                >
                  <CheckCircle size={32} />
                </motion.div>
                
                <h3 className="text-3xl font-poppins font-black text-text-main">
                  Reservation Received!
                </h3>
                <p className="text-muted-main max-w-md font-sans font-medium text-sm leading-relaxed">
                  Thank you for booking with MQBoysPG. We have logged your request. Our property warden, Rajesh Kumar, will contact you via phone or WhatsApp in 2-4 hours to confirm your move-in slot.
                </p>

                <div className="bg-bg-main rounded-2xl p-6 text-left border border-border-main max-w-lg w-full space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-muted-main">Move-In Checklist</h4>
                  <ul className="text-xs space-y-2.5 text-text-main font-sans font-semibold">
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>Please keep your College ID or Corporate Offer Letter ready.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>Provide one copy of Govt ID (Aadhaar Card / Passport).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>One month rent security deposit payable at check-in.</span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={onClose}
                  className="px-8 py-3.5 btn-premium text-xs font-extrabold uppercase tracking-widest rounded-xl shadow-lg cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            ) : (
              /* Split Form & Calendar details */
              <>
                {/* Left Side: Fields Form */}
                <div className="col-span-12 md:col-span-6 p-8 md:p-10 border-b md:border-b-0 md:border-r border-border-main flex flex-col justify-between space-y-6">
                  <div>
                    <h3 className="text-2xl font-poppins font-black text-text-main">
                      Reserve Your Bed
                    </h3>
                    <p className="text-xs text-muted-main mt-1 leading-relaxed font-sans font-medium">
                      Fill out your contact details and check room availability on the calendar.
                    </p>
                  </div>

                  {errorMessage && (
                    <div className="p-3.5 text-xs bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl border border-rose-100 dark:border-rose-950 font-semibold">
                      {errorMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div className="relative">
                      <input
                        type="text"
                        required
                        id="form-name"
                        placeholder=" "
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`block px-4 py-3.5 w-full text-xs text-text-main bg-bg-main rounded-2xl border appearance-none focus:outline-none focus:ring-0 peer ${
                          errors.name ? "border-danger-main focus:border-danger-main" : "border-border-main focus:border-primary-main"
                        }`}
                      />
                      <label
                        htmlFor="form-name"
                        className="absolute text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-card-main px-1.5 peer-focus:px-1.5 peer-focus:text-primary-main peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
                      >
                        Full Name *
                      </label>
                      {errors.name && <p className="text-[9px] text-danger-main mt-1 font-semibold">{errors.name}</p>}
                    </div>

                    {/* Phone Number */}
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        id="form-phone"
                        placeholder=" "
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className={`block px-4 py-3.5 w-full text-xs text-text-main bg-bg-main rounded-2xl border appearance-none focus:outline-none focus:ring-0 peer ${
                          errors.phone ? "border-danger-main focus:border-danger-main" : "border-border-main focus:border-primary-main"
                        }`}
                      />
                      <label
                        htmlFor="form-phone"
                        className="absolute text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-card-main px-1.5 peer-focus:px-1.5 peer-focus:text-primary-main peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
                      >
                        Mobile Number *
                      </label>
                      {errors.phone && <p className="text-[9px] text-danger-main mt-1 font-semibold">{errors.phone}</p>}
                    </div>

                    {/* Email */}
                    <div className="relative">
                      <input
                        type="email"
                        id="form-email"
                        placeholder=" "
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`block px-4 py-3.5 w-full text-xs text-text-main bg-bg-main rounded-2xl border appearance-none focus:outline-none focus:ring-0 peer ${
                          errors.email ? "border-danger-main focus:border-danger-main" : "border-border-main focus:border-primary-main"
                        }`}
                      />
                      <label
                        htmlFor="form-email"
                        className="absolute text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-card-main px-1.5 peer-focus:px-1.5 peer-focus:text-primary-main peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
                      >
                        Email Address (Optional)
                      </label>
                      {errors.email && <p className="text-[9px] text-danger-main mt-1 font-semibold">{errors.email}</p>}
                    </div>

                    {/* Room Type selection */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                        Sharing Type *
                      </label>
                      <select
                        value={formData.roomType}
                        onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                        className="w-full px-4 py-3 bg-bg-main border border-border-main rounded-2xl text-xs font-semibold text-text-main focus:border-primary-main focus:ring-0"
                      >
                        {rooms.map((room) => (
                          <option key={room.id} value={room.id} disabled={room.availableRooms <= 0}>
                            {room.name} ({room.availableRooms > 0 ? `${room.availableRooms} Left` : "Sold Out"})
                          </option>
                        ))}
                      </select>
                      {errors.roomType && <p className="text-[9px] text-danger-main mt-1 font-semibold">{errors.roomType}</p>}
                    </div>

                    {/* Message */}
                    <div className="relative">
                      <textarea
                        id="form-message"
                        rows={2}
                        placeholder=" "
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="block px-4 py-3 w-full text-xs text-text-main bg-bg-main rounded-2xl border border-border-main appearance-none focus:outline-none focus:ring-0 focus:border-primary-main peer resize-none"
                      />
                      <label
                        htmlFor="form-message"
                        className="absolute text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-card-main px-1.5 peer-focus:px-1.5 peer-focus:text-primary-main peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-4 peer-placeholder-shown:top-5 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
                      >
                        Message / Queries
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-4 btn-premium text-xs font-extrabold uppercase tracking-widest rounded-2xl shadow-lg cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader size={13} className="animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Confirm My Reservation"
                      )}
                    </button>
                  </form>
                </div>

                {/* Right Side: Calendar & Stay Duration */}
                <div className="col-span-12 md:col-span-6 p-8 md:p-10 bg-bg-main flex flex-col justify-between space-y-6">
                  
                  {/* Calendar Widget */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-poppins font-bold text-sm tracking-wide text-text-main flex items-center gap-1.5">
                        <Calendar size={16} className="text-secondary-main" />
                        Select Move-In Date *
                      </h4>
                      
                      {/* Month switcher */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMonthNav(-1)}
                          className="p-1.5 rounded-lg border border-border-main bg-card-main text-text-main hover:bg-bg-main cursor-pointer"
                        >
                          <ChevronLeft size={12} />
                        </button>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-text-main min-w-[80px] text-center">
                          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMonthNav(1)}
                          className="p-1.5 rounded-lg border border-border-main bg-card-main text-text-main hover:bg-bg-main cursor-pointer"
                        >
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Day Names header */}
                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold uppercase text-slate-400">
                      <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                    </div>

                    {/* Month Days Grid */}
                    <div className="grid grid-cols-7 gap-1.5 text-center">
                      {renderCalendarDays()}
                    </div>
                    {errors.moveInDate && <p className="text-[9px] text-danger-main text-center font-semibold">{errors.moveInDate}</p>}

                    {/* Calendar legend */}
                    <div className="flex items-center justify-center gap-4 pt-2 text-[10px] font-bold text-muted-main uppercase tracking-wider">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-border-main rounded-md" /> Available</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-secondary-main rounded-md" /> Selected</span>
                    </div>
                  </div>

                  {/* Expected Stay Duration Selector */}
                  <div className="space-y-4 pt-4 border-t border-border-main/60">
                    <div className="flex justify-between items-center">
                      <h4 className="font-poppins font-bold text-sm tracking-wide text-text-main flex items-center gap-1.5">
                        <Clock size={16} className="text-secondary-main" />
                        Expected Stay Duration
                      </h4>
                      <span className="text-xs font-black text-secondary-main font-outfit">
                        {stayDuration} Months
                      </span>
                    </div>

                    {/* Tab options selector */}
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { val: 3, lbl: "3 Mon", tag: "Short Term" },
                        { val: 6, lbl: "6 Mon", tag: "Semester" },
                        { val: 9, lbl: "9 Mon", tag: "Academic" },
                        { val: 12, lbl: "12 Mon", tag: "Full Year" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setStayDuration(opt.val)}
                          className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col justify-between items-center gap-1 ${
                            stayDuration === opt.val
                              ? "bg-card-main border-secondary-main shadow-md"
                              : "bg-card-main border-border-main hover:bg-bg-main"
                          }`}
                        >
                          <span className={`text-[12px] font-bold ${stayDuration === opt.val ? "text-text-main" : "text-muted-main"}`}>
                            {opt.lbl}
                          </span>
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                            stayDuration === opt.val ? "bg-secondary-main/10 text-secondary-main" : "bg-bg-main text-muted-main"
                          }`}>
                            {opt.tag}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
