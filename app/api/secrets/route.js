import { NextResponse } from 'next/server';
import { supabase }     from '@/lib/supabase';

// ── GET /api/secrets ─────────────────────────────────────
// Returns up to 30 active (non-burned) secrets, random order
export async function GET() {
  if (!supabase) {
    return NextResponse.json(MOCK_SECRETS);
  }

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('secrets')
    .select('id, content, burn_after, burn_at, me_too_count, created_at')
    .or(`burn_at.is.null,burn_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(60);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Shuffle so feed feels random on each load
  const shuffled = data.sort(() => Math.random() - 0.5).slice(0, 30);
  return NextResponse.json(shuffled);
}

// ── POST /api/secrets ────────────────────────────────────
// Creates a new secret
export async function POST(request) {
  const { content, burn_after = 'never' } = await request.json();

  if (!content?.trim())             return NextResponse.json({ error: 'Content required' },      { status: 400 });
  if (content.trim().length > 500)  return NextResponse.json({ error: 'Too long (max 500)' },   { status: 400 });
  if (!['never','24h','7d'].includes(burn_after))
                                    return NextResponse.json({ error: 'Invalid burn_after' },    { status: 400 });

  const burn_at = burn_after === '24h' ? new Date(Date.now() + 86400000).toISOString()
                : burn_after === '7d'  ? new Date(Date.now() + 604800000).toISOString()
                : null;

  if (!supabase) {
    return NextResponse.json({ id: crypto.randomUUID(), content: content.trim(), burn_after, burn_at, me_too_count: 0, created_at: new Date().toISOString() });
  }

  const { data, error } = await supabase
    .from('secrets')
    .insert({ content: content.trim(), burn_after, burn_at })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

// ── Mock data (shown when Supabase is not configured) ────
const MOCK_SECRETS = [
  { id: '1', content: "I told my boss I had a dentist appointment. I was at the park, feeding ducks for three hours.", burn_after: 'never', burn_at: null, me_too_count: 47, created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: '2', content: "I still sleep with a stuffed animal I've had since I was 4. I'm 34.", burn_after: '7d',   burn_at: new Date(Date.now() + 86400000 * 5).toISOString(), me_too_count: 312, created_at: new Date(Date.now() - 3600000 * 6).toISOString() },
  { id: '3', content: "I pretend to be asleep when my partner comes to bed so I don't have to talk.", burn_after: 'never', burn_at: null, me_too_count: 891, created_at: new Date(Date.now() - 3600000 * 12).toISOString() },
  { id: '4', content: "I got promoted over someone far more qualified than me. I think about it every single day.", burn_after: '24h', burn_at: new Date(Date.now() + 3600000 * 18).toISOString(), me_too_count: 23, created_at: new Date(Date.now() - 3600000 * 1).toISOString() },
  { id: '5', content: "I haven't spoken to my father in 8 years and I don't miss him. I feel guilty about not feeling guilty.", burn_after: 'never', burn_at: null, me_too_count: 156, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '6', content: "I googled my own name this week hoping something impressive would come up. Nothing did.", burn_after: '7d', burn_at: new Date(Date.now() + 86400000 * 3).toISOString(), me_too_count: 204, created_at: new Date(Date.now() - 3600000 * 4).toISOString() },
  { id: '7', content: "I cried watching a dog food commercial last Tuesday. It wasn't even a sad one.", burn_after: 'never', burn_at: null, me_too_count: 78, created_at: new Date(Date.now() - 3600000 * 8).toISOString() },
  { id: '8', content: "I've been saying 'we should catch up soon' to the same friend for three years and I hope they never take me up on it.", burn_after: '24h', burn_at: new Date(Date.now() + 3600000 * 6).toISOString(), me_too_count: 531, created_at: new Date(Date.now() - 3600000 * 20).toISOString() },
];
