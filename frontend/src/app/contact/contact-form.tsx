"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button, Field, Input, Select, Textarea, Toast } from "@/components/ui";
import { sendContactMessage } from "@/services/contact";

const schema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email address"),
  topic: z.enum(["job-seeker-help", "employer-help", "report", "privacy-request", "other"]),
  message: z.string().min(10, "Your message is too short"),
});

type FormValues = z.infer<typeof schema>;

const TOPICS: Array<{ value: FormValues["topic"]; label: string }> = [
  { value: "job-seeker-help", label: "Job seeker help" },
  { value: "employer-help", label: "Employer help" },
  { value: "report", label: "Report a listing" },
  { value: "privacy-request", label: "Privacy request" },
  { value: "other", label: "Other" },
];

export default function ContactForm() {
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "other", message: "" },
  });

  const dismiss = () => setStatus(null);

  async function onSubmit(values: FormValues) {
    try {
      await sendContactMessage(values);
      form.reset();
      setStatus({ kind: "success", message: "Thanks. We'll reply by email." });
    } catch {
      setStatus({
        kind: "error",
        message: "Could not send your message. Try again later.",
      });
    }
  }

  return (
    <form className="mt-[60px] grid gap-5" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Name" error={form.formState.errors.name?.message}>
        <Input {...form.register("name")} placeholder="Your name" />
      </Field>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" {...form.register("email")} placeholder="you@example.com" />
      </Field>
      <Field label="Topic">
        <Select {...form.register("topic")}>
          <option value="">Choose a topic</option>
          {TOPICS.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Message" error={form.formState.errors.message?.message}>
        <Textarea {...form.register("message")} placeholder="What can we help you with?" />
      </Field>
      <p className="mt-3 text-[13px] text-muted">
        In development mode this is a mock submission and no email is sent.
      </p>
      <Button className="mt-3" variant="primary" type="submit">
        SEND MESSAGE
      </Button>
      <Toast message={status?.message ?? undefined} onDismiss={dismiss} />
    </form>
  );
}
