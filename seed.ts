import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function seed() {
  const sql = fs.readFileSync('supabase/schema.sql', 'utf-8');
  
  // Extract the signs insertion block
  const signsMatch = sql.match(/INSERT INTO signs.*?\n(.*?);/s);
  if (signsMatch) {
    const valuesString = signsMatch[1];
    // Split by lines that look like (1, '第一签',...)
    const lines = valuesString.split(/\),\s*\n/);
    
    const signsData = [];
    for (let line of lines) {
      line = line.trim();
      if (line.startsWith('(')) line = line.slice(1);
      if (line.endsWith(')')) line = line.slice(0, -1);
      
      // Parse the CSV-like string, considering quotes
      const regex = /'((?:''|[^'])*)'|(\d+)/g;
      const values = [];
      let match;
      while ((match = regex.exec(line)) !== null) {
        if (match[1] !== undefined) {
          values.push(match[1].replace(/''/g, "'"));
        } else if (match[2] !== undefined) {
          values.push(parseInt(match[2], 10));
        }
      }
      
      if (values.length >= 11) {
        signsData.push({
          number: values[0],
          title: values[1],
          title_cn: values[2],
          grade: values[3],
          fortune: values[4],
          subtitle: values[5],
          poem_line1: values[6],
          poem_line2: values[7],
          poem_line3: values[8],
          poem_line4: values[9],
          interpretation: values[10]
        });
      }
    }
    
    console.log(`Pushed ${signsData.length} signs.`);
    const { error } = await supabase.from('signs').upsert(signsData, { onConflict: 'number' });
    if (error) console.error('Error inserting signs:', error);
    else console.log('Successfully seeded signs');
  }
}
seed();
