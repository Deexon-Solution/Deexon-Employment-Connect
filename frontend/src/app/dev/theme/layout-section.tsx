"use client";

import { useState } from "react";

import {
  Avatar,
  Breadcrumb,
  Button,
  PageHeader,
  Pagination,
  SectionLabel,
  Stepper,
  Table,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui";

const employers = [
  { name: "Lagos Works Ltd", location: "Lagos", roles: "4 open roles" },
  { name: "Abuja Care Network", location: "Abuja", roles: "2 open roles" },
  { name: "Rivers Logistics", location: "Port Harcourt", roles: "3 open roles" },
];
const avatarSizes = [32, 48, 72, 96] as const;

/** Use to preview page structure, navigation, identity, progress, and tabular data. */
export function LayoutSection() {
  const [page, setPage] = useState(2);

  return (
    <section className="grid gap-5">
      <SectionLabel index="08" label="Layout and data" />
      <div className="grid gap-7">
        <div className="grid gap-3 bg-card p-5 on-dark">
          <SectionLabel index="02 / 03" label="Featured employers" tone="dark" />
          <p className="text-sm text-on-dark-muted">
            Numbered markers work across light pages and dark bands.
          </p>
        </div>
        <PageHeader
          eyebrow="03 / Job search"
          title="Find work that fits"
          actions={<Button variant="outline">Manage profile</Button>}
        />
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Vacancies", href: "/vacancies" },
            { label: "Frontend Developer" },
          ]}
        />
        <div className="flex flex-wrap items-end gap-4">
          {avatarSizes.map((size) => (
            <div key={size} className="grid justify-items-center gap-2">
              <Avatar initials="LO" alt="Lagos Works Ltd" size={size} />
              <span className="text-xs text-muted">{size}px</span>
            </div>
          ))}
        </div>
        <div className="grid gap-3">
          <p className="label-caps text-muted">Application progress</p>
          <Stepper
            current={2}
            steps={[
              { label: "Applied", date: "04 Dec 2026" },
              { label: "Under review", date: "06 Dec 2026" },
              { label: "Interview", date: "Awaiting date" },
            ]}
          />
        </div>
        <div className="grid gap-3">
          <p className="label-caps text-muted">Employer directory</p>
          <Table aria-label="Sample Nigerian employers">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Employer</TableHeaderCell>
                <TableHeaderCell>Location</TableHeaderCell>
                <TableHeaderCell>Vacancies</TableHeaderCell>
              </TableRow>
            </TableHead>
            <tbody>
              {employers.map((employer) => (
                <TableRow key={employer.name}>
                  <TableCell>{employer.name}</TableCell>
                  <TableCell>{employer.location}</TableCell>
                  <TableCell>{employer.roles}</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </div>
        <div className="grid gap-3">
          <p className="label-caps text-muted">Result pages</p>
          <Pagination page={page} pageCount={4} onPageChange={setPage} />
        </div>
      </div>
    </section>
  );
}
