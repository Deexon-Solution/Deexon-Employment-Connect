"use client";

import { formatAdminStatus } from "@/components/admin/admin-format";
import { Badge, Button, TableCell, TableRow } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/types/admin";

/** Renders one user row in the desktop users table. */
export function UserTableRow({
  adminUser,
  isCurrentUser,
  onToggle,
}: {
  adminUser: AdminUser;
  isCurrentUser: boolean;
  onToggle: (adminUser: AdminUser) => void;
}) {
  const isDisabled = Boolean(adminUser.disabledAt);
  return (
    <TableRow>
      <TableCell className="break-all font-semibold">{adminUser.email}</TableCell>
      <TableCell>{adminUser.roles.map(formatAdminStatus).join(", ") || "—"}</TableCell>
      <TableCell>{formatDate(adminUser.createdAt)}</TableCell>
      <TableCell>
        {isDisabled ? (
          <Badge className="bg-danger text-white">DISABLED</Badge>
        ) : (
          <Badge>ACTIVE</Badge>
        )}
      </TableCell>
      <TableCell>
        <Button
          variant={isDisabled ? "outline" : "danger"}
          disabled={isCurrentUser && !isDisabled}
          onClick={() => onToggle(adminUser)}
        >
          {isDisabled ? "Enable" : "Disable"}
        </Button>
      </TableCell>
    </TableRow>
  );
}

/** Renders one user as a stacked card on small screens. */
export function UserMobileCard({
  adminUser,
  isCurrentUser,
  onToggle,
}: {
  adminUser: AdminUser;
  isCurrentUser: boolean;
  onToggle: (adminUser: AdminUser) => void;
}) {
  return (
    <article className="grid gap-2 rounded-[20px] border border-border/70 bg-white p-4">
      <span className="break-all font-semibold">{adminUser.email}</span>
      <span className="text-sm text-secondary">
        {adminUser.roles.map(formatAdminStatus).join(", ")} ·{" "}
        {adminUser.disabledAt ? "Disabled" : "Active"}
      </span>
      <Button
        variant={adminUser.disabledAt ? "outline" : "danger"}
        disabled={isCurrentUser && !adminUser.disabledAt}
        onClick={() => onToggle(adminUser)}
      >
        {adminUser.disabledAt ? "Enable" : "Disable"}
      </Button>
    </article>
  );
}
