import { NextResponse } from 'next/server';
import { supabase }     from '@/lib/supabase';

// POST /api/secrets/[id]/metoo — increment me_too_count
export async function POST(request, { params }) {
  const { id } = params;

  if (!supabase) {
    return NextResponse.json({ me_too_count: Math.floor(Math.random() * 100) + 1 });
  }

  // Fetch current count then increment (Supabase free tier has no rpc increment by default)
  const { data: secret, error: fetchError } = await supabase
    .from('secrets')
    .select('me_too_count')
    .eq('id', id)
    .single();

  if (fetchError) return NextResponse.json({ error: fetchError.message }, { status: 404 });

  const { data, error } = await supabase
    .from('secrets')
    .update({ me_too_count: secret.me_too_count + 1 })
    .eq('id', id)
    .select('me_too_count')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ me_too_count: data.me_too_count });
}
