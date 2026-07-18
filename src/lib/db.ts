import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  onSnapshot, 
  runTransaction,
  addDoc,
  updateDoc,
  query,
  orderBy
} from "firebase/firestore";
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from "firebase/auth";
import { db, auth, isFirebaseConfigured } from "./firebase";
import { supabase, isSupabaseConfigured } from "./supabase";

// Types
export interface Room {
  id: string;
  name: string;
  totalRooms: number;
  availableRooms: number;
  price: number;
  description: string;
  image: string;
  amenities?: string[];
  acType?: string;
  roomType?: string;
  currentOccupancy?: number;
  isActive?: boolean;
}

export interface Booking {
  id: string;
  full_name: string;
  mobile_number: string;
  email?: string;
  sharing_type: string;
  preferred_move_in_date: string;
  expected_stay_duration: number; // 3, 6, 9, 12
  message?: string;
  created_at: string;
}

export interface ContactInfo {
  ownerName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsLink: string;
  facebookLink?: string;
  instagramLink?: string;
  whatsappLink?: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  category: string;
  title: string;
}

// Initial default seed data
export const DEFAULT_ROOMS: Room[] = [
  {
    id: "double-ac",
    name: "Double Sharing (AC)",
    totalRooms: 10,
    availableRooms: 4,
    price: 8500,
    description: "Premium twin-sharing room with individual wardrobes, study desks, split AC, and attached modern bathroom.",
    image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Split AC", "Individual Desks", "Personal Closets"],
    acType: "ac",
    roomType: "double",
    currentOccupancy: 6,
    isActive: true
  },
  {
    id: "double-non_ac",
    name: "Double Sharing (Non-AC)",
    totalRooms: 10,
    availableRooms: 5,
    price: 7500,
    description: "Ventilated twin-sharing room with ceiling fan, individual wardrobes, study desks, and attached bathroom.",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Ceiling Fan", "Individual Desks", "Personal Closets"],
    acType: "non_ac",
    roomType: "double",
    currentOccupancy: 5,
    isActive: true
  },
  {
    id: "triple-ac",
    name: "Triple Sharing (AC)",
    totalRooms: 12,
    availableRooms: 6,
    price: 6500,
    description: "Comfortable triple sharing room with split AC, individual lockers, study area, and modern attached bathroom.",
    image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Split AC", "Personal Lockers", "Common Geyser"],
    acType: "ac",
    roomType: "triple",
    currentOccupancy: 6,
    isActive: true
  },
  {
    id: "triple-non_ac",
    name: "Triple Sharing (Non-AC)",
    totalRooms: 12,
    availableRooms: 7,
    price: 5500,
    description: "Budget-friendly triple sharing room with ceiling fan, individual lockers, and clean attached bathroom.",
    image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Ceiling Fan", "Personal Lockers", "Ventilation"],
    acType: "non_ac",
    roomType: "triple",
    currentOccupancy: 5,
    isActive: true
  },
  {
    id: "four-ac",
    name: "Four Sharing (AC)",
    totalRooms: 8,
    availableRooms: 3,
    price: 5000,
    description: "Premium dormitory option for a group of friends, featuring split AC, individual lockers, and spacious design.",
    image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Split AC", "Personal Lockers", "Spacious Layout"],
    acType: "ac",
    roomType: "dormitory",
    currentOccupancy: 5,
    isActive: true
  },
  {
    id: "four-non_ac",
    name: "Four Sharing (Non-AC)",
    totalRooms: 8,
    availableRooms: 4,
    price: 4200,
    description: "Highly pocket-friendly dormitory option for students, featuring ceiling fan and personal security lockers.",
    image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Attached Bath", "Ceiling Fan", "Personal Lockers", "Budget Price"],
    acType: "non_ac",
    roomType: "dormitory",
    currentOccupancy: 4,
    isActive: true
  }
];

export const DEFAULT_CONTACT: ContactInfo = {
  ownerName: "Rajesh Kumar",
  phone: "+91 98765 43210",
  whatsapp: "919876543210", // No plus/spaces for API call
  email: "contact@pgos.com",
  address: "PGOS, 12, University Road, Near Sector 6 Metro, New Delhi, 110025",
  mapsLink: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3504.8329676648753!2d77.21841397630093!3d28.544795375713437!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d1df8c80df755%3A0xe543ffb4d24177cb!2sIIT%20Delhi!5e0!3m2!1sen!2sin!4v1719395211993!5m2!1sen!2sin",
  facebookLink: "https://facebook.com/pgos",
  instagramLink: "https://instagram.com/pgos",
  whatsappLink: "https://wa.me/919876543210"
};

export const DEFAULT_GALLERY: GalleryImage[] = [
  { id: "g1", url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80", category: "rooms", title: "Premium Sharing Room" },
  { id: "g2", url: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80", category: "bathrooms", title: "Attached Bathroom" },
  { id: "g3", url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80", category: "study area", title: "Quiet Study Room" },
  { id: "g4", url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80", category: "mess", title: "Dining & Kitchen Area" },
  { id: "g5", url: "https://images.unsplash.com/photo-1545173168-9f1947eebd01?auto=format&fit=crop&w=800&q=80", category: "laundry", title: "Automatic Washing Area" },
  { id: "g6", url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80", category: "reception", title: "PGOS Reception & Lounge" },
  { id: "g7", url: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80", category: "parking", title: "Two-Wheeler Secure Parking" }
];

export const DEFAULT_TENANTS = [
  { id: "t1", name: "Aman Sharma", phone: "+91 99887 76655", email: "aman@iitd.ac.in", college: "IIT Delhi", roomNumber: "101", joiningDate: "2026-01-15", rentStatus: "Paid", emergencyContact: "Vijay Sharma (+91 99112 23344)" },
  { id: "t2", name: "Siddharth Patel", phone: "+91 98223 34455", email: "siddharth@gmail.com", college: "DTU Delhi", roomNumber: "102", joiningDate: "2026-02-10", rentStatus: "Paid", emergencyContact: "K. R. Patel (+91 98112 23344)" },
  { id: "t3", name: "Rohan Kapoor", phone: "+91 90112 23344", email: "rohan@nsut.ac.in", college: "NSUT Delhi", roomNumber: "103", joiningDate: "2026-03-01", rentStatus: "Pending", emergencyContact: "A. K. Kapoor (+91 90112 23355)" },
  { id: "t4", name: "Kunal Sen", phone: "+91 88776 65544", email: "kunal@corporate.com", college: "Corporate Professional", roomNumber: "104", joiningDate: "2026-04-12", rentStatus: "Overdue", emergencyContact: "P. R. Sen (+91 88776 65555)" },
  { id: "t5", name: "Rahul Malhotra", phone: "+91 95443 32211", email: "rahul@gmail.com", college: "IIT Delhi", roomNumber: "101", joiningDate: "2026-01-20", rentStatus: "Paid", emergencyContact: "S. K. Malhotra (+91 95443 32222)" }
];

export const DEFAULT_PAYMENTS = [
  { id: "p1", tenantName: "Aman Sharma", roomNumber: "101", amount: 12000, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-04" },
  { id: "p2", tenantName: "Siddharth Patel", roomNumber: "102", amount: 9500, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-05" },
  { id: "p3", tenantName: "Rohan Kapoor", roomNumber: "103", amount: 8000, dueDate: "2026-06-05", status: "Pending", paidDate: "" },
  { id: "p4", tenantName: "Kunal Sen", roomNumber: "104", amount: 6500, dueDate: "2026-06-05", status: "Overdue", paidDate: "" },
  { id: "p5", tenantName: "Rahul Malhotra", roomNumber: "101", amount: 12000, dueDate: "2026-06-05", status: "Paid", paidDate: "2026-06-03" }
];

// Helper to check if running on server vs client
const isClient = typeof window !== "undefined";

// Mock Database Handler
class MockDB {
  private getStorageItem<T>(key: string, defaultValue: T): T {
    if (!isClient) return defaultValue;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  }

  public setStorageItem<T>(key: string, value: T): void {
    if (!isClient) return;
    localStorage.setItem(key, JSON.stringify(value));
    // Trigger custom event for real-time local updates in same browser
    window.dispatchEvent(new Event("mock-db-update"));
  }

  getRooms(): Room[] {
    return this.getStorageItem<Room[]>("pgos_rooms", DEFAULT_ROOMS);
  }

  updateRoom(id: string, updatedRoom: Partial<Room>): void {
    const rooms = this.getRooms();
    const updated = rooms.map(r => r.id === id ? { ...r, ...updatedRoom } : r);
    this.setStorageItem("pgos_rooms", updated);
  }

  getContactInfo(): ContactInfo {
    return this.getStorageItem<ContactInfo>("pgos_contact", DEFAULT_CONTACT);
  }

  updateContactInfo(info: ContactInfo): void {
    this.setStorageItem("pgos_contact", info);
  }

  getGallery(): GalleryImage[] {
    return this.getStorageItem<GalleryImage[]>("pgos_gallery", DEFAULT_GALLERY);
  }

  updateGallery(gallery: GalleryImage[]): void {
    this.setStorageItem("pgos_gallery", gallery);
  }

  getBookings(): Booking[] {
    return this.getStorageItem<Booking[]>("pgos_bookings", []);
  }

  addBooking(booking: Omit<Booking, "id" | "created_at">): Booking {
    const bookings = this.getBookings();
    const newBooking: Booking = {
      ...booking,
      id: "b_" + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };
    
    bookings.push(newBooking);
    this.setStorageItem("pgos_bookings", bookings);
    return newBooking;
  }

  // Support local listener
  subscribeRooms(callback: (rooms: Room[]) => void): () => void {
    if (!isClient) return () => {};
    const handleUpdate = () => {
      callback(this.getRooms());
    };
    window.addEventListener("mock-db-update", handleUpdate);
    handleUpdate();
    return () => {
      window.removeEventListener("mock-db-update", handleUpdate);
    };
  }

  subscribeContact(callback: (contact: ContactInfo) => void): () => void {
    if (!isClient) return () => {};
    const handleUpdate = () => {
      callback(this.getContactInfo());
    };
    window.addEventListener("mock-db-update", handleUpdate);
    handleUpdate();
    return () => {
      window.removeEventListener("mock-db-update", handleUpdate);
    };
  }

  subscribeGallery(callback: (gallery: GalleryImage[]) => void): () => void {
    if (!isClient) return () => {};
    const handleUpdate = () => {
      callback(this.getGallery());
    };
    window.addEventListener("mock-db-update", handleUpdate);
    handleUpdate();
    return () => {
      window.removeEventListener("mock-db-update", handleUpdate);
    };
  }
}

const mockDb = new MockDB();

// Dynamic Database Actions (Switches transparently between Supabase, Firestore & LocalStorage)
export const dbService = {
  // Check if Supabase client is configured and running
  isSupabaseActive(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  // Subscribe to room availability
  subscribeRooms(callback: (rooms: Room[]) => void): () => void {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      this.getRooms().then(callback).catch(err => console.error("Supabase subscribeRooms error:", err));

      const subscription = client
        .channel("rooms-" + Math.random().toString(36).substring(2, 9))
        .on("postgres_changes", { event: "*", schema: "public", table: "rooms" }, () => {
          this.getRooms().then(callback).catch(err => console.error("Supabase realtime rooms update error:", err));
        })
        .subscribe();

      return () => {
        client.removeChannel(subscription);
      };
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      return onSnapshot(collection(fdb, "rooms"), (snapshot) => {
        const rooms: Room[] = [];
        snapshot.forEach((doc) => {
          rooms.push({ id: doc.id, ...doc.data() } as Room);
        });
        if (rooms.length === 0) {
          this.seedInitialData();
        } else {
          const order = ["single", "double", "triple", "four-sharing"];
          rooms.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
          callback(rooms);
        }
      }, (error) => {
        console.error("Firestore rooms listener error:", error);
      });
    }
    return mockDb.subscribeRooms(callback);
  },

  // Subscribe to contact details
  subscribeContact(callback: (contact: ContactInfo) => void): () => void {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const fetchContact = async () => {
        try {
          const { data } = await client
            .from("config")
            .select("value")
            .eq("key", "contact")
            .maybeSingle();

          if (data?.value) {
            callback(data.value as ContactInfo);
          } else {
            callback(DEFAULT_CONTACT);
          }
        } catch (error) {
          callback(DEFAULT_CONTACT);
        }
      };

      fetchContact();

      const subscription = client
        .channel("contact-" + Math.random().toString(36).substring(2, 9))
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "config" },
          (payload) => {
            if (payload.new && (payload.new as any).key === "contact") {
              callback((payload.new as any).value as ContactInfo);
            }
          }
        )
        .subscribe();

      return () => {
        client.removeChannel(subscription);
      };
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      return onSnapshot(doc(fdb, "config", "contact"), (docSnap) => {
        if (docSnap.exists()) {
          callback(docSnap.data() as ContactInfo);
        } else {
          callback(DEFAULT_CONTACT);
        }
      });
    }
    return mockDb.subscribeContact(callback);
  },

  // Subscribe to Gallery
  subscribeGallery(callback: (gallery: GalleryImage[]) => void): () => void {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      this.getGallery().then(callback).catch(err => console.error("Supabase subscribeGallery error:", err));

      const subscription = client
        .channel("gallery-" + Math.random().toString(36).substring(2, 9))
        .on("postgres_changes", { event: "*", schema: "public", table: "gallery" }, () => {
          this.getGallery().then(callback).catch(err => console.error("Supabase realtime gallery update error:", err));
        })
        .subscribe();

      return () => {
        client.removeChannel(subscription);
      };
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      return onSnapshot(collection(fdb, "gallery"), (snapshot) => {
        const gallery: GalleryImage[] = [];
        snapshot.forEach((doc) => {
          gallery.push({ id: doc.id, ...doc.data() } as GalleryImage);
        });
        callback(gallery.length > 0 ? gallery : DEFAULT_GALLERY);
      });
    }
    return mockDb.subscribeGallery(callback);
  },

  // Get current rooms list once (summarizes physical rooms to categories for public listing)
  async getRooms(): Promise<Room[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      await this.seedInitialData(); // Seeds physical rooms if they are empty
      
      const { data: rawRooms, error: roomsError } = await client.from("rooms").select("*");
      const { data: occupancy, error: occError } = await client.from("room_occupancy").select("*");

      if (roomsError) {
        console.error("Supabase getRooms query error:", roomsError.message);
      }
      if (occError) {
        console.error("Supabase getRooms occupancy query error:", occError.message);
      }
      if (rawRooms && rawRooms.length === 0) {
        console.warn(
          "Supabase rooms table returned 0 rows. This usually means that RLS (Row Level Security) is blocking public SELECT for the 'anon' role. " +
          "Please check or execute the migration SQL found in 'supabase/migrations/20260702223000_rooms_public_read.sql' inside your Supabase SQL Editor to allow public access."
        );
      }

      if (rawRooms && rawRooms.length > 0) {
        return DEFAULT_ROOMS.map(defRoom => {
          // Find all physical rooms matching this category
          const matchedRooms = rawRooms.filter(r => r.room_type === defRoom.roomType && r.ac_type === defRoom.acType);
          
          const totalBeds = matchedRooms.reduce((acc, r) => acc + (r.is_active ? r.max_occupancy : 0), 0);
          const currentOcc = matchedRooms.reduce((acc, r) => acc + (r.is_active ? r.current_occupancy : 0), 0);
          
          const vacantBeds = matchedRooms.reduce((acc, r) => {
            if (!r.is_active) return acc;
            const occRow = occupancy?.find(o => o.room_id === r.id);
            return acc + (occRow ? Number(occRow.vacancies) : r.max_occupancy);
          }, 0);

          // Take price from the first room in the category, or default price
          const rentPrice = matchedRooms.length > 0 ? Number(matchedRooms[0].monthly_rent_per_head) : defRoom.price;
          const isCatActive = matchedRooms.some(r => r.is_active);

          return {
            ...defRoom,
            totalRooms: totalBeds,
            availableRooms: vacantBeds,
            price: rentPrice,
            currentOccupancy: currentOcc,
            isActive: isCatActive
          };
        });
      }
      return DEFAULT_ROOMS;
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      const snap = await getDocs(collection(fdb, "rooms"));
      const rooms: Room[] = [];
      snap.forEach((doc) => {
        rooms.push({ id: doc.id, ...doc.data() } as Room);
      });
      const order = ["single", "double", "triple", "four-sharing"];
      return rooms.length > 0 
        ? rooms.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
        : DEFAULT_ROOMS;
    }
    return mockDb.getRooms();
  },

  // Get list of physical rooms directly from Supabase for room selectors
  async getPhysicalRooms(): Promise<any[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data: rawRooms } = await client
        .from("rooms")
        .select("*")
        .eq("is_active", true);
      const { data: occupancy } = await client.from("room_occupancy").select("*");
      
      if (!rawRooms) return [];
      
      return rawRooms.map(r => {
        const occRow = occupancy?.find(o => o.room_id === r.id);
        const vacancies = occRow ? Number(occRow.vacancies) : r.max_occupancy;
        const currentOccupancy = occRow ? Number(occRow.current_occupancy) : 0;
        return {
          id: r.id,
          roomNumber: r.room_number,
          floor: r.floor,
          roomType: r.room_type,
          acType: r.ac_type,
          maxOccupancy: r.max_occupancy,
          currentOccupancy: currentOccupancy,
          vacancies: vacancies,
          monthlyRent: Number(r.monthly_rent_per_head),
          isActive: r.is_active
        };
      });
    }
    // Mock physical rooms
    return [
      { id: "r1", roomNumber: "101", floor: 1, roomType: "double", acType: "ac", maxOccupancy: 2, currentOccupancy: 1, vacancies: 1, monthlyRent: 8500, isActive: true },
      { id: "r2", roomNumber: "102", floor: 1, roomType: "double", acType: "non_ac", maxOccupancy: 2, currentOccupancy: 2, vacancies: 0, monthlyRent: 7500, isActive: true },
      { id: "r3", roomNumber: "103", floor: 1, roomType: "triple", acType: "ac", maxOccupancy: 3, currentOccupancy: 1, vacancies: 2, monthlyRent: 6500, isActive: true },
      { id: "r4", roomNumber: "104", floor: 1, roomType: "triple", acType: "non_ac", maxOccupancy: 3, currentOccupancy: 3, vacancies: 0, monthlyRent: 5500, isActive: true },
      { id: "r5", roomNumber: "105", floor: 1, roomType: "dormitory", acType: "ac", maxOccupancy: 4, currentOccupancy: 2, vacancies: 2, monthlyRent: 5000, isActive: true },
      { id: "r6", roomNumber: "201", floor: 2, roomType: "double", acType: "ac", maxOccupancy: 2, currentOccupancy: 0, vacancies: 2, monthlyRent: 8800, isActive: true }
    ];
  },

  // Get current gallery images once
  async getGallery(): Promise<GalleryImage[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data } = await client.from("gallery").select("*");
      if (data && data.length > 0) {
        return data as GalleryImage[];
      }
      return DEFAULT_GALLERY;
    }
    return mockDb.getGallery();
  },

  // Update room data (Admin - updates monthly rent for all rooms of the category)
  async updateRoom(id: string, updatedRoom: Partial<Room>): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const parts = id.split("-");
      const type = parts[0];
      const ac = parts[1]; // ac or non_ac

      const updates: any = {};
      if (updatedRoom.price !== undefined) {
        updates.monthly_rent_per_head = updatedRoom.price;
      }
      if (updatedRoom.isActive !== undefined) {
        updates.is_active = updatedRoom.isActive;
      }

      if (Object.keys(updates).length > 0) {
        await client
          .from("rooms")
          .update(updates)
          .eq("room_type", type)
          .eq("ac_type", ac);
      }
      return;
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      const roomRef = doc(fdb, "rooms", id);
      await updateDoc(roomRef, updatedRoom);
      return;
    }
    mockDb.updateRoom(id, updatedRoom);
  },

  // Update contact details (Admin)
  async updateContactInfo(info: ContactInfo): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      await client.from("config").upsert({ key: "contact", value: info });
      return;
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      const docRef = doc(fdb, "config", "contact");
      await setDoc(docRef, info);
      return;
    }
    mockDb.updateContactInfo(info);
  },

  // Add/Update gallery image
  async updateGallery(images: GalleryImage[]): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      for (const img of images) {
        await client.from("gallery").upsert({
          id: img.id,
          url: img.url,
          category: img.category,
          title: img.title
        });
      }
      return;
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      for (const img of images) {
        await setDoc(doc(fdb, "gallery", img.id), {
          url: img.url,
          category: img.category,
          title: img.title
        });
      }
      return;
    }
    mockDb.updateGallery(images);
  },

  async deleteGalleryImage(id: string): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      await client.from("gallery").delete().eq("id", id);
      return;
    }

    if (isFirebaseConfigured && db) {
      return;
    }
    const gallery = mockDb.getGallery();
    const updated = gallery.filter(img => img.id !== id);
    mockDb.updateGallery(updated);
  },

  // Get bookings (looks up bookings table, fallback to local storage)
  async getBookings(): Promise<Booking[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        const { data, error } = await client.from("bookings").select("*").order("created_at", { ascending: false });
        if (!error && data) {
          return data.map(b => ({
            id: b.id,
            full_name: b.full_name,
            mobile_number: b.mobile_number,
            email: b.email || undefined,
            sharing_type: b.sharing_type,
            preferred_move_in_date: b.preferred_move_in_date,
            expected_stay_duration: b.expected_stay_duration,
            message: b.message || undefined,
            created_at: b.created_at
          }));
        }
      } catch (e) {
        console.error("Supabase getBookings error:", e);
      }
    }

    if (isFirebaseConfigured && db) {
      return [];
    }
    return mockDb.getBookings().sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  // Place a booking reservation (writes to Supabase bookings table if exists, fallback to local storage)
  async bookRoom(bookingData: Omit<Booking, "id" | "created_at">): Promise<Booking> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const newBookingId = "b_" + Math.random().toString(36).substr(2, 9);
      const createdAt = new Date().toISOString();

      try {
        const { error } = await client.from("bookings").insert({
          full_name: bookingData.full_name,
          mobile_number: bookingData.mobile_number,
          email: bookingData.email || null,
          sharing_type: bookingData.sharing_type,
          preferred_move_in_date: bookingData.preferred_move_in_date,
          expected_stay_duration: bookingData.expected_stay_duration,
          message: bookingData.message || null,
          created_at: createdAt
        });

        if (error) {
          throw error;
        }

        return {
          id: newBookingId,
          ...bookingData,
          created_at: createdAt
        };
      } catch (e) {
        console.error("Supabase bookRoom error:", e);
        throw e;
      }
    }

    if (isFirebaseConfigured && db) {
      throw new Error("Firebase not supported.");
    }
    return mockDb.addBooking(bookingData);
  },

  // Delete Booking
  async deleteBooking(id: string): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        const { error } = await client.from("bookings").delete().eq("id", id);
        if (error) throw error;
        return;
      } catch (e) {
        console.error("Supabase deleteBooking error:", e);
        throw e;
      }
    }

    if (isFirebaseConfigured && db) {
      return;
    }
    
    // Mock mode delete
    const bookings = mockDb.getBookings();
    const updated = bookings.filter(b => b.id !== id);
    mockDb.setStorageItem("pgos_bookings", updated);
  },

  // Get active student tenants (queries students and active room details views)
  async getTenants(): Promise<any[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data: students } = await client.from("students").select("*");
      const { data: roomInfo } = await client.from("current_students_with_room").select("*");
      const { data: payments } = await client.from("payments").select("*");

      if (!students) return [];

      return students.map(s => {
        const activeRoom = roomInfo?.find(r => r.student_id === s.id);
        const studentPayments = payments?.filter(p => p.student_id === s.id) || [];
        
        let rentStatus = "Paid";
        if (studentPayments.some(p => p.status === "overdue")) {
          rentStatus = "Overdue";
        } else if (studentPayments.some(p => p.status === "pending" || p.status === "partial")) {
          rentStatus = "Pending";
        }

        let college = "IIT Delhi";
        let guardianName = s.guardian_name || "Warden Rajesh Kumar";
        if (s.guardian_name) {
          if (s.guardian_name.includes(" | Guardian: ")) {
            const parts = s.guardian_name.split(" | Guardian: ");
            college = parts[0].startsWith("[College] ") ? parts[0].replace("[College] ", "") : parts[0];
            guardianName = parts[1];
          } else if (s.guardian_name.startsWith("[College] ")) {
            college = s.guardian_name.replace("[College] ", "");
            guardianName = "Warden Rajesh Kumar";
          } else {
            guardianName = s.guardian_name;
          }
        }

        return {
          id: s.id,
          name: s.name,
          phone: s.phone_no,
          email: s.email || "",
          college: college,
          roomNumber: activeRoom ? activeRoom.room_number : "Unassigned",
          joiningDate: s.joining_date,
          rentStatus: rentStatus,
          status: s.status,
          guardianName: guardianName,
          guardianPhone: s.guardian_number || "",
          emergencyContact: `${guardianName} (${s.guardian_number || ""})`
        };
      });
    }
    return getLocalStorage("pgos_tenants", DEFAULT_TENANTS);
  },

  // Add resident student tenant (concurrency-safe transaction-like rollback process)
  async addTenant(tenant: any): Promise<any> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      
      const cleanPhone = tenant.phone.replace(/[\s()+-]/g, "") || "9876543210";
      const cleanGuardianPhone = tenant.guardianPhone ? tenant.guardianPhone.replace(/[\s()+-]/g, "") : "9876543210";
      
      // 1. Double check room vacancies for concurrency
      if (tenant.roomId) {
        const { data: occ } = await client
          .from("room_occupancy")
          .select("vacancies")
          .eq("room_id", tenant.roomId)
          .maybeSingle();

        if (!occ || occ.vacancies <= 0) {
          throw new Error(`The selected room is already full or no longer available. Please select another room.`);
        }
      }

      // 2. Insert student record
      const { data: student, error: studentError } = await client
        .from("students")
        .insert({
          name: tenant.name,
          phone_no: cleanPhone.startsWith("+") ? cleanPhone : `+${cleanPhone}`,
          email: tenant.email || null,
          guardian_name: `[College] ${tenant.college || 'IIT Delhi'} | Guardian: ${tenant.guardianName}`,
          guardian_number: cleanGuardianPhone.startsWith("+") ? cleanGuardianPhone : `+${cleanGuardianPhone}`,
          status: tenant.status || "active",
          joining_date: tenant.joiningDate || new Date().toISOString().split("T")[0]
        })
        .select()
        .single();

      if (studentError) {
        throw new Error("Failed to create student: " + studentError.message);
      }

      try {
        // 3. Assign to room
        if (tenant.roomId) {
          const { error: assignError } = await client.rpc("transfer_student_room", {
            p_student_id: student.id,
            p_new_room_id: tenant.roomId,
            p_transfer_date: student.joining_date,
            p_reason: "check_in"
          });
          if (assignError) throw new Error("Failed to assign room: " + assignError.message);
        }

        // 4. Create initial payment
        if (tenant.payment) {
          const { error: payError } = await client.from("payments").insert({
            student_id: student.id,
            billing_year: Number(tenant.payment.billingYear),
            billing_month: Number(tenant.payment.billingMonth),
            due_date: tenant.payment.dueDate,
            amount_due: Number(tenant.payment.amountDue),
            amount_paid: Number(tenant.payment.amountPaid),
            status: tenant.payment.paymentStatus,
            payment_date: tenant.payment.paymentDate || null,
            notes: tenant.payment.notes || null
          });
          if (payError) throw new Error("Failed to create initial payment: " + payError.message);
        }

      } catch (innerError: any) {
        // Rollback: delete student to avoid dangling/partial record
        await client.from("students").delete().eq("id", student.id);
        throw innerError;
      }

      return student;
    } else {
      const allTenants = getLocalStorage("pgos_tenants", DEFAULT_TENANTS);
      const studentId = "t_" + Math.random().toString(36).substr(2, 9);
      const newStudent = {
        id: studentId,
        name: tenant.name,
        phone: tenant.phone,
        email: tenant.email || "",
        college: "Enrolled Student",
        roomNumber: tenant.roomNumber || "Unassigned",
        joiningDate: tenant.joiningDate || new Date().toISOString().split("T")[0],
        rentStatus: tenant.payment && tenant.payment.amountPaid >= tenant.payment.amountDue ? "Paid" : "Pending",
        emergencyContact: `${tenant.guardianName} (${tenant.guardianPhone})`
      };
      
      // Update room occupancy in mock db
      if (tenant.roomId) {
        const rooms = getLocalStorage("pgos_rooms", DEFAULT_ROOMS);
        const matched = rooms.find((r: any) => r.id === tenant.roomId);
        if (matched) {
          matched.availableRooms = Math.max(0, matched.availableRooms - 1);
          matched.currentOccupancy = (matched.currentOccupancy || 0) + 1;
          mockDb.setStorageItem("pgos_rooms", rooms);
        }
      }

      // Record payment in mock db
      if (tenant.payment) {
        const payments = getLocalStorage("pgos_payments", DEFAULT_PAYMENTS);
        const newPay = {
          id: "p_" + Math.random().toString(36).substr(2, 9),
          tenantName: tenant.name,
          amount: Number(tenant.payment.amountDue),
          month: `${tenant.payment.billingYear}-${String(tenant.payment.billingMonth).padStart(2, "0")}-01`,
          status: tenant.payment.amountPaid >= tenant.payment.amountDue ? "Paid" : "Pending",
          paidDate: tenant.payment.paymentDate || ""
        };
        mockDb.setStorageItem("pgos_payments", [newPay, ...payments]);
      }

      // Automatically register user credentials in mock db
      if (newStudent.email) {
        const allResidents = getLocalStorage<any[]>("pgos_resident_users", []);
        if (!allResidents.some((u: any) => u.email.toLowerCase() === newStudent.email.toLowerCase())) {
          allResidents.push({ email: newStudent.email, password: "12345678" });
          localStorage.setItem("pgos_resident_users", JSON.stringify(allResidents));
        }
      }

      mockDb.setStorageItem("pgos_tenants", [newStudent, ...allTenants]);
      return newStudent;
    }
  },

  // Edit resident student tenant details (handles updates and transfers room assignment if room number changed)
  async updateTenant(id: string, tenant: any): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const cleanPhone = tenant.phone.replace(/[\s()+-]/g, "") || "9876543210";
      const cleanGuardianPhone = tenant.guardianPhone ? tenant.guardianPhone.replace(/[\s()+-]/g, "") : "9876543210";
      const guardianName = tenant.guardianName || "Warden Rajesh Kumar";

      // 1. Update students table
      const { error: updateError } = await client
        .from("students")
        .update({
          name: tenant.name,
          phone_no: cleanPhone.startsWith("+") ? cleanPhone : `+${cleanPhone}`,
          email: tenant.email || null,
          guardian_name: `[College] ${tenant.college || 'IIT Delhi'} | Guardian: ${guardianName}`,
          guardian_number: cleanGuardianPhone.startsWith("+") ? cleanGuardianPhone : `+${cleanGuardianPhone}`,
          status: tenant.status || "active",
          joining_date: tenant.joiningDate
        })
        .eq("id", id);
      if (updateError) {
        console.error("updateTenant student update error:", updateError);
        throw new Error("Failed to update student: " + updateError.message);
      }

      // 2. Check room changes
      const { data: activeAssign, error: activeAssignError } = await client
        .from("current_students_with_room")
        .select("room_number")
        .eq("student_id", id)
        .maybeSingle();

      if (activeAssignError) {
        console.error("updateTenant active assignment query error:", activeAssignError);
      }

      if (!activeAssign || activeAssign.room_number !== tenant.roomNumber) {
        // Resolve new room number
        const { data: newRoom, error: roomError } = await client
          .from("rooms")
          .select("id")
          .eq("room_number", tenant.roomNumber)
          .maybeSingle();

        if (roomError) {
          console.error("updateTenant room query error:", roomError);
          throw new Error("Failed to query room details: " + roomError.message);
        }

        if (newRoom) {
          // Transfer to new room
          const { error: transferError } = await client.rpc("transfer_student_room", {
            p_student_id: id,
            p_new_room_id: newRoom.id,
            p_transfer_date: new Date().toISOString().split("T")[0],
            p_reason: "admin_transfer"
          });
          if (transferError) {
            console.error("updateTenant room transfer error:", transferError);
            throw new Error("Failed to assign room: " + transferError.message);
          }
        }
      }
      return;
    }
  },

  // Delete/remove resident student tenant (sets vacating date and closes active assignment)
  async deleteTenant(id: string): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const today = new Date().toISOString().split("T")[0];
      
      // Close active stay
      await client
        .from("student_room_history")
        .update({ end_date: today, end_reason: "vacated" })
        .eq("student_id", id)
        .is("end_date", null);

      // Vacate student
      await client
        .from("students")
        .update({ status: "vacated", vacating_date: today })
        .eq("id", id);
      return;
    }
  },

  // Get payments invoices
  async getPayments(): Promise<any[]> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data: rawPayments } = await client.from("payments").select("*");
      const { data: students } = await client.from("students").select("*");
      const { data: roomInfo } = await client.from("current_students_with_room").select("*");

      if (!rawPayments) return [];

      return rawPayments.map(p => {
        const student = students?.find(s => s.id === p.student_id);
        const room = roomInfo?.find(r => r.student_id === p.student_id);

        let capStatus = "Pending";
        if (p.status === "paid") capStatus = "Paid";
        else if (p.status === "overdue") capStatus = "Overdue";
        else if (p.status === "partial") capStatus = "Pending"; // fallback representation

        return {
          id: p.id,
          studentId: p.student_id,
          tenantName: student ? student.name : "Unregistered Resident",
          roomNumber: room ? room.room_number : "101",
          amount: Number(p.amount_due),
          dueDate: p.due_date,
          status: capStatus,
          paidDate: p.payment_date || "",
          // Raw DB fields for payments
          rawStatus: p.status,
          amountDue: Number(p.amount_due),
          amountPaid: Number(p.amount_paid),
          billingYear: Number(p.billing_year),
          billingMonth: Number(p.billing_month),
          notes: p.notes
        };
      });
    }
    return getLocalStorage("pgos_payments", DEFAULT_PAYMENTS);
  },

  // Confirm/record payment using safe database RPC function
  async confirmPayment(payId: string): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data: pay } = await client.from("payments").select("amount_due").eq("id", payId).single();
      if (pay) {
        await client.rpc("record_payment", {
          p_payment_id: payId,
          p_amount_paid: Number(pay.amount_due),
          p_payment_date: new Date().toISOString().split("T")[0],
          p_notes: "Recorded PAID from Admin Dashboard"
        });
      }
      return;
    }
  },

  // Edit/update specific invoice payment details
  async updatePaymentDetail(
    payId: string, 
    amountPaid: number, 
    dueDate: string, 
    paymentDate: string | null, 
    status: string, 
    notes: string | null
  ): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { error } = await client
        .from("payments")
        .update({
          amount_paid: Number(amountPaid),
          due_date: dueDate,
          payment_date: paymentDate || null,
          status: status,
          notes: notes || null
        })
        .eq("id", payId);
      if (error) throw new Error("Failed to update payment: " + error.message);
      return;
    }

    // Mock local storage fallback
    const payments = getLocalStorage("pgos_payments", DEFAULT_PAYMENTS);
    const matched = payments.find((p: any) => p.id === payId) as any;
    if (matched) {
      matched.amount = Number(amountPaid);
      matched.status = status === "paid" ? "Paid" : status === "partial" ? "Pending" : status === "overdue" ? "Overdue" : "Pending";
      matched.paidDate = paymentDate || "";
      matched.notes = notes || "";
      mockDb.setStorageItem("pgos_payments", payments);
    }
  },

  // Generate a custom monthly invoice for a student
  async generateMonthlyInvoiceForStudent(
    studentId: string, 
    year: number, 
    monthNum: number, 
    amount: number
  ): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { error } = await client.from("payments").insert({
        student_id: studentId,
        billing_year: year,
        billing_month: monthNum,
        due_date: `${year}-${String(monthNum).padStart(2, "0")}-10`,
        amount_due: amount,
        amount_paid: 0,
        status: "pending"
      });
      if (error) throw new Error("Failed to generate monthly invoice: " + error.message);
      return;
    }

    // Mock local storage fallback
    const payments = getLocalStorage("pgos_payments", DEFAULT_PAYMENTS) as any[];
    const mockId = Math.random().toString(36).substr(2, 9).toUpperCase();
    const students = getLocalStorage("pgos_students", DEFAULT_TENANTS);
    const student = students.find((s: any) => s.id === studentId);
    payments.push({
      id: mockId,
      studentId: studentId,
      tenantName: student ? student.name : "Resident Student",
      roomNumber: student ? student.roomNumber || "101" : "101",
      amount: amount,
      dueDate: `${year}-${String(monthNum).padStart(2, "0")}-10`,
      status: "Pending",
      paidDate: "",
      billingYear: year,
      billingMonth: monthNum,
      amountDue: amount,
      amountPaid: 0,
      notes: ""
    });
    mockDb.setStorageItem("pgos_payments", payments);
  },

  // Generate new rent invoice for a tenant
  async createInvoice(tenantName: string, amount: number): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data: student } = await client.from("students").select("id").eq("name", tenantName).maybeSingle();
      if (student) {
        const now = new Date();
        await client.from("payments").insert({
          student_id: student.id,
          billing_year: now.getFullYear(),
          billing_month: now.getMonth() + 1,
          due_date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          amount_due: amount,
          amount_paid: 0,
          status: "pending"
        });
      }
      return;
    }
  },

  // Admin login credentials check (checks Auth users, fallback to local dashboard password)
  async loginAdmin(password: string): Promise<boolean> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        const { data, error } = await client.auth.signInWithPassword({
          email: "admin@pgos.com",
          password: password
        });
        if (data.user && !error) {
          return true;
        }
        return false;
      } catch (e) {
        console.warn("Supabase Auth sign-in failed:", e);
        return false;
      }
    }

    if (isFirebaseConfigured && auth) {
      const fauth = auth;
      try {
        await signInWithEmailAndPassword(fauth, "admin@pgos.com", password);
        return true;
      } catch (error) {
        console.error("Firebase Login Failed", error);
        return false;
      }
    }
    
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "pgos2026";
    if (password === adminPassword) {
      if (isClient) sessionStorage.setItem("pgos_admin_logged_in", "true");
      return true;
    }
    return false;
  },

  async logoutAdmin(): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      await client.auth.signOut().catch(err => console.error("Supabase signOut error:", err));
    }
    if (isFirebaseConfigured && auth) {
      const fauth = auth;
      await signOut(fauth);
      return;
    }
    if (isClient) sessionStorage.removeItem("pgos_admin_logged_in");
  },

  isAdminLoggedIn(): boolean {
    if (this.isSupabaseActive()) {
      if (isClient) {
        const keys = Object.keys(sessionStorage);
        const supabaseKey = keys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
        if (supabaseKey) {
          const sessionData = sessionStorage.getItem(supabaseKey);
          if (sessionData) {
            try {
              const parsed = JSON.parse(sessionData);
              if (parsed && parsed.user && parsed.user.email === "admin@pgos.com") return true;
            } catch (e) {}
          }
        }
      }
      return false;
    }
    if (isFirebaseConfigured && auth) {
      const fauth = auth;
      return fauth.currentUser !== null;
    }
    if (isClient) {
      return sessionStorage.getItem("pgos_admin_logged_in") === "true";
    }
    return false;
  },

  isResidentLoggedIn(): boolean {
    if (this.isSupabaseActive()) {
      if (isClient) {
        const keys = Object.keys(sessionStorage);
        const supabaseKey = keys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
        if (supabaseKey) {
          const sessionData = sessionStorage.getItem(supabaseKey);
          if (sessionData) {
            try {
              const parsed = JSON.parse(sessionData);
              if (parsed && parsed.user && parsed.user.email !== "admin@pgos.com") return true;
            } catch (e) {}
          }
        }
      }
      return false;
    }
    if (isClient) {
      return !!sessionStorage.getItem("pgos_resident_logged_in_email");
    }
    return false;
  },

  getResidentEmail(): string | null {
    if (this.isSupabaseActive()) {
      if (isClient) {
        const keys = Object.keys(sessionStorage);
        const supabaseKey = keys.find(k => k.startsWith("sb-") && k.endsWith("-auth-token"));
        if (supabaseKey) {
          const sessionData = sessionStorage.getItem(supabaseKey);
          if (sessionData) {
            try {
              const parsed = JSON.parse(sessionData);
              if (parsed && parsed.user) return parsed.user.email;
            } catch (e) {}
          }
        }
      }
    }
    if (isClient) {
      return sessionStorage.getItem("pgos_resident_logged_in_email");
    }
    return null;
  },

  async loginResident(email: string, password: string): Promise<boolean> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        if (email === "admin@pgos.com") return false;

        const { data, error } = await client.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        
        const { data: student } = await client
          .from("students")
          .select("id")
          .eq("email", email)
          .eq("status", "active")
          .maybeSingle();
          
        if (!student) {
          await client.auth.signOut();
          return false;
        }
        return true;
      } catch (e) {
        console.warn("Resident login failed:", e);
        return false;
      }
    }
    
    const allResidents = getLocalStorage("pgos_resident_users", []);
    const matched = allResidents.find((u: any) => u.email === email && u.password === password);
    if (matched) {
      if (isClient) sessionStorage.setItem("pgos_resident_logged_in_email", email);
      return true;
    }
    return false;
  },

  async signupResident(email: string, password: string): Promise<{ success: boolean; error: string | null }> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        if (email === "admin@pgos.com") {
          return { success: false, error: "Cannot sign up with administrative email." };
        }
        
        const { data: student, error: studentError } = await client
          .from("students")
          .select("id")
          .eq("email", email)
          .eq("status", "active")
          .maybeSingle();

        if (studentError) throw studentError;
        if (!student) {
          return {
            success: false,
            error: "This email is not registered as an active resident. Please ask the administrator to register you first."
          };
        }

        const { error: signupError } = await client.auth.signUp({
          email,
          password
        });
        if (signupError) throw signupError;

        return { success: true, error: null };
      } catch (e: any) {
        return { success: false, error: e.message || "Sign up failed." };
      }
    }

    const tenants = getLocalStorage("pgos_tenants", DEFAULT_TENANTS);
    const existingTenant = tenants.find((t: any) => t.email.toLowerCase() === email.toLowerCase());
    if (!existingTenant) {
      return {
        success: false,
        error: "This email is not registered as an active resident in the system. Please ask the administrator to register you first."
      };
    }

    const allResidents = getLocalStorage<any[]>("pgos_resident_users", []);
    if (allResidents.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: "Resident account already exists. Please log in." };
    }

    allResidents.push({ email, password });
    if (isClient) localStorage.setItem("pgos_resident_users", JSON.stringify(allResidents));
    return { success: true, error: null };
  },

  async logoutResident(): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      await client.auth.signOut().catch(err => console.error("Supabase signOut error:", err));
    }
    if (isClient) sessionStorage.removeItem("pgos_resident_logged_in_email");
  },

  async getResidentPortalData(email: string): Promise<any> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      
      const { data: student, error: studentError } = await client
        .from("students")
        .select("*")
        .eq("email", email)
        .eq("status", "active")
        .maybeSingle();
        
      if (studentError) throw studentError;
      if (!student) return null;

      let roomDetails = null;
      const { data: roomInfo } = await client
        .from("current_students_with_room")
        .select("*")
        .eq("student_id", student.id)
        .maybeSingle();

      if (roomInfo) {
        const { data: room } = await client
          .from("rooms")
          .select("*")
          .eq("id", roomInfo.room_id)
          .maybeSingle();
          
        if (room) {
          roomDetails = {
            roomNumber: room.room_number,
            floor: room.floor,
            roomType: room.room_type,
            acType: room.ac_type,
            monthlyRent: Number(room.monthly_rent_per_head),
            maxOccupancy: room.max_occupancy
          };
        }
      }

      const { data: rawPayments } = await client
        .from("payments")
        .select("*")
        .eq("student_id", student.id);
        
      const payments = (rawPayments || []).map(p => {
        let capStatus = "Pending";
        if (p.status === "paid") capStatus = "Paid";
        else if (p.status === "overdue") capStatus = "Overdue";
        else if (p.status === "partial") capStatus = "Pending";

        return {
          id: p.id,
          studentId: p.student_id,
          tenantName: student.name,
          roomNumber: roomInfo ? roomInfo.room_number : "Unassigned",
          amount: Number(p.amount_due),
          dueDate: p.due_date,
          status: capStatus,
          paidDate: p.payment_date || "",
          rawStatus: p.status,
          amountDue: Number(p.amount_due),
          amountPaid: Number(p.amount_paid),
          billingYear: Number(p.billing_year),
          billingMonth: Number(p.billing_month),
          notes: p.notes
        };
      }).sort((a, b) => {
        if (a.billingYear !== b.billingYear) return b.billingYear - a.billingYear;
        return b.billingMonth - a.billingMonth;
      });

      let college = "IIT Delhi";
      let guardianName = student.guardian_name || "Warden Rajesh Kumar";
      if (student.guardian_name) {
        if (student.guardian_name.includes(" | Guardian: ")) {
          const parts = student.guardian_name.split(" | Guardian: ");
          college = parts[0].startsWith("[College] ") ? parts[0].replace("[College] ", "") : parts[0];
          guardianName = parts[1];
        } else if (student.guardian_name.startsWith("[College] ")) {
          college = student.guardian_name.replace("[College] ", "");
          guardianName = "Warden Rajesh Kumar";
        } else {
          guardianName = student.guardian_name;
        }
      }

      return {
        personalDetails: {
          id: student.id,
          name: student.name,
          phone: student.phone_no,
          email: student.email || "",
          college: college,
          joiningDate: student.joining_date,
          status: student.status,
          guardianName: guardianName,
          guardianPhone: student.guardian_number || ""
        },
        roomDetails,
        payments
      };
    }

    const tenants = getLocalStorage<any[]>("pgos_tenants", DEFAULT_TENANTS);
    const tenant = tenants.find((t: any) => t.email.toLowerCase() === email.toLowerCase());
    if (!tenant) return null;

    const rooms = getLocalStorage<any[]>("pgos_rooms", DEFAULT_ROOMS);
    const room = rooms.find((r: any) => r.roomNumber === tenant.roomNumber);
    const roomDetails = room ? {
      roomNumber: room.roomNumber,
      floor: room.floor,
      roomType: room.roomType,
      acType: room.acType,
      monthlyRent: room.monthlyRent,
      maxOccupancy: room.maxOccupancy
    } : null;

    const allPayments = getLocalStorage<any[]>("pgos_payments", DEFAULT_PAYMENTS);
    const payments = allPayments
      .filter((p: any) => p.tenantName.toLowerCase() === tenant.name.toLowerCase())
      .map((p: any) => ({
        id: p.id,
        tenantName: p.tenantName,
        roomNumber: p.roomNumber,
        amount: p.amount,
        dueDate: p.dueDate,
        status: p.status,
        paidDate: p.paidDate,
        amountDue: p.amount,
        amountPaid: p.status === "Paid" ? p.amount : 0,
        billingYear: Number(p.dueDate.split("-")[0]),
        billingMonth: Number(p.dueDate.split("-")[1]),
        notes: p.notes || "Rent payment invoice record."
      }))
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

    return {
      personalDetails: {
        id: tenant.id,
        name: tenant.name,
        phone: tenant.phone,
        email: tenant.email,
        college: tenant.college,
        joiningDate: tenant.joiningDate,
        status: tenant.status || "active",
        guardianName: tenant.emergencyContact ? tenant.emergencyContact.split(" (")[0] : "Warden Rajesh Kumar",
        guardianPhone: tenant.emergencyContact ? tenant.emergencyContact.match(/\(([^)]+)\)/)?.[1] || "" : ""
      },
      roomDetails,
      payments
    };
  },

  async getFoodMenu(): Promise<any> {
    const defaultMenu = {
      monday: { breakfast: "Aloo Paratha & Tea", lunch: "Dal Fry, Roti & Rice", dinner: "Veg Pulao & Curry", special: "Fresh Fruits" },
      tuesday: { breakfast: "Poha & Sprouts", lunch: "Kadi Chawal & Salad", dinner: "Paneer Masala & Paratha", special: "Green Salad" },
      wednesday: { breakfast: "Idli Sambar", lunch: "Rajma Chawal", dinner: "Mix Veg & Butter Roti", special: "Butter Milk" },
      thursday: { breakfast: "Bread Butter Jam", lunch: "Chole Bhature", dinner: "Dal Makhani & Naan", special: "Boiled Eggs" },
      friday: { breakfast: "Puri Sabzi", lunch: "Aloo Gobhi & Paratha", dinner: "Dum Aloo & Rice", special: "Cold Drink" },
      saturday: { breakfast: "Uttapam & Chutney", lunch: "Khichdi & Papad", dinner: "Matar Paneer & Roti", special: "Kheer Dessert" },
      sunday: { breakfast: "Stuffed Gobhi Paratha", lunch: "Veg Biryani & Raita", dinner: "Shahi Paneer & Garlic Naan", special: "Chef's Double Feast" }
    };

    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { data, error } = await client.from("food_menu").select("*");
      if (error) {
        console.error("Failed to fetch food menu from Supabase:", error);
        return getLocalStorage("pgos_food_menu", defaultMenu);
      }
      if (data && data.length > 0) {
        const menuRecord: any = {};
        data.forEach(item => {
          menuRecord[item.day] = {
            breakfast: item.breakfast || "",
            lunch: item.lunch || "",
            dinner: item.dinner || "",
            special: item.special || ""
          };
        });
        // Backfill any missing days
        const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
        days.forEach(day => {
          if (!menuRecord[day]) {
            menuRecord[day] = (defaultMenu as any)[day];
          }
        });
        return menuRecord;
      }
    }
    return getLocalStorage("pgos_food_menu", defaultMenu);
  },

  async updateFoodMenu(day: string, menu: any): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      const { error } = await client.from("food_menu").upsert({
        day: day.toLowerCase(),
        breakfast: menu.breakfast,
        lunch: menu.lunch,
        dinner: menu.dinner,
        special: menu.special
      });
      if (error) {
        throw new Error("Failed to update food menu in database: " + error.message);
      }
      return;
    }
    const defaultMenu = {
      monday: { breakfast: "Aloo Paratha & Tea", lunch: "Dal Fry, Roti & Rice", dinner: "Veg Pulao & Curry", special: "Fresh Fruits" },
      tuesday: { breakfast: "Poha & Sprouts", lunch: "Kadi Chawal & Salad", dinner: "Paneer Masala & Paratha", special: "Green Salad" },
      wednesday: { breakfast: "Idli Sambar", lunch: "Rajma Chawal", dinner: "Mix Veg & Butter Roti", special: "Butter Milk" },
      thursday: { breakfast: "Bread Butter Jam", lunch: "Chole Bhature", dinner: "Dal Makhani & Naan", special: "Boiled Eggs" },
      friday: { breakfast: "Puri Sabzi", lunch: "Aloo Gobhi & Paratha", dinner: "Dum Aloo & Rice", special: "Cold Drink" },
      saturday: { breakfast: "Uttapam & Chutney", lunch: "Khichdi & Papad", dinner: "Matar Paneer & Roti", special: "Kheer Dessert" },
      sunday: { breakfast: "Stuffed Gobhi Paratha", lunch: "Veg Biryani & Raita", dinner: "Shahi Paneer & Garlic Naan", special: "Chef's Double Feast" }
    };
    const current: any = getLocalStorage("pgos_food_menu", defaultMenu);
    current[day] = menu;
    localStorage.setItem("pgos_food_menu", JSON.stringify(current));
  },

  // Seed Initial Setup (creates dynamic physical rooms in rooms table if it is completely empty)
  async seedInitialData(): Promise<void> {
    if (this.isSupabaseActive()) {
      const client = supabase!;
      try {
        const { data: existingRooms } = await client.from("rooms").select("id");
        if (!existingRooms || existingRooms.length === 0) {
          console.log("Seeding physical rooms in Supabase...");
          const seedRooms = [
            { room_number: "101", floor: 1, room_type: "double", ac_type: "ac", max_occupancy: 2, monthly_rent_per_head: 8500, is_active: true },
            { room_number: "102", floor: 1, room_type: "double", ac_type: "non_ac", max_occupancy: 2, monthly_rent_per_head: 7500, is_active: true },
            { room_number: "103", floor: 1, room_type: "triple", ac_type: "ac", max_occupancy: 3, monthly_rent_per_head: 6500, is_active: true },
            { room_number: "104", floor: 1, room_type: "triple", ac_type: "non_ac", max_occupancy: 3, monthly_rent_per_head: 5500, is_active: true },
            { room_number: "105", floor: 1, room_type: "dormitory", ac_type: "ac", max_occupancy: 4, monthly_rent_per_head: 5000, is_active: true },
            { room_number: "106", floor: 1, room_type: "dormitory", ac_type: "non_ac", max_occupancy: 4, monthly_rent_per_head: 4200, is_active: true },
            { room_number: "201", floor: 2, room_type: "double", ac_type: "ac", max_occupancy: 2, monthly_rent_per_head: 8800, is_active: true },
            { room_number: "202", floor: 2, room_type: "double", ac_type: "non_ac", max_occupancy: 2, monthly_rent_per_head: 7800, is_active: true },
            { room_number: "203", floor: 2, room_type: "triple", ac_type: "ac", max_occupancy: 3, monthly_rent_per_head: 6800, is_active: true },
            { room_number: "204", floor: 2, room_type: "triple", ac_type: "non_ac", max_occupancy: 3, monthly_rent_per_head: 5800, is_active: true },
            { room_number: "205", floor: 2, room_type: "dormitory", ac_type: "ac", max_occupancy: 4, monthly_rent_per_head: 5200, is_active: true },
            { room_number: "206", floor: 2, room_type: "dormitory", ac_type: "non_ac", max_occupancy: 4, monthly_rent_per_head: 4400, is_active: true }
          ];
          for (const room of seedRooms) {
            await client.from("rooms").upsert(room);
          }
          console.log("Seeding rooms completed.");
        }
      } catch (error) {
        console.error("Seeding Supabase rooms failed:", error);
      }
      return;
    }

    if (isFirebaseConfigured && db) {
      const fdb = db;
      console.log("Seeding Firestore database...");
      try {
        for (const room of DEFAULT_ROOMS) {
          await setDoc(doc(fdb, "rooms", room.id), {
            name: room.name,
            totalRooms: room.totalRooms,
            availableRooms: room.availableRooms,
            price: room.price,
            description: room.description,
            image: room.image
          });
        }
        await setDoc(doc(fdb, "config", "contact"), DEFAULT_CONTACT);
        for (const item of DEFAULT_GALLERY) {
          await setDoc(doc(fdb, "gallery", item.id), item);
        }
        console.log("Firestore seeding completed.");
      } catch (error) {
        console.error("Seeding Firestore failed:", error);
      }
    }
  }
};

// Helper for local storage parsing
function getLocalStorage<T>(key: string, defaultValue: T): T {
  if (!isClient) return defaultValue;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
}
