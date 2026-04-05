import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !user) return res.status(401).json({ error: 'Invalid token' });

  try {
    // ── GET ──────────────────────────────────────────────────────────────
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('game_saves')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) { console.error('[save GET]', error); throw error; }
      console.log('[save GET] user:', user.id, '| found:', !!data);
      return res.status(200).json({ save: data ?? null });
    }

    // ── POST ─────────────────────────────────────────────────────────────
    if (req.method === 'POST') {
      const { save_data, games_played, best_security, total_tasks_done } = req.body;

      // Check if row exists
      const { data: existing } = await supabase
        .from('game_saves')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      let result;
      if (existing?.id) {
        // UPDATE existing row
        result = await supabase
          .from('game_saves')
          .update({
            save_data,
            games_played:     games_played     ?? 0,
            best_security:    best_security    ?? 0,
            total_tasks_done: total_tasks_done ?? 0,
            updated_at:       new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .select()
          .single();
      } else {
        // INSERT new row
        result = await supabase
          .from('game_saves')
          .insert({
            user_id:          user.id,
            save_data,
            games_played:     games_played     ?? 0,
            best_security:    best_security    ?? 0,
            total_tasks_done: total_tasks_done ?? 0,
            updated_at:       new Date().toISOString(),
          })
          .select()
          .single();
      }

      if (result.error) {
        console.error('[save POST]', result.error);
        throw result.error;
      }
      console.log('[save POST] ✓ user:', user.id, '| games:', games_played);
      return res.status(200).json({ save: result.data });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('[save] unhandled:', err);
    return res.status(500).json({ error: err.message });
  }
}
