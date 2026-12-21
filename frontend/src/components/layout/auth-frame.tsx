import type { ReactNode } from "react";
import Image from "next/image";

/** Renders sign-in style pages: the form on the left, a rounded photo with a promise on the right. */
export function AuthFrame({
  children,
}: {
  /** The form or message to show. */ children: ReactNode;
}) {
  return (
    <div className="container-page grid min-h-[72vh] items-center gap-10 py-10 lg:grid-cols-2 lg:py-14">
      <div className="mx-auto w-full max-w-[440px]">{children}</div>
      <div className="relative hidden h-[620px] overflow-hidden rounded-[36px] bg-surface-sunken lg:block">
        <Image
          src="/images/landing/hero-main.webp"
          alt="Two colleagues in Lagos looking at a laptop together"
          fill
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-x-6 bottom-6 rounded-[24px] bg-surface-raised/95 p-6 shadow-panel backdrop-blur">
          <p className="m-0 font-display text-[28px] leading-tight">
            Every employer checked. <em className="text-accent">Every room shown.</em>
          </p>
          <p className="m-0 mt-2 text-sm text-secondary">
            DX Connect is free for job seekers, and no real employer asks you to pay to apply.
          </p>
        </div>
      </div>
    </div>
  );
}
