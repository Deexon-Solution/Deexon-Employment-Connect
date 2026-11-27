"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { seekerSignUpSchema } from "@/schemas/auth";
import { useAuth } from "@/services/auth";
import { Button, Card, Field, Input, PasswordInput } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { roleDashboardHref } from "@/lib/auth-redirect";
import { z } from "zod";
type Values = z.infer<typeof seekerSignUpSchema>;
export default function SignUp() {
  const [role, setRole] = useState<"choice" | "seeker">("choice");
  const [message, setMessage] = useState("");
  const router = useRouter(); const { registerSeeker, user, isLoading } = useAuth();
  useEffect(() => { if (!isLoading && user) router.replace(roleDashboardHref(user.activeRole)); }, [isLoading, router, user]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(seekerSignUpSchema), defaultValues: { terms: false } });
  async function submit(values: Values) {
    try {
      const ok = await registerSeeker(values);
      if (!ok) {
        setMessage("Could not create your account. Try again.");
        return;
      }
      router.push("/verify-email");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create your account. Try again.");
    }
  }
  if (isLoading || user) return <PublicShell><div className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-4"><p className="text-secondary">Restoring your account...</p></div></PublicShell>;
  return <PublicShell><div className="mx-auto grid min-h-[70vh] max-w-lg items-center px-4 py-10 sm:px-6"><Card><p className="mb-2 font-mono text-xs uppercase tracking-[.18em] text-accent-text">Create account</p><h1 className="mb-6 text-3xl">Join Deexon</h1>{role === "choice" ? <div className="grid gap-3"><button className="rounded-xl border border-border p-5 text-left hover:border-accent" onClick={() => setRole("seeker")}><strong className="text-xl">Job Seeker</strong><span className="mt-2 block text-secondary">Find trusted opportunities across Nigeria.</span></button><button className="rounded-xl border border-border p-5 text-left hover:border-accent" onClick={() => router.push("/employer")}><strong className="text-xl">Employer</strong><span className="mt-2 block text-secondary">The employer experience is coming soon.</span></button></div> : <form className="grid gap-4" onSubmit={handleSubmit(submit)}><Field label="Full name" error={errors.fullName?.message}><Input autoComplete="name" {...register("fullName")} /></Field><Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field><Field label="Phone" hint="Use a Nigerian number, for example +2348012345678." error={errors.phone?.message}><Input type="tel" autoComplete="tel" {...register("phone")} /></Field><Field label="Password" error={errors.password?.message}><PasswordInput autoComplete="new-password" {...register("password")} /></Field><Field label="Confirm password" error={errors.confirmPassword?.message}><PasswordInput autoComplete="new-password" {...register("confirmPassword")} /></Field><label className="flex items-start gap-3 text-sm text-secondary"><input type="checkbox" className="mt-1 size-4 accent-accent" {...register("terms")} /> <span>I agree to the <Link className="underline" href="/terms">Terms</Link> and <Link className="underline" href="/privacy">Privacy Policy</Link>.</span></label>{errors.terms && <p className="text-sm text-danger">{errors.terms.message}</p>}{message && <p className="text-sm text-danger" role="alert">{message}</p>}<Button type="submit" loading={isSubmitting}>Create account</Button><button type="button" className="text-sm text-secondary underline" onClick={() => setRole("choice")}>Choose a different role</button></form>}<p className="mt-6 text-sm text-secondary">Already registered? <Link href="/sign-in" className="underline">Sign in</Link></p>{process.env.NODE_ENV === "development" && <p className="mt-4 rounded-lg bg-accent-soft p-3 text-sm text-accent-soft-text">Demo mode: no backend connected. Try seeker@demo.com, both@demo.com, employer@demo.com, or admin@demo.com with Password123!.</p>}</Card></div></PublicShell>;
}
