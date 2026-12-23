const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}
});

async function topScores(DB) {
  const result = await DB.prepare(
    'SELECT name, score, created_at FROM leaderboard ORDER BY score DESC, created_at ASC, id ASC LIMIT 50'
  ).all();
  return result.results || [];
}

async function ensureSchema(DB) {
  await DB.prepare(`CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    score INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`).run();
  await DB.prepare('CREATE INDEX IF NOT EXISTS leaderboard_rank ON leaderboard (score DESC, created_at ASC, id ASC)').run();
}

export async function onRequestGet({env}) {
  if (!env.DB) return json({error: 'Leaderboard database is not configured.'}, 503);
  try {
    await ensureSchema(env.DB);
    return json({scores: await topScores(env.DB)});
  } catch (error) {
    return json({error: 'Leaderboard is temporarily unavailable.'}, 500);
  }
}

export async function onRequestPost({request, env}) {
  if (!env.DB) return json({error: 'Leaderboard database is not configured.'}, 503);
  try {
    await ensureSchema(env.DB);
    const body = await request.json();
    const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    const score = Math.floor(Number(body.score));
    if (!name || !Number.isFinite(score) || score < 0 || score > 999999999) {
      return json({error: 'Invalid name or score.'}, 400);
    }
    await env.DB.prepare(
      'INSERT INTO leaderboard (name, score, created_at) VALUES (?, ?, ?)'
    ).bind(name, score, new Date().toISOString()).run();
    await env.DB.prepare(
      `DELETE FROM leaderboard WHERE id NOT IN (
        SELECT id FROM leaderboard ORDER BY score DESC, created_at ASC, id ASC LIMIT 50
      )`
    ).run();
    return json({scores: await topScores(env.DB)}, 201);
  } catch (error) {
    return json({error: 'Score could not be saved.'}, 500);
  }
}
