"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

type FaqGroup = {
  heading: string;
  items: Array<{ question: string; answer: string }>;
};

const groups: FaqGroup[] = [
  {
    heading: "For job seekers",
    items: [
      {
        question: "How do I apply to a job?",
        answer:
          "Open a job, check the pay, accommodation, and closing date, then tap Apply now. Your application goes to the employer and you can track every stage — shortlist, interview, offer — from your dashboard.",
      },
      {
        question: "What do the accommodation details mean?",
        answer:
          "Provided means a room comes with the job. Sharing says whether it is shared or private. Cost is free or deducted from your pay. Distance is on site, walking distance, or a number of kilometres from work.",
      },
      {
        question: "What is a placement?",
        answer:
          "A placement is created when you accept an offer and the employer confirms it. It records your start date and the agreed terms, and only then can you leave a review.",
      },
      {
        question: "Why do reviews need a confirmed placement?",
        answer:
          "You can only review a placement after it is confirmed, so every review comes from real work that actually happened.",
      },
    ],
  },
  {
    heading: "For employers",
    items: [
      {
        question: "Why are employers verified?",
        answer:
          "We check business details and documents before an employer can post jobs, so job seekers can trust the listings they see.",
      },
    ],
  },
  {
    heading: "Your account",
    items: [
      {
        question: "How do I switch profile?",
        answer:
          "Open the account menu and choose seeker or employer. Your profiles stay separate and you can switch at any time.",
      },
      {
        question: "How do I delete my data?",
        answer:
          "Contact us and we will delete your account and personal data in line with the Nigeria Data Protection Act.",
      },
    ],
  },
];

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <details className="border-b border-border pb-5 pt-5 last:border-b-0">
      <summary
        className="flex items-center justify-between gap-2 cursor-pointer font-semibold text-[15px] select-none min-h-[48px]"
        onToggle={() => setOpen((current) => !current)}
      >
        {question}
        {open ? <Minus aria-hidden={true} size={18} /> : <Plus aria-hidden={true} size={18} />}
      </summary>
      <p className="mt-4 text-[15px] leading-[1.7] text-secondary max-w-[36em]">{answer}</p>
    </details>
  );
}

export default function FaqList() {
  return (
    <div className="mt-[60px] space-y-[44px]">
      {groups.map((group) => (
        <section key={group.heading}>
          <p className="m-0 label-caps text-accent-text">{group.heading}</p>
          <div data-reveal-children="" className="mt-4 space-y-0">
            {group.items.map((item) => (
              <FaqItem key={item.question} question={item.question} answer={item.answer} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
