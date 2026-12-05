import { HeartPulse, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../components/ui/form';
import { Input } from '../components/ui/input';

const loginSchema = z.object({ email: z.string().email('Enter a valid email address.'), password: z.string().min(6, 'Password must be at least 6 characters.') });
interface LoginValues { email: string; password: string }

/** Renders the Supabase sign-in form and routes a successful login to the dashboard. */
export function Login() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginValues>({ defaultValues: { email: '', password: '' } });

  /** Validates credentials and reports authentication feedback without exposing server details. */
  async function submit(values: LoginValues): Promise<void> {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === 'email' || field === 'password') form.setError(field, { message: issue.message });
      });
      return;
    }
    const message = await auth.signIn(parsed.data.email, parsed.data.password);
    if (message) { setError(message); return; }
    toast.success('Welcome back');
    navigate('/');
  }

  return <AuthLayout><Card className="auth-card"><CardHeader><span className="auth-icon"><HeartPulse size={21} /></span><CardTitle>Welcome back</CardTitle><CardDescription>Sign in to your H-Band account.</CardDescription></CardHeader><CardContent>
    {!auth.configured && <Alert variant="warning" className="auth-config-alert"><LockKeyhole size={16} /><div><AlertTitle>Supabase setup needed</AlertTitle><AlertDescription>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local to enable account access.</AlertDescription></div></Alert>}
    {error && <Alert variant="destructive" className="auth-config-alert"><AlertTitle>Sign in failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
    <Form {...form}><form className="auth-form" onSubmit={form.handleSubmit(submit)}>
      <FormField control={form.control} name="email" render={({ field, fieldState }) => <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
      <FormField control={form.control} name="password" render={({ field, fieldState }) => <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" autoComplete="current-password" placeholder="Your password" aria-invalid={fieldState.invalid} {...field} /></FormControl>{fieldState.error && <FormMessage>{fieldState.error.message}</FormMessage>}</FormItem>} />
      <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}</Button>
    </form></Form>
    <p className="auth-switch">New to H-Band? <Link to="/register">Create an account</Link></p>
  </CardContent></Card></AuthLayout>;
}

/** Centers account forms on a calm background and provides a return path to the health dashboard. */
function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="auth-page"><Link to="/" className="auth-brand"><span className="brand-icon"><HeartPulse size={18} /></span>H-Band</Link>{children}<p className="auth-footnote">Your health data belongs to you.</p></main>;
}
