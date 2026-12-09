"use client";

import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";
import { social, supportEmail, supportPhone } from "@/lib/site";
import { useAuth } from "@/services/auth";

const currentYear = new Date().getFullYear();

function getColumns(employerHref: string) {
  return [
    {
      heading: "For job seekers",
      links: [
        ["Find jobs", "/vacancies"],
        ["How it works", "/#about"],
        ["Safety tips", "/safety"],
        ["Create an account", "/sign-up"],
      ],
    },
    {
      heading: "For employers",
      links: [
        ["Post a job", employerHref],
        ["Get verified", employerHref],
        ["Employer sign in", "/sign-in"],
      ],
    },
    {
      heading: "Company",
      links: [
        ["About Deexon Solutions", "/#about"],
        ["Help centre", "/help"],
        ["Contact us", "/contact"],
      ],
    },
  ];
}

const socialLinks = [
  {
    label: "LinkedIn",
    href: social.linkedin,
    network: "linkedin",
  },
  {
    label: "Instagram",
    href: social.instagram,
    network: "instagram",
  },
  {
    label: "Facebook",
    href: social.facebook,
    network: "facebook",
  },
] as const;

// lucide-react omits brand marks; keep these inline rather than adding a dependency.
function SocialIcon({ network }: { network: "linkedin" | "instagram" | "facebook" }) {
  if (network === "linkedin") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M4.25 7.5v8.25M4.25 4.25h.01M8 15.75V7.5h3.25v1.2c.45-.85 1.25-1.45 2.6-1.45 2 0 3.15 1.3 3.15 3.75v4.75h-3.25v-4.25c0-1.1-.35-1.7-1.2-1.7-.95 0-1.3.7-1.3 1.7v4.25H8Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="4.25" cy="4.25" r=".75" fill="currentColor" />
      </svg>
    );
  }

  if (network === "instagram") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect
          x="2.25"
          y="2.25"
          width="15.5"
          height="15.5"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="14.75" cy="5.25" r=".9" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M11.5 18v-7h2.35l.35-2.75H11.5V6.5c0-.8.25-1.35 1.4-1.35h1.5V2.7c-.75-.1-1.5-.2-2.3-.2-2.3 0-3.85 1.4-3.85 4v1.75H5.75V11.1h2.5v6.9h3.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SocialLinks() {
  const links = socialLinks.filter((link) => link.href);

  if (!links.length && !social.x) {
    return null;
  }

  return (
    <>
      {links.map(({ label, href, network }) => (
        <a
          key={label}
          href={href}
          aria-label={`DX Connect on ${label}`}
          target="_blank"
          rel="noreferrer"
          className="grid size-11 place-items-center border border-line-dark text-on-dark hover:border-accent hover:text-accent"
        >
          <SocialIcon network={network} />
        </a>
      ))}
      {social.x && (
        <a
          href={social.x}
          aria-label="DX Connect on X"
          target="_blank"
          rel="noreferrer"
          className="grid size-11 place-items-center border border-line-dark text-on-dark hover:border-accent hover:text-accent"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M3 3L15 15M15 3L3 15" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
      )}
    </>
  );
}

function ContactColumn() {
  const email = supportEmail || (process.env.NODE_ENV === "development" ? "[support email]" : "");

  return (
    <div className="flex flex-col gap-[14px]">
      <h2 className="mb-1 font-body text-[13px] font-medium leading-normal normal-case text-footer-muted">
        Contact
      </h2>
      {email &&
        (supportEmail ? (
          <a
            href={`mailto:${supportEmail}`}
            className="break-words text-[15px] text-on-dark hover:text-accent"
          >
            {supportEmail}
          </a>
        ) : (
          <span className="text-[15px] text-on-dark">{email}</span>
        ))}
      {supportPhone && (
        <a href={`tel:${supportPhone}`} className="text-[15px] text-on-dark hover:text-accent">
          {supportPhone}
        </a>
      )}
      <span className="text-[15px] text-on-dark">Lagos, Nigeria</span>
    </div>
  );
}

export function Footer() {
  const { user } = useAuth();
  const employerHref = user?.roles.includes("employer") ? "/employer" : "/sign-up?role=employer";
  const columns = getColumns(employerHref);

  return (
    <footer className="overflow-hidden bg-ink text-on-dark">
      <div className="container-page flex flex-col gap-14 pt-[72px]">
        <div className="flex flex-wrap gap-12">
          <div className="flex-[1_1_260px]">
            <div className="flex flex-col gap-[22px]">
              <BrandLogo tone="dark" showName={false} size={48} />
              <p className="max-w-[280px] text-[14px] leading-[1.7] text-footer-muted">
                Jobs from verified employers, with the accommodation shown before you apply.
              </p>
              {Object.values(social).some(Boolean) && (
                <div className="flex gap-2">
                  <SocialLinks />
                </div>
              )}
            </div>
          </div>

          <div className="grid min-w-0 flex-[3_1_600px] grid-cols-4 gap-8 max-[959px]:grid-cols-2">
            {columns.map(({ heading, links }) => (
              <div key={heading} className="flex flex-col gap-[14px]">
                <h2 className="mb-1 font-body text-[13px] font-medium leading-normal normal-case text-footer-muted">
                  {heading}
                </h2>
                {links.map(([label, href]) => (
                  <Link
                    key={label}
                    href={href}
                    className="text-[15px] text-on-dark hover:text-accent"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            ))}
            <ContactColumn />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#232326] pt-[22px] text-[13px] text-footer-muted">
          <span className="flex-grow">© {currentYear} Deexon Solutions</span>
          <a href="/sitemap.xml" className="hover:text-on-dark">
            Sitemap
          </a>
          <Link href="/terms" className="hover:text-on-dark">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-on-dark">
            Privacy policy
          </Link>
          <Link href="/privacy#cookies" className="hover:text-on-dark">
            Cookie policy
          </Link>
          <Link href="/privacy#choices" className="flex items-center gap-2 text-on-dark">
            <span
              aria-hidden="true"
              className="relative inline-flex h-[14px] w-7 items-center rounded-full border border-footer-muted"
            >
              <span className="ml-[2px] size-2 rounded-full bg-accent" />
            </span>
            Your privacy choices
          </Link>
        </div>

        <div
          aria-hidden="true"
          className="mt-8 mb-[-.2em] whitespace-nowrap text-center font-display text-[21vw] leading-[.8] tracking-[-.01em] text-[#18181A]"
        >
          DX CONNECT
        </div>
      </div>
    </footer>
  );
}
