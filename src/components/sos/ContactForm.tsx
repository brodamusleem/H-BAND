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

const contactSchema = z.object({ name: z.string().trim().min(1, 'Enter a contact name.'), phone: z.string().trim().min(5, 'Enter a phone number.'), email: z.union([z.literal(''), z.string().email('Enter a valid email address.')]) });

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
    void supabase.from('profiles').select('emergency_contact_name, emergency_contact_phone, emergency_contact_email').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (!active || !data?.emergency_contact_name) return;
      updateEmergencyContact({ name: data.emergency_contact_name, phone: data.emergency_contact_phone ?? '', email: data.emergency_contact_email ?? '' });
    });
    return () => { active = false; };
  }, [user?.id, updateEmergencyContact]);

  /** Validates and stores the contact details without sending them outside this device. */
  async function saveContact(values: EmergencyContact): Promise<void> {
    const result = contactSchema.safeParse(values);
    if (!result.success) {
      const issue = result.error.issues[0];
      if (issue?.path[0] === 'name' || issue?.path[0] === 'phone' || issue?.path[0] === 'email') form.setError(issue.path[0], { message: issue.message });
      return;
    }
    updateEmergencyContact(result.data);
    if (supabase && isSupabaseConfigured && user) {
      try {
        const { error } = await supabase.from('profiles').upsert({ user_id: user.id, emergency_contact_name: result.data.name, emergency_contact_phone: result.data.phone, emergency_contact_email: result.data.email || null }, { onConflict: 'user_id' });
        if (error) { toast.warning('Saved on this device', { description: 'Account sync is temporarily unavailable.' }); return; }
      } catch { toast.warning('Saved on this device', { description: 'Account sync is temporarily unavailable.' }); return; }
    }
    toast.success('Emergency contact saved');
  }

  return <Form {...form}><form className="contact-form" onSubmit={form.handleSubmit(saveContact)}>
    <FormField control={form.control} name="name" render={({ field, fieldState }) => <FormItem><FormLabel>Contact name</FormLabel><FormControl><Input autoComplete="name" placeholder="Name" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormField control={form.control} name="phone" render={({ field, fieldState }) => <FormItem><FormLabel>Phone number</FormLabel><FormControl><Input type="tel" autoComplete="tel" placeholder="+1 555 123 4567" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormField control={form.control} name="email" render={({ field, fieldState }) => <FormItem><FormLabel>Email <span className="optional-label">Optional</span></FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="contact@example.com" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
    <FormDescription>The contact is saved on this device. SOS messages are only sent when Supabase and a notification provider are configured.</FormDescription>
    <Button type="submit">Save emergency contact</Button>
  </form></Form>;
}
