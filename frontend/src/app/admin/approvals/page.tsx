import { redirect } from "next/navigation";

/** Redirects the retired approvals prototype to employer verification. */
export default function AdminApprovalsPage() {
  redirect("/admin/employers");
}
