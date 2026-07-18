const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");

// Read .env.local manually
const envFile = fs.readFileSync(".env.local", "utf8");
const env = {};
envFile.split("\n").forEach(line => {
  const [k, ...v] = line.split("=");
  if (k && !k.startsWith("#")) env[k.trim()] = v.join("=").trim().replace(/^"|"$/g, "");
});

const SUPABASE_URL = env["NEXT_PUBLIC_SUPABASE_URL"];
const SUPABASE_ANON_KEY = env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];


if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("❌ Missing SUPABASE env vars");
  process.exit(1);
}

const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TABLES = [
  "students",
  "rooms",
  "payments",
  "room_occupancy",
  "food_menu",
  "student_room_history",
  "current_students_with_room",
];

async function main() {
  console.log("🔍 Testing Supabase tables that the copilot queries...\n");
  console.log(`URL: ${SUPABASE_URL}\n`);

  for (const table of TABLES) {
    try {
      const { data, error, count } = await client
        .from(table)
        .select("*", { count: "exact" })
        .limit(3);

      if (error) {
        console.log(`❌ [${table}] ERROR: ${error.message} (code: ${error.code})`);
      } else {
        const rowCount = count ?? data?.length ?? 0;
        const status = rowCount > 0 ? "✅" : "⚠️ ";
        console.log(`${status} [${table}] rows: ${rowCount}${rowCount === 0 ? " ← EMPTY / RLS BLOCKING" : ""}`);
        if (data?.length > 0) {
          console.log(`   Sample keys: ${Object.keys(data[0]).join(", ")}`);
        }
      }
    } catch (e) {
      console.log(`❌ [${table}] EXCEPTION: ${e.message}`);
    }
  }

  console.log("\n📋 Summary:");
  console.log("  - ✅ = table exists and has data (copilot can use it)");
  console.log("  - ⚠️  = table exists but empty OR RLS is blocking access");
  console.log("  - ❌ = table doesn't exist or throws an error");
  console.log("\nIf ALL tables show ⚠️  or ❌, the copilot has no data to answer from.");
  console.log("Fix: Seed the Supabase tables via the Supabase dashboard.\n");
}

main();
