const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*NEXT_PUBLIC_([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
  if (match) {
    env[match[1]] = match[2].trim();
  }
});

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

async function run() {
  // 1. Get first active room from room_occupancy view
  const { data: rooms, error: roomError } = await supabase.from('rooms').select('*').limit(5);
  console.log('Sample rooms:', rooms);
  if (roomError || !rooms || rooms.length === 0) {
    console.error('No rooms found:', roomError);
    process.exit(1);
  }

  const room = rooms[0];
  console.log('Attempting to add student to Room:', room.room_number, 'ID:', room.id);

  const cleanPhone = '+919876543210';
  const cleanGuardianPhone = '+919876543211';

  // 2. Insert student
  const { data: student, error: studentError } = await supabase
    .from("students")
    .insert({
      name: 'Test Student Auto',
      phone_no: cleanPhone,
      email: 'test_auto@gmail.com',
      guardian_name: 'Suresh Auto',
      guardian_number: cleanGuardianPhone,
      status: 'active',
      joining_date: '2026-06-29'
    })
    .select()
    .single();

  if (studentError) {
    console.error('Student insert failed:', studentError);
    process.exit(1);
  }

  console.log('Student created:', student);

  // 3. Assign room
  const { data: assignResult, error: assignError } = await supabase.rpc("transfer_student_room", {
    p_student_id: student.id,
    p_new_room_id: room.id,
    p_transfer_date: student.joining_date,
    p_reason: "check_in"
  });

  console.log('transfer_student_room RPC result:', { assignResult, assignError });

  // Cleanup: delete student so we don't pollute the DB
  const { error: deleteError } = await supabase.from('students').delete().eq('id', student.id);
  console.log('Student cleaned up:', deleteError ? deleteError.message : 'OK');

  process.exit(0);
}
run();
