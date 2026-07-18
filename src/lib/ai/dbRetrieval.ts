export async function retrieveMenu(client: any, message: string): Promise<any[] | null> {
  try {
    const msg = message.toLowerCase();
    const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    const matchedDay = days.find(d => msg.includes(d));

    let query = client.from("food_menu").select("*");
    if (matchedDay) {
      query = query.eq("day", matchedDay);
    }
    const { data, error } = await query;
    if (error) {
      console.error("Supabase retrieveMenu error:", error.message);
      return null;
    }
    return data;
  } catch (e: any) {
    console.error("Failed to retrieve menu:", e.message);
    return null;
  }
}

export async function retrieveRooms(client: any): Promise<any[] | null> {
  try {
    const [roomsRes, occRes] = await Promise.all([
      client.from("rooms").select("*"),
      client.from("room_occupancy").select("*")
    ]);

    if (roomsRes.error) {
      console.error("Supabase retrieveRooms error:", roomsRes.error.message);
      return null;
    }

    const rooms = roomsRes.data;
    const occupancy = occRes.data || [];

    // Map occupancy fields onto the rooms objects
    return rooms.map((r: any) => {
      const occRow = occupancy.find((o: any) => o.room_id === r.id);
      return {
        ...r,
        current_occupancy: occRow ? Number(occRow.current_occupancy) : 0,
        vacancies: occRow ? Number(occRow.vacancies) : Number(r.max_occupancy)
      };
    });
  } catch (e: any) {
    console.error("Failed to retrieve rooms:", e.message);
    return null;
  }
}

export async function retrieveStudents(client: any): Promise<any[] | null> {
  try {
    const { data, error } = await client.from("students").select("*");
    if (error) {
      console.error("Supabase retrieveStudents error:", error.message);
      return null;
    }
    return data;
  } catch (e: any) {
    console.error("Failed to retrieve students:", e.message);
    return null;
  }
}

export async function retrievePayments(client: any): Promise<any[] | null> {
  try {
    const { data, error } = await client.from("payments").select("*");
    if (error) {
      console.error("Supabase retrievePayments error:", error.message);
      return null;
    }
    return data;
  } catch (e: any) {
    console.error("Failed to retrieve payments:", e.message);
    return null;
  }
}
