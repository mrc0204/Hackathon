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

async function check() {
  const { data, error } = await supabase.rpc('get_func_def', { func_name: 'transfer_student_room' });
  // Wait, is there get_func_def? If not, we can query it using a SQL execution if we have an RPC that runs sql.
  // Let's try running a direct query via supabase.rpc or a select from pg_proc.
  // Wait, does the API allow select from pg_proc? No, usually public schema only.
  // Let's try selecting pg_proc:
  const { data: d, error: e } = await supabase.from('pg_proc').select('*');
  console.log('Select pg_proc result:', { d, e });
  process.exit(0);
}
check();
