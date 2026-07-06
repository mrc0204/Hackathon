import { NextResponse } from "next/server";
import { DEFAULT_CONTACT } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, name, phone, roomTypeName, moveInDate } = body;

    if (!name || !phone || !roomTypeName) {
      return NextResponse.json(
        { success: false, error: "Missing required details to send confirmation." },
        { status: 400 }
      );
    }

    const contact = DEFAULT_CONTACT; // Fallback to DEFAULT_CONTACT which matches db config

    // 2. Compose the message content
    const messageText = 
`Hello ${name},

We are thrilled to inform you that your room booking at MQBoysPG is SUCCESSFUL! 🎉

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
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER || "whatsapp:+14155238886";
    
    const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const whatsappToken = process.env.WHATSAPP_ACCESS_TOKEN;

    let integrationMethod = "MOCK_DEVELOPMENT_LOGGER";

    if (whatsappPhoneId && whatsappToken) {
      // WhatsApp Cloud API Integration
      integrationMethod = "WHATSAPP_CLOUD_API";
      const cleanedPhone = phone.replace(/[\s()+-]/g, "");
      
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
            to: cleanedPhone.startsWith("91") ? cleanedPhone : `91${cleanedPhone}`,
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
      console.log("\n=================== WHATSAPP BOOKING SUCCESSFUL ===================");
      console.log(`To: ${phone}`);
      console.log(`Integration: ${integrationMethod}`);
      console.log(`Message Body:\n\n${messageText}`);
      console.log("==================================================================\n");
    }

    return NextResponse.json({
      success: true,
      integration: integrationMethod,
      message: "Booking confirmation notification successfully processed."
    });

  } catch (error: any) {
    console.error("Error sending booking confirmation:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process notification." },
      { status: 500 }
    );
  }
}
