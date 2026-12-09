"use client";

import { EmployerSignUpForm } from "./employer-sign-up-form";
import { SeekerSignUpForm } from "./seeker-sign-up-form";

export function SignUpForm({ role }: { role: "seeker" | "employer" }) {
  return role === "employer" ? <EmployerSignUpForm /> : <SeekerSignUpForm />;
}
