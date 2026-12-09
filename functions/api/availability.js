// Cloudflare Pages Function: GET /api/availability?property=estate|residence
// Reads the Airbnb calendar export (iCal) and returns booked date ranges.
// Set these in Cloudflare Pages > Settings > Variables:
//   ICAL_ESTATE     = Airbnb iCal export link for The Aura Estate
//   ICAL_RESIDENCE  = Airbnb iCal export link for The Aura Residence

const VARS = { estate: 'ICAL_ESTATE', residence: 'ICAL_RESIDENCE' };

function toIso(v) {
  const m = v.match(/(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function parseIcal(text) {
  const out = [];
  const events = text.split('BEGIN:VEVENT').slice(1);
  for (const ev of events) {
    const s = ev.match(/DTSTART[^:]*:(\S+)/);
    const e = ev.match(/DTEND[^:]*:(\S+)/);
    const start = s && toIso(s[1]);
    const end = e && toIso(e[1]);
    if (start && end) out.push({ start, end });
  }
  return out;
}

export async function onRequestGet({ request, env }) {
  const property = new URL(request.url).searchParams.get('property');
  const varName = VARS[property];
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=900' };
  if (!varName) return new Response(JSON.stringify({ error: 'unknown property' }), { status: 400, headers });

  const url = env[varName];
  if (!url) return new Response(JSON.stringify({ live: false, booked: [] }), { headers });

  try {
    const r = await fetch(url, { cf: { cacheTtl: 900, cacheEverything: true } });
    if (!r.ok) throw new Error('ical ' + r.status);
    const booked = parseIcal(await r.text());
    return new Response(JSON.stringify({ live: true, booked }), { headers });
  } catch (err) {
    return new Response(JSON.stringify({ live: false, booked: [], error: String(err) }), { headers });
  }
}
