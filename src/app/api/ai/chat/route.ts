import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Initialize server-side Supabase client using environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bymvyalvifgzgljuwltu.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_xBlcwC6HflTNBDAvuP2ZPA_7aKPXS9P";
const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

function detectIntent(message: string): "menu" | "rooms" | "contact" | "rules" | "general" {
  const msg = message.toLowerCase();
  if (msg.includes("menu") || msg.includes("food") || msg.includes("breakfast") || msg.includes("lunch") || msg.includes("dinner") || msg.includes("meal") || msg.includes("mess") || msg.includes("eat")) {
    return "menu";
  }
  if (msg.includes("room") || msg.includes("vacancy") || msg.includes("avail") || msg.includes("single") || msg.includes("double") || msg.includes("triple") || msg.includes("rent") || msg.includes("price") || msg.includes("cost") || msg.includes("rate")) {
    return "rooms";
  }
  if (msg.includes("contact") || msg.includes("owner") || msg.includes("phone") || msg.includes("email") || msg.includes("call") || msg.includes("whatsapp") || msg.includes("address") || msg.includes("location") || msg.includes("where") || msg.includes("reach")) {
    return "contact";
  }
  if (msg.includes("rule") || msg.includes("curfew") || msg.includes("timing") || msg.includes("time") || msg.includes("visitor") || msg.includes("laundry") || msg.includes("policy") || msg.includes("guideline") || msg.includes("restriction")) {
    return "rules";
  }
  return "general";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const intent = detectIntent(message);
    let context = "";

    // 1. Supabase Retrieval Layer based on detected Intent
    if (intent === "menu") {
      context = "Verified Food Menu Details:\n";
      try {
        const { data: menuItems } = await supabaseClient.from("food_menu").select("*");
        if (menuItems && menuItems.length > 0) {
          menuItems.forEach(item => {
            context += `- ${item.day.toUpperCase()}: Breakfast: ${item.breakfast || "Not set"}, Lunch: ${item.lunch || "Not set"}, Dinner: ${item.dinner || "Not set"}${item.special ? `, Special: ${item.special}` : ""}\n`;
          });
        } else {
          context += `
- MONDAY: Breakfast: Aloo Paratha & Tea, Lunch: Dal Fry, Roti & Rice, Dinner: Veg Pulao & Curry
- TUESDAY: Breakfast: Poha & Sprouts, Lunch: Kadi Chawal & Salad, Dinner: Paneer Masala & Paratha
- WEDNESDAY: Breakfast: Idli Sambar, Lunch: Rajma Chawal, Dinner: Mix Veg & Butter Roti
- THURSDAY: Breakfast: Bread Butter Jam, Lunch: Chole Bhature, Dinner: Dal Makhani & Naan
- FRIDAY: Breakfast: Puri Sabzi, Lunch: Aloo Gobhi & Paratha, Dinner: Dum Aloo & Rice
- SATURDAY: Breakfast: Uttapam & Chutney, Lunch: Khichdi & Papad, Dinner: Matar Paneer & Roti
- SUNDAY: Breakfast: Stuffed Gobhi Paratha, Lunch: Veg Biryani & Raita, Dinner: Shahi Paneer & Garlic Naan
`;
        }
      } catch (e) {
        context += "Default Menu Fallback: Breakfast (8-10 AM), Lunch (1-3 PM), Dinner (8-10 PM) daily.";
      }
    } else if (intent === "rooms") {
      context = "Verified Room Availability & Pricing Details:\n";
      try {
        const { data: roomsList } = await supabaseClient.from("rooms").select("*");
        if (roomsList && roomsList.length > 0) {
          roomsList.forEach(r => {
            if (r.is_active) {
              context += `- Room ${r.room_number}: Type: ${r.room_type}, AC: ${r.ac_type === "ac" ? "AC" : "Non-AC"}, Price: ₹${Number(r.price).toLocaleString("en-IN")}/month, Total Beds: ${r.total_beds}\n`;
            }
          });
        } else {
          context += `
- Double Sharing (AC): Rent ₹8,500/month per head
- Double Sharing (Non-AC): Rent ₹7,500/month per head
- Triple Sharing (AC): Rent ₹6,500/month per head
- Triple Sharing (Non-AC): Rent ₹5,500/month per head
- Four Sharing (AC): Rent ₹5,000/month per head
- Four Sharing (Non-AC): Rent ₹4,200/month per head
`;
        }
      } catch (e) {
        context += "Room options range from Double Sharing (AC) at ₹8,500/mo to Four Sharing (Non-AC) at ₹4,200/mo.";
      }
    } else if (intent === "contact") {
      context = `
Verified PG Contact & Address Details:
- Address: MQ Boys PG Hostel, Near University Main Gate, New Delhi - 110016
- Phone Number: +91 99999 88888
- Email Address: owner@mqboyspg.com
- Warden Name: Warden Rajesh Kumar
- WhatsApp Contact Link: https://wa.me/919999988888
`;
    } else if (intent === "rules") {
      context = `
Verified Hostel Rules, Facilities & Curfew Timings:
- Curfew Timings: The main gate is strictly closed at 10:30 PM. No entries or exits are allowed post curfew without prior manager approval.
- Visitor Rules: Male parents or guardians are allowed in rooms from 9:00 AM to 8:00 PM. Female visitors are strictly prohibited in the hostel corridors and student rooms at all times.
- Laundry Timings: Fully-automatic washing machines are available for laundry on Tuesdays and Fridays.
- Meal/Mess Timings:
  * Breakfast: 8:00 AM - 10:00 AM
  * Lunch: 1:00 PM - 3:00 PM
  * Dinner: 8:00 PM - 10:00 PM
- Gym Facilities: A dedicated indoor gym with basic training weights and fitness treadmills is open from 6:00 AM to 10:00 PM.
- Internet Facilities: Seamless High-speed fiber Wi-Fi internet coverage (200 Mbps) is active in all rooms and common study halls.
- Drinking Water: High-quality RO purification systems with cold water coolers are installed on each floor.
- Rent Policy: Monthly rent must be cleared on or before the 5th of every month.
`;
    } else {
      context = `
Verified General PG Details:
- Address: MQ Boys PG Hostel, Near University Main Gate, New Delhi - 110016
- Contact: Warden Rajesh Kumar (+91 99999 88888), owner@mqboyspg.com
- Curfew: Gate closes at 10:30 PM daily.
- Visitor Policy: Male visitors allowed 9:00 AM - 8:00 PM. No female visitors allowed.
- Mess Schedule: Breakfast (8-10 AM), Lunch (1-3 PM), Dinner (8-10 PM).
- Facilities: 200 Mbps Wi-Fi, Gym (6 AM - 10 PM), Laundry (Tuesdays & Fridays).
- Room Configurations: Double Sharing (AC/Non-AC), Triple Sharing (AC/Non-AC), Four Sharing (AC/Non-AC).
`;
    }

    // 2. Build secure context instructions for Gemini
    const systemPrompt = `
You are the smart AI Assistant for MQBoysPG. Your goal is to provide accurate, direct, and conversational answers using only the provided context data.

Context Data:
${context}

Rules:
1. Answer ONLY using the facts listed in the Context Data above.
2. If the answer to the user's question cannot be found or deduced from the Context Data, respond exactly with: "I couldn't find that information in the current PG records."
3. Never guess, extrapolate, or fabricate any information (such as room vacancies, menu items, prices, names, or timings).
4. Do not mention that you were given context or follow rules; respond directly to the user.
5. Keep answers polite, brief, and under 3 sentences when possible.
`;

    // 3. Gemini REST Integration (or Fallback if API key is missing)
    const geminiKey = process.env.GEMINI_API_KEY;
    let botResponse = "";

    if (geminiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
      
      const payload = {
        contents: [
          {
            role: "user",
            parts: [
              { text: `${systemPrompt}\n\nUser Question: ${message}` }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 200
        }
      };

      try {
        const geminiRes = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        } else {
          console.error("Gemini API returned error code:", geminiRes.status);
        }
      } catch (e) {
        console.error("Failed to fetch Gemini API:", e);
      }
    }

    // 4. Secure Rule-Based Fallback Engine (runs if API is offline or key is missing)
    if (!botResponse) {
      console.log("No Gemini API key or call failed. Running secure fallback engine...");
      const msg = message.toLowerCase();
      if (intent === "menu") {
        if (msg.includes("monday")) {
          botResponse = "On Monday, we serve: Breakfast: Aloo Paratha & Tea, Lunch: Dal Fry, Roti & Rice, Dinner: Veg Pulao & Curry (with Fresh Fruits).";
        } else if (msg.includes("tuesday")) {
          botResponse = "On Tuesday, we serve: Breakfast: Poha & Sprouts, Lunch: Kadi Chawal & Salad, Dinner: Paneer Masala & Paratha (with Green Salad).";
        } else if (msg.includes("wednesday")) {
          botResponse = "On Wednesday, we serve: Breakfast: Idli Sambar, Lunch: Rajma Chawal, Dinner: Mix Veg & Butter Roti (with Butter Milk).";
        } else if (msg.includes("thursday")) {
          botResponse = "On Thursday, we serve: Breakfast: Bread Butter Jam, Lunch: Chole Bhature, Dinner: Dal Makhani & Naan (with Boiled Eggs).";
        } else if (msg.includes("friday")) {
          botResponse = "On Friday, we serve: Breakfast: Puri Sabzi, Lunch: Aloo Gobhi & Paratha, Dinner: Dum Aloo & Rice (with Cold Drink).";
        } else if (msg.includes("saturday")) {
          botResponse = "On Saturday, we serve: Breakfast: Uttapam & Chutney, Lunch: Khichdi & Papad, Dinner: Matar Paneer & Roti (with Kheer Dessert).";
        } else if (msg.includes("sunday")) {
          botResponse = "On Sunday, we serve: Breakfast: Stuffed Gobhi Paratha, Lunch: Veg Biryani & Raita, Dinner: Shahi Paneer & Garlic Naan (with Chef's Double Feast).";
        } else {
          botResponse = "Here is our standard weekly food menu details:\n- Monday: Aloo Paratha, Dal Fry, Veg Pulao.\n- Wednesday: Idli Sambar, Rajma Chawal, Mix Veg.\n- Friday: Puri Sabzi, Aloo Gobhi, Dum Aloo.\n- Sunday: Stuffed Gobhi Paratha, Veg Biryani, Shahi Paneer.\nMeals are served daily: Breakfast (8-10 AM), Lunch (1-3 PM), and Dinner (8-10 PM).";
        }
      } else if (intent === "rooms") {
        botResponse = "We offer the following room categories at MQBoysPG:\n- Double Sharing (AC: ₹8,500/mo, Non-AC: ₹7,500/mo)\n- Triple Sharing (AC: ₹6,500/mo, Non-AC: ₹5,500/mo)\n- Four Sharing (AC: ₹5,000/mo, Non-AC: ₹4,200/mo)\nPlease contact Warden Rajesh Kumar at +91 99999 88888 to check real-time bed vacancy.";
      } else if (intent === "contact") {
        botResponse = "You can contact Warden Rajesh Kumar at +91 99999 88888 or email owner@mqboyspg.com. Our PG address is MQ Boys PG Hostel, Near University Main Gate, New Delhi - 110016.";
      } else if (intent === "rules") {
        if (msg.includes("curfew") || msg.includes("time") || msg.includes("gate") || msg.includes("close")) {
          botResponse = "The gate curfew is strictly 10:30 PM daily. Residents must get prior manager approval for any entries or exits post curfew.";
        } else if (msg.includes("visitor") || msg.includes("guest") || msg.includes("parent")) {
          botResponse = "Male parents or guardians are allowed in rooms from 9:00 AM to 8:00 PM. Female visitors are strictly prohibited in the student rooms at all times.";
        } else if (msg.includes("laundry")) {
          botResponse = "Automatic washing machines are available in the laundry zone on Tuesdays and Fridays.";
        } else {
          botResponse = "General guidelines: Curfew is at 10:30 PM, male visitors are allowed 9:00 AM - 8:00 PM (no female visitors allowed inside rooms), and laundry is scheduled on Tuesdays & Fridays.";
        }
      } else {
        botResponse = "I couldn't find that information in the current PG records.";
      }
    }

    return NextResponse.json({ response: botResponse });
  } catch (error: any) {
    console.error("AI Chat API handler error:", error);
    return NextResponse.json({ error: "Failed to process chat response" }, { status: 500 });
  }
}
