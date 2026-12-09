import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import { useSettingsStore } from '../../lib/settings-store';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { EmergencyContact } from '../../types/settings';
import { Button } from '../ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';

const contactSchema = z.object({ name: z.string().trim().min(1, 'Enter a contact name.'), phone: z.string().trim().regex(/^\+[1-9]\d{7,14}$/, 'Use an international number, for example +2348012345678.'), relationship: z.string().trim().min(1, 'Enter the contact relationship.') });

/** Edits and validates the locally stored emergency contact used by SOS. */
export function ContactForm() {
  const { user } = useAuth();
  const contact = useSettingsStore((state) => state.emergencyContact);
  const updateEmergencyContact = useSettingsStore((state) => state.updateEmergencyContact);
  const form = useForm<EmergencyContact>({ defaultValues: contact });

  useEffect(() => { form.reset(contact); }, [contact, form]);

  useEffect(() => {
    if (!user || !supabase || !isSupabaseConfigured) return;
    let active = true;
    void supabase.from('emergency_contacts').select('id, name, phone, relationship').eq('user_id', user.id).order('priority').limit(1).maybeSingle().then(({ data }) => {
      if (!active || !data?.name) return;
      updateEmergencyContact({ name: data.name, phone: data.phone, relationship: data.relationship });
    });
    return () => { active = false; };
  }, [user?.id, updateEmergencyContact]);

  /** Validates and stores the contact details without sending them outside this device. */
  async function saveContact(values: EmergencyContact): Promise<void> {
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const issue = result.error.issues[0];
        if (issue?.path[0] === 'name' || issue?.path[0] === 'phone' || issue?.path[0] === 'relationship') form.setError(issue.path[0], { message: issue.message });
      return;
    }
    updateEmergencyContact(result.data);
    if (supabase && isSupabaseConfigured && user) {
      try {
        const { data: existing, error: lookupError } = await supabase.from('emergency_contacts').select('id').eq('user_id', user.id).order('priority').limit(1).maybeSingle();
        if (lookupError) throw lookupError;
        const { error } = existing
          ? await supabase.from('emergency_contacts').update({ name: result.data.name, phone: result.data.phone, relationship: result.data.relationship }).eq('id', existing.id)
          : await supabase.from('emergency_contacts').insert({ user_id: user.id, ...result.data, priority: 1 });
        if (error) { toast.warning('Saved on this device', { description: 'Account sync is temporarily unavailable.' }); return; }
      } catch { toast.warning('Saved on this device', { description: 'Account sync is temporarily unavailable.' }); return; }
    }
    toast.success('Emergency contact saved');
  }

  return <Form {...form}><form className="contact-form" onSubmit={form.handleSubmit(saveContact)}>
    <FormField control={form.control} name="name" render={({ field, fieldState }) => <FormItem><FormLabel>Contact name</FormLabel><FormControl><Input autoComplete="name" placeholder="Name" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormField control={form.control} name="phone" render={({ field, fieldState }) => <FormItem><FormLabel>Phone number</FormLabel><FormControl><Input type="tel" autoComplete="tel" placeholder="+1 555 123 4567" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormField control={form.control} name="relationship" render={({ field, fieldState }) => <FormItem><FormLabel>Relationship</FormLabel><FormControl><Input placeholder="Family, friend, caregiver…" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormDescription>The contact is saved on this device. SOS messages are only sent when Supabase and a notification provider are configured.</FormDescription>
    <Button type="submit">Save emergency contact</Button>
  </form></Form>;
}
