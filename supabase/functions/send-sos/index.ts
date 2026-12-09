import { createClient } from 'jsr:@supabase/supabase-js@2';

interface SosRequest {
  contact?: { name?: string; phone?: string; email?: string };
  location?: { latitude: number; longitude: number } | null;
  source?: 'fall' | 'manual' | 'fall-detection';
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
  if (!webhookUrl) {
    await recordSos(supabase, user.id, payload.source === 'manual' ? 'manual' : 'fall', 'failed', 0, latitude, longitude);
    return jsonResponse({ error: 'No notification provider is configured.' }, 503);
  }

  const webhookResponse = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contact: { name: contactName, phone: contactPhone, email: payload.contact?.email ?? null }, location: { latitude, longitude }, userId: user.id, occurredAt: new Date().toISOString() }),
  });
  if (!webhookResponse.ok) {
    await recordSos(supabase, user.id, payload.source === 'manual' ? 'manual' : 'fall', 'failed', 0, latitude, longitude);
    return jsonResponse({ error: 'The notification provider did not accept the SOS.' }, 502);
  }
  let contactsNotified = 0;
  try {
    const result = await webhookResponse.json() as { contacts_notified?: number };
    contactsNotified = Number.isInteger(result.contacts_notified) && result.contacts_notified! > 0 ? result.contacts_notified! : 0;
  } catch { contactsNotified = 0; }
  const outcome = contactsNotified > 0 ? 'sent' : 'failed';
  const { error: recordError } = await recordSos(supabase, user.id, payload.source === 'manual' ? 'manual' : 'fall', outcome, contactsNotified, latitude, longitude);
  if (recordError) return jsonResponse({ error: 'Unable to record the SOS result.' }, 500);
  if (contactsNotified === 0) return jsonResponse({ error: 'The provider did not confirm delivery to a contact.', contacts_notified: 0 }, 502);
  return jsonResponse({ ok: true, contacts_notified: contactsNotified }, 200);
});

/** Records the final SOS outcome and the number of contacts confirmed as notified. */
async function recordSos(client: ReturnType<typeof createClient>, userId: string, trigger: 'fall' | 'manual', outcome: 'sent' | 'failed', contactsNotified: number, lat: number | null, lng: number | null) {
  return await client.from('sos_events').insert({ user_id: userId, trigger, outcome, contacts_notified: contactsNotified, lat, lng });
}

/** Builds a JSON response with the edge function's CORS headers. */
function jsonResponse(body: Record<string, string | boolean>, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
