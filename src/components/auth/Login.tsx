'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/firebase';
import { initiateEmailSignIn, initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function Login() {
  const auth = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const getFirebaseErrorMessage = (error: any): string => {
    if (error instanceof FirebaseError) {
      switch (error.code) {
        case 'auth/invalid-credential':
          return 'Invalid email or password. Please try again.';
        case 'auth/email-already-in-use':
          return 'This email is already registered. Please sign in.';
        case 'auth/weak-password':
          return 'The password is too weak. Please use at least 6 characters.';
        default:
          return error.message;
      }
    }
    return error instanceof Error ? error.message : 'An unexpected error occurred.';
  }

  const handleSignIn = async (values: LoginFormValues) => {
    if (!auth) return;
    setIsSubmitting(true);
    try {
      await initiateEmailSignIn(auth, values.email, values.password);
      // The onAuthStateChanged listener in FirebaseProvider will handle the redirect.
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: getFirebaseErrorMessage(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (values: LoginFormValues) => {
    if (!auth) return;
    setIsSubmitting(true);
    try {
        await initiateEmailSignUp(auth, values.email, values.password);
        // The onAuthStateChanged listener in FirebaseProvider will handle the redirect.
        toast({
            title: 'Account Created',
            description: "You've been signed up successfully! You are now logged in.",
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Sign Up Failed',
            description: getFirebaseErrorMessage(error),
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-full">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account or sign up.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={e => e.preventDefault()} className="grid gap-4">
               <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="m@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button onClick={form.handleSubmit(handleSignIn)} disabled={isSubmitting} className="w-full">
                  Sign In
                </Button>
                <Button onClick={form.handleSubmit(handleSignUp)} disabled={isSubmitting} variant="outline" className="w-full">
                  Sign Up
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
