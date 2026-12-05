import { HeartPulse } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../components/ui/form';
import { Input } from '../components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

const registerSchema = z.object({ email: z.string().email('Enter a valid email address.'), password: z.string().min(8, 'Use at least 8 characters.'), confirmPassword: z.string() }).refine((values) => values.password === values.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });
interface RegisterValues { email: string; password: string; confirmPassword: string }

/** Creates an H-Band account through Supabase Auth. */
export function Register() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<RegisterValues>({ defaultValues: { email: '', password: '', confirmPassword: '' } });

  /** Validates account details and starts the registration flow. */
  async function submit(values: RegisterValues): Promise<void> {
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === 'email' || field === 'password' || field === 'confirmPassword') form.setError(field, { message: issue.message });
      });
      return;
    }
    const message = await auth.signUp(parsed.data.email, parsed.data.password);
    if (message) { setError(message); return; }
    toast.success('Account created', { description: 'Check your inbox if email confirmation is enabled.' });
    navigate('/onboarding');
  }

  return <main className="auth-page"><Link to="/" className="auth-brand"><span className="brand-icon"><HeartPulse size={18} /></span>H-Band</Link><Card className="auth-card"><CardHeader><span className="auth-icon"><HeartPulse size={21} /></span><CardTitle>Create your account</CardTitle><CardDescription>Keep your readings together and private.</CardDescription></CardHeader><CardContent>
    {!auth.configured && <Alert variant="warning" className="auth-config-alert"><AlertTitle>Supabase setup needed</AlertTitle><AlertDescription>Add Supabase environment settings to enable registration.</AlertDescription></Alert>}
    {error && <Alert variant="destructive" className="auth-config-alert"><AlertTitle>Registration failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    <Form {...form}><form className="auth-form" onSubmit={form.handleSubmit(submit)}>
      <FormField control={form.control} name="email" render={({ field, fieldState }) => <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
      <FormField control={form.control} name="password" render={({ field, fieldState }) => <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" autoComplete="new-password" placeholder="At least 8 characters" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
      <FormField control={form.control} name="confirmPassword" render={({ field, fieldState }) => <FormItem><FormLabel>Confirm password</FormLabel><FormControl><Input type="password" autoComplete="new-password" placeholder="Repeat password" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
      <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Creating account…' : 'Create account'}</Button>
    </form></Form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
  </CardContent></Card><p className="auth-footnote">Your health data belongs to you.</p></main>;
}
