import { createClient } from 'jsr:@supabase/supabase-js@2';

interface SosRequest {
  contact?: { name?: string; phone?: string; email?: string };
  location?: { latitude: number; longitude: number } | null;
  source?: string;
}

const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

/** Authenticates a SOS request, records it under RLS, and forwards it to a configured notification webhook. */
Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);
  const authorization = request.headers.get('Authorization');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const webhookUrl = Deno.env.get('SOS_NOTIFICATION_WEBHOOK_URL');
  if (!authorization || !supabaseUrl || !anonKey) return jsonResponse({ error: 'SOS service is not configured.' }, 503);

  let payload: SosRequest;
  try { payload = await request.json() as SosRequest; } catch { return jsonResponse({ error: 'Invalid request body.' }, 400); }
  const contactName = payload.contact?.name?.trim();
  const contactPhone = payload.contact?.phone?.trim();
  if (!contactName || !contactPhone) return jsonResponse({ error: 'An emergency contact name and phone number are required.' }, 400);

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return jsonResponse({ error: 'Sign in is required to send an SOS.' }, 401);
  const latitude = payload.location?.latitude ?? null;
  const longitude = payload.location?.longitude ?? null;
  const { error: insertError } = await supabase.from('sos_events').insert({
    user_id: user.id,
    contact_name: contactName,
    contact_phone: contactPhone,
    contact_email: payload.contact?.email?.trim() || null,
    latitude,
    longitude,
    source: payload.source === 'manual' ? 'manual' : 'fall-detection',
  });
  if (insertError) return jsonResponse({ error: 'Unable to record the SOS event.' }, 500);
  if (!webhookUrl) return jsonResponse({ error: 'SOS recorded, but no notification provider is configured.' }, 503);

  const webhookResponse = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contact: { name: contactName, phone: contactPhone, email: payload.contact?.email ?? null }, location: { latitude, longitude }, userId: user.id, occurredAt: new Date().toISOString() }),
  });
  if (!webhookResponse.ok) return jsonResponse({ error: 'SOS recorded, but the notification provider did not accept it.' }, 502);
  return jsonResponse({ ok: true }, 200);
});

/** Builds a JSON response with the edge function's CORS headers. */
function jsonResponse(body: Record<string, string | boolean>, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
