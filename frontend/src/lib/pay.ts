const PAY_TERMS = /^(₦[\d,]+)\s+(monthly|weekly|daily)(?:\s+(.+))?$/;

export type PayPeriod = "month" | "week" | "day";

export type PaySummary = {
  amount: string;
  period: PayPeriod;
  note: string | null;
};

export function parsePayTerms(salaryTerms: string): PaySummary {
  const match = salaryTerms.trim().match(PAY_TERMS);
  if (!match) {
    return { amount: salaryTerms, period: "month", note: null };
  }
  const note = match[3] ?? null;
  return {
    amount: match[1],
    period: match[2] === "monthly" ? "month" : match[2] === "weekly" ? "week" : "day",
    note: note ? note.charAt(0).toUpperCase() + note.slice(1) : null,
  };
}
