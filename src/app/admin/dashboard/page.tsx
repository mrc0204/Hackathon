"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard,
  BookOpen,
  Bed, 
  Users, 
  Utensils, 
  CreditCard, 
  Image as ImageIcon, 
  MessageSquare, 
  Bell, 
  BarChart3, 
  Settings, 
  LogOut, 
  Search, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  Download, 
  Printer, 
  Clock, 
  PlusCircle, 
  Calendar as CalendarIcon, 
  MapPin, 
  Mail, 
  Phone, 
  Shield, 
  Activity, 
  User, 
  ExternalLink, 
  Save, 
  Filter, 
  ArrowRight, 
  Loader,
  TrendingUp,
  TrendingDown,
  Sparkles,
  RefreshCw,
  MailWarning,
  Check,
  Building,
  UserPlus,
  AlertCircle,
  UserMinus,
  ChevronUp,
  ChevronDown,
  FolderOpen
} from "lucide-react";
import { 
  dbService, 
  Room, 
  Booking, 
  ContactInfo, 
  GalleryImage,
  DEFAULT_CONTACT,
  DEFAULT_ROOMS 
} from "@/lib/db";
import { supabase } from "@/lib/supabase";
import ThemeToggle from "@/components/ThemeToggle";
import CopilotLauncher from "@/components/copilot/CopilotLauncher";

// ==========================================
// MOCK DATABASE DATA (LOCAL STORAGE PERSISTED)
// ==========================================

const DEFAULT_TENANTS = [
  { id: "t1", name: "Aman Sharma", phone: "+91 99887 76655", email: "aman@iitd.ac.in", college: "IIT Delhi", roomNumber: "101", joiningDate: "2026-01-15", rentStatus: "Paid", emergencyContact: "Vijay Sharma (+91 99112 23344)" },
  { id: "t2", name: "Siddharth Patel", phone: "+91 98223 34455", email: "siddharth@gmail.com", college: "DTU Delhi", roomNumber: "102", joiningDate: "2026-02-10", rentStatus: "Paid", emergencyContact: "K. R. Patel (+91 98112 23344)" },
  { id: "t3", name: "Rohan Kapoor", phone: "+91 90112 23344", email: "rohan@nsut.ac.in", college: "NSUT Delhi", roomNumber: "103", joiningDate: "2026-03-01", rentStatus: "Pending", emergencyContact: "A. K. Kapoor (+91 90112 23355)" },
  { id: "t4", name: "Kunal Sen", phone: "+91 88776 65544", email: "kunal@corporate.com", college: "Corporate Professional", roomNumber: "104", joiningDate: "2026-04-12", rentStatus: "Overdue", emergencyContact: "P. R. Sen (+91 88776 65555)" },
  { id: "t5", name: "Rahul Malhotra", phone: "+91 95443 32211", email: "rahul@gmail.com", college: "IIT Delhi", roomNumber: "101", joiningDate: "2026-01-20", rentStatus: "Paid", emergencyContact: "S. K. Malhotra (+91 95443 32222)" }
];

const DEFAULT_MENU = {
  monday: { breakfast: "Aloo Paratha & Tea", lunch: "Dal Fry, Roti & Rice", dinner: "Veg Pulao & Curry", special: "Fresh Fruits" },
  tuesday: { breakfast: "Poha & Sprouts", lunch: "Kadi Chawal & Salad", dinner: "Paneer Masala & Paratha", special: "Green Salad" },
  wednesday: { breakfast: "Idli Sambar", lunch: "Rajma Chawal", dinner: "Mix Veg & Butter Roti", special: "Butter Milk" },
  thursday: { breakfast: "Bread Butter Jam", lunch: "Chole Bhature", dinner: "Dal Makhani & Naan", special: "Boiled Eggs" },
  friday: { breakfast: "Puri Sabzi", lunch: "Aloo Gobhi & Paratha", dinner: "Dum Aloo & Rice", special: "Cold Drink" },
  saturday: { breakfast: "Uttapam & Chutney", lunch: "Khichdi & Papad", dinner: "Matar Paneer & Roti", special: "Kheer Dessert" },
  sunday: { breakfast: "Stuffed Gobhi Paratha", lunch: "Veg Biryani & Raita", dinner: "Shahi Paneer & Garlic Naan", special: "Chef's Double Feast" }
};

const DEFAULT_PAYMENTS = [
  { id: "p1", tenantName: "Aman Sharma", roomNumber: "101", amount: 12000, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-04" },
  { id: "p2", tenantName: "Siddharth Patel", roomNumber: "102", amount: 9500, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-05" },
  { id: "p3", tenantName: "Rohan Kapoor", roomNumber: "103", amount: 8000, dueDate: "2026-06-05", status: "Pending", paidDate: "" },
  { id: "p4", tenantName: "Kunal Sen", roomNumber: "104", amount: 6500, dueDate: "2026-06-05", status: "Overdue", paidDate: "" },
  { id: "p5", tenantName: "Rahul Malhotra", roomNumber: "101", amount: 12000, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-03" }
];


const DEFAULT_REVIEWS = [
  {
    id: "r1",
    name: "Aman Sharma",
    role: "IIT Delhi Student",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "PGOS is by far the best accommodation in the university area. The rooms are clean, the Wi-Fi is super fast for my study sessions, and the food is just like home. Absolutely love the community here!",
    status: "Approved"
  },
  {
    id: "r2",
    name: "Siddharth Patel",
    role: "Software Engineer at TCS",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "I've been staying here for over a year now. The 100% power backup and CCTV security give me total peace of mind. Daily housekeeping is very professional and the warden is extremely helpful.",
    status: "Approved"
  },
  {
    id: "r3",
    name: "Rohan Das",
    role: "FMS Delhi MBA Candidate",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The study area here is exceptionally quiet, which was crucial for my exam preparation. Excellent ventilation in rooms, secure bike parking, and zero utility hassles. 10/10 recommended for students!",
    status: "Approved"
  },
  {
    id: "r4",
    name: "Vikram Malhotra",
    role: "DTU Delhi Student",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "Excellent laundry services, clean drinking water filters on every floor, and healthy food menu options. Perfect balance between premium comfort and affordable pricing.",
    status: "Approved"
  },
  {
    id: "r5",
    name: "Aditya Roy",
    role: "UX Designer at Wipro",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The rooms are highly spacious with premium study furniture. Highly responsive maintenance team. The boys-only PG community vibes are supportive and friendly.",
    status: "Approved"
  },
  {
    id: "r6",
    name: "Kabir Mehta",
    role: "DU Student",
    avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?auto=format&fit=crop&w=150&q=80",
    rating: 5,
    comment: "The location is extremely convenient as it is minutes away from the metro station. Raj Kumar warden is very warm and helpful in solving all day-to-day PG needs.",
    status: "Approved"
  }
];

type ActiveTab = 
  | "dashboard"
  | "bookings"
  | "rooms"
  | "tenants"
  | "inactive"
  | "room_directory"
  | "food"
  | "payments"
  | "gallery"
  | "reviews"
  | "notifications"
  | "reports"
  | "settings";

export default function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Core Collections States
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);

  // Custom tabs collections
  const [tenants, setTenants] = useState<any[]>([]);
  const [foodMenu, setFoodMenu] = useState<any>({});
  const [payments, setPayments] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [physicalRooms, setPhysicalRooms] = useState<any[]>([]);

  // Search & Filter controls
  const [searchQuery, setSearchQuery] = useState("");
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchVal, setGlobalSearchVal] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [tenantFilter, setTenantFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Dialog controllers
  const [activeRoomEdit, setActiveRoomEdit] = useState<Room | null>(null);
  const [activeTenantEdit, setActiveTenantEdit] = useState<any | null>(null);
  const [activeBookingDetail, setActiveBookingDetail] = useState<Booking | null>(null);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState<any | null>(null);

  // Form states for Add Student Modal
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formGuardianName, setFormGuardianName] = useState("");
  const [formGuardianPhone, setFormGuardianPhone] = useState("");
  const [formJoiningDate, setFormJoiningDate] = useState("");
  const [formStatus, setFormStatus] = useState("active");
  const [formSelectedRoom, setFormSelectedRoom] = useState<any | null>(null);
  const [formRoomSearch, setFormRoomSearch] = useState("");
  
  // Payment states
  const [formBillingMonth, setFormBillingMonth] = useState(1);
  const [formBillingYear, setFormBillingYear] = useState(2026);
  const [formDueDate, setFormDueDate] = useState("");
  const [formPaymentDate, setFormPaymentDate] = useState("");
  const [formAmountDue, setFormAmountDue] = useState(0);
  const [formAmountPaid, setFormAmountPaid] = useState(0);
  const [formNotes, setFormNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Payment Ledger State
  const [selectedLedgerStudentId, setSelectedLedgerStudentId] = useState<string | null>(null);
  const [selectedLedgerYear, setSelectedLedgerYear] = useState<number>(() => new Date().getFullYear());
  const [activeEditPayment, setActiveEditPayment] = useState<any | null>(null);

  // Reassign / Assign Room State
  const [reassignTenantId, setReassignTenantId] = useState<string | null>(null);
  const [reassignRoomSearch, setReassignRoomSearch] = useState("");
  const [reassignSelectedRoom, setReassignSelectedRoom] = useState<any | null>(null);
  
  // Room Directory Expand/Collapse State
  const [expandedRoomNumbers, setExpandedRoomNumbers] = useState<Record<string, boolean>>({});

  const toggleRoomExpand = (roomNum: string) => {
    setExpandedRoomNumbers(prev => ({
      ...prev,
      [roomNum]: !prev[roomNum]
    }));
  };
  const [reassignBillingMonth, setReassignBillingMonth] = useState<number>(() => new Date().getMonth() + 1);
  const [reassignBillingYear, setReassignBillingYear] = useState<number>(() => new Date().getFullYear());
  const [reassignDueDate, setReassignDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split("T")[0];
  });
  const [reassignPaymentDate, setReassignPaymentDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [reassignAmountDue, setReassignAmountDue] = useState<number>(0);
  const [reassignAmountPaid, setReassignAmountPaid] = useState<number>(0);
  const [reassignPaymentStatus, setReassignPaymentStatus] = useState<string>("pending");
  const [reassignNotes, setReassignNotes] = useState<string>("Initial room assignment check-in invoice.");

  // Reviews Tab States
  const [activeEditReview, setActiveEditReview] = useState<any | null>(null);
  const [showAddReviewModal, setShowAddReviewModal] = useState<boolean>(false);
  const [newReview, setNewReview] = useState<any>({ name: "", role: "", rating: 5, avatar: "", comment: "", status: "Approved" });

  // Confirm Booking Assignment States
  const [confirmingBooking, setConfirmingBooking] = useState<Booking | null>(null);
  const [confirmingSelectedRoomId, setConfirmingSelectedRoomId] = useState<string>("");
  const [bookingActionConfirm, setBookingActionConfirm] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    if (showAddTenantModal) {
      setFormName("");
      setFormPhone("");
      setFormEmail("");
      setFormGuardianName("");
      setFormGuardianPhone("");
      setFormJoiningDate(new Date().toISOString().split("T")[0]);
      setFormStatus("active");
      setFormSelectedRoom(null);
      setFormRoomSearch("");
      setFormBillingMonth(new Date().getMonth() + 1);
      setFormBillingYear(new Date().getFullYear());
      const d = new Date();
      d.setDate(d.getDate() + 5);
      setFormDueDate(d.toISOString().split("T")[0]);
      setFormPaymentDate(new Date().toISOString().split("T")[0]);
      setFormAmountDue(0);
      setFormAmountPaid(0);
      setFormNotes("");
      setErrors({});
    }
  }, [showAddTenantModal]);

  useEffect(() => {
    if (formSelectedRoom) {
      setFormAmountDue(Number(formSelectedRoom.monthlyRent));
    } else {
      setFormAmountDue(0);
    }
  }, [formSelectedRoom]);

  // Derived live payment status and balance for Add Student Modal
  const balance = Math.max(0, formAmountDue - formAmountPaid);
  let calculatedStatus = "pending";
  if (formAmountPaid >= formAmountDue && formAmountDue > 0) {
    calculatedStatus = "paid";
  } else if (formAmountPaid > 0 && formAmountPaid < formAmountDue) {
    calculatedStatus = "partial";
  } else {
    if (formDueDate && new Date(formDueDate) < new Date()) {
      calculatedStatus = "overdue";
    }
  }
  
  // Quick Add Drawer
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [broadcastTarget, setBroadcastTarget] = useState("all");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastChannel, setBroadcastChannel] = useState("whatsapp");

  // Derived real-time booking notifications
  const bookingNotifications = bookings
    .map(b => {
      let timeStr = "Just now";
      if (b.created_at) {
        const createdDate = new Date(b.created_at);
        const diffMs = new Date().getTime() - createdDate.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffMins < 60) {
          timeStr = diffMins <= 0 ? "Just now" : `${diffMins} mins ago`;
        } else if (diffHrs < 24) {
          timeStr = `${diffHrs} hrs ago`;
        } else {
          timeStr = createdDate.toLocaleDateString();
        }
      }
      return {
        id: b.id,
        text: `New booking inquiry from ${b.full_name} (${b.sharing_type})`,
        time: timeStr,
        read: false
      };
    });

  // Operations Status Triggers
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; type: "success" | "error" | "info"; message: string }>({
    show: false,
    type: "success",
    message: ""
  });

  // Client Check helper
  const isClient = typeof window !== "undefined";

  const getLocalStorage = <T,>(key: string, defaultValue: T): T => {
    if (!isClient) return defaultValue;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  };

  const setLocalStorage = <T,>(key: string, val: T): void => {
    if (!isClient) return;
    localStorage.setItem(key, JSON.stringify(val));
  };

  // Toast Dispatcher
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  // Auth Protection Guard
  useEffect(() => {
    const isLoggedIn = dbService.isAdminLoggedIn();
    if (!isLoggedIn) {
      router.push("/admin/login");
    } else {
      setAuthorized(true);
      loadAllData();
    }
  }, [router]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1. Core items
      const roomsData = await dbService.getRooms();
      setRooms(roomsData);

      const bookingsData = await dbService.getBookings();
      setBookings(bookingsData);

      const pRooms = await dbService.getPhysicalRooms();
      setPhysicalRooms(pRooms);

      dbService.subscribeGallery((data) => {
        setGallery(data);
      });

      dbService.subscribeContact((data) => {
        if (data) setContact(data);
      });

      // 2. Custom extended dashboard modules (queries Supabase if active, otherwise fallback to local storage)
      if (dbService.isSupabaseActive()) {
        const tenantsData = await dbService.getTenants();
        setTenants(tenantsData);
        
        const paymentsData = await dbService.getPayments();
        setPayments(paymentsData);
      } else {
        setTenants(getLocalStorage("pgos_tenants", DEFAULT_TENANTS));
        setPayments(getLocalStorage("pgos_payments", DEFAULT_PAYMENTS));
      }
      
      const menuData = await dbService.getFoodMenu();
      setFoodMenu(menuData);
      setReviews(getLocalStorage("pgos_reviews", DEFAULT_REVIEWS));

      setLoading(false);
    } catch (error) {
      console.error("Failed to load dashboard parameters:", error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await dbService.logoutAdmin();
    router.push("/admin/login");
  };

  // ==========================================
  // CORE MANAGEMENT FUNCTIONS (CRUD OPERATIONS)
  // ==========================================

  // Save specific states to local storage
  const syncCustomCollection = (key: string, data: any, stateSetter: any) => {
    setLocalStorage(key, data);
    stateSetter(data);
  };

  // Bookings actions
  const handleMovedInClick = (b: Booking) => {
    setBookingActionConfirm({
      isOpen: true,
      title: "Mark as Moved In?",
      message: "This booking will be permanently removed from the Bookings Manager. Please ensure the tenant has already been added manually.",
      onConfirm: async () => {
        setSaving(true);
        try {
          await dbService.deleteBooking(b.id);
          await loadAllData();
          showToast("Booking marked as moved in successfully.", "success");
        } catch (err) {
          showToast("Failed to delete booking.", "error");
        } finally {
          setSaving(false);
          setBookingActionConfirm(null);
        }
      }
    });
  };

  const handleDeleteBookingClick = (b: Booking) => {
    setBookingActionConfirm({
      isOpen: true,
      title: "Delete Booking?",
      message: "Are you sure you want to permanently delete this booking request?",
      onConfirm: async () => {
        setSaving(true);
        try {
          await dbService.deleteBooking(b.id);
          await loadAllData();
          showToast("Booking deleted successfully.", "success");
        } catch (err) {
          showToast("Failed to delete booking.", "error");
        } finally {
          setSaving(false);
          setBookingActionConfirm(null);
        }
      }
    });
  };

  // Rooms CRUD
  const saveRoomData = async (roomData: Room) => {
    setSaving(true);
    try {
      await dbService.updateRoom(roomData.id, {
        price: Number(roomData.price),
        isActive: roomData.isActive,
        description: roomData.description
      });
      await loadAllData(); // Reloads all data automatically from Supabase (updates vacancies & summary cards)
      showToast(`${roomData.name} configuration updated!`, "success");
      setActiveRoomEdit(null);
    } catch (err) {
      showToast("Failed to update room details.", "error");
    } finally {
      setSaving(false);
    }
  };

  const addNewRoom = async (roomData: any) => {
    setSaving(true);
    try {
      const allRooms = [...rooms, roomData];
      setLocalStorage("pgos_rooms", allRooms);
      setRooms(allRooms);
      showToast(`${roomData.name} sharing option added to grid!`, "success");
      setShowAddRoomModal(false);
    } catch (err) {
      showToast("Failed to create new room shared option.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Tenants CRUD
  const saveTenantData = async (tData: any) => {
    setSaving(true);
    try {
      if (dbService.isSupabaseActive()) {
        await dbService.updateTenant(tData.id, tData);
        await loadAllData();
      } else {
        const updated = tenants.map(t => t.id === tData.id ? tData : t);
        syncCustomCollection("pgos_tenants", updated, setTenants);
      }
      showToast("Resident student details updated successfully.", "success");
      setActiveTenantEdit(null);
    } catch (err: any) {
      showToast(err.message || "Failed to update resident details.", "error");
    } finally {
      setSaving(false);
    }
  };

  const assignRoomToTenant = async (studentId: string, room: any, payment: any) => {
    const student = tenants.find(t => t.id === studentId);
    if (!student) return;

    if (!confirm(`Are you sure you want to assign Room ${room.roomNumber} to ${student.name} and generate the initial invoice?`)) {
      return;
    }

    setSaving(true);
    try {
      // Calculate status and payment date dynamically to prevent check constraint violations
      let finalStatus = "pending";
      const amtDue = Number(payment.amountDue);
      const amtPaid = Number(payment.amountPaid);
      let payDate = null;

      if (amtPaid >= amtDue && amtDue > 0) {
        finalStatus = "paid";
        payDate = payment.paymentDate || new Date().toISOString().split("T")[0];
      } else if (amtPaid > 0 && amtPaid < amtDue) {
        finalStatus = "partial";
        payDate = payment.paymentDate || new Date().toISOString().split("T")[0];
      } else {
        if (payment.dueDate && new Date(payment.dueDate) < new Date()) {
          finalStatus = "overdue";
        }
      }

      if (dbService.isSupabaseActive()) {
        const updatedStudent = {
          ...student,
          roomNumber: room.roomNumber
        };
        await dbService.updateTenant(studentId, updatedStudent);

        // Create initial payment in Supabase
        if (payment) {
          const client = supabase!;
          const { error: payError } = await client.from("payments").insert({
            student_id: studentId,
            billing_year: Number(payment.billingYear),
            billing_month: Number(payment.billingMonth),
            due_date: payment.dueDate,
            amount_due: amtDue,
            amount_paid: amtPaid,
            status: finalStatus,
            payment_date: payDate,
            notes: payment.notes || null
          });
          if (payError) {
            console.error("Payment creation error:", payError);
            throw new Error("Failed to create initial payment: " + payError.message);
          }
        }
        await loadAllData();
      } else {
        // Mock Mode:
        // 1. Update student room number
        const updatedTenants = tenants.map(t => {
          if (t.id === studentId) {
            return { ...t, roomNumber: room.roomNumber };
          }
          return t;
        });
        syncCustomCollection("pgos_tenants", updatedTenants, setTenants);

        // 2. Decrement room vacancies
        const localRooms = getLocalStorage("pgos_rooms", DEFAULT_ROOMS);
        const matchedRoom = localRooms.find((r: any) => r.id === room.id || r.name === room.name);
        if (matchedRoom) {
          matchedRoom.availableRooms = Math.max(0, matchedRoom.availableRooms - 1);
          matchedRoom.currentOccupancy = (matchedRoom.currentOccupancy || 0) + 1;
          syncCustomCollection("pgos_rooms", localRooms, setRooms);
        }

        // 3. Create initial payment in mock db
        if (payment) {
          const mockPayments = getLocalStorage("pgos_payments", DEFAULT_PAYMENTS);
          const newPay = {
            id: "p_" + Math.random().toString(36).substr(2, 9),
            tenantName: student.name,
            roomNumber: room.roomNumber,
            amount: amtDue,
            dueDate: payment.dueDate,
            status: finalStatus === "paid" ? "Paid" : (finalStatus === "overdue" ? "Overdue" : "Pending"),
            paidDate: payDate || ""
          };
          mockPayments.push(newPay);
          syncCustomCollection("pgos_payments", mockPayments, setPayments);
        }
      }
      showToast(`${student.name} assigned to Room ${room.roomNumber} successfully.`, "success");
      setReassignTenantId(null);
      setReassignSelectedRoom(null);
    } catch (err: any) {
      showToast(err.message || "Failed to assign room.", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteTenant = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove tenant ${name}?`)) return;
    setSaving(true);
    try {
      if (dbService.isSupabaseActive()) {
        await dbService.deleteTenant(id);
        await loadAllData();
      } else {
        const updated = tenants.filter(t => t.id !== id);
        syncCustomCollection("pgos_tenants", updated, setTenants);
      }
      showToast(`Tenant ${name} deleted successfully.`, "info");
    } catch (err: any) {
      showToast(err.message || "Failed to delete tenant.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear & compute errors
    const errs: Record<string, string> = {};
    if (!formName.trim()) errs.name = "Student Name is required";
    if (!formPhone.trim()) errs.phone = "Phone number is required";
    else if (!/^\+?[0-9]{10,15}$/.test(formPhone.replace(/[\s()+-]/g, ""))) errs.phone = "Invalid phone number format";
    
    if (!formEmail.trim()) errs.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail)) errs.email = "Invalid email format";
    
    if (!formGuardianName.trim()) errs.guardianName = "Guardian Name is required";
    if (!formGuardianPhone.trim()) errs.guardianPhone = "Guardian phone is required";
    else if (!/^\+?[0-9]{10,15}$/.test(formGuardianPhone.replace(/[\s()+-]/g, ""))) errs.guardianPhone = "Invalid phone format";
    
    if (!formSelectedRoom) errs.roomId = "Please select a room assignment";
    
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("Please correct the errors in the form.", "error");
      return;
    }

    setSaving(true);
    try {
      // Calculate status
      let finalStatus = "pending";
      if (formAmountPaid >= formAmountDue && formAmountDue > 0) {
        finalStatus = "paid";
      } else if (formAmountPaid > 0 && formAmountPaid < formAmountDue) {
        finalStatus = "partial";
      } else {
        if (formDueDate && new Date(formDueDate) < new Date()) {
          finalStatus = "overdue";
        }
      }

      const payload = {
        name: formName.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        guardianName: formGuardianName.trim(),
        guardianPhone: formGuardianPhone.trim(),
        joiningDate: formJoiningDate,
        status: formStatus,
        roomId: formSelectedRoom.id,
        roomNumber: formSelectedRoom.roomNumber,
        payment: {
          billingMonth: formBillingMonth,
          billingYear: formBillingYear,
          dueDate: formDueDate,
          paymentDate: formPaymentDate || null,
          amountDue: formAmountDue,
          amountPaid: formAmountPaid,
          paymentStatus: finalStatus,
          notes: formNotes || null
        }
      };

      await dbService.addTenant(payload);
      await loadAllData();
      
      showToast(`Student ${formName} added successfully with initial payment invoice!`, "success");
      setShowAddTenantModal(false);
    } catch (err: any) {
      const errMsg = err.message || "Failed to add student resident.";
      setErrors(prev => ({ ...prev, form: errMsg }));
      showToast(errMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  // Payments invoices
  const markPaymentPaid = async (payId: string) => {
    setSaving(true);
    try {
      if (dbService.isSupabaseActive()) {
        await dbService.confirmPayment(payId);
        const paymentsData = await dbService.getPayments();
        setPayments(paymentsData);
      } else {
        const updated = payments.map(p => {
          if (p.id === payId) {
            return { ...p, status: "Paid", paidDate: new Date().toISOString().split("T")[0] };
          }
          return p;
        });
        syncCustomCollection("pgos_payments", updated, setPayments);
      }
      showToast("Invoice marked as PAID. Receipt available.", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to mark invoice as paid.", "error");
    } finally {
      setSaving(false);
    }
  };

  const generateNewInvoice = async (tenantName: string, room: string, amount: number) => {
    setSaving(true);
    try {
      if (dbService.isSupabaseActive()) {
        await dbService.createInvoice(tenantName, amount);
        const paymentsData = await dbService.getPayments();
        setPayments(paymentsData);
      } else {
        const newInvoice = {
          id: "p_" + Math.random().toString(36).substr(2, 9),
          tenantName,
          roomNumber: room,
          amount,
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          status: "Pending",
          paidDate: ""
        };
        const updated = [newInvoice, ...payments];
        syncCustomCollection("pgos_payments", updated, setPayments);
      }
      showToast(`New rent invoice generated for ${tenantName}.`, "success");
    } catch (err: any) {
      showToast(err.message || "Failed to generate monthly invoice.", "error");
    } finally {
      setSaving(false);
    }
  };


  // Maintenance Trackers


  // Reviews CRUD
  const moderateReview = (rId: string, status: "Approved" | "Rejected") => {
    const updated = reviews.map(r => r.id === rId ? { ...r, status } : r);
    syncCustomCollection("pgos_reviews", updated, setReviews);
    showToast(`Feedback review status set to ${status}.`, "info");
  };

  // Gallery Updates
  const addGalleryUrl = async (url: string, title: string, category: string) => {
    if (!url || !title) return;
    setSaving(true);
    try {
      const item: GalleryImage = {
        id: "g_" + Math.random().toString(36).substr(2, 9),
        url,
        category,
        title
      };
      const updated = [...gallery, item];
      await dbService.updateGallery(updated);
      setGallery(updated);
      showToast("Uploaded photo catalog record successfully.", "success");
    } catch (err) {
      showToast("Failed to upload gallery item.", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    if (!confirm("Remove this catalog image?")) return;
    try {
      await dbService.deleteGalleryImage(id);
      setGallery(prev => prev.filter(img => img.id !== id));
      showToast("Image asset deleted.", "info");
    } catch (err) {
      showToast("Failed to delete asset.", "error");
    }
  };

  // Settings sync
  const updateContactConfig = async (updatedContact: ContactInfo) => {
    setSaving(true);
    try {
      await dbService.updateContactInfo(updatedContact);
      setContact(updatedContact);
      showToast("PG address & contact configuration updated!", "success");
    } catch (err) {
      showToast("Failed to save contact settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Broadcast messages
  const handleBroadcast = () => {
    if (!broadcastMessage.trim()) return;
    showToast(`Broadcast sent via ${broadcastChannel.toUpperCase()} to ${broadcastTarget.toUpperCase()}!`, "success");
    setBroadcastMessage("");
    setQuickAddOpen(false);
  };

  // CSV Exporter
  const exportTableToCSV = (tableData: any[], filename: string) => {
    const headers = Object.keys(tableData[0]).join(",");
    const rows = tableData.map(row => 
      Object.values(row).map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Table exported as CSV successfully.", "success");
  };

  // Print invoice receipts
  const triggerInvoicePrint = () => {
    window.print();
  };

  // Global search lookup suggestions
  const getGlobalSearchSuggestions = () => {
    if (!globalSearchVal.trim()) return [];
    const suggestions: any[] = [];
    
    // search tenants
    tenants.forEach(t => {
      if (t.name.toLowerCase().includes(globalSearchVal.toLowerCase())) {
        suggestions.push({ type: "Tenant", title: t.name, subtitle: `${t.college} • Room ${t.roomNumber}`, action: () => { setActiveTab("tenants"); setGlobalSearchOpen(false); } });
      }
    });

    // search bookings
    bookings.forEach(b => {
      if (b.full_name.toLowerCase().includes(globalSearchVal.toLowerCase())) {
        suggestions.push({ type: "Booking", title: b.full_name, subtitle: `Phone: ${b.mobile_number} • Sharing: ${b.sharing_type}`, action: () => { setActiveTab("bookings"); setGlobalSearchOpen(false); } });
      }
    });


    return suggestions.slice(0, 5);
  };

  if (!authorized || loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-main text-text-main gap-4">
        <Loader className="animate-spin text-primary-main w-10 h-10" />
        <p className="text-sm font-semibold tracking-wide text-muted-main animate-pulse">
          Opening Admin Console...
        </p>
      </div>
    );
  }

  // ==========================================
  // RENDERING COMPONENTS FOR INDIVIDUAL TABS
  // ==========================================

  // 1. Dashboard Home
  const renderDashboardHome = () => {
    const totalBeds = rooms.reduce((acc, r) => acc + r.totalRooms, 0);
    const vacantBeds = rooms.reduce((acc, r) => acc + r.availableRooms, 0);
    const occupiedBeds = totalBeds - vacantBeds;
    const totalRevenue = payments.reduce((acc, p) => {
      const paidVal = p.amountPaid !== undefined ? p.amountPaid : (p.status === "Paid" ? p.amount : 0);
      return acc + paidVal;
    }, 0);
    const activeStudentCount = tenants.length;
    const pendingPaymentsCount = payments.filter(p => p.status !== "Paid").length;

    // Calculate last 6 months data dynamically
    const monthsList = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      last6Months.push({
        name: monthsList[d.getMonth()],
        monthNum: d.getMonth() + 1,
        year: d.getFullYear()
      });
    }

    const last6MonthsData = last6Months.map(m => {
      const monthPayments = payments.filter(p => {
        const isMatch = (p.billingMonth === m.monthNum && p.billingYear === m.year) ||
                        (p.paidDate && new Date(p.paidDate).getMonth() + 1 === m.monthNum && new Date(p.paidDate).getFullYear() === m.year);
        return isMatch && (p.status === "Paid" || (p.amountPaid && p.amountPaid > 0));
      });
      const total = monthPayments.reduce((acc, p) => acc + (p.amountPaid || p.amount || 0), 0);
      return {
        name: m.name,
        value: total
      };
    });

    const maxVal = Math.max(...last6MonthsData.map(d => d.value), 10000);
    const points = last6MonthsData.map((d, i) => ({
      x: i * 100,
      y: 170 - (d.value / maxVal) * 140,
      value: d.value,
      name: d.name
    }));

    const lineD = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    const areaD = `${lineD} L 500 200 L 0 200 Z`;
    const lastPoint = points[5];

    const stats = [
      { title: "Total Beds", value: totalBeds, change: "+5% vs last month", isUp: true, spark: [10, 15, 8, 25, 20, 30] },
      { title: "Occupied Beds", value: occupiedBeds, change: `${Math.round((occupiedBeds / totalBeds) * 100)}% Occupancy`, isUp: true, spark: [30, 45, 60, 55, 62, 70] },
      { title: "Available Beds", value: vacantBeds, change: "Need bookings attention", isUp: false, spark: [20, 18, 15, 12, 10, 8] },
      { title: "Monthly Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, change: "+12.4% vs last cycle", isUp: true, spark: [15, 20, 30, 25, 45, 50] },
      { title: "Active Students", value: activeStudentCount, change: "Boys only co-living", isUp: true, spark: [4, 5, 5, 8, 10, 12] },
      { title: "Pending Payments", value: pendingPaymentsCount, change: "Requires follow-up", isUp: false, spark: [5, 7, 4, 6, 8, 5] }
    ];

    return (
      <div className="space-y-10 animate-in fade-in duration-300">
        <div>
          <h2 className="text-3xl font-poppins font-black text-text-main tracking-tight">Overview Dashboard</h2>
          <p className="text-xs text-muted-main mt-1 leading-relaxed">Real-time statistics, monthly analytics, and pending actions summary.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div 
              key={i} 
              className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-[0_4px_30px_rgba(0,0,0,0.02)] flex flex-col justify-between hover:translate-y-[-4px] hover:shadow-md transition-all duration-300 group cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-muted-main">{stat.title}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  stat.isUp ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" : "bg-rose-50 dark:bg-rose-950/20 text-rose-500"
                }`}>
                  {stat.isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {stat.change}
                </span>
              </div>

              <div className="flex items-end justify-between mt-6">
                <div>
                  <span className="text-3xl font-poppins font-black text-text-main group-hover:text-primary-main transition-colors duration-300">{stat.value}</span>
                </div>
                {/* Mini sparkline graphs */}
                <svg className="w-16 h-8 text-primary-main/60" viewBox="0 0 60 30">
                  <path 
                    d={`M 0 ${30 - stat.spark[0]} L 12 ${30 - stat.spark[1]} L 24 ${30 - stat.spark[2]} L 36 ${30 - stat.spark[3]} L 48 ${30 - stat.spark[4]} L 60 ${30 - stat.spark[5]}`} 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* Analytics charts segment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Revenue Chart */}
          <div className="lg:col-span-7 bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-poppins font-bold text-base text-text-main">Monthly Revenue Inflow</h4>
                <p className="text-[10px] text-muted-main">Track cycle collections</p>
              </div>
              <span className="text-xs font-black text-emerald-500">+12% growth</span>
            </div>
            
            {/* Custom SVG Line Chart */}
            <div className="relative h-60 w-full pt-4">
              <svg className="w-full h-full text-primary-main" viewBox="0 0 500 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Grid Lines */}
                <line x1="0" y1="50" x2="500" y2="50" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 4" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 4" />
                <line x1="0" y1="150" x2="500" y2="150" stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4 4" />

                {/* Path line */}
                <path 
                  d={areaD} 
                  fill="url(#chartGrad)" 
                />
                <path 
                  d={lineD} 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="3.5" 
                  strokeLinecap="round" 
                />

                {/* Graph Dots */}
                {points.map((p, i) => (
                  <circle 
                    key={i} 
                    cx={p.x} 
                    cy={p.y} 
                    r="5" 
                    fill="var(--secondary)" 
                    stroke="var(--card)" 
                    strokeWidth="2" 
                  />
                ))}
              </svg>
              {/* Tooltip marker */}
              <div 
                className="absolute bg-slate-950 text-white text-[9px] font-bold p-1.5 rounded-lg opacity-85 shadow"
                style={{ 
                  top: `${(lastPoint.y / 200) * 100}%`, 
                  left: `${(lastPoint.x / 500) * 100}%`,
                  transform: "translate(-50%, -125%)" 
                }}
              >
                {lastPoint.name}: ₹{lastPoint.value.toLocaleString("en-IN")}
              </div>
            </div>
            {/* Legend months */}
            <div className="flex justify-between items-center text-[9px] font-bold text-muted-main uppercase tracking-wider px-2">
              {last6MonthsData.map((d, i) => (
                <span key={i}>{d.name}</span>
              ))}
            </div>
          </div>

          {/* Occupancy Radial Bar */}
          <div className="lg:col-span-5 bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <h4 className="font-poppins font-bold text-base text-text-main">Bed Occupancy Rates</h4>
              <p className="text-[10px] text-muted-main">Ratio of checked-in students</p>
            </div>

            <div className="flex items-center justify-center py-4 relative">
              {/* SVG Radial Progress */}
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="58" stroke="var(--border)" strokeWidth="12" fill="transparent" />
                <circle 
                  cx="72" 
                  cy="72" 
                  r="58" 
                  stroke="var(--secondary)" 
                  strokeWidth="12" 
                  fill="transparent" 
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * (occupiedBeds / (totalBeds || 1)))} 
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-poppins font-black text-text-main">{Math.round((occupiedBeds / (totalBeds || 1)) * 100)}%</span>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-muted-main">Filled</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold pt-4 border-t border-border-main/50">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-secondary-main" /> Occupied: {occupiedBeds}</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-border-main" /> Vacant: {vacantBeds}</span>
            </div>
          </div>
        </div>

        {/* Recent logs */}
        <div className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-6">
          <h4 className="font-poppins font-bold text-base text-text-main">Recent System Inquiries & Activity</h4>
          <div className="space-y-4">
            {bookings.slice(0, 3).map((b, i) => {
              const pgName = "PGOS";
              const messageText = `Hello ${b.full_name},

Greetings from ${pgName} 👋

Thank you for choosing our PG.

We are happy to inform you that your room booking has been successfully confirmed.

Room Type:
${b.sharing_type}

Move-in Date:
${b.preferred_move_in_date}

Expected Stay:
${b.expected_stay_duration} Months

We look forward to welcoming you.

If you have any questions, feel free to contact us.

Thank you.`;
              const whatsappUrl = `https://wa.me/${b.mobile_number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(messageText)}`;

              return (
                <div key={i} className="flex items-center justify-between p-4 border border-border-main/60 bg-bg-main rounded-2xl text-xs hover:shadow-sm transition-all duration-200">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-main/10 text-primary-main flex items-center justify-center shrink-0">
                      <User size={16} />
                    </div>
                    <div>
                      <h5 className="font-bold text-text-main">{b.full_name}</h5>
                      <p className="text-[10px] text-muted-main mt-0.5">Mobile: {b.mobile_number} • Sharing: {b.sharing_type} • Date: {b.preferred_move_in_date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-50 text-amber-600 border border-amber-100">
                      Inquiry
                    </span>
                    <a 
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded-lg hover:bg-border-main/50 text-text-main cursor-pointer"
                      title="WhatsApp Confirmation"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };
  // Export Bookings
  const exportBookingsToCSV = () => {
    if (bookings.length === 0) {
      showToast("No bookings to export.", "info");
      return;
    }
    const headers = ["Student Name", "Mobile Number", "Email", "Sharing Type", "Preferred Move-In Date", "Expected Stay Duration", "Message", "Booking Date"].join(",");
    const rows = bookings.map(b => [
      `"${String(b.full_name || '').replace(/"/g, '""')}"`,
      `"${String(b.mobile_number || '').replace(/"/g, '""')}"`,
      `"${String(b.email || '').replace(/"/g, '""')}"`,
      `"${String(b.sharing_type || '').replace(/"/g, '""')}"`,
      `"${String(b.preferred_move_in_date || '').replace(/"/g, '""')}"`,
      `"${String(b.expected_stay_duration || '').replace(/"/g, '""')}"`,
      `"${String(b.message || '').replace(/"/g, '""')}"`,
      `"${String(b.created_at || '').replace(/"/g, '""')}"`
    ].join(","));
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bookings_sheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Bookings exported as CSV successfully.", "success");
  };

  // 2. Bookings tab
  const renderBookings = () => {
    const filtered = bookings.filter(b => {
      const q = searchQuery.toLowerCase();
      return (
        b.full_name.toLowerCase().includes(q) ||
        b.mobile_number.includes(searchQuery)
      );
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Bookings Manager</h3>
            <p className="text-xs text-muted-main mt-0.5">Manage new bed requests and reservation statuses.</p>
          </div>
          <div className="flex gap-2.5">
            <button 
              onClick={exportBookingsToCSV} 
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-border-main hover:border-primary-main rounded-xl text-xs font-bold uppercase text-text-main transition-colors cursor-pointer"
            >
              <Download size={13} />
              Export
            </button>
          </div>
        </div>

        {/* Filters Controls */}
        <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-bg-main border border-border-main rounded-2xl">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-muted-main" />
            <input 
              type="text" 
              placeholder="Search by student name or mobile number..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-xs text-text-main focus:outline-none focus:ring-0 w-44 sm:w-60"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border border-border-main rounded-2xl">
          <table className="w-full text-left border-collapse min-w-[700px] text-xs">
            <thead className="bg-bg-main border-b border-border-main text-[10px] font-extrabold uppercase tracking-wider text-muted-main sticky top-0">
              <tr>
                <th className="p-4">Student Name</th>
                <th className="p-4">Mobile Number</th>
                <th className="p-4">Email</th>
                <th className="p-4">Sharing Type</th>
                <th className="p-4">Move-In Date</th>
                <th className="p-4">Stay Duration</th>
                <th className="p-4">Message</th>
                <th className="p-4">Booking Date</th>
                <th className="p-4">Send Confirmation</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/40">
              {filtered.map((b) => {
                const pgName = "PGOS";
                const messageText = `Hello ${b.full_name},

Greetings from ${pgName} 👋

Thank you for choosing our PG.

We are happy to inform you that your room booking has been successfully confirmed.

Room Type:
${b.sharing_type}

Move-in Date:
${b.preferred_move_in_date}

Expected Stay:
${b.expected_stay_duration} Months

We look forward to welcoming you.

If you have any questions, feel free to contact us.

Thank you.`;

                const whatsappUrl = `https://wa.me/${b.mobile_number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(messageText)}`;

                return (
                  <tr key={b.id} className="hover:bg-bg-main/30 transition-colors">
                    <td className="p-4 font-bold text-text-main">{b.full_name}</td>
                    <td className="p-4 text-muted-main">{b.mobile_number}</td>
                    <td className="p-4 text-muted-main">{b.email || "-"}</td>
                    <td className="p-4 font-medium capitalize">{b.sharing_type}</td>
                    <td className="p-4 font-outfit text-text-main font-semibold">{b.preferred_move_in_date}</td>
                    <td className="p-4 font-semibold text-text-main">{b.expected_stay_duration} Months</td>
                    <td className="p-4 text-muted-main max-w-xs truncate" title={b.message}>{b.message || "-"}</td>
                    <td className="p-4 text-muted-main font-outfit">{new Date(b.created_at).toLocaleDateString("en-IN")}</td>
                    <td className="p-4">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase transition-colors"
                      >
                        <MessageSquare size={11} />
                        WhatsApp
                      </a>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button 
                        onClick={() => handleMovedInClick(b)}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase transition-colors cursor-pointer"
                        title="Moved In"
                      >
                        Moved In
                      </button>
                      <button 
                        onClick={() => handleDeleteBookingClick(b)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-bold uppercase transition-colors cursor-pointer"
                        title="Delete"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 3. Rooms tab
  const renderRoomsGrid = () => {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Rooms Inventory</h3>
            <p className="text-xs text-muted-main mt-0.5">Configure live price points and availability metrics.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => {
            const isSoldOut = room.availableRooms === 0;
            return (
              <div key={room.id} className="bg-card-main border border-border-main rounded-3xl overflow-hidden hover:translate-y-[-4px] hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img src={room.image} alt={room.name} className="w-full h-full object-cover" />
                  
                  {/* Category Type Badge */}
                  <span className="absolute top-3 left-3 px-2 py-0.5 bg-slate-900/70 backdrop-blur-sm text-white text-[9px] font-extrabold uppercase tracking-wider rounded-lg">
                    {room.acType?.toUpperCase()} | {room.roomType === "double" ? "Double" : room.roomType === "triple" ? "Triple" : "Four Sharing"}
                  </span>
                  
                  {/* Active / Inactive Status Badge */}
                  <span className={`absolute top-3 right-3 px-2 py-0.5 text-[8px] font-extrabold uppercase rounded-lg ${
                    room.isActive 
                      ? "bg-emerald-500/20 text-emerald-500 backdrop-blur-sm" 
                      : "bg-rose-500/20 text-rose-500 backdrop-blur-sm"
                  }`}>
                    {room.isActive ? "Active" : "Inactive"}
                  </span>

                  <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-primary-main text-white text-xs font-black rounded-xl">
                    ₹{room.price.toLocaleString("en-IN")}/mo
                  </span>
                </div>
                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-poppins font-bold text-base text-text-main">{room.name}</h4>
                      
                      {/* Availability status badge */}
                      {isSoldOut ? (
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-rose-50 text-rose-500 border border-rose-100 shrink-0">
                          Full
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 shrink-0">
                          Available
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-main leading-relaxed font-sans font-medium line-clamp-2">{room.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-extrabold uppercase text-muted-main border-t border-b border-border-main/50 py-3">
                    <div className="flex items-center gap-1">
                      <Bed size={12} className="text-secondary-main" />
                      <span>Occupied: {room.totalRooms - room.availableRooms} / {room.totalRooms}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={12} className={isSoldOut ? "text-danger-main" : "text-success-main"} />
                      <span>Vacant: {room.availableRooms}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setActiveRoomEdit(room)}
                      className="w-full inline-flex justify-center items-center gap-1 py-2.5 border border-border-main hover:border-primary-main text-[10px] font-bold uppercase text-text-main hover:text-primary-main rounded-xl transition-colors cursor-pointer"
                    >
                      <Edit size={12} /> Configure Room
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 4. Tenant Management tab
  const renderTenants = () => {
    const filtered = tenants.filter(t => {
      if (!t.roomNumber || t.roomNumber === "Unassigned") return false;
      if (tenantFilter !== "all" && t.rentStatus !== tenantFilter) return false;
      return t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.college.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Tenant Management</h3>
            <p className="text-xs text-muted-main mt-0.5">Track active boy residents, colleges, rent records, and check-in details.</p>
          </div>
          <button 
            onClick={() => setShowAddTenantModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus size={14} /> Add Tenant
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-bg-main border border-border-main rounded-2xl">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-muted-main" />
            <input 
              type="text" 
              placeholder="Search by student or college..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-xs text-text-main focus:outline-none focus:ring-0 w-44 sm:w-60"
            />
          </div>

          <div className="flex gap-2">
            {["all", "Paid", "Pending", "Overdue"].map((st) => (
              <button
                key={st}
                onClick={() => setTenantFilter(st)}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all cursor-pointer ${
                  tenantFilter === st 
                    ? "bg-primary-main text-white" 
                    : "bg-card-main border border-border-main text-text-main hover:bg-border-main/50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Grid List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t) => (
            <div key={t.id} className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-4 hover:translate-y-[-2px] transition-all duration-300">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-main/10 text-primary-main flex items-center justify-center font-bold text-sm shrink-0">
                    {t.name.split(" ").map((n: string) => n[0]).join("")}
                  </div>
                  <div>
                    <h4 className="font-poppins font-bold text-sm text-text-main">{t.name}</h4>
                    <span className="text-[10px] text-muted-main">{t.college}</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                  t.rentStatus === "Paid" ? "bg-emerald-50 text-emerald-600" : t.rentStatus === "Pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-500 animate-pulse"
                }`}>
                  {t.rentStatus}
                </span>
              </div>

              <div className="space-y-2 text-xs border-t border-b border-border-main/50 py-3">
                <div className="flex justify-between">
                  <span className="text-muted-main">Room:</span>
                  <span className="font-semibold text-text-main">{t.roomNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-main">Phone:</span>
                  <span className="font-semibold text-text-main">{t.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-main">Joined:</span>
                  <span className="font-semibold text-text-main">{t.joiningDate}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5">
                  <span className="text-muted-main">Emergency:</span>
                  <span className="text-[10px] font-bold text-text-main">{t.emergencyContact}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setActiveTenantEdit(t)}
                  className="flex-1 py-2 text-center border border-border-main hover:border-primary-main text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer"
                >
                  Profile
                </button>
                <button 
                  onClick={() => {
                    setSelectedLedgerStudentId(t.id);
                    setActiveTab("payments");
                  }}
                  className="flex-1 py-2 text-center bg-primary-main hover:bg-primary-hover text-white text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Ledger
                </button>
                <button 
                  onClick={() => deleteTenant(t.id, t.name)}
                  className="p-2.5 border border-rose-250 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderInactiveTenants = () => {
    const unassignedTenants = tenants.filter(t => !t.roomNumber || t.roomNumber === "Unassigned");
    const filtered = unassignedTenants.filter(t => {
      return t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.college.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Inactive / Unassigned Residents</h3>
            <p className="text-xs text-muted-main mt-0.5">Manage students who have joined but do not have a room assignment.</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-bg-main border border-border-main rounded-2xl">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-muted-main" />
            <input 
              type="text" 
              placeholder="Search by student or college..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-xs text-text-main focus:outline-none focus:ring-0 w-44 sm:w-60"
            />
          </div>
        </div>

        {/* Grid List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-card-main border border-border-main rounded-3xl text-muted-main italic font-semibold">
              No unassigned or inactive residents found.
            </div>
          ) : (
            filtered.map((t) => (
              <div key={t.id} className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-4 hover:translate-y-[-2px] transition-all duration-300">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-sm shrink-0">
                      {t.name.split(" ").map((n: string) => n[0]).join("")}
                    </div>
                    <div>
                      <h4 className="font-poppins font-bold text-sm text-text-main">{t.name}</h4>
                      <span className="text-[10px] text-muted-main">{t.college}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-50 text-amber-600">
                    Unassigned
                  </span>
                </div>

                <div className="space-y-2 text-xs border-t border-b border-border-main/50 py-3">
                  <div className="flex justify-between">
                    <span className="text-muted-main">Room:</span>
                    <span className="font-semibold text-rose-500">Unassigned</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-main">Phone:</span>
                    <span className="font-semibold text-text-main">{t.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-main">Joined:</span>
                    <span className="font-semibold text-text-main">{t.joiningDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveTenantEdit(t)}
                    className="flex-1 py-2 text-center border border-border-main hover:border-primary-main text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer"
                  >
                    Profile
                  </button>
                  <button 
                    onClick={() => {
                      setReassignRoomSearch("");
                      setReassignSelectedRoom(null);
                      setReassignTenantId(t.id);
                    }}
                    className="flex-1 py-2 text-center bg-primary-main hover:bg-primary-hover text-white text-[9px] font-bold uppercase rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    Assign Room
                  </button>
                  <button 
                    onClick={() => deleteTenant(t.id, t.name)}
                    className="p-2.5 border border-rose-250 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderRoomDirectory = () => {
    // 1. Gather all rooms dynamically
    const uniqueTenantRooms = Array.from(new Set(tenants.map(t => t.roomNumber).filter(r => r && r !== "Unassigned")));
    const physicalRoomNumbers = physicalRooms.map(r => r.roomNumber);
    const allRooms = Array.from(new Set([...physicalRoomNumbers, ...uniqueTenantRooms])).sort((a, b) => a.localeCompare(b));

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div>
          <h3 className="text-2xl font-poppins font-black text-text-main">Room Directory</h3>
          <p className="text-xs text-muted-main mt-0.5">Room-wise residents navigation directory. Group residents and open ledgers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allRooms.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-card-main border border-border-main rounded-3xl text-muted-main italic font-semibold">
              No rooms found in the system.
            </div>
          ) : (
            allRooms.map((roomNumber) => {
              const roomTenants = tenants.filter(t => t.roomNumber === roomNumber);
              const isExpanded = !!expandedRoomNumbers[roomNumber];
              const occupancyCount = roomTenants.length;
              const roomObj = physicalRooms.find(r => r.roomNumber === roomNumber);
              const maxOccupancy = roomObj ? roomObj.maxOccupancy : 2;

              return (
                <div 
                  key={roomNumber} 
                  className="bg-card-main border border-border-main rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* Room Card Header */}
                  <button 
                    onClick={() => toggleRoomExpand(roomNumber)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-primary-main/5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Building className="text-primary-main shrink-0" size={18} />
                      <div>
                        <h4 className="font-poppins font-bold text-sm text-text-main">
                          Room {roomNumber} ({occupancyCount}/{maxOccupancy})
                        </h4>
                        <span className="text-[10px] text-muted-main font-medium uppercase">
                          {occupancyCount === 0 ? "Empty" : `${occupancyCount} ${occupancyCount === 1 ? "Resident" : "Residents"}`}
                        </span>
                      </div>
                    </div>
                    <div className="text-muted-main">
                      {isExpanded ? (
                        <ChevronUp size={16} className="transition-transform duration-300" />
                      ) : (
                        <ChevronDown size={16} className="transition-transform duration-300" />
                      )}
                    </div>
                  </button>

                  {/* Expandable Section */}
                  {isExpanded && (
                    <div className="px-6 pb-5 pt-1 border-t border-border-main/50 bg-bg-main/20 animate-in slide-in-from-top-2 duration-200">
                      {occupancyCount === 0 ? (
                        <div className="text-left text-xs text-muted-main italic font-semibold py-2">
                          Empty
                        </div>
                      ) : (
                        <div className="space-y-1.5 pt-2">
                          <label className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main mb-1">Room Occupants</label>
                          {roomTenants.map((resident) => (
                            <button
                              key={resident.id}
                              onClick={() => {
                                setSelectedLedgerStudentId(resident.id);
                                setActiveTab("payments");
                              }}
                              className="w-full px-4 py-2.5 bg-card-main hover:bg-primary-main hover:text-white border border-border-main/55 hover:border-primary-main rounded-xl flex items-center justify-between text-left transition-all duration-200 cursor-pointer text-xs font-bold text-text-main shadow-sm group"
                            >
                              <span>{resident.name}</span>
                              <span className="text-[9px] font-semibold text-muted-main group-hover:text-white/80 transition-colors">View Ledger →</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // 5. Food Menu tab
  const renderFoodTab = () => {
    const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div>
          <h3 className="text-2xl font-poppins font-black text-text-main">Earthy Mess Menu Planner</h3>
          <p className="text-xs text-muted-main mt-0.5">Control weekly student diet options, dish items, and weekend specials.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {days.map((day) => {
            const menu = foodMenu[day] || { breakfast: "", lunch: "", dinner: "", special: "" };
            return (
              <div key={day} className="bg-card-main border border-border-main rounded-3xl p-5 shadow-sm space-y-4 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between border-b border-border-main/50 pb-2.5">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-primary-main capitalize">{day}</span>
                  {menu.special && (
                    <span className="px-2 py-0.5 bg-accent-main/10 text-accent-main text-[8px] font-extrabold uppercase tracking-wider rounded-md animate-pulse">
                      Special
                    </span>
                  )}
                </div>

                <div className="space-y-3 text-xs leading-relaxed">
                  <div>
                    <span className="block text-[9px] font-bold text-muted-main uppercase tracking-wider">Breakfast</span>
                    <span className="font-semibold text-text-main">{menu.breakfast || "Not set"}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-muted-main uppercase tracking-wider">Lunch</span>
                    <span className="font-semibold text-text-main">{menu.lunch || "Not set"}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-muted-main uppercase tracking-wider">Dinner</span>
                    <span className="font-semibold text-text-main">{menu.dinner || "Not set"}</span>
                  </div>
                  {menu.special && (
                    <div className="pt-2 border-t border-dashed border-border-main">
                      <span className="block text-[9px] font-bold text-accent-main uppercase tracking-wider">Weekend Treat</span>
                      <span className="font-bold text-accent-main italic">{menu.special}</span>
                    </div>
                  )}
                </div>

                <button 
                  onClick={async () => {
                    const b = prompt("Breakfast Menu:", menu.breakfast);
                    const l = prompt("Lunch Menu:", menu.lunch);
                    const d = prompt("Dinner Menu:", menu.dinner);
                    const sp = prompt("Weekend Treat (Optional):", menu.special);
                    
                    const newDayMenu = { breakfast: b || menu.breakfast, lunch: l || menu.lunch, dinner: d || menu.dinner, special: sp || menu.special };
                    try {
                      setSaving(true);
                      await dbService.updateFoodMenu(day, newDayMenu);
                      await loadAllData();
                      showToast(`Updated menu for ${day.toUpperCase()}`, "success");
                    } catch (err: any) {
                      showToast(err.message || "Failed to update food menu", "error");
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="w-full py-2 border border-border-main hover:border-primary-main text-[10px] font-bold uppercase rounded-xl transition-all cursor-pointer text-center"
                >
                  Edit Menu
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 6. Payments management
  const renderPaymentsTab = () => {
    // If selectedLedgerStudentId is set, render the student-specific finance dashboard
    if (selectedLedgerStudentId) {
      const selectedStudent = tenants.find(t => t.id === selectedLedgerStudentId);
      const studentPaymentsForYear = payments.filter(p => p.studentId === selectedLedgerStudentId && p.billingYear === selectedLedgerYear);
      
      // Calculations
      const totalPaid = studentPaymentsForYear.reduce((acc, p) => acc + p.amountPaid, 0);
      const outstandingBalance = studentPaymentsForYear.reduce((acc, p) => acc + (p.amountDue - p.amountPaid), 0);
      const pendingMonths = studentPaymentsForYear.filter(p => p.status === "Pending" || p.status === "Overdue" || p.status === "pending" || p.status === "overdue").length;
      
      const currentMonth = new Date().getMonth() + 1;
      const currentMonthPay = studentPaymentsForYear.find(p => p.billingMonth === currentMonth);
      const currentMonthStatus = currentMonthPay ? currentMonthPay.status : "Not Generated";
      
      const paidPayments = studentPaymentsForYear.filter(p => p.paidDate);
      const lastPaymentDate = paidPayments.length > 0 
        ? paidPayments.sort((a, b) => new Date(b.paidDate).getTime() - new Date(a.paidDate).getTime())[0].paidDate 
        : "No payments recorded";

      const generateBillForMonth = async (monthNum: number) => {
        if (!selectedStudent) return;
        
        // Prevent generation before the joining date
        if (selectedStudent.joiningDate) {
          const [joinYr, joinMon] = selectedStudent.joiningDate.split("-").map(Number);
          if (joinYr && joinMon) {
            if (selectedLedgerYear < joinYr || (selectedLedgerYear === joinYr && monthNum < joinMon)) {
              showToast("Cannot generate invoice for month before joining date.", "error");
              return;
            }
          }
        }

        const defaultRent = 8500;
        if (!confirm(`Generate monthly rent invoice of ₹${defaultRent} for ${new Date(0, monthNum-1).toLocaleString("en", { month: "long" })} ${selectedLedgerYear}?`)) return;
        setSaving(true);
        try {
          await dbService.generateMonthlyInvoiceForStudent(
            selectedLedgerStudentId,
            selectedLedgerYear,
            monthNum,
            defaultRent
          );
          await loadAllData();
          showToast("Monthly invoice generated successfully!", "success");
        } catch (err: any) {
          showToast("Failed to generate monthly invoice: " + err.message, "error");
        } finally {
          setSaving(false);
        }
      };

      return (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <button 
                onClick={() => setSelectedLedgerStudentId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-main hover:text-primary-hover mb-2 cursor-pointer transition-colors"
              >
                ← Back to Master Invoices
              </button>
              <h3 className="text-2xl font-poppins font-black text-text-main flex items-center gap-2">
                <CreditCard className="text-primary-main" size={24} /> {selectedStudent ? selectedStudent.name : "Student"} Payments Ledger
              </h3>
              <p className="text-xs text-muted-main mt-0.5">
                Room: <span className="font-semibold text-text-main">{selectedStudent ? selectedStudent.roomNumber : "Unassigned"}</span> • Emergency: <span className="font-semibold text-text-main">{selectedStudent ? selectedStudent.emergencyContact : "—"}</span>
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-main">Select Year</label>
              <select 
                value={selectedLedgerYear}
                onChange={(e) => setSelectedLedgerYear(Number(e.target.value))}
                className="px-3 py-2 bg-card-main border border-border-main rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
              >
                {[2025, 2026, 2027].map(yr => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 bg-card-main border border-border-main rounded-2xl shadow-sm space-y-2">
              <span className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main">Total Paid</span>
              <strong className="text-xl font-poppins font-black text-emerald-500">₹{totalPaid.toLocaleString("en-IN")}</strong>
              <p className="text-[9px] text-muted-main font-semibold">Collected for year {selectedLedgerYear}</p>
            </div>
            
            <div className="p-4 bg-card-main border border-border-main rounded-2xl shadow-sm space-y-2">
              <span className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main">Outstanding</span>
              <strong className="text-xl font-poppins font-black text-rose-500">₹{outstandingBalance.toLocaleString("en-IN")}</strong>
              <p className="text-[9px] text-muted-main font-semibold">Remaining unpaid balance</p>
            </div>
            
            <div className="p-4 bg-card-main border border-border-main rounded-2xl shadow-sm space-y-2">
              <span className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main">Pending Months</span>
              <strong className="text-xl font-poppins font-black text-amber-500">{pendingMonths} Months</strong>
              <p className="text-[9px] text-muted-main font-semibold">Months with active dues</p>
            </div>
            
            <div className="p-4 bg-card-main border border-border-main rounded-2xl shadow-sm space-y-2">
              <span className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main">Current Month</span>
              <div>
                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase mt-1 ${
                  currentMonthStatus === "Paid" ? "bg-emerald-50 text-emerald-600" : currentMonthStatus === "Pending" ? "bg-amber-50 text-amber-600" : currentMonthStatus === "Overdue" ? "bg-rose-50 text-rose-500 animate-pulse" : "bg-slate-50 text-slate-500"
                }`}>
                  {currentMonthStatus}
                </span>
              </div>
              <p className="text-[9px] text-muted-main font-semibold mt-2">{new Date().toLocaleString("en", { month: "long" })} status</p>
            </div>
            
            <div className="p-4 bg-card-main border border-border-main rounded-2xl shadow-sm space-y-2">
              <span className="block text-[8px] font-extrabold uppercase tracking-widest text-muted-main">Last Payment</span>
              <strong className="text-xs font-bold text-text-main block truncate mt-1">{lastPaymentDate}</strong>
              <p className="text-[9px] text-muted-main font-semibold mt-1">Latest transaction date</p>
            </div>
          </div>

          {/* 12-Month Rent Status Calendar */}
          <div className="p-5 bg-card-main border border-border-main rounded-3xl space-y-4">
            <div>
              <h4 className="font-poppins font-black text-sm text-text-main">12-Month Rent Calendar</h4>
              <p className="text-[10px] text-muted-main mt-0.5">Interactive collections cycle. Click a month to record payments or generate invoices.</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 12 }, (_, idx) => {
                const monthNum = idx + 1;
                const monthName = new Date(0, idx).toLocaleString("en", { month: "long" });
                const payRecord = studentPaymentsForYear.find(p => p.billingMonth === monthNum);
                
                // Determine if this month is before the student's joining date
                let isBeforeJoining = false;
                if (selectedStudent && selectedStudent.joiningDate) {
                  const [joinYr, joinMon] = selectedStudent.joiningDate.split("-").map(Number);
                  if (joinYr && joinMon) {
                    if (selectedLedgerYear < joinYr) {
                      isBeforeJoining = true;
                    } else if (selectedLedgerYear === joinYr && monthNum < joinMon) {
                      isBeforeJoining = true;
                    }
                  } else {
                    const jDate = new Date(selectedStudent.joiningDate);
                    if (!isNaN(jDate.getTime())) {
                      const joinYrAlt = jDate.getFullYear();
                      const joinMonAlt = jDate.getMonth() + 1;
                      if (selectedLedgerYear < joinYrAlt) {
                        isBeforeJoining = true;
                      } else if (selectedLedgerYear === joinYrAlt && monthNum < joinMonAlt) {
                        isBeforeJoining = true;
                      }
                    }
                  }
                }

                // Color codes
                let statusColor = "bg-slate-50/50 dark:bg-slate-900/30 text-muted-main border border-border-main/50";
                let statusLabel = "Not Generated";
                
                if (isBeforeJoining) {
                  statusColor = "bg-slate-100/30 dark:bg-slate-900/10 text-muted-main/40 border border-border-main/20 cursor-not-allowed opacity-50";
                  statusLabel = "Before Joining";
                } else if (payRecord) {
                  const balance = payRecord.amountDue - payRecord.amountPaid;
                  if (payRecord.amountPaid >= payRecord.amountDue && payRecord.amountDue > 0) {
                    statusColor = "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-100 dark:border-emerald-900/30";
                    statusLabel = "Paid";
                  } else if (payRecord.amountPaid > 0 && payRecord.amountPaid < payRecord.amountDue) {
                    statusColor = "bg-amber-50 dark:bg-amber-950/20 text-amber-600 border border-amber-200 dark:border-amber-900/30";
                    statusLabel = "Partial";
                  } else {
                    statusColor = "bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-200 dark:border-rose-900/30 animate-pulse";
                    statusLabel = payRecord.status === "Overdue" ? "Overdue" : "Pending";
                  }
                }

                return (
                  <button
                    key={monthNum}
                    type="button"
                    disabled={isBeforeJoining}
                    onClick={() => {
                      if (isBeforeJoining) return;
                      if (payRecord) {
                        setActiveEditPayment({
                          id: payRecord.id,
                          monthName,
                          amountDue: payRecord.amountDue,
                          amountPaid: payRecord.amountPaid,
                          dueDate: payRecord.dueDate,
                          paymentDate: payRecord.paidDate || new Date().toISOString().split("T")[0],
                          status: payRecord.rawStatus || "pending",
                          notes: payRecord.notes || ""
                        });
                      } else {
                        generateBillForMonth(monthNum);
                      }
                    }}
                    className={`p-3.5 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                      isBeforeJoining 
                        ? statusColor 
                        : `cursor-pointer hover:scale-[1.02] hover:shadow-sm ${statusColor}`
                    }`}
                  >
                    <span className="font-poppins font-black text-xs">{monthName}</span>
                    <span className="text-[8px] font-extrabold uppercase mt-1 tracking-wider opacity-90">{statusLabel}</span>
                    {payRecord && (
                      <span className="text-[9px] font-outfit font-bold mt-1 text-text-main opacity-80">
                        ₹{payRecord.amountPaid} / ₹{payRecord.amountDue}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Timeline */}
          <div className="p-5 bg-card-main border border-border-main rounded-3xl space-y-4">
            <div>
              <h4 className="font-poppins font-black text-sm text-text-main">Chronological Payment Timeline</h4>
              <p className="text-[10px] text-muted-main mt-0.5">Auditable invoice collection trail for the year {selectedLedgerYear}.</p>
            </div>
            
            <div className="overflow-x-auto border border-border-main/50 rounded-2xl bg-bg-main/10">
              <table className="w-full text-left border-collapse min-w-[600px] text-xs">
                <thead className="bg-bg-main border-b border-border-main/60 text-[9px] font-extrabold uppercase tracking-wider text-muted-main">
                  <tr>
                    <th className="p-3">Month</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3">Payment Date</th>
                    <th className="p-3">Amount Due</th>
                    <th className="p-3">Amount Paid</th>
                    <th className="p-3">Balance</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-main/40 text-[11px]">
                  {studentPaymentsForYear.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-muted-main italic font-semibold">No invoices generated for this year.</td>
                    </tr>
                  ) : (
                    studentPaymentsForYear.map(p => {
                      const balance = p.amountDue - p.amountPaid;
                      const monthName = new Date(0, p.billingMonth - 1).toLocaleString("en", { month: "long" });
                      return (
                        <tr key={p.id} className="hover:bg-bg-main/30 transition-colors">
                          <td className="p-3 font-bold text-text-main">{monthName}</td>
                          <td className="p-3 font-medium text-muted-main">{p.dueDate}</td>
                          <td className="p-3 font-medium text-emerald-500">{p.paidDate || "—"}</td>
                          <td className="p-3 font-outfit text-text-main">₹{p.amountDue.toLocaleString("en-IN")}</td>
                          <td className="p-3 font-outfit text-text-main">₹{p.amountPaid.toLocaleString("en-IN")}</td>
                          <td className="p-3 font-outfit font-bold text-rose-500">₹{balance.toLocaleString("en-IN")}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase ${
                              p.status === "Paid" ? "bg-emerald-50 text-emerald-600" : p.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-500 animate-pulse"
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => setActiveEditPayment({
                                id: p.id,
                                monthName,
                                amountDue: p.amountDue,
                                amountPaid: p.amountPaid,
                                dueDate: p.dueDate,
                                paymentDate: p.paidDate || new Date().toISOString().split("T")[0],
                                status: p.rawStatus || "pending",
                                notes: p.notes || ""
                              })}
                              className="px-2.5 py-1 text-[9px] font-bold bg-primary-main hover:bg-primary-hover text-white rounded-lg transition-colors cursor-pointer uppercase tracking-wide"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    }

    // Default: render master invoices list
    const filtered = payments.filter(p => {
      if (paymentFilter !== "all" && p.status !== paymentFilter) return false;
      return p.tenantName.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Rent & Invoices</h3>
            <p className="text-xs text-muted-main mt-0.5">Generate monthly bills, download receipts, and track cycles collections.</p>
          </div>
          <button 
            onClick={() => {
              const name = prompt("Enter Tenant Name:");
              if (!name) return;
              const room = prompt("Enter Room Number:");
              const amt = Number(prompt("Enter Rent Amount (₹):", "9500"));
              if (name && room && amt) {
                generateNewInvoice(name, room, amt);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus size={14} /> Generate Invoice
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-bg-main border border-border-main rounded-2xl">
          <div className="flex items-center gap-2">
            <Search size={14} className="text-muted-main" />
            <input 
              type="text" 
              placeholder="Search by student name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-xs text-text-main focus:outline-none focus:ring-0 w-44 sm:w-60"
            />
          </div>

          <div className="flex gap-2">
            {["all", "Paid", "Pending", "Overdue"].map((st) => (
              <button
                key={st}
                onClick={() => setPaymentFilter(st)}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all cursor-pointer ${
                  paymentFilter === st 
                    ? "bg-primary-main text-white" 
                    : "bg-card-main border border-border-main text-text-main hover:bg-border-main/50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Invoices List */}
        <div className="overflow-x-auto border border-border-main rounded-2xl">
          <table className="w-full text-left border-collapse min-w-[700px] text-xs">
            <thead className="bg-bg-main border-b border-border-main text-[10px] font-extrabold uppercase tracking-wider text-muted-main sticky top-0">
              <tr>
                <th className="p-4">Invoice Id</th>
                <th className="p-4">Resident</th>
                <th className="p-4">Room</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Paid Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main/40">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-bg-main/30 transition-colors">
                  <td className="p-4 font-mono font-bold text-muted-main">{p.id}</td>
                  <td className="p-4 font-bold text-text-main">{p.tenantName}</td>
                  <td className="p-4 font-semibold text-text-main">{p.roomNumber}</td>
                  <td className="p-4 font-outfit text-text-main font-bold">₹{p.amount.toLocaleString("en-IN")}</td>
                  <td className="p-4 font-medium text-muted-main">{p.dueDate}</td>
                  <td className="p-4 font-medium text-emerald-500">{p.paidDate || "—"}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      p.status === "Paid" ? "bg-emerald-50 text-emerald-600" : p.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-500 animate-pulse"
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-1.5">
                    {p.status !== "Paid" && (
                      <button 
                        onClick={() => markPaymentPaid(p.id)}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors cursor-pointer"
                        title="Mark Paid"
                      >
                        <Check size={12} />
                      </button>
                    )}
                    <button 
                      onClick={() => {
                        const studentRec = tenants.find(t => t.name === p.tenantName);
                        if (studentRec) {
                          setSelectedLedgerStudentId(studentRec.id);
                        } else {
                          showToast("Could not resolve student ledger record.", "error");
                        }
                      }}
                      className="px-2.5 py-1 text-[10px] font-bold border border-border-main hover:border-primary-main rounded-lg text-text-main hover:text-primary-main transition-colors cursor-pointer uppercase tracking-wider"
                      title="Manage Ledger"
                    >
                      Ledger
                    </button>
                    <button 
                      onClick={() => setShowInvoiceModal(p)}
                      className="p-1.5 border border-border-main hover:border-primary-main rounded-lg text-text-main hover:text-primary-main transition-colors cursor-pointer"
                      title="Download/Receipt"
                    >
                      <Printer size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // 9. Gallery tab
  const renderGalleryTab = () => {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Media Assets Manager</h3>
            <p className="text-xs text-muted-main mt-0.5">Add photo credentials to populate the visual masonry tour.</p>
          </div>
          <button 
            onClick={() => {
              const url = prompt("Enter Image URL (e.g. Unsplash link):");
              const title = prompt("Enter Image Title:");
              const category = prompt("Enter Category (rooms/food/mess/common/parking):", "rooms");
              if (url && title) {
                addGalleryUrl(url, title, category || "rooms");
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus size={14} /> Add Asset Link
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {gallery.map((img) => (
            <div key={img.id} className="group relative rounded-2xl overflow-hidden aspect-[4/3] border border-border-main bg-bg-main hover:shadow-sm transition-all duration-300">
              <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                <button 
                  onClick={() => deleteGalleryItem(img.id)}
                  className="p-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="absolute bottom-2 left-2 bg-slate-950/70 text-[8px] font-extrabold uppercase tracking-widest text-white px-2 py-0.5 rounded">
                {img.category}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 10. Reviews tab
  const renderReviewsTab = () => {
    const toggleReviewStatus = (rId: string, currentStatus: string) => {
      const nextStatus = currentStatus === "Approved" ? "Pending" : "Approved";
      const updated = reviews.map(r => r.id === rId ? { ...r, status: nextStatus } : r);
      syncCustomCollection("pgos_reviews", updated, setReviews);
      showToast(`Review status updated to ${nextStatus}!`, "success");
    };

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-poppins font-black text-text-main">Moderation Reviews</h3>
            <p className="text-xs text-muted-main mt-0.5">Approve, reject, edit, or add reviews visible to landing visitors.</p>
          </div>
          <button 
            onClick={() => setShowAddReviewModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus size={14} /> Add Review
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((r) => (
            <div key={r.id} className="bg-card-main border border-border-main rounded-3xl p-5.5 space-y-4 hover:shadow-sm transition-all duration-250 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-secondary-main/30 p-0.5">
                      <img 
                        src={r.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} 
                        alt={r.name} 
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <div>
                      <h4 className="font-poppins font-bold text-sm text-text-main">{r.name}</h4>
                      <p className="text-[9px] font-bold text-muted-main uppercase tracking-wider">{r.role || "Resident Student"}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                    r.status === "Approved" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600 animate-pulse"
                  }`}>
                    {r.status}
                  </span>
                </div>

                <div className="flex gap-0.5 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < r.rating ? "opacity-100" : "opacity-20"}>★</span>
                  ))}
                </div>

                <p className="text-xs italic leading-relaxed text-text-main font-sans font-medium">
                  "{r.comment}"
                </p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-border-main/50 mt-4">
                <button 
                  onClick={() => toggleReviewStatus(r.id, r.status)}
                  className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded-lg cursor-pointer transition-colors ${
                    r.status === "Approved" 
                      ? "bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-200/50" 
                      : "bg-emerald-500 hover:bg-emerald-600 text-white"
                  }`}
                >
                  {r.status === "Approved" ? "Set Pending" : "Approve"}
                </button>
                <button 
                  onClick={() => setActiveEditReview(r)}
                  className="flex-1 py-1.5 border border-border-main hover:border-primary-main text-text-main hover:text-primary-main text-[9px] font-bold uppercase rounded-lg cursor-pointer transition-colors"
                >
                  Edit
                </button>
                <button 
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this review?")) {
                      const list = reviews.filter(item => item.id !== r.id);
                      syncCustomCollection("pgos_reviews", list, setReviews);
                      showToast("Review deleted successfully.", "info");
                    }
                  }}
                  className="px-3 py-1.5 border border-rose-250 hover:bg-rose-50 text-rose-500 text-[9px] font-bold uppercase rounded-lg cursor-pointer transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 11. Broadcast Notifications Tab
  const renderNotificationsTab = () => {
    return (
      <div className="space-y-6 max-w-2xl animate-in fade-in duration-300">
        <div>
          <h3 className="text-2xl font-poppins font-black text-text-main">Broadcast Messages</h3>
          <p className="text-xs text-muted-main mt-0.5">Send alerts, push notifications, and mock WhatsApp messages to tenants.</p>
        </div>

        <div className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Target Audience</label>
            <select 
              value={broadcastTarget} 
              onChange={(e) => setBroadcastTarget(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs font-semibold text-text-main"
            >
              <option value="all">All Occupants</option>
              <option value="overdue">Residents with Overdue Rent</option>
              <option value="room101">Room 101 Occupants</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Channel Type</label>
            <div className="flex gap-4">
              {["whatsapp", "email", "push"].map(ch => (
                <label key={ch} className="flex items-center gap-2 cursor-pointer text-xs font-semibold uppercase text-text-main">
                  <input 
                    type="radio" 
                    name="channel" 
                    value={ch} 
                    checked={broadcastChannel === ch} 
                    onChange={() => setBroadcastChannel(ch)} 
                  />
                  {ch}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Notification Message</label>
            <textarea 
              rows={4} 
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Hi occupants, please note that daily room cleaning is scheduled tomorrow from 10 AM..."
              className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main resize-none"
            />
          </div>

          <button 
            onClick={handleBroadcast}
            className="w-full py-3.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-extrabold uppercase tracking-widest rounded-xl shadow shadow-primary-main/10 hover:shadow-md cursor-pointer"
          >
            Broadcast Alert
          </button>
        </div>
      </div>
    );
  };

  // 12. Reports Tab
  const renderReportsTab = () => {
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div>
          <h3 className="text-2xl font-poppins font-black text-text-main">Financial & Occupancy Reports</h3>
          <p className="text-xs text-muted-main mt-0.5">Download database sheets or inspect logs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Monthly Rent Collection", desc: "PDF invoice registry", key: "payments", data: payments },
            { title: "Hostel Occupancy Index", desc: "Room list and vacancies count", key: "rooms", data: rooms },
            { title: "Student Roster", desc: "Active boy occupants logs", key: "tenants", data: tenants }
          ].map((rep, idx) => (
            <div key={idx} className="bg-card-main border border-border-main rounded-3xl p-5 shadow-sm space-y-4 hover:translate-y-[-2px] transition-all duration-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-main/10 text-primary-main flex items-center justify-center">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-sm text-text-main">{rep.title}</h4>
                  <span className="text-[10px] text-muted-main">{rep.desc}</span>
                </div>
              </div>
              
              <button 
                onClick={() => exportTableToCSV(rep.data, `${rep.key}_export`)}
                className="w-full py-2 bg-primary-main hover:bg-primary-hover text-white text-[10px] font-bold uppercase rounded-xl transition-all cursor-pointer flex justify-center items-center gap-1.5"
              >
                <Download size={12} />
                Download CSV Excel
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 13. Settings Tab
  const renderSettingsTab = () => {
    return (
      <div className="space-y-6 max-w-2xl animate-in fade-in duration-300">
        <div>
          <h3 className="text-2xl font-poppins font-black text-text-main">System Configurations</h3>
          <p className="text-xs text-muted-main mt-0.5">Configure landing configurations, manager info, and maps.</p>
        </div>

        <form 
          onSubmit={(e) => {
            e.preventDefault();
            updateContactConfig(contact);
          }}
          className="bg-card-main border border-border-main rounded-3xl p-6.5 shadow-sm space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Property Manager Name</label>
              <input 
                type="text" 
                value={contact.ownerName}
                onChange={(e) => setContact({ ...contact, ownerName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Support Mobile</label>
              <input 
                type="text" 
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Support Email</label>
              <input 
                type="email" 
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">WhatsApp Number Link API</label>
              <input 
                type="text" 
                value={contact.whatsapp}
                onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Hostel Address</label>
            <textarea 
              rows={2} 
              value={contact.address}
              onChange={(e) => setContact({ ...contact, address: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Google Maps Iframe Link</label>
            <textarea 
              rows={3} 
              value={contact.mapsLink}
              onChange={(e) => setContact({ ...contact, mapsLink: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Facebook Handler Link</label>
              <input 
                type="text" 
                value={contact.facebookLink || ""}
                onChange={(e) => setContact({ ...contact, facebookLink: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
                placeholder="https://facebook.com/..."
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">Instagram Handler Link</label>
              <input 
                type="text" 
                value={contact.instagramLink || ""}
                onChange={(e) => setContact({ ...contact, instagramLink: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
                placeholder="https://instagram.com/..."
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-main">WhatsApp Handler Link</label>
              <input 
                type="text" 
                value={contact.whatsappLink || ""}
                onChange={(e) => setContact({ ...contact, whatsappLink: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-bg-main border border-border-main rounded-xl text-xs text-text-main"
                placeholder="https://wa.me/..."
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={saving}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold uppercase tracking-widest rounded-xl shadow cursor-pointer"
          >
            {saving ? "Saving Config..." : "Save Settings"}
          </button>
        </form>
      </div>
    );
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "dashboard": return renderDashboardHome();
      case "bookings": return renderBookings();
      case "rooms": return renderRoomsGrid();
      case "tenants": return renderTenants();
      case "inactive": return renderInactiveTenants();
      case "room_directory": return renderRoomDirectory();
      case "food": return renderFoodTab();
      case "payments": return renderPaymentsTab();
      case "gallery": return renderGalleryTab();
      case "reviews": return renderReviewsTab();
      case "notifications": return renderNotificationsTab();
      case "reports": return renderReportsTab();
      case "settings": return renderSettingsTab();
      default: return renderDashboardHome();
    }
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-main flex font-sans">
      
      {/* ------------------------------------- */}
      {/* LEFT COLLAPSIBLE SIDEBAR */}
      {/* ------------------------------------- */}
      <aside 
        className={`sticky top-0 h-screen border-r border-border-main bg-card-main flex flex-col justify-between transition-all duration-300 z-40 shrink-0 ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo Head */}
          <div className="p-5 flex items-center justify-between border-b border-border-main/50">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-primary-main to-secondary-main flex items-center justify-center text-white shadow-md shadow-primary-main/20">
                <Building size={16} />
              </div>
              {!sidebarCollapsed && (
                <span className="text-base font-poppins font-black tracking-tight text-text-main">
                  PG<span className="text-primary-main">OS</span>
                </span>
              )}
            </Link>
            
            {/* Collapse Trigger (Desktop Only) */}
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex p-1 rounded-lg border border-border-main/60 hover:bg-bg-main text-muted-main cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
            </button>
          </div>

          {/* Menu items list */}
          <nav className="p-4 space-y-1.5 flex-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "bookings", label: "Bookings", icon: BookOpen },
              { id: "rooms", label: "Rooms", icon: Bed },
              { id: "tenants", label: "Tenants", icon: Users },
              { id: "inactive", label: "Inactive", icon: UserMinus },
              { id: "room_directory", label: "Room Directory", icon: FolderOpen },
              { id: "food", label: "Food Menu", icon: Utensils },
              { id: "payments", label: "Payments", icon: CreditCard },
              { id: "gallery", label: "Gallery", icon: ImageIcon },
              { id: "reviews", label: "Reviews", icon: MessageSquare },
              { id: "notifications", label: "Broadcast", icon: Bell },
              { id: "reports", label: "Reports", icon: BarChart3 },
              { id: "settings", label: "Settings", icon: Settings }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as ActiveTab)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold uppercase rounded-xl transition-all cursor-pointer group ${
                    isActive 
                      ? "bg-primary-main text-white shadow shadow-primary-main/15" 
                      : "hover:bg-bg-main text-muted-main hover:text-text-main"
                  }`}
                  title={tab.label}
                >
                  <Icon size={16} className={`shrink-0 ${isActive ? "text-white" : "text-muted-main group-hover:text-primary-main"}`} />
                  {!sidebarCollapsed && <span className="tracking-wider">{tab.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin logout */}
        <div className="p-4 border-t border-border-main/50 space-y-3">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold uppercase rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 cursor-pointer"
            title="Logout"
          >
            <LogOut size={16} className="shrink-0" />
            {!sidebarCollapsed && <span className="tracking-wider">Logout</span>}
          </button>
        </div>
      </aside>

      {/* ------------------------------------- */}
      {/* MAIN WRAPPER CONTAINER */}
      {/* ------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky top Navigation bar */}
        <header className="sticky top-0 z-30 bg-card-main/80 backdrop-blur-md border-b border-border-main/70 py-4.5 px-6 sm:px-8 flex items-center justify-between">
          {/* Left panel info */}
          <div className="flex items-center gap-4">
            {/* Sidebar toggle for mobile */}
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="md:hidden p-2 rounded-xl border border-border-main hover:bg-bg-main text-muted-main cursor-pointer"
            >
              <Menu size={16} />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-bg-main border border-border-main text-[10px] font-extrabold uppercase tracking-widest text-muted-main font-outfit">
              <CalendarIcon size={12} className="text-secondary-main" />
              {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>

          {/* Right Action buttons */}
          <div className="flex items-center gap-4.5">
            {/* Quick search input */}
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="Search command... (Ctrl+K)" 
                value={globalSearchVal}
                onChange={(e) => {
                  setGlobalSearchVal(e.target.value);
                  setGlobalSearchOpen(true);
                }}
                onFocus={() => setGlobalSearchOpen(true)}
                className="pl-8.5 pr-4 py-2 bg-bg-main border border-border-main focus:border-primary-main text-[11px] font-bold rounded-xl text-text-main focus:outline-none focus:ring-0 w-48 transition-all"
              />
              <Search size={13} className="absolute left-3 top-2.5 text-muted-main" />
              {/* Suggestion list overlay */}
              {globalSearchOpen && getGlobalSearchSuggestions().length > 0 && (
                <div className="absolute right-0 mt-2 w-64 bg-card-main border border-border-main rounded-2xl shadow-xl p-2.5 z-50 space-y-1">
                  <div className="flex justify-between items-center px-2 pb-1.5 border-b border-border-main/50 text-[9px] font-extrabold uppercase tracking-widest text-muted-main">
                    <span>Quick Finder</span>
                    <button onClick={() => setGlobalSearchOpen(false)}><X size={10} /></button>
                  </div>
                  {getGlobalSearchSuggestions().map((s: any, idx) => (
                    <button 
                      key={idx}
                      onClick={s.action}
                      className="w-full text-left p-2 rounded-xl hover:bg-bg-main transition-colors flex flex-col gap-0.5 cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-text-main flex items-center justify-between">
                        {s.title}
                        <span className="text-[8px] bg-primary-main/10 text-primary-main px-1.5 py-0.2 rounded-md font-semibold">{s.type}</span>
                      </span>
                      <span className="text-[9px] text-muted-main">{s.subtitle}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Add floating controller */}
            <div className="relative">
              <button 
                onClick={() => setQuickAddOpen(!quickAddOpen)}
                className="px-3.5 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-[10px] font-extrabold uppercase tracking-widest rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <Plus size={12} />
                Quick Action
              </button>
              {quickAddOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-card-main border border-border-main rounded-2xl shadow-xl p-2.5 z-50 space-y-1">
                  <button 
                    onClick={() => { setActiveTab("rooms"); setShowAddRoomModal(true); setQuickAddOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-bg-main text-text-main cursor-pointer"
                  >
                    Add Sharing Option
                  </button>
                  <button 
                    onClick={() => { setActiveTab("tenants"); setShowAddTenantModal(true); setQuickAddOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-bg-main text-text-main cursor-pointer"
                  >
                    Add New Tenant
                  </button>

                </div>
              )}
            </div>

            {/* Notification bell */}
            <div className="relative font-poppins">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 rounded-xl border border-border-main hover:bg-bg-main text-muted-main cursor-pointer relative"
              >
                <Bell size={15} />
                {bookingNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-card-main border border-border-main rounded-2xl shadow-xl p-3.5 z-50 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-border-main/50 text-[9px] font-extrabold uppercase tracking-widest text-text-main">
                    <span>Booking Inquiries ({bookingNotifications.length})</span>
                    <button onClick={() => setNotificationsOpen(false)} className="text-muted-main hover:text-text-main cursor-pointer"><X size={12} /></button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {bookingNotifications.length === 0 ? (
                      <p className="text-[10px] text-muted-main text-center py-4 italic font-semibold">No pending booking inquiries.</p>
                    ) : (
                      bookingNotifications.map(a => (
                        <div 
                          key={a.id} 
                          onClick={() => {
                            setActiveTab("bookings");
                            setNotificationsOpen(false);
                          }}
                          className="p-2.5 bg-bg-main hover:bg-bg-main/60 border border-transparent hover:border-primary-main/20 rounded-xl text-[10px] leading-relaxed relative cursor-pointer transition-all"
                        >
                          <p className="font-semibold text-text-main leading-relaxed">{a.text}</p>
                          <span className="block text-[8px] text-muted-main mt-1 font-medium">{a.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <ThemeToggle />
            
            {/* Admin profile detail header */}
            <div className="w-8 h-8 rounded-full bg-primary-main text-white flex items-center justify-center font-bold text-xs shadow-inner">
              RK
            </div>
          </div>
        </header>

        {/* ------------------------------------- */}
        {/* VIEW SCROLLABLE CONTENT BODY */}
        {/* ------------------------------------- */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10 space-y-10">
          {renderActiveTabContent()}
        </main>
      </div>

      {/* ========================================== */}
      {/* MODAL WINDOW OVERLAYS (BLUR BACKDROPS) */}
      {/* ========================================== */}

      {/* Toast Notification Box */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-[100] p-4.5 rounded-2xl border text-xs font-semibold shadow-xl flex items-center gap-3.5 animate-in slide-in-from-bottom-5 duration-350 ${
          toast.type === "success" 
            ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30"
            : toast.type === "error"
              ? "bg-rose-50 dark:bg-rose-950 text-rose-500 border-rose-100 dark:border-rose-950"
              : "bg-blue-50 text-blue-600 border-blue-100"
        }`}>
          <CheckCircle size={16} className="shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Modal 1: Edit Room details */}
      {activeRoomEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl p-6.5 max-w-lg w-full space-y-5 shadow-2xl relative">
            <button onClick={() => setActiveRoomEdit(null)} className="absolute top-4 right-4 text-muted-main hover:text-text-main"><X size={18} /></button>
            <h3 className="text-xl font-poppins font-black text-text-main">Edit {activeRoomEdit.name}</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              saveRoomData(activeRoomEdit);
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Monthly Rent (₹)</label>
                  <input 
                    type="number" 
                    value={activeRoomEdit.price}
                    onChange={(e) => setActiveRoomEdit({ ...activeRoomEdit, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Vacant Beds</label>
                  <input 
                    type="number" 
                    disabled
                    value={activeRoomEdit.availableRooms}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs opacity-60 cursor-not-allowed" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Total Capacity (Beds)</label>
                  <input 
                    type="number" 
                    disabled
                    value={activeRoomEdit.totalRooms}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs opacity-60 cursor-not-allowed" 
                  />
                  <p className="text-[9px] text-muted-main mt-0.5">Calculated from physical rooms in database.</p>
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Current Occupancy</label>
                  <input 
                    type="number" 
                    disabled
                    value={activeRoomEdit.currentOccupancy || 0}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs opacity-60 cursor-not-allowed" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Room Active Status</label>
                <select 
                  value={activeRoomEdit.isActive ? "active" : "inactive"}
                  onChange={(e) => setActiveRoomEdit({ ...activeRoomEdit, isActive: e.target.value === "active" })}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs"
                >
                  <option value="active">Active (Available for booking)</option>
                  <option value="inactive">Inactive (Disabled)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Description</label>
                <textarea 
                  rows={3} 
                  value={activeRoomEdit.description}
                  onChange={(e) => setActiveRoomEdit({ ...activeRoomEdit, description: e.target.value })}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs resize-none"
                />
              </div>
              <button type="submit" className="w-full py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl">
                Save Room Config
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add New Room */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl p-6.5 max-w-lg w-full space-y-5 shadow-2xl relative">
            <button onClick={() => setShowAddRoomModal(false)} className="absolute top-4 right-4 text-muted-main hover:text-text-main"><X size={18} /></button>
            <h3 className="text-xl font-poppins font-black text-text-main">Add Sharing Class</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const name = String(fd.get("name"));
              const id = name.toLowerCase().replace(/\s+/g, "-");
              const price = Number(fd.get("price"));
              const desc = String(fd.get("desc"));
              const image = "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format";
              
              addNewRoom({ id, name, price, totalRooms: 0, availableRooms: 0, description: desc, image });
            }} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Class Name (e.g. Quad Sharing)</label>
                <input required name="name" type="text" className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Price/Mo (₹)</label>
                <input required name="price" type="number" className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Highlights / Description</label>
                <textarea required name="desc" rows={2} className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs resize-none" />
              </div>
              <button type="submit" className="w-full py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl">
                Add Room Class
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Edit Tenant details */}
      {activeTenantEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl p-6.5 max-w-xl w-full space-y-5 shadow-2xl relative">
            <button onClick={() => setActiveTenantEdit(null)} className="absolute top-4 right-4 text-muted-main hover:text-text-main"><X size={18} /></button>
            <h3 className="text-xl font-poppins font-black text-text-main">Edit profile {activeTenantEdit.name}</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              saveTenantData(activeTenantEdit);
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Full Name</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.name || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, name: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Phone</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.phone || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Email</label>
                  <input 
                    type="email" 
                    value={activeTenantEdit.email || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, email: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Status</label>
                  <select 
                    value={activeTenantEdit.status || "active"}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, status: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="vacated">Vacated</option>
                    <option value="blacklisted">Blacklisted</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">College / Org</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.college || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, college: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Room Assignment</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.roomNumber || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Guardian Name</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.guardianName || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, guardianName: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Guardian Phone</label>
                  <input 
                    type="text" 
                    value={activeTenantEdit.guardianPhone || ""}
                    onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, guardianPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Joining Date</label>
                <input 
                  type="date" 
                  value={activeTenantEdit.joiningDate ? activeTenantEdit.joiningDate.split("T")[0] : ""}
                  onChange={(e) => setActiveTenantEdit({ ...activeTenantEdit, joiningDate: e.target.value })}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs" 
                  required
                />
              </div>

              <button type="submit" className="w-full py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl">
                Save Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3.5: Reassign / Assign Room to Tenant */}
      {reassignTenantId && (() => {
        const student = tenants.find(t => t.id === reassignTenantId);
        if (!student) return null;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-card-main border border-border-main rounded-3xl p-6.5 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <button 
                onClick={() => {
                  setReassignTenantId(null);
                  setReassignSelectedRoom(null);
                }} 
                className="absolute top-4 right-4 text-muted-main hover:text-text-main transition-colors animate-none"
              >
                <X size={18} />
              </button>
              <h3 className="text-xl font-poppins font-black text-text-main flex items-center gap-2">
                <Building className="text-primary-main" size={20} /> Assign Room to {student.name}
              </h3>
              
              {!reassignSelectedRoom ? (
                <>
                  <p className="text-xs text-muted-main">
                    Select a physical room from the available vacant rooms below to check in this resident student.
                  </p>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Search Room (Number / Type / AC)</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={reassignRoomSearch} 
                        onChange={(e) => setReassignRoomSearch(e.target.value)} 
                        placeholder="Type to filter rooms (e.g. 101, double, ac)..." 
                        className="w-full px-3 py-2 bg-bg-main border border-border-main rounded-xl text-xs pr-8 focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                      />
                      <Search size={14} className="absolute right-3 top-3 text-muted-main" />
                    </div>
                  </div>

                  <div className="border border-border-main/45 rounded-2xl max-h-72 overflow-y-auto p-3 bg-bg-main/50 space-y-4">
                    {(() => {
                      const roomCategories = [
                        { id: "double-ac", name: "Double Sharing (AC)", roomType: "double", acType: "ac" },
                        { id: "double-non_ac", name: "Double Sharing (Non-AC)", roomType: "double", acType: "non_ac" },
                        { id: "triple-ac", name: "Triple Sharing (AC)", roomType: "triple", acType: "ac" },
                        { id: "triple-non_ac", name: "Triple Sharing (Non-AC)", roomType: "triple", acType: "non_ac" },
                        { id: "four-ac", name: "Four Sharing (AC)", roomType: "dormitory", acType: "ac" },
                        { id: "four-non_ac", name: "Four Sharing (Non-AC)", roomType: "dormitory", acType: "non_ac" }
                      ];

                      const totalMatching = physicalRooms.filter(r => {
                        if (!r.isActive || r.vacancies <= 0) return false;
                        if (!reassignRoomSearch) return true;
                        const s = reassignRoomSearch.toLowerCase();
                        return r.roomNumber.toLowerCase().includes(s);
                      }).length;

                      if (totalMatching === 0) {
                        return <div className="text-center py-4 text-[10px] text-muted-main font-semibold">No available rooms match your filter criteria.</div>;
                      }

                      return roomCategories.map(cat => {
                        const roomsInCat = physicalRooms.filter(r => {
                          if (!r.isActive || r.vacancies <= 0) return false;
                          if (r.roomType !== cat.roomType || r.acType !== cat.acType) return false;
                          if (!reassignRoomSearch) return true;
                          const s = reassignRoomSearch.toLowerCase();
                          return r.roomNumber.toLowerCase().includes(s);
                        });

                        if (roomsInCat.length === 0) return null;

                        return (
                          <div key={cat.id} className="space-y-2">
                            <div className="flex justify-between items-center border-b border-border-main/30 pb-1 px-1">
                              <span className="text-[9px] font-black uppercase tracking-wider text-primary-main">{cat.name}</span>
                              <span className="text-[8px] font-extrabold text-muted-main uppercase">{roomsInCat.length} Available</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {roomsInCat.map(r => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => {
                                    setReassignSelectedRoom(r);
                                    setReassignAmountDue(r.monthlyRent);
                                    setReassignAmountPaid(0);
                                    setReassignPaymentStatus("pending");
                                    setReassignNotes("Initial room assignment check-in invoice.");
                                  }}
                                  className="p-2.5 rounded-xl border border-border-main/55 hover:border-primary-main hover:bg-primary-main/5 bg-card-main flex items-center justify-between text-left transition-all cursor-pointer text-text-main animate-none"
                                >
                                  <div>
                                    <span className="font-poppins font-black text-xs text-text-main">Room {r.roomNumber}</span>
                                    <span className="ml-1.5 text-[8px] font-extrabold uppercase px-1 py-0.5 rounded bg-muted-main/10 text-muted-main">Floor {r.floor}</span>
                                  </div>
                                  <div className="text-right text-[9px]">
                                    <div className="text-text-main font-bold font-poppins">₹{r.monthlyRent}/mo</div>
                                    <div className="text-success-main font-bold mt-0.5">{r.vacancies} vacant</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-primary-main/5 border border-primary-main/30 rounded-2xl space-y-3 animate-in fade-in duration-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-poppins font-bold text-sm text-text-main">Selected Room Summary</h4>
                        <p className="text-[10px] text-muted-main font-semibold uppercase">{reassignSelectedRoom.roomType} Sharing ({reassignSelectedRoom.acType?.toUpperCase()}) • Floor {reassignSelectedRoom.floor}</p>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-emerald-100 text-emerald-600 border border-emerald-250">
                        Available (Room {reassignSelectedRoom.roomNumber})
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] uppercase text-muted-main pt-2 border-t border-border-main/40">
                      <div>
                        <span className="block text-[8px] font-bold text-muted-main">Occupancy status</span>
                        <strong className="text-text-main text-xs">{reassignSelectedRoom.currentOccupancy} / {reassignSelectedRoom.maxOccupancy} Beds</strong>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold text-muted-main">Monthly Rent</span>
                        <strong className="text-primary-main text-xs font-poppins">₹{reassignSelectedRoom.monthlyRent.toLocaleString("en-IN")}/mo</strong>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="font-poppins font-bold text-xs text-text-main flex items-center gap-1.5 pb-2 border-b border-border-main/40">
                      <CreditCard size={14} className="text-primary-main" /> Initial Payment Settings
                    </h5>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Billing Month</label>
                        <select 
                          value={reassignBillingMonth}
                          onChange={(e) => setReassignBillingMonth(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                        >
                          {Array.from({ length: 12 }, (_, idx) => (
                            <option key={idx + 1} value={idx + 1}>
                              {new Date(0, idx).toLocaleString("en", { month: "long" })}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Billing Year</label>
                        <select 
                          value={reassignBillingYear}
                          onChange={(e) => setReassignBillingYear(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                        >
                          {[2025, 2026, 2027].map(yr => (
                            <option key={yr} value={yr}>{yr}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Amount Due (₹)</label>
                        <input 
                          type="number"
                          value={reassignAmountDue}
                          onChange={(e) => setReassignAmountDue(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Amount Paid (₹)</label>
                        <input 
                          type="number"
                          value={reassignAmountPaid}
                          onChange={(e) => setReassignAmountPaid(Number(e.target.value))}
                          className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Due Date</label>
                        <input 
                          type="date"
                          value={reassignDueDate}
                          onChange={(e) => setReassignDueDate(e.target.value)}
                          className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                        />
                      </div>
                      {reassignAmountPaid > 0 ? (
                        <div className="space-y-1 animate-in slide-in-from-top-2 duration-200">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Payment Date</label>
                          <input 
                            type="date"
                            value={reassignPaymentDate}
                            onChange={(e) => setReassignPaymentDate(e.target.value)}
                            className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                          />
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Status Indicator</label>
                          <div className="px-3 py-2.5 bg-bg-main/60 border border-border-main/40 rounded-xl text-[10px] text-amber-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                            Auto Pending
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-muted-main">Notes</label>
                      <textarea
                        rows={2}
                        value={reassignNotes}
                        onChange={(e) => setReassignNotes(e.target.value)}
                        className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main resize-none"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button"
                      onClick={() => setReassignSelectedRoom(null)}
                      className="flex-1 py-2.5 border border-border-main text-text-main text-xs font-bold uppercase rounded-xl transition-all hover:bg-bg-main cursor-pointer"
                    >
                      Change Room
                    </button>
                    <button 
                      type="button"
                      onClick={() => assignRoomToTenant(student.id, reassignSelectedRoom, {
                        billingMonth: reassignBillingMonth,
                        billingYear: reassignBillingYear,
                        dueDate: reassignDueDate,
                        paymentDate: reassignPaymentDate,
                        amountDue: reassignAmountDue,
                        amountPaid: reassignAmountPaid,
                        notes: reassignNotes
                      })}
                      className="flex-1 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Confirm Assignment
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Modal 4: Add Student (Overhauled Premium Add Student Experience) */}
      {showAddTenantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl max-w-4xl w-full max-h-[85vh] md:max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center p-5 border-b border-border-main/50 bg-card-main/80 backdrop-blur-md sticky top-0 z-10">
              <h3 className="text-lg font-poppins font-black text-text-main flex items-center gap-2">
                <UserPlus className="text-primary-main" size={20} /> Add Student Resident
              </h3>
              <button onClick={() => setShowAddTenantModal(false)} className="text-muted-main hover:text-text-main transition-colors"><X size={18} /></button>
            </div>
            
            {/* Scrollable Form Body */}
            <form id="add-student-form" onSubmit={handleAddStudentSubmit} className="flex-1 overflow-y-auto p-6 space-y-8 pb-20">
              
              {errors.form && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl flex items-start gap-3.5 animate-in fade-in duration-200">
                  <AlertCircle className="shrink-0 mt-0.5" size={16} />
                  <div>
                    <h5 className="font-poppins font-black text-xs uppercase tracking-wider">Registration Error</h5>
                    <p className="text-[10px] font-semibold mt-1">{errors.form}</p>
                  </div>
                </div>
              )}

              {/* Card 1: Personal Info */}
              <div className="bg-bg-main/30 border border-border-main/50 rounded-2xl p-5 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                <div className="flex items-center gap-2 pb-2 border-b border-border-main/40">
                  <User className="text-primary-main" size={16} />
                  <div>
                    <h4 className="font-poppins font-bold text-sm text-text-main">Personal Information</h4>
                    <p className="text-[10px] text-muted-main font-medium">Primary details of the student resident and emergency guardian contacts.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Student Name <span className="text-rose-500">*</span></label>
                    <input 
                      autoFocus
                      required 
                      type="text" 
                      value={formName}
                      onChange={(e) => {
                        setFormName(e.target.value);
                        if (errors.name) setErrors(prev => ({ ...prev, name: "" }));
                      }}
                      placeholder="e.g. Rahul Sharma"
                      className={`w-full px-3 py-2 bg-bg-main border rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 focus:ring-primary-main ${
                        errors.name ? "border-rose-500" : "border-border-main/70 focus:border-primary-main"
                      }`}
                    />
                    {errors.name && <p className="text-[10px] text-rose-500 font-bold">{errors.name}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Mobile Number <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="text" 
                      value={formPhone}
                      onChange={(e) => {
                        setFormPhone(e.target.value);
                        if (errors.phone) setErrors(prev => ({ ...prev, phone: "" }));
                      }}
                      placeholder="e.g. +91 98765 43210"
                      className={`w-full px-3 py-2 bg-bg-main border rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 focus:ring-primary-main ${
                        errors.phone ? "border-rose-500" : "border-border-main/70 focus:border-primary-main"
                      }`}
                    />
                    {errors.phone && <p className="text-[10px] text-rose-500 font-bold">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Email Address <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="email" 
                      value={formEmail}
                      onChange={(e) => {
                        setFormEmail(e.target.value);
                        if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                      }}
                      placeholder="e.g. rahul@student.com"
                      className={`w-full px-3 py-2 bg-bg-main border rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 focus:ring-primary-main ${
                        errors.email ? "border-rose-500" : "border-border-main/70 focus:border-primary-main"
                      }`}
                    />
                    {errors.email && <p className="text-[10px] text-rose-500 font-bold">{errors.email}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Status <span className="text-rose-500">*</span></label>
                    <select 
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="vacated">Vacated</option>
                      <option value="blacklisted">Blacklisted</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Guardian Name <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="text" 
                      value={formGuardianName}
                      onChange={(e) => {
                        setFormGuardianName(e.target.value);
                        if (errors.guardianName) setErrors(prev => ({ ...prev, guardianName: "" }));
                      }}
                      placeholder="e.g. Suresh Sharma"
                      className={`w-full px-3 py-2 bg-bg-main border rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 focus:ring-primary-main ${
                        errors.guardianName ? "border-rose-500" : "border-border-main/70 focus:border-primary-main"
                      }`}
                    />
                    {errors.guardianName && <p className="text-[10px] text-rose-500 font-bold">{errors.guardianName}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Guardian Phone <span className="text-rose-500">*</span></label>
                    <input 
                      required 
                      type="text" 
                      value={formGuardianPhone}
                      onChange={(e) => {
                        setFormGuardianPhone(e.target.value);
                        if (errors.guardianPhone) setErrors(prev => ({ ...prev, guardianPhone: "" }));
                      }}
                      placeholder="e.g. +91 98765 00000"
                      className={`w-full px-3 py-2 bg-bg-main border rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 focus:ring-primary-main ${
                        errors.guardianPhone ? "border-rose-500" : "border-border-main/70 focus:border-primary-main"
                      }`}
                    />
                    {errors.guardianPhone && <p className="text-[10px] text-rose-500 font-bold">{errors.guardianPhone}</p>}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Joining Date <span className="text-rose-500">*</span></label>
                  <input 
                    required 
                    type="date" 
                    value={formJoiningDate}
                    onChange={(e) => setFormJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                  />
                </div>
              </div>

              {/* Card 2: Room Assignment */}
              <div className="bg-bg-main/30 border border-border-main/50 rounded-2xl p-5 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                <div className="flex items-center gap-2 pb-2 border-b border-border-main/40">
                  <Building className="text-primary-main" size={16} />
                  <div>
                    <h4 className="font-poppins font-bold text-sm text-text-main">Room Assignment</h4>
                    <p className="text-[10px] text-muted-main font-medium">Select a vacant physical room class to assign the student resident.</p>
                  </div>
                </div>

                {/* Custom Searchable Room Selector */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Search Room (Number / Type / AC)</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={formRoomSearch} 
                      onChange={(e) => setFormRoomSearch(e.target.value)} 
                      placeholder="Type to filter rooms (e.g. 101, double, ac)..." 
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/75 rounded-xl text-xs pr-8 focus:outline-none focus:ring-1 focus:ring-primary-main"
                    />
                    <Search size={14} className="absolute right-3 top-3 text-muted-main" />
                  </div>
                  
                  {/* Selectable grid panel grouped category-wise */}
                  <div className="border border-border-main/45 rounded-2xl max-h-72 overflow-y-auto mt-2 p-3 bg-bg-main/50 space-y-4">
                    {(() => {
                      const roomCategories = [
                        { id: "double-ac", name: "Double Sharing (AC)", roomType: "double", acType: "ac" },
                        { id: "double-non_ac", name: "Double Sharing (Non-AC)", roomType: "double", acType: "non_ac" },
                        { id: "triple-ac", name: "Triple Sharing (AC)", roomType: "triple", acType: "ac" },
                        { id: "triple-non_ac", name: "Triple Sharing (Non-AC)", roomType: "triple", acType: "non_ac" },
                        { id: "four-ac", name: "Four Sharing (AC)", roomType: "dormitory", acType: "ac" },
                        { id: "four-non_ac", name: "Four Sharing (Non-AC)", roomType: "dormitory", acType: "non_ac" }
                      ];

                      // Check if any matching rooms exist across any category
                      const totalMatching = physicalRooms.filter(r => {
                        if (!r.isActive || r.vacancies <= 0) return false;
                        if (!formRoomSearch) return true;
                        const s = formRoomSearch.toLowerCase();
                        return r.roomNumber.toLowerCase().includes(s);
                      }).length;

                      if (totalMatching === 0) {
                        return <div className="text-center py-4 text-[10px] text-muted-main font-semibold">No available rooms match your filter criteria.</div>;
                      }

                      return roomCategories.map(cat => {
                        const roomsInCat = physicalRooms.filter(r => {
                          if (!r.isActive || r.vacancies <= 0) return false;
                          if (r.roomType !== cat.roomType || r.acType !== cat.acType) return false;
                          if (!formRoomSearch) return true;
                          const s = formRoomSearch.toLowerCase();
                          return r.roomNumber.toLowerCase().includes(s);
                        });

                        if (roomsInCat.length === 0) return null;

                        return (
                          <div key={cat.id} className="space-y-2">
                            <div className="flex justify-between items-center border-b border-border-main/30 pb-1 px-1">
                              <span className="text-[9px] font-black uppercase tracking-wider text-primary-main">{cat.name}</span>
                              <span className="text-[8px] font-extrabold text-muted-main uppercase">{roomsInCat.length} Available</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {roomsInCat.map(r => {
                                const isSelected = formSelectedRoom?.id === r.id;
                                return (
                                  <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => {
                                      setFormSelectedRoom(r);
                                      setErrors(prev => ({ ...prev, roomId: "" })); // Clear error
                                    }}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                                      isSelected 
                                        ? "border-primary-main bg-primary-main/5 shadow-sm font-semibold ring-1 ring-primary-main" 
                                        : "border-border-main/55 hover:border-border-main hover:bg-bg-main bg-card-main"
                                    }`}
                                  >
                                    <div>
                                      <span className="font-poppins font-black text-xs text-text-main">Room {r.roomNumber}</span>
                                      <span className="ml-1.5 text-[8px] font-extrabold uppercase px-1 py-0.5 rounded bg-muted-main/10 text-muted-main">Floor {r.floor}</span>
                                    </div>
                                    <div className="text-right text-[9px]">
                                      <div className="text-text-main font-bold">₹{r.monthlyRent}/mo</div>
                                      <div className="text-success-main font-bold mt-0.5">{r.vacancies} vacant</div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                  {errors.roomId && <div className="text-[10px] text-rose-500 font-bold mt-1">{errors.roomId}</div>}
                </div>

                {/* Premium Room Summary Card */}
                {formSelectedRoom && (
                  <div className="p-4 bg-primary-main/5 border border-primary-main/30 rounded-2xl space-y-3 animate-in fade-in duration-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-poppins font-bold text-sm text-text-main">Selected Room Summary</h4>
                        <p className="text-[10px] text-muted-main font-semibold uppercase">{formSelectedRoom.roomType} Sharing ({formSelectedRoom.acType?.toUpperCase()}) • Floor {formSelectedRoom.floor}</p>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full bg-emerald-100 text-emerald-600 border border-emerald-200">
                        Available ({formSelectedRoom.vacancies} Left)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] uppercase text-muted-main pt-2 border-t border-border-main/40">
                      <div>
                        <span className="block text-[8px] font-bold text-muted-main">Occupancy status</span>
                        <strong className="text-text-main text-xs">{formSelectedRoom.currentOccupancy} / {formSelectedRoom.maxOccupancy} Beds</strong>
                      </div>
                      <div>
                        <span className="block text-[8px] font-bold text-muted-main">Monthly Rent</span>
                        <strong className="text-primary-main text-xs">₹{formSelectedRoom.monthlyRent.toLocaleString("en-IN")}/mo</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card 3: Initial Payment */}
              <div className="bg-bg-main/30 border border-border-main/50 rounded-2xl p-5 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
                <div className="flex items-center gap-2 pb-2 border-b border-border-main/40">
                  <CreditCard className="text-primary-main" size={16} />
                  <div>
                    <h4 className="font-poppins font-bold text-sm text-text-main">Initial Payment Settings</h4>
                    <p className="text-[10px] text-muted-main font-medium">Record check-in security deposits and monthly invoicing charges.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Billing Month</label>
                    <select 
                      value={formBillingMonth}
                      onChange={(e) => setFormBillingMonth(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    >
                      {Array.from({ length: 12 }, (_, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          {new Date(0, idx).toLocaleString("en", { month: "long" })}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Billing Year</label>
                    <select 
                      value={formBillingYear}
                      onChange={(e) => setFormBillingYear(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    >
                      {[2025, 2026, 2027].map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Due Date</label>
                    <input 
                      type="date" 
                      value={formDueDate}
                      onChange={(e) => setFormDueDate(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Payment Date</label>
                    <input 
                      type="date" 
                      value={formPaymentDate}
                      onChange={(e) => setFormPaymentDate(e.target.value)}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Amount Due (₹)</label>
                    <input 
                      type="number" 
                      value={formAmountDue}
                      onChange={(e) => setFormAmountDue(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Amount Paid (₹)</label>
                    <input 
                      type="number" 
                      value={formAmountPaid}
                      onChange={(e) => setFormAmountPaid(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Payment Notes / Remarks</label>
                  <textarea 
                    rows={2}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="e.g. Received cash payment on spot check-in"
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary-main"
                  />
                </div>

                {/* Payment Summary Card with Live Calculations */}
                <div className="p-4 bg-accent-main/5 border border-accent-main/30 rounded-2xl space-y-3 animate-in fade-in duration-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-poppins font-bold text-sm text-text-main">Initial Payment Invoice</h4>
                      <p className="text-[10px] text-muted-main font-semibold uppercase">Cycle: {new Date(0, formBillingMonth - 1).toLocaleString("en", { month: "short" })} {formBillingYear}</p>
                    </div>
                    <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full border transition-all ${
                      calculatedStatus === "paid" 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200 animate-pulse" 
                        : calculatedStatus === "partial" 
                        ? "bg-amber-50 text-amber-600 border-amber-200" 
                        : calculatedStatus === "overdue" 
                        ? "bg-rose-50 text-rose-600 border-rose-200" 
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}>
                      {calculatedStatus.toUpperCase()}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px] uppercase text-muted-main pt-2 border-t border-border-main/40">
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Owed Rent</span>
                      <strong className="text-text-main text-xs">₹{formAmountDue.toLocaleString("en-IN")}</strong>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Received</span>
                      <strong className="text-text-main text-xs">₹{formAmountPaid.toLocaleString("en-IN")}</strong>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Remaining Balance</span>
                      <strong className="text-rose-500 text-xs">₹{balance.toLocaleString("en-IN")}</strong>
                    </div>
                  </div>
                </div>
              </div>

            </form>
            
            {/* Sticky Action Footer */}
            <div className="p-4 bg-card-main border-t border-border-main/50 flex justify-end gap-3 sticky bottom-0 z-10">
              <button 
                type="button" 
                onClick={() => setShowAddTenantModal(false)} 
                className="px-5 py-2.5 border border-border-main hover:bg-bg-main text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="add-student-form" 
                disabled={saving}
                className="px-6 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase rounded-xl shadow-md transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                {saving && <Loader size={12} className="animate-spin" />}
                Add Student Resident
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Modal 6: Invoice Details (Printable Receipt) */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl p-8 max-w-xl w-full space-y-6 shadow-2xl relative print:p-0 print:border-0 print:shadow-none print:w-full">
            <button onClick={() => setShowInvoiceModal(null)} className="absolute top-4 right-4 text-muted-main hover:text-text-main print:hidden"><X size={18} /></button>
            
            {/* Receipt Header */}
            <div className="text-center space-y-2 pb-4 border-b border-border-main">
              <h2 className="text-2xl font-poppins font-black text-text-main">PGOS</h2>
              <p className="text-[10px] text-muted-main uppercase tracking-wider font-semibold">Rent Receipt & Bill Invoice</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between">
                <div>
                  <span className="block text-[8px] font-bold text-muted-main uppercase tracking-wider">Billed To:</span>
                  <span className="text-sm font-bold text-text-main">{showInvoiceModal.tenantName}</span>
                  <span className="block text-[10px] text-muted-main">Room: {showInvoiceModal.roomNumber}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[8px] font-bold text-muted-main uppercase tracking-wider">Invoice Reference:</span>
                  <span className="font-mono font-bold text-text-main">{showInvoiceModal.id}</span>
                  <span className="block text-[10px] text-muted-main">Due Date: {showInvoiceModal.dueDate}</span>
                </div>
              </div>

              <div className="border border-border-main rounded-xl p-4 bg-bg-main/50 space-y-2">
                <div className="flex justify-between font-bold text-text-main border-b border-border-main/50 pb-2">
                  <span>Description</span>
                  <span>Total</span>
                </div>
                <div className="flex justify-between text-muted-main pt-1">
                  <span>Room Accommodation Rent Charges</span>
                  <span className="font-bold text-text-main">₹{showInvoiceModal.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-muted-main">
                  <span>Hygienic Mess Meals Plan (Inc.)</span>
                  <span className="font-bold text-text-main">₹0</span>
                </div>
                <div className="flex justify-between text-muted-main">
                  <span>High-speed Wi-Fi, Water, Power Backup (Inc.)</span>
                  <span className="font-bold text-text-main">₹0</span>
                </div>
                <div className="flex justify-between font-black text-sm text-text-main border-t border-border-main/50 pt-2.5 mt-2">
                  <span>Grand Total</span>
                  <span className="text-primary-main">₹{showInvoiceModal.amount.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="flex justify-between items-center bg-bg-main p-3 rounded-xl">
                <span className="font-bold text-muted-main">Invoice Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                  showInvoiceModal.status === "Paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600 animate-pulse"
                }`}>
                  {showInvoiceModal.status}
                </span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-4 border-t border-border-main print:hidden">
              <button 
                onClick={triggerInvoicePrint}
                className="flex-1 py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer flex justify-center items-center gap-1.5"
              >
                <Printer size={14} /> Print Receipt
              </button>
              <button 
                onClick={() => setShowInvoiceModal(null)}
                className="flex-1 py-3 border border-border-main hover:bg-bg-main text-text-main text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 7: Edit Student Payment Details */}
      {activeEditPayment && (() => {
        const outstanding = Math.max(0, activeEditPayment.amountDue - activeEditPayment.amountPaid);
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-card-main border border-border-main rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <button 
                type="button"
                onClick={() => setActiveEditPayment(null)} 
                className="absolute top-4 right-4 text-muted-main hover:text-text-main transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
              
              <div>
                <h3 className="text-lg font-poppins font-black text-text-main">Edit Payment: {activeEditPayment.monthName}</h3>
                <p className="text-[10px] text-muted-main mt-0.5 font-semibold">Modify collection logs, dates, status, and remarks for this cycle.</p>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                try {
                  await dbService.updatePaymentDetail(
                    activeEditPayment.id,
                    Number(activeEditPayment.amountPaid),
                    activeEditPayment.dueDate,
                    activeEditPayment.paymentDate || null,
                    activeEditPayment.status,
                    activeEditPayment.notes || null
                  );
                  await loadAllData();
                  showToast(`Invoice payment record updated successfully!`, "success");
                  setActiveEditPayment(null);
                } catch (err: any) {
                  showToast(err.message || "Failed to update payment record.", "error");
                } finally {
                  setSaving(false);
                }
              }} className="space-y-4 font-poppins">
                
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Amount Paid (₹)</label>
                  <input 
                    required
                    type="number" 
                    value={activeEditPayment.amountPaid}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setActiveEditPayment((prev: any) => {
                        // Auto update recommended status based on paid amount
                        let nextStatus = prev.status;
                        if (val >= prev.amountDue) {
                          nextStatus = "paid";
                        } else if (val > 0) {
                          nextStatus = "partial";
                        } else {
                          nextStatus = new Date(prev.dueDate) < new Date() ? "overdue" : "pending";
                        }
                        return { ...prev, amountPaid: val, status: nextStatus };
                      });
                    }}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Due Date</label>
                    <input 
                      required
                      type="date" 
                      value={activeEditPayment.dueDate}
                      onChange={(e) => setActiveEditPayment((prev: any) => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Payment Date</label>
                    <input 
                      type="date" 
                      value={activeEditPayment.paymentDate}
                      onChange={(e) => setActiveEditPayment((prev: any) => ({ ...prev, paymentDate: e.target.value }))}
                      className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Payment Status</label>
                  <select 
                    value={activeEditPayment.status}
                    onChange={(e) => setActiveEditPayment((prev: any) => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main bg-card-main"
                  >
                    <option value="pending">Pending</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="waived">Waived</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Remarks / Notes</label>
                  <textarea 
                    rows={2}
                    value={activeEditPayment.notes}
                    onChange={(e) => setActiveEditPayment((prev: any) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add collection details or receipt refs..."
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                  />
                </div>

                {/* Recalculation Summary Panel */}
                <div className="p-4 bg-accent-main/5 border border-accent-main/30 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase text-muted-main">
                    <span>Recalculation Summary</span>
                    <span className={`px-2 py-0.5 text-[8px] rounded-full border ${
                      activeEditPayment.status === "paid" 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200" 
                        : activeEditPayment.status === "partial" 
                        ? "bg-amber-50 text-amber-600 border-amber-200" 
                        : activeEditPayment.status === "overdue" 
                        ? "bg-rose-50 text-rose-605 border-rose-200" 
                        : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}>
                      {activeEditPayment.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[9px] uppercase text-muted-main pt-1.5 border-t border-border-main/40">
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Owed</span>
                      <strong className="text-text-main text-xs">₹{activeEditPayment.amountDue}</strong>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Received</span>
                      <strong className="text-text-main text-xs font-outfit">₹{activeEditPayment.amountPaid}</strong>
                    </div>
                    <div>
                      <span className="block text-[8px] font-bold text-muted-main">Balance</span>
                      <strong className="text-rose-500 text-xs font-outfit">₹{outstanding}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setActiveEditPayment(null)} 
                    className="px-5 py-2.5 border border-border-main hover:bg-bg-main text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="px-6 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase rounded-xl shadow-md transition-colors cursor-pointer inline-flex items-center gap-2"
                  >
                    {saving && <Loader size={12} className="animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Modal 8: Edit Review Details */}
      {activeEditReview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              type="button"
              onClick={() => setActiveEditReview(null)} 
              className="absolute top-4 right-4 text-muted-main hover:text-text-main transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
            
            <div>
              <h3 className="text-lg font-poppins font-black text-text-main">Edit Resident Review</h3>
              <p className="text-[10px] text-muted-main mt-0.5 font-semibold">Modify reviewer info, comments, ratings, and moderation status.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const updated = reviews.map(r => r.id === activeEditReview.id ? activeEditReview : r);
              syncCustomCollection("pgos_reviews", updated, setReviews);
              setActiveEditReview(null);
              showToast("Review details updated!", "success");
            }} className="space-y-4 font-poppins text-xs">
              
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Full Name</label>
                <input 
                  required
                  type="text" 
                  value={activeEditReview.name}
                  onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Role / College / Company</label>
                  <input 
                    required
                    type="text" 
                    value={activeEditReview.role}
                    onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, role: e.target.value }))}
                    placeholder="e.g. DU Student"
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Star Rating (1 - 5)</label>
                  <select 
                    value={activeEditReview.rating}
                    onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, rating: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main bg-card-main"
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>{n} Stars</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Avatar Image URL</label>
                <input 
                  type="url" 
                  value={activeEditReview.avatar}
                  onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, avatar: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Review Comment</label>
                <textarea 
                  required
                  rows={3}
                  value={activeEditReview.comment}
                  onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, comment: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Moderation Status</label>
                <select 
                  value={activeEditReview.status}
                  onChange={(e) => setActiveEditReview((prev: any) => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main bg-card-main"
                >
                  <option value="Approved">Approved (Visible on home page)</option>
                  <option value="Pending">Pending (Hidden from home page)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setActiveEditReview(null)} 
                  className="px-5 py-2.5 border border-border-main hover:bg-bg-main text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer text-text-main"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 9: Add New Review Details */}
      {showAddReviewModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              type="button"
              onClick={() => setShowAddReviewModal(false)} 
              className="absolute top-4 right-4 text-muted-main hover:text-text-main transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
            
            <div>
              <h3 className="text-lg font-poppins font-black text-text-main">Add Resident Review</h3>
              <p className="text-[10px] text-muted-main mt-0.5 font-semibold">Publish a new review or recommendation on the landing marquee loop.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const newId = "r-" + Math.random().toString(36).substr(2, 9).toUpperCase();
              const payload = {
                id: newId,
                name: newReview.name,
                role: newReview.role,
                avatar: newReview.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
                rating: Number(newReview.rating),
                comment: newReview.comment,
                status: newReview.status
              };
              const updated = [payload, ...reviews];
              syncCustomCollection("pgos_reviews", updated, setReviews);
              setShowAddReviewModal(false);
              showToast("New review added successfully!", "success");
            }} className="space-y-4 font-poppins text-xs">
              
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Full Name</label>
                <input 
                  required
                  type="text" 
                  value={newReview.name}
                  onChange={(e) => setNewReview((prev: any) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Role / College / Company</label>
                  <input 
                    required
                    type="text" 
                    value={newReview.role}
                    onChange={(e) => setNewReview((prev: any) => ({ ...prev, role: e.target.value }))}
                    placeholder="e.g. IIT Delhi Student"
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Star Rating (1 - 5)</label>
                  <select 
                    value={newReview.rating}
                    onChange={(e) => setNewReview((prev: any) => ({ ...prev, rating: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main bg-card-main"
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>{n} Stars</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Avatar Image URL (Optional)</label>
                <input 
                  type="url" 
                  value={newReview.avatar}
                  onChange={(e) => setNewReview((prev: any) => ({ ...prev, avatar: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Review Comment</label>
                <textarea 
                  required
                  rows={3}
                  value={newReview.comment}
                  onChange={(e) => setNewReview((prev: any) => ({ ...prev, comment: e.target.value }))}
                  placeholder="Share your stays experience..."
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-main">Moderation Status</label>
                <select 
                  value={newReview.status}
                  onChange={(e) => setNewReview((prev: any) => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 bg-bg-main border border-border-main/70 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-main text-text-main bg-card-main"
                >
                  <option value="Approved">Approved (Visible on home page)</option>
                  <option value="Pending">Pending (Hidden from home page)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddReviewModal(false)} 
                  className="px-5 py-2.5 border border-border-main hover:bg-bg-main text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer text-text-main"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Create Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal 7 overlay block close */}
      {activeEditPayment && (
        <div /> // wait, we don't want to replace activeEditPayment, just append!
      )}

      {/* Booking Action confirmation modal */}
      {bookingActionConfirm && bookingActionConfirm.isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card-main border border-border-main rounded-3xl p-6.5 max-w-sm w-full space-y-6 shadow-2xl relative text-center">
            <h3 className="text-lg font-poppins font-black text-text-main">{bookingActionConfirm.title}</h3>
            <p className="text-xs text-muted-main leading-relaxed">{bookingActionConfirm.message}</p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setBookingActionConfirm(null)}
                className="flex-1 py-3 bg-bg-main border border-border-main hover:bg-border-main/50 text-text-main text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={bookingActionConfirm.onConfirm}
                className="flex-1 py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Copilot Experience */}
      <CopilotLauncher />
    </div>
  );
}
