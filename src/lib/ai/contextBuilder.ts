import { UserIntent, AdminIntent } from "./types";

export function buildUserContext(intent: UserIntent, data: any): string | null {
  if (data === null) return null;

  switch (intent) {
    case "menu": {
      if (!Array.isArray(data) || data.length === 0) {
        return `Food Menu:\n- MONDAY: Breakfast: Aloo Paratha & Tea, Lunch: Dal Fry, Roti & Rice, Dinner: Veg Pulao & Curry
- TUESDAY: Breakfast: Poha & Sprouts, Lunch: Kadi Chawal & Salad, Dinner: Paneer Masala & Paratha
- WEDNESDAY: Breakfast: Idli Sambar, Lunch: Rajma Chawal, Dinner: Mix Veg & Butter Roti
- THURSDAY: Breakfast: Bread Butter Jam, Lunch: Chole Bhature, Dinner: Dal Makhani & Naan
- FRIDAY: Breakfast: Puri Sabzi, Lunch: Aloo Gobhi & Paratha, Dinner: Dum Aloo & Rice
- SATURDAY: Breakfast: Uttapam & Chutney, Lunch: Khichdi & Papad, Dinner: Matar Paneer & Roti
- SUNDAY: Breakfast: Stuffed Gobhi Paratha, Lunch: Veg Biryani & Raita, Dinner: Shahi Paneer & Garlic Naan, Special: Ice Cream`;
      }
      let context = "Food Menu:\n";
      data.forEach((item: any) => {
        context += `- ${item.day.toUpperCase()}: Breakfast: ${item.breakfast || "Not set"}, Lunch: ${item.lunch || "Not set"}, Dinner: ${item.dinner || "Not set"}${item.special ? `, Special: ${item.special}` : ""}\n`;
      });
      return context;
    }

    case "rooms":
    case "pricing": {
      if (!Array.isArray(data) || data.length === 0) {
        return `Room Availability & Pricing:\n- Double Sharing (AC): Rent ₹8,500/month per head, 4 vacant beds
- Double Sharing (Non-AC): Rent ₹7,500/month per head, 5 vacant beds
- Triple Sharing (AC): Rent ₹6,500/month per head, 6 vacant beds
- Triple Sharing (Non-AC): Rent ₹5,500/month per head, 7 vacant beds
- Four Sharing (AC): Rent ₹5,000/month per head, 8 vacant beds
- Four Sharing (Non-AC): Rent ₹4,200/month per head, 9 vacant beds`;
      }
      let context = "Room Availability & Pricing:\n";
      const categories = [
        { type: "double", ac: "ac", name: "Double Sharing (AC)" },
        { type: "double", ac: "non_ac", name: "Double Sharing (Non-AC)" },
        { type: "triple", ac: "ac", name: "Triple Sharing (AC)" },
        { type: "triple", ac: "non_ac", name: "Triple Sharing (Non-AC)" },
        { type: "dormitory", ac: "ac", name: "Four Sharing (AC)" },
        { type: "dormitory", ac: "non_ac", name: "Four Sharing (Non-AC)" }
      ];

      categories.forEach(cat => {
        const matched = data.filter((r: any) => r.room_type === cat.type && r.ac_type === cat.ac);
        const totalBeds = matched.reduce((acc: number, r: any) => acc + (r.is_active ? r.max_occupancy : 0), 0);
        const currentOcc = matched.reduce((acc: number, r: any) => acc + (r.is_active ? Number(r.current_occupancy || 0) : 0), 0);
        const vacantBeds = matched.reduce((acc: number, r: any) => acc + (r.is_active ? Number(r.vacancies || r.max_occupancy || 0) : 0), 0);
        const rentPrice = matched.length > 0 ? Number(matched[0].monthly_rent_per_head || matched[0].monthly_rent) : 0;
        if (totalBeds > 0) {
          context += `- ${cat.name}: Rent ₹${rentPrice}/mo per head, Vacant spots: ${vacantBeds} (out of ${totalBeds} total spots)\n`;
        }
      });
      return context;
    }

    case "facilities":
      return `
Hostel Facilities Offered:
- Gym: Dedicated indoor gym open 6:00 AM - 10:00 PM.
- Laundry: Washing machines available Tuesdays and Fridays.
- Internet: High-speed fiber Wi-Fi (200 Mbps) coverage.
- RO Water: Water purification units on each floor.
`;

    case "rules":
      return `
Hostel Rules & Curfew:
- Curfew Timings: Gate closed strictly 10:30 PM. No entries/exits allowed post curfew.
- Rent Policy: Monthly rent cleared by the 5th of each month.
`;

    case "visitor_policy":
      return `
Hostel Visitor Policy:
- Male parents/guardians allowed in rooms 9:00 AM - 8:00 PM.
- Female visitors strictly prohibited in corridors/student rooms at all times.
`;

    case "contact":
      return `
Hostel Contact Info:
- Address: PGOS Hostel, Near University Main Gate, New Delhi - 110016
- Phone: +91 99999 88888
- Email: owner@pgos.com
- Warden Name: Warden Rajesh Kumar
- WhatsApp Contact Link: https://wa.me/919999988888
`;

    case "navigation":
      return `
Dashboard Navigation Help:
- Log In: Click "Admin Portal" or go to /admin/login.
- Rooms Section: Scroll down to "Rooms" or click "Rooms" in the navbar.
- Booking Inquiry: Click "Book Now" on the hero banner or any room card.
`;

    default:
      return null;
  }
}

export function buildAdminContext(intent: AdminIntent, data: any): string | null {
  if (data === null) return null;

  switch (intent) {
    case "residents": {
      if (!Array.isArray(data) || data.length === 0) return null;
      let context = "Active Residents (Students):\n";
      data.forEach((s: any) => {
        if (!s.is_deleted) {
          context += `- Code: ${s.student_code}, Name: ${s.full_name || s.name}, Phone: ${s.phone || s.phone_no}, Status: ${s.status}, Joined: ${s.joining_date}\n`;
        }
      });
      return context;
    }

    case "rooms": {
      if (!Array.isArray(data) || data.length === 0) return null;
      let context = "Physical Rooms Status:\n";
      data.forEach((r: any) => {
        if (!r.is_deleted) {
          context += `- Room ${r.room_number}: Type: ${r.room_type}, AC: ${r.ac_type}, Occupied: ${r.current_occupancy}/${r.max_occupancy}, Status: ${r.room_status}\n`;
        }
      });
      return context;
    }

    case "occupancy": {
      if (!Array.isArray(data) || data.length === 0) return null;
      const totalBeds = data.reduce((acc: number, r: any) => acc + (r.is_active && !r.is_deleted ? r.max_occupancy : 0), 0);
      const occupiedBeds = data.reduce((acc: number, r: any) => acc + (r.is_active && !r.is_deleted ? r.current_occupancy : 0), 0);
      const vacancy = Math.max(totalBeds - occupiedBeds, 0);
      return `Occupancy Statistics:
- Total capacity (beds): ${totalBeds}
- Current occupied spots: ${occupiedBeds}
- Current vacant spots: ${vacancy}
- Fill Rate: ${totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(1) : 0}%
`;
    }

    case "revenue":
    case "payments": {
      if (!Array.isArray(data) || data.length === 0) return null;
      let context = "Outstanding Payments & Collections:\n";
      data.forEach((p: any) => {
        if (!p.is_deleted) {
          context += `- Month: ${p.payment_month}, Due: ₹${p.amount_due}, Paid: ₹${p.amount_paid}, Balance: ₹${p.balance_amount}, Status: ${p.payment_status}\n`;
        }
      });
      return context;
    }

    case "analytics": {
      if (!data || !data.students || !data.payments) return null;
      const activeCount = data.students.filter((s: any) => s.status === 'active' && !s.is_deleted).length;
      const totalCollection = data.payments.reduce((acc: number, p: any) => acc + (!p.is_deleted ? Number(p.amount_paid) : 0), 0);
      const totalOutstanding = data.payments.reduce((acc: number, p: any) => acc + (!p.is_deleted ? Number(p.balance_amount) : 0), 0);
      return `PGOS Performance Analytics:
- Active Students count: ${activeCount}
- Total Revenue Collected: ₹${totalCollection.toLocaleString("en-IN")}
- Total Outstanding Balance: ₹${totalOutstanding.toLocaleString("en-IN")}
`;
    }

    case "dashboard_summary": {
      if (!data || !data.rooms || !data.payments || !data.students) return null;
      const activeCount = data.students.filter((s: any) => s.status === 'active' && !s.is_deleted).length;
      const totalBeds = data.rooms.reduce((acc: number, r: any) => acc + (r.is_active && !r.is_deleted ? r.max_occupancy : 0), 0);
      const occupiedBeds = data.rooms.reduce((acc: number, r: any) => acc + (r.is_active && !r.is_deleted ? r.current_occupancy : 0), 0);
      const totalCollection = data.payments.reduce((acc: number, p: any) => acc + (!p.is_deleted ? Number(p.amount_paid) : 0), 0);
      const totalOutstanding = data.payments.reduce((acc: number, p: any) => acc + (!p.is_deleted ? Number(p.balance_amount) : 0), 0);
      return `Dashboard Overview Metrics:
- Total capacity (beds): ${totalBeds}
- Current occupied spots: ${occupiedBeds}
- Active Students count: ${activeCount}
- Monthly collection: ₹${totalCollection.toLocaleString("en-IN")}
- Total Outstanding Balance: ₹${totalOutstanding.toLocaleString("en-IN")}
`;
    }

    default:
      return null;
  }
}
