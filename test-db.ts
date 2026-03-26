import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
async function test() {
  const { data, count, error } = await supabase.from('signs').select('*', { count: 'exact', head: true });
  console.log('Error:', error);
  console.log('Count:', count);
}
test();
