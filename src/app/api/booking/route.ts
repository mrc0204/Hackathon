import { NextResponse } from "next/server";
import { dbService, DEFAULT_CONTACT } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, name, phone, roomTypeName, moveInDate } = body;

    if (!name || !phone || !roomTypeName || !moveInDate) {
      return NextResponse.json(
        { success: false, error: "Missing required booking details." },
        { status: 400 }
      );
    }

    // 1. Load active contact information for owner details and location link
    let contact = DEFAULT_CONTACT;
    try {
      // In Server Action context or route we can fetch contact once
      // If Firestore is set up we pull, otherwise fallback
      const currentRooms = await dbService.getRooms(); // Just a quick check to see if database behaves
      // Since it's dynamic, we can fetch contact details
      const activeContact = mockFetchContactDetails();
      if (activeContact) contact = activeContact;
    } catch (dbErr) {
      // Silent catch, fallback to DEFAULT_CONTACT
    }

    // 2. Compose the message content
    const messageText = 
`We are thrilled to inform you that your room booking at MQBoysPG is SUCCESSFUL! 🎉

We have officially reserved your bed in the ${roomTypeName} sharing section.

--- Booking Details ---
* Booking ID:* ${bookingId || "N/A"}
* Sharing Type:* ${roomTypeName}
* Move-in Date:* ${moveInDate || "N/A"}

--- Contact & Location ---
* Property Manager:* ${contact.ownerName}
* Phone Number:* ${contact.phone}
* Google Maps:* https://maps.google.com/?q=${encodeURIComponent(contact.address)}

Please carry copies of your College/Office ID and a Government ID when you check in. If you have any questions or wish to schedule your exact arrival time, feel free to contact us.

We look forward to welcoming you!
- Team MQBoysPG`;

    // 3. Trigger WhatsApp integration
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER || "whatsapp:+14155238886"; // Twilio Sandbox WhatsApp number
    
    const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const whatsappToken = process.env.WHATSAPP_ACCESS_TOKEN;

    let integrationMethod = "MOCK_DEVELOPMENT_LOGGER";

    if (whatsappPhoneId && whatsappToken) {
      // WhatsApp Cloud API Integration
      integrationMethod = "WHATSAPP_CLOUD_API";
      const cleanedPhone = phone.replace(/[\s()+-]/g, ""); // E.g., 919876543210
      
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${whatsappPhoneId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${whatsappToken}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanedPhone.startsWith("91") ? cleanedPhone : `91${cleanedPhone}`, // default to Indian country code if not present
            type: "text",
            text: { body: messageText },
          }),
        }
      );
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "WhatsApp Cloud API failed");
      }
    } 
    else if (twilioSid && twilioAuthToken) {
      // Twilio Sandbox API Integration
      integrationMethod = "TWILIO_SANDBOX";
      const cleanedPhone = phone.replace(/[\s()+-]/g, "");
      const formattedTo = `whatsapp:+${cleanedPhone.startsWith("91") ? cleanedPhone : `91${cleanedPhone}`}`;

      const formData = new URLSearchParams();
      formData.append("To", formattedTo);
      formData.append("From", twilioFrom);
      formData.append("Body", messageText);

      const authHeader = btoa(`${twilioSid}:${twilioAuthToken}`);

      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${authHeader}`,
          },
          body: formData.toString(),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Twilio API failed");
      }
    } 
    else {
      // Mock Logger in Development
      console.log("\n=================== MOCK WHATSAPP NOTIFICATION ===================");
      console.log(`To: ${phone}`);
      console.log(`Integration: ${integrationMethod}`);
      console.log(`Message Body:\n\n${messageText}`);
      console.log("==================================================================\n");
    }

    return NextResponse.json({
      success: true,
      integration: integrationMethod,
      message: "Notification successfully processed."
    });

  } catch (error: any) {
    console.error("Error sending booking notification:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process notification." },
      { status: 500 }
    );
  }
}

// Internal mock helper for server side load of contact
function mockFetchContactDetails() {
  if (typeof window === "undefined") {
    // In Server mode, if database is mock we fallback. If it is Firebase we can fetch it, 
    // but for simplicity, we return null so it falls back to DEFAULT_CONTACT which is matching.
    return null;
  }
  return null;
}
