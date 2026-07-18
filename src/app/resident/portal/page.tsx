"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  Home, 
  CreditCard, 
  LogOut, 
  Globe, 
  Phone, 
  Mail, 
  Calendar, 
  MapPin, 
  ShieldAlert, 
  Printer, 
  X,
  FileText,
  Loader
} from "lucide-react";
import { dbService } from "@/lib/db";
import ThemeToggle from "@/components/ThemeToggle";

export default function ResidentPortal() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [portalData, setPortalData] = useState<any>(null);
  const [error, setError] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  useEffect(() => {
    async function loadPortal() {
      const email = dbService.getResidentEmail();
      if (!email) {
        router.push("/resident/login");
        return;
      }

      try {
        const data = await dbService.getResidentPortalData(email);
        if (!data) {
          setError("Failed to locate resident details. Please contact support.");
        } else {
          setPortalData(data);
        }
      } catch (err: any) {
        setError("Error loading resident dashboard: " + err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPortal();
  }, [router]);

  const handleLogout = async () => {
    await dbService.logoutResident();
    router.push("/resident/login");
  };

  const getMonthName = (monthNum: number) => {
    return new Date(0, monthNum - 1).toLocaleString("en", { month: "long" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main text-text-main flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader size={40} className="animate-spin text-primary-main" />
          <p className="text-xs font-bold tracking-wider text-muted-main uppercase">Loading Resident Portal...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg-main text-text-main flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card-main border border-border-main p-8 rounded-3xl shadow-xl text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-xl font-bold">Error Accessing Portal</h1>
          <p className="text-xs text-muted-main leading-relaxed">{error}</p>
          <button 
            onClick={handleLogout} 
            className="w-full py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  const { personalDetails, roomDetails, payments } = portalData || {};

  return (
    <div className="min-h-screen bg-bg-main text-text-main flex flex-col justify-between relative print:bg-white print:text-black">
      
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 w-full bg-card-main/80 backdrop-blur-md border-b border-border-main py-4 px-6 sm:px-8 lg:px-12 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-main/10 flex items-center justify-center text-primary-main">
            <Home size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight font-poppins">StayNest Resident Portal</h1>
            <p className="text-[10px] text-muted-main">Logged in: {personalDetails?.email}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 border border-border-main hover:border-rose-500/30 hover:text-rose-500 rounded-full text-xs font-bold uppercase transition-all cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 sm:p-8 lg:p-12 space-y-8 print:p-0">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-main/50 pb-6 print:hidden">
          <div>
            <h2 className="text-2xl font-black font-poppins tracking-tight">Welcome, {personalDetails?.name}!</h2>
            <p className="text-xs text-muted-main mt-1">Review your room assignment details, invoice ledger, and personal records</p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-extrabold uppercase tracking-wider self-start sm:self-auto border border-emerald-500/20">
            Active Stay
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Card 1: Personal details (Read-only) */}
          <div className="bg-card-main border border-border-main rounded-3xl p-6 shadow-md space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-primary-main/5 blur-xl pointer-events-none" />
            <div className="flex items-center gap-3 border-b border-border-main/55 pb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-main/10 text-primary-main flex items-center justify-center">
                <User size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold font-poppins">Personal Details</h3>
                <p className="text-[10px] text-muted-main">Your registered profile info</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Full Name</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Phone Number</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Email Address</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">College / Org</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.college}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Joining Date</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.joiningDate}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-main/55 space-y-4">
              <h4 className="text-xs font-bold text-muted-main uppercase tracking-wider">Guardian Information</h4>
              
              <div className="flex items-start gap-3">
                <User className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Guardian Name</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.guardianName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="text-muted-main shrink-0 mt-0.5" size={15} />
                <div>
                  <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Guardian Phone</p>
                  <p className="text-xs font-semibold text-text-main mt-0.5">{personalDetails?.guardianPhone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Room details (Read-only) */}
          <div className="bg-card-main border border-border-main rounded-3xl p-6 shadow-md space-y-6 relative overflow-hidden lg:col-span-2 flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-secondary-main/5 blur-xl pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-3 border-b border-border-main/55 pb-4">
                <div className="w-10 h-10 rounded-xl bg-secondary-main/10 text-secondary-main flex items-center justify-center">
                  <Home size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-poppins">Assigned Room Details</h3>
                  <p className="text-[10px] text-muted-main">Your room allotment specifications</p>
                </div>
              </div>

              {roomDetails ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Allotted Room</p>
                      <h4 className="text-3xl font-black font-poppins text-primary-main mt-1">Room {roomDetails.roomNumber}</h4>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main">Monthly Rent Amount</p>
                      <p className="text-xl font-bold text-text-main mt-1">₹{roomDetails.monthlyRent.toLocaleString("en-IN")} <span className="text-xs font-semibold text-muted-main">/ month</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3.5 bg-bg-main border border-border-main rounded-2xl flex flex-col justify-between">
                      <span className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Floor Level</span>
                      <span className="text-sm font-bold text-text-main mt-1.5">{roomDetails.floor} Floor</span>
                    </div>

                    <div className="p-3.5 bg-bg-main border border-border-main rounded-2xl flex flex-col justify-between">
                      <span className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Sharing Type</span>
                      <span className="text-sm font-bold text-text-main mt-1.5 capitalize">{roomDetails.roomType} Sharing</span>
                    </div>

                    <div className="p-3.5 bg-bg-main border border-border-main rounded-2xl flex flex-col justify-between">
                      <span className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Air Conditioning</span>
                      <span className="text-sm font-bold text-text-main mt-1.5 uppercase">{roomDetails.acType}</span>
                    </div>

                    <div className="p-3.5 bg-bg-main border border-border-main rounded-2xl flex flex-col justify-between">
                      <span className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Max Capacity</span>
                      <span className="text-sm font-bold text-text-main mt-1.5">{roomDetails.maxOccupancy} Residents</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-main italic font-medium">
                  No active room assignment allocated in this record.
                </div>
              )}
            </div>

            <div className="mt-6 p-4 bg-bg-main/60 border border-border-main/50 rounded-2xl flex items-center gap-3">
              <ShieldAlert className="text-primary-main shrink-0" size={18} />
              <p className="text-[10px] text-muted-main leading-relaxed">
                <strong>Read-Only Access:</strong> Room adjustments, rent modifications, and room transfers must be initiated through the administrative panel. Please contact the warden if details are outdated.
              </p>
            </div>
          </div>

        </div>

        {/* Invoices Ledger Table */}
        <div className="bg-card-main border border-border-main rounded-3xl p-6 shadow-md space-y-6 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-main/55 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-main/10 text-primary-main flex items-center justify-center">
                <CreditCard size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold font-poppins">Rent Payments & Invoices Ledger</h3>
                <p className="text-[10px] text-muted-main">History of generated stay invoices and receipts</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border-main/50">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-bg-main border-b border-border-main text-muted-main font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Billing Period</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Billed Amount</th>
                  <th className="p-4">Amount Paid</th>
                  <th className="p-4">Balance Remaining</th>
                  <th className="p-4">Payment Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-main/40">
                {payments && payments.length > 0 ? (
                  payments.map((p: any) => {
                    const balance = p.amountDue - p.amountPaid;
                    return (
                      <tr key={p.id} className="hover:bg-bg-main/30 transition-colors">
                        <td className="p-4 font-bold text-text-main">
                          {getMonthName(p.billingMonth)} {p.billingYear}
                        </td>
                        <td className="p-4 text-muted-main font-semibold">
                          {p.dueDate}
                        </td>
                        <td className="p-4 font-bold text-text-main">
                          ₹{p.amountDue.toLocaleString("en-IN")}
                        </td>
                        <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">
                          ₹{p.amountPaid.toLocaleString("en-IN")}
                        </td>
                        <td className={`p-4 font-bold ${balance > 0 ? "text-rose-500" : "text-muted-main"}`}>
                          ₹{balance.toLocaleString("en-IN")}
                        </td>
                        <td className="p-4 text-muted-main font-semibold">
                          {p.paidDate || "—"}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wide ${
                            p.status === "Paid" 
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                              : p.status === "Overdue"
                              ? "bg-rose-500/10 text-rose-500 animate-pulse"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => setSelectedInvoice(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-bg-main border border-border-main hover:border-primary-main rounded-xl font-bold uppercase tracking-wider text-[9px] text-text-main hover:text-primary-main transition-all cursor-pointer"
                          >
                            <FileText size={12} />
                            Invoice
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-main italic font-medium">
                      No invoices or payments generated for this student.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-border-main py-6 text-center text-xs text-muted-main print:hidden">
        <p>© {new Date().getFullYear()} StayNest PG Management System. Secure Resident Dashboard.</p>
      </footer>

      {/* Invoice Details printable modal overlay */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 print:relative print:bg-white print:p-0">
          <div className="bg-card-main text-text-main border border-border-main rounded-3xl max-w-xl w-full p-8 shadow-2xl relative space-y-6 print:border-none print:shadow-none print:p-0">
            
            {/* Close button */}
            <button 
              onClick={() => setSelectedInvoice(null)} 
              className="absolute top-4 right-4 text-muted-main hover:text-text-main border border-border-main/50 p-1.5 rounded-full hover:bg-bg-main transition-colors print:hidden cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Invoice Stamp & Title */}
            <div className="flex justify-between items-start border-b border-border-main/55 pb-5">
              <div>
                <p className="text-[10px] text-primary-main uppercase tracking-widest font-extrabold">PG Accommodation Receipt</p>
                <h3 className="text-xl font-black font-poppins mt-1">Rent Bill Invoice</h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                selectedInvoice.status === "Paid" 
                  ? "bg-emerald-500/10 text-emerald-500" 
                  : "bg-amber-500/10 text-amber-500 animate-pulse"
              }`}>
                {selectedInvoice.status}
              </span>
            </div>

            {/* Bill Info */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Tenant details</p>
                <p className="font-bold text-text-main mt-0.5">{personalDetails?.name}</p>
                <p className="text-[10px] text-muted-main mt-0.5">Email: {personalDetails?.email}</p>
                <p className="text-[10px] text-muted-main">Phone: {personalDetails?.phone}</p>
              </div>

              <div>
                <p className="text-[9px] uppercase font-extrabold tracking-wider text-muted-main">Invoice Ledger Metadata</p>
                <p className="font-bold text-text-main mt-0.5">Ref: <span className="font-mono text-[10px]">{selectedInvoice.id}</span></p>
                <p className="text-[10px] text-muted-main mt-0.5">Billing Period: {getMonthName(selectedInvoice.billingMonth)} {selectedInvoice.billingYear}</p>
                <p className="text-[10px] text-muted-main">Due Date: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Room information summary */}
            <div className="bg-bg-main/60 border border-border-main/60 p-4 rounded-2xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-main font-semibold">Room Allotted</span>
                <span className="font-bold text-text-main">Room {selectedInvoice.roomNumber}</span>
              </div>
              {roomDetails && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-main font-semibold">Room Classification</span>
                    <span className="text-text-main font-semibold capitalize">{roomDetails.roomType} Sharing ({roomDetails.acType.toUpperCase()})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-main font-semibold">Floor level</span>
                    <span className="text-text-main font-semibold">{roomDetails.floor} Floor</span>
                  </div>
                </>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3">
              <h4 className="text-[10px] uppercase font-extrabold tracking-wider text-muted-main border-b border-border-main/30 pb-1.5">Charges Breakdown</h4>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-main font-medium">Rent Inflow Bill Charge</span>
                  <span className="font-bold text-text-main">₹{selectedInvoice.amountDue.toLocaleString("en-IN")}.00</span>
                </div>
                
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span className="font-medium">Total Rent Paid</span>
                  <span className="font-bold">₹{selectedInvoice.amountPaid.toLocaleString("en-IN")}.00</span>
                </div>

                <div className="flex justify-between border-t border-border-main/55 pt-3 text-sm font-extrabold">
                  <span className="text-text-main">Balance Outstanding</span>
                  <span className="text-primary-main">₹{(selectedInvoice.amountDue - selectedInvoice.amountPaid).toLocaleString("en-IN")}.00</span>
                </div>
              </div>
            </div>

            {/* Invoice Notes */}
            {selectedInvoice.notes && (
              <div className="text-[10px] text-muted-main bg-bg-main/30 border-l-2 border-primary-main p-3 rounded-r-xl italic">
                Notes: {selectedInvoice.notes}
              </div>
            )}

            {/* Modal Controls */}
            <div className="flex gap-4.5 border-t border-border-main/55 pt-5 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-lg transition-all cursor-pointer"
              >
                <Printer size={15} />
                Print Receipt
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="flex-1 py-3 bg-bg-main border border-border-main hover:bg-border-main rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Close Receipt
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
