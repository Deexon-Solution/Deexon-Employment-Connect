import { supportEmail, supportPhone } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";
import ContactForm from "./contact-form";

export const metadata = pageMetadata(
  "Contact us — DX Connect",
  "Get in touch with DX Connect support about job seeker help, employer help, reports, or privacy requests.",
);

export default function Contact() {
  const email = supportEmail || (process.env.NODE_ENV === "development" ? "[support email]" : "");
  const phone = supportPhone || (process.env.NODE_ENV === "development" ? "[support phone]" : "");

  return (
    <PublicShell>
      <div className="container-page flex flex-col gap-[22px] py-16 sm:py-24 max-w-[42em]">
        <p className="label-caps text-accent-text">CONTACT</p>
        <h1 className="m-0 font-display text-[48px] leading-[1.02] sm:text-[56px]">Contact us</h1>
        <p className="mt-5 text-[15px] leading-[1.7] text-secondary">
          Get in touch about a job, an application, your account, or a privacy request.
        </p>
        {email && <p className="mt-3 text-[15px] text-secondary">Email {email}.</p>}
        {phone && <p className="mt-3 text-[15px] text-secondary">Call {phone}.</p>}
        <p className="mt-3 text-[15px] text-secondary">Lagos, Nigeria</p>
        <ContactForm />
      </div>
    </PublicShell>
  );
}
