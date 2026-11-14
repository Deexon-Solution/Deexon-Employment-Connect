"use client";

import { useMemo, useState } from "react";
import "./approvals.css";

type Role = "job-seeker" | "employer";
type Status = "Pending review" | "Approved" | "Needs info";

type Applicant = {
  id: string;
  name: string;
  initials: string;
  role: Role;
  status: Status;
  submitted: string;
  location: string;
  focus: string;
  email: string;
  checks: string[];
  note: string;
};

const applicants: Applicant[] = [
  {
    id: "JS-1048",
    name: "Amara Okafor",
    initials: "AO",
    role: "job-seeker",
    status: "Pending review",
    submitted: "Today, 9:42 AM",
    location: "Lagos, Nigeria",
    focus: "Frontend engineering",
    email: "amara.okafor@example.com",
    checks: ["Email verified", "Profile complete", "Portfolio attached"],
    note: "Strong profile with recent React and TypeScript experience. Review work history before approving.",
  },
  {
    id: "EM-2031",
    name: "Northstar Labs",
    initials: "NL",
    role: "employer",
    status: "Pending review",
    submitted: "Today, 8:16 AM",
    location: "Austin, United States",
    focus: "Technology services",
    email: "people@northstarlabs.co",
    checks: ["Email verified", "Company details complete", "Domain matched"],
    note: "Company is ready to publish its first role. Confirm the organization details and hiring contact.",
  },
  {
    id: "JS-1045",
    name: "David Mensah",
    initials: "DM",
    role: "job-seeker",
    status: "Needs info",
    submitted: "Yesterday, 4:30 PM",
    location: "Accra, Ghana",
    focus: "Product design",
    email: "david.mensah@example.com",
    checks: ["Email verified", "Profile incomplete"],
    note: "Please request a portfolio link and a current location before moving this application forward.",
  },
  {
    id: "EM-2028",
    name: "Hearth & Finch",
    initials: "HF",
    role: "employer",
    status: "Approved",
    submitted: "Yesterday, 1:05 PM",
    location: "London, United Kingdom",
    focus: "Consumer products",
    email: "hiring@hearthfinch.com",
    checks: ["Email verified", "Company details complete", "Approved by admin"],
    note: "Employer account approved. The team can now create and manage job listings.",
  },
  {
    id: "JS-1040",
    name: "Sofia Alvarez",
    initials: "SA",
    role: "job-seeker",
    status: "Approved",
    submitted: "Monday, 11:22 AM",
    location: "Madrid, Spain",
    focus: "Data analysis",
    email: "sofia.alvarez@example.com",
    checks: ["Email verified", "Profile complete", "Approved by admin"],
    note: "Candidate is approved and visible to employers looking for data analysis talent.",
  },
];

const roleLabels: Record<Role, string> = {
  "job-seeker": "Job seekers",
  employer: "Employers",
};

const statusClass: Record<Status, string> = {
  "Pending review": "status-pending",
  Approved: "status-approved",
  "Needs info": "status-needs-info",
};

export default function Home() {
  const [role, setRole] = useState<Role>("job-seeker");
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [selectedId, setSelectedId] = useState("JS-1048");
  const [toast, setToast] = useState("");

  const visibleApplicants = useMemo(
    () =>
      applicants.filter(
        (applicant) =>
          applicant.role === role &&
          (filter === "All" || applicant.status === filter),
      ),
    [filter, role],
  );

  const selectedApplicant =
    applicants.find((applicant) => applicant.id === selectedId) ??
    visibleApplicants[0];

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function selectRole(nextRole: Role) {
    setRole(nextRole);
    setFilter("All");
    const first = applicants.find((applicant) => applicant.role === nextRole);
    if (first) setSelectedId(first.id);
  }

  return (
    <main className="admin-prototype app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">D</span>
          <span>deexon</span>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon">DC</div>
          <div>
            <strong>Deexon Connect</strong>
            <span>Admin workspace</span>
          </div>
          <span className="chevron">⌄</span>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <a className="nav-item active" href="#approvals">
            <span className="nav-icon">◈</span>
            Approvals
            <span className="nav-count">8</span>
          </a>
          <a className="nav-item" href="#jobs">
            <span className="nav-icon">▤</span>
            Job listings
          </a>
          <a className="nav-item" href="#people">
            <span className="nav-icon">◎</span>
            People
          </a>
          <a className="nav-item" href="#reports">
            <span className="nav-icon">◒</span>
            Reports
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#help">
            <span className="nav-icon">?</span>
            Help center
          </a>
          <div className="admin-card">
            <div className="avatar avatar-purple">JO</div>
            <div>
              <strong>Jordan Okoye</strong>
              <span>Administrator</span>
            </div>
            <span className="more">•••</span>
          </div>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <span>/</span>
            <strong>Approvals</strong>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications">
              ♢<span className="notification-dot" />
            </button>
            <div className="avatar avatar-purple">JO</div>
          </div>
        </header>

        <div className="page-content" id="approvals">
          <div className="page-heading">
            <div>
              <p className="eyebrow">Admin workspace</p>
              <h1>Account approvals</h1>
              <p className="subtitle">
                Review and approve people and companies before they join the
                Deexon network.
              </p>
            </div>
            <button className="secondary-button" onClick={() => showToast("Export prepared")}>
              <span>↓</span> Export list
            </button>
          </div>

          <div className="summary-grid">
            <SummaryCard label="Awaiting review" value="8" change="3 new today" tone="orange" />
            <SummaryCard label="Approved this month" value="42" change="+18% from last month" tone="green" />
            <SummaryCard label="Needs information" value="5" change="2 need your attention" tone="blue" />
            <SummaryCard label="Average review time" value="1.8d" change="↓ 0.4d this month" tone="purple" />
          </div>

          <div className="toolbar">
            <div className="role-tabs" role="tablist" aria-label="Account type">
              {(Object.keys(roleLabels) as Role[]).map((item) => (
                <button
                  className={role === item ? "role-tab selected" : "role-tab"}
                  key={item}
                  onClick={() => selectRole(item)}
                  role="tab"
                  aria-selected={role === item}
                >
                  {roleLabels[item]}
                  <span>{item === "job-seeker" ? "5" : "3"}</span>
                </button>
              ))}
            </div>
            <div className="toolbar-actions">
              <label className="search-field">
                <span>⌕</span>
                <input aria-label="Search accounts" placeholder="Search accounts" />
              </label>
              <button className="filter-button">☷ Filter</button>
            </div>
          </div>

          <div className="approval-layout">
            <section className="approval-panel">
              <div className="panel-tabs">
                {(["All", "Pending review", "Needs info", "Approved"] as const).map(
                  (item) => (
                    <button
                      className={filter === item ? "panel-tab active" : "panel-tab"}
                      key={item}
                      onClick={() => setFilter(item)}
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
              <div className="list-header">
                <span>{visibleApplicants.length} accounts</span>
                <button className="sort-button">Newest first⌄</button>
              </div>
              <div className="applicant-list">
                {visibleApplicants.map((applicant) => (
                  <button
                    className={
                      selectedApplicant?.id === applicant.id
                        ? "applicant-row active"
                        : "applicant-row"
                    }
                    key={applicant.id}
                    onClick={() => setSelectedId(applicant.id)}
                  >
                    <div className="avatar avatar-green">{applicant.initials}</div>
                    <div className="applicant-main">
                      <strong>{applicant.name}</strong>
                      <span>
                        {applicant.focus} · {applicant.location}
                      </span>
                    </div>
                    <div className="applicant-meta">
                      <span className={`status-pill ${statusClass[applicant.status]}`}>
                        <i />
                        {applicant.status}
                      </span>
                      <span>{applicant.submitted}</span>
                    </div>
                  </button>
                ))}
                {visibleApplicants.length === 0 && (
                  <div className="empty-state">
                    <div className="empty-icon">✓</div>
                    <strong>Nothing to review</strong>
                    <span>Try another status filter.</span>
                  </div>
                )}
              </div>
            </section>

            {selectedApplicant && (
              <aside className="detail-panel">
                <div className="detail-heading">
                  <div>
                    <span className="detail-label">
                      {selectedApplicant.role === "job-seeker"
                        ? "Job seeker account"
                        : "Employer account"}
                    </span>
                    <h2>{selectedApplicant.name}</h2>
                    <span className="detail-id">{selectedApplicant.id}</span>
                  </div>
                  <button className="close-button" aria-label="Close details">
                    ×
                  </button>
                </div>

                <div className="detail-person">
                  <div className="avatar avatar-large avatar-green">
                    {selectedApplicant.initials}
                  </div>
                  <div>
                    <strong>{selectedApplicant.name}</strong>
                    <span>{selectedApplicant.email}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Application details</h3>
                  <div className="detail-fields">
                    <DetailField label="Location" value={selectedApplicant.location} />
                    <DetailField label="Focus area" value={selectedApplicant.focus} />
                    <DetailField label="Submitted" value={selectedApplicant.submitted} />
                    <DetailField label="Account type" value={roleLabels[selectedApplicant.role]} />
                  </div>
                </div>

                <div className="detail-section">
                  <div className="section-title-row">
                    <h3>Verification checklist</h3>
                    <span className="check-count">
                      {selectedApplicant.checks.length}/3
                    </span>
                  </div>
                  <div className="checklist">
                    {selectedApplicant.checks.map((check) => (
                      <div className="check-row" key={check}>
                        <span className="check-mark">✓</span>
                        <span>{check}</span>
                      </div>
                    ))}
                    {selectedApplicant.checks.length < 3 && (
                      <div className="check-row incomplete">
                        <span className="check-mark">!</span>
                        <span>Additional information required</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="review-note">
                  <span className="note-icon">✦</span>
                  <p>{selectedApplicant.note}</p>
                </div>

                <div className="detail-actions">
                  <button
                    className="danger-button"
                    onClick={() => showToast(`${selectedApplicant.name} was declined`)}
                  >
                    Decline
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => showToast(`Information request sent to ${selectedApplicant.name}`)}
                  >
                    Request info
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => showToast(`${selectedApplicant.name} was approved`)}
                  >
                    Approve account
                  </button>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  change,
  tone,
}: {
  label: string;
  value: string;
  change: string;
  tone: string;
}) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span>{label}</span>
        <span className={`summary-icon ${tone}`}>↗</span>
      </div>
      <strong>{value}</strong>
      <small>{change}</small>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-field">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
