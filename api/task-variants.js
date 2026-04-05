import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      // Fetch all variants grouped by room_id and slot_index
      const { data, error } = await supabase
        .from('task_variants')
        .select('*')
        .order('room_id', { ascending: true })
        .order('slot_index', { ascending: true });
      if (error) throw error;

      // Group by room_id + slot_index, pick one random variant per slot
      const grouped = {};
      for (const row of data) {
        const key = `${row.room_id}_${row.slot_index}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(row);
      }

      const selected = [];
      for (const key of Object.keys(grouped)) {
        const variants = grouped[key];
        const pick = variants[Math.floor(Math.random() * variants.length)];
        selected.push(pick);
      }

      return res.status(200).json(selected);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
