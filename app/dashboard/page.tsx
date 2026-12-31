"use client";

import { useState } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";

type Status = "Verified" | "Expiring Soon" | "Action Required";
type Worker = {
  name: string;
  role: string;
  id: string;
  safetyCert: string;
  safetyCertStatus: Status;
  expiry: string;
  a1SccCert: string;
  a1SccStatus: Status;
  auditStatus: Status;
  auditNote: string;
  auditAt: string;
  registryStatus: "Registry Verified" | "Re-check pending";
};
type Filter = "All" | Status;
type Stage = "Onboarding" | "Compliant" | "Deployed" | "Completed";
type IndustryVertical =
  | "offshore-wind"
  | "grid-hvdc"
  | "port-marine"
  | "chemical"
  | "civil-rail";

const workers: Worker[] = [
  {
    name: "Lukas Weber",
    role: "Mobile Crane Operator",
    id: "W-1044",
    safetyCert: "BG-DGUV-44102 · C6",
    safetyCertStatus: "Action Required",
    expiry: "2027-01-19",
    a1SccCert: "SCC-DE-77412",
    a1SccStatus: "Verified",
    auditStatus: "Action Required",
    auditNote: "Safety certificate renewal evidence missing",
    auditAt: "2027-01-03 18:22",
    registryStatus: "Re-check pending",
  },
  {
    name: "Marek Kowalski",
    role: "Boilermaker / Welder",
    id: "W-1042",
    safetyCert: "TÜV-98210 · Welder",
    safetyCertStatus: "Expiring Soon",
    expiry: "2027-02-15",
    a1SccCert: "SCC-DE-55910",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Hot-work safety certificate logged",
    auditAt: "2027-01-04 07:40",
    registryStatus: "Re-check pending",
  },
  {
    name: "Stefan Richter",
    role: "Scaffolder (Intermediate)",
    id: "W-1046",
    safetyCert: "BG-DGUV-58314 · Scaffolding",
    safetyCertStatus: "Expiring Soon",
    expiry: "2027-03-22",
    a1SccCert: "SCC-DE-77413",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Scaffold inspection logged — Section 4",
    auditAt: "2027-01-04 16:31",
    registryStatus: "Re-check pending",
  },
  {
    name: "Elena Petrova",
    role: "Crew Supervisor",
    id: "W-1041",
    safetyCert: "TÜV-92734 · Supervisor",
    safetyCertStatus: "Verified",
    expiry: "2027-12-12",
    a1SccCert: "SCC-DE-77414",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Site induction signed — North Sea Hub",
    auditAt: "2027-01-04 06:12",
    registryStatus: "Registry Verified",
  },
  {
    name: "Tomasz Nowak",
    role: "Rigger (Advanced)",
    id: "W-1043",
    safetyCert: "TÜV-98421 · Rigger",
    safetyCertStatus: "Verified",
    expiry: "2027-11-02",
    a1SccCert: "SCC-DE-77415",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Lift plan countersigned",
    auditAt: "2027-01-04 15:05",
    registryStatus: "Registry Verified",
  },
  {
    name: "Jonas Becker",
    role: "Electrician (Grid Systems)",
    id: "W-1045",
    safetyCert: "BG-DGUV-66311 · Electrical",
    safetyCertStatus: "Verified",
    expiry: "2027-10-15",
    a1SccCert: "SCC-DE-77416",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Isolation and lockout record uploaded",
    auditAt: "2027-01-04 05:58",
    registryStatus: "Registry Verified",
  },
  {
    name: "Katrin Lindner",
    role: "Mechanical Fitter",
    id: "W-1047",
    safetyCert: "TÜV-44218 · Mechanical",
    safetyCertStatus: "Verified",
    expiry: "2027-04-02",
    a1SccCert: "SCC-DE-55911",
    a1SccStatus: "Expiring Soon",
    auditStatus: "Expiring Soon",
    auditNote: "SCC renewal evidence due before mobilisation",
    auditAt: "2027-01-03 09:14",
    registryStatus: "Re-check pending",
  },
  {
    name: "Piotr Zielinski",
    role: "Grid Technician",
    id: "W-1048",
    safetyCert: "BG-DGUV-89127 · Grid",
    safetyCertStatus: "Verified",
    expiry: "2027-12-03",
    a1SccCert: "SCC-DE-77418",
    a1SccStatus: "Verified",
    auditStatus: "Verified",
    auditNote: "Fitness-for-duty declaration submitted",
    auditAt: "2027-01-04 05:30",
    registryStatus: "Registry Verified",
  },
];

const ticketAlerts = [
  {
    name: "Lukas Weber",
    ticket: "BG-DGUV-44102 · Mobile crane safety cert",
    window: "30-day window",
    days: 15,
    status: "Action Required",
    notification: "SMS + Push escalated to crew supervisor",
    color: "red",
  },
  {
    name: "Marek Kowalski",
    ticket: "TÜV-98210 · Welder safety cert",
    window: "60-day window",
    days: 42,
    status: "Expiring Soon",
    notification: "SMS Reminder Dispatched",
    color: "amber",
  },
  {
    name: "Stefan Richter",
    ticket: "BG-DGUV-58314 · Scaffolding safety cert",
    window: "90-day window",
    days: 77,
    status: "Expiring Soon",
    notification: "Push notification scheduled",
    color: "blue",
  },
  {
    name: "Katrin Lindner",
    ticket: "SCC-DE-55911 · SCC safety cert",
    window: "90-day window",
    days: 88,
    status: "Expiring Soon",
    notification: "Push notification scheduled",
    color: "blue",
  },
];

const sectorPayRates: Record<
  IndustryVertical,
  { level: string; minimum: string; paid: string; uplift: string }[]
> = {
  "offshore-wind": [
    { level: "Tarifvertrag minimum", minimum: "€22.50/h", paid: "€34.00/h", uplift: "+51%" },
    { level: "Experienced technician", minimum: "€25.00/h", paid: "€37.50/h", uplift: "+50%" },
    { level: "Offshore supervisor", minimum: "€28.00/h", paid: "€42.00/h", uplift: "+50%" },
  ],
  "grid-hvdc": [
    { level: "Grid technician", minimum: "€24.00/h", paid: "€36.50/h", uplift: "+52%" },
    { level: "HVDC cable specialist", minimum: "€27.00/h", paid: "€39.50/h", uplift: "+46%" },
    { level: "Grid supervisor", minimum: "€29.00/h", paid: "€43.00/h", uplift: "+48%" },
  ],
  "port-marine": [
    { level: "Port technician", minimum: "€21.50/h", paid: "€31.00/h", uplift: "+44%" },
    { level: "Crane rail specialist", minimum: "€24.00/h", paid: "€34.50/h", uplift: "+44%" },
    { level: "Port supervisor", minimum: "€27.00/h", paid: "€38.00/h", uplift: "+41%" },
  ],
  chemical: [
    { level: "Chemical plant technician", minimum: "€25.00/h", paid: "€38.00/h", uplift: "+52%" },
    { level: "Turnaround specialist", minimum: "€27.50/h", paid: "€41.00/h", uplift: "+49%" },
    { level: "Chemical site supervisor", minimum: "€30.00/h", paid: "€44.50/h", uplift: "+48%" },
  ],
  "civil-rail": [
    { level: "Civil and rail worker", minimum: "€21.00/h", paid: "€29.50/h", uplift: "+40%" },
    { level: "Rail systems technician", minimum: "€24.00/h", paid: "€34.00/h", uplift: "+42%" },
    { level: "Civil site supervisor", minimum: "€27.00/h", paid: "€38.50/h", uplift: "+43%" },
  ],
};

const allowances = [
  {
    title: "Offshore / Out-of-town Auslöse allowance",
    detail: "Offshore and out-of-town deployment allowance · North Sea hub",
    amount: "€480.00",
    calculation: "€60.00/day × 8",
    status: "Applied",
  },
  {
    title: "PPE / Tool allowance",
    detail: "Trade tools, safety equipment and protective clothing",
    amount: "€134.40",
    calculation: "€22.40/wk × 6",
    status: "Applied",
  },
  {
    title: "Out-of-Region Montage Accommodation Allowance",
    detail: "Accommodation support for domestic German crews deployed away from their home base",
    amount: "€1,488.00",
    calculation: "€186.00/wk × 8",
    status: "Pending sign-off",
  },
];

const operations = [
  {
    id: "MOB-2291",
    sector: "Offshore Wind",
    title: "Offshore Substation HVDC Cable Termination",
    principal: "North Sea Wind Cluster · Hamburg Hub",
    stage: "Onboarding" as Stage,
    start: "2027-02-10",
    duration: "10 days",
    crew: 6,
    contactName: "Maren Hoffmann",
    contactRole: "Procurement Lead",
    contactEmail: "maren.hoffmann@northseawind.de",
    contactPhone: "+49 40 3021 8830",
  },
  {
    id: "MOB-2284",
    sector: "Port & Marine",
    title: "Port Container Terminal Crane Rail Retrofit",
    principal: "Hamburg Port Logistics JV · Waltershof",
    stage: "Compliant" as Stage,
    start: "2027-03-01",
    duration: "21 days",
    crew: 8,
    contactName: "Jan Richter",
    contactRole: "Commercial & Procurement Manager",
    contactEmail: "jan.richter@hhportlogistics.de",
    contactPhone: "+49 40 7412 6500",
  },
  {
    id: "MOB-2270",
    sector: "Chemical",
    title: "Chemical Plant Steam Cracker Turnaround",
    principal: "Ludwigshafen Industrial Park · Rhine-Neckar",
    stage: "Deployed" as Stage,
    start: "2026-12-28",
    duration: "18 days",
    crew: 5,
    contactName: "Sabine Keller",
    contactRole: "Turnaround Procurement Lead",
    contactEmail: "sabine.keller@ludwigshafen-industrial.de",
    contactPhone: "+49 621 4482 190",
  },
  {
    id: "MOB-2255",
    sector: "Grid & HVDC",
    title: "SuedLink 525kV Underground Converter Station",
    principal: "Transmission Grid Operator · Lower Saxony",
    stage: "Onboarding" as Stage,
    start: "2027-05-03",
    duration: "16 days",
    crew: 8,
    contactName: "Martin Vogel",
    contactRole: "Principal Contracting Director",
    contactEmail: "martin.vogel@suedlink-procurement.de",
    contactPhone: "+49 511 2035 774",
  },
];

const tarifvertragFrameworks: Record<
  IndustryVertical,
  { title: string; detail: string; reference: string }
> = {
  "offshore-wind": {
    title: "Offshore Wind Tarifvertrag Framework",
    detail: "IG Metall scales for offshore construction, installation and maintenance",
    reference: "MiLoG minimum · Regional Auslöse rules · IG Metall Tarifvertrag",
  },
  "grid-hvdc": {
    title: "Grid & HVDC Tarifvertrag Framework",
    detail: "Grid construction, cable termination and converter station roles",
    reference: "MiLoG · AEntG · applicable IG Metall Tarifvertrag",
  },
  "port-marine": {
    title: "Port & Marine Tarifvertrag Framework",
    detail: "Port logistics, marine operations and terminal maintenance",
    reference: "MiLoG · AEntG · applicable port and metal Tarifvertrag",
  },
  chemical: {
    title: "Chemical Industry Tarifvertrag Framework",
    detail: "Chemical plant construction, maintenance and turnaround roles",
    reference: "MiLoG · AEntG · IG Metall / chemical industry Tarifvertrag",
  },
  "civil-rail": {
    title: "Civil & Rail Tarifvertrag Framework",
    detail: "Civil infrastructure, rail systems and site supervision roles",
    reference: "MiLoG · AEntG · Bau Tarifvertrag",
  },
};

const inductions = [
  { name: "Elena Petrova", role: "Crew Supervisor", oersted: 100, tennet: 85, basf: 40 },
  { name: "Tomasz Nowak", role: "Rigger · Advanced", oersted: 100, tennet: 100, basf: 40 },
  { name: "Jonas Becker", role: "Electrician · Grid Systems", oersted: 100, tennet: 85, basf: 15 },
  { name: "Stefan Richter", role: "Scaffolder · Intermediate", oersted: 85, tennet: 100, basf: 40 },
];

function Icon({
  name,
  size = 18,
}: {
  name: "building" | "pin" | "users" | "shield" | "clock" | "search" | "arrow" | "check" | "alert" | "calendar" | "briefcase" | "file" | "plane" | "trend" | "close";
  size?: number;
}) {
  const paths: Record<typeof name, React.ReactNode> = {
    building: <><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <><path d="M10.3 3.9 1.8 18.1A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    plane: <><path d="M12 2.5 20 5.8v5.1c0 5.2-3.2 8.8-8 10.6-4.8-1.8-8-5.4-8-10.6V5.8l8-3.3Z" strokeWidth="2.2" /><path d="m7.8 12.1 2.7 2.7 5.7-5.7" strokeWidth="2.2" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
  };
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  );
}

function SectionHeading({
  icon,
  title,
  detail,
  action,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-flyin/20 bg-flyin/10 text-flyin">
          <Icon name={icon} size={19} />
        </span>
        <div>
          <h2 className="text-base font-bold tracking-tight text-white" id={title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}>{title}</h2>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-white/50">{detail}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Badge({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "green" | "amber" | "red" | "blue" | "slate";
}) {
  const colors = {
    green: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    amber: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    red: "border-rose-400/20 bg-rose-400/10 text-rose-300",
    blue: "border-sky-400/20 bg-sky-400/10 text-sky-300",
    slate: "border-white/10 bg-white/5 text-white/60",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold ${colors[tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone === "green" ? "bg-emerald-500" : tone === "amber" ? "bg-amber-500" : tone === "red" ? "bg-rose-500" : tone === "blue" ? "bg-sky-500" : "bg-slate-400"}`} />
      {children}
    </span>
  );
}

function statusTone(status: Status): "green" | "amber" | "red" {
  if (status === "Verified") return "green";
  if (status === "Expiring Soon") return "amber";
  return "red";
}

function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className="h-1.5 overflow-hidden rounded-full bg-white/10"
      role="progressbar"
    >
      <span
        className={`block h-full rounded-full ${value >= 85 ? "bg-emerald-500" : value >= 50 ? "bg-amber-400" : "bg-rose-400"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function ComplianceHub() {
  const [filter, setFilter] = useState<Filter>("All");
  const filters: { label: string; value: Filter }[] = [
    { label: `All ${workers.length}`, value: "All" },
    { label: "Action Required 1", value: "Action Required" },
    { label: "Expiring Soon 3", value: "Expiring Soon" },
    { label: "Verified 4", value: "Verified" },
  ];
  const filteredWorkers = workers.filter((worker) => {
    if (filter === "All") return true;
    if (filter === "Action Required") {
      return worker.safetyCertStatus === filter || worker.a1SccStatus === filter;
    }
    if (filter === "Expiring Soon") {
      return worker.safetyCertStatus === filter || worker.a1SccStatus === filter;
    }
    return worker.safetyCertStatus === "Verified" && worker.a1SccStatus === "Verified";
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_12px_34px_rgba(0,0,0,0.22)]" aria-labelledby="compliance-verification-hub">
      <SectionHeading
        icon="shield"
        title="Compliance & Verification Hub"
        detail="BG / TÜV safety certificates, SCC certificates, and a digital audit trail per worker."
      />
      <div className="border-b border-white/10 px-5 py-3 sm:px-6">
        <div aria-label="Filter by status" className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-white/10 bg-[#0b1429] p-1" role="group">
          {filters.map((item) => (
            <button
              aria-pressed={filter === item.value}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === item.value ? "bg-flyin text-[#0b132b] shadow-sm" : "text-white/55 hover:bg-white/10 hover:text-white"}`}
              key={item.value}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-xs">
          <caption className="sr-only">Worker certification status, sortable by column</caption>
          <thead className="bg-[#0b1429] text-[0.68rem] uppercase tracking-wide text-white/45">
            <tr>
              {["Worker", "BG / TÜV Safety Cert", "Expires", "SCC Cert", "Digital audit trail", "Registry & Audit"].map((heading) => (
                <th className="px-4 py-3 font-bold" key={heading} scope="col">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredWorkers.map((worker) => (
              <tr className="align-top transition hover:bg-white/[0.035]" key={worker.id}>
                <td className="px-4 py-4">
                  <p className="font-bold text-white">{worker.name}</p>
                  <p className="mt-1 whitespace-nowrap text-white/45">{worker.role} · {worker.id}</p>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={statusTone(worker.safetyCertStatus)}>{worker.safetyCertStatus}</Badge>
                  <p className="mt-2 whitespace-nowrap font-mono text-[0.68rem] text-white/45">{worker.safetyCert}</p>
                </td>
                <td className={`px-4 py-4 font-mono text-[0.7rem] ${worker.safetyCertStatus === "Action Required" ? "font-bold text-rose-300" : "text-white/70"}`}>{worker.expiry}</td>
                <td className="px-4 py-4">
                  <Badge tone={statusTone(worker.a1SccStatus)}>{worker.a1SccStatus}</Badge>
                  <p className="mt-2 whitespace-nowrap font-mono text-[0.68rem] text-white/45">{worker.a1SccCert}</p>
                </td>
                <td className="max-w-56 px-4 py-4">
                  <Badge tone={statusTone(worker.auditStatus)}>{worker.auditStatus}</Badge>
                  <p className="mt-2 leading-4 text-white/70">{worker.auditNote}</p>
                  <p className="mt-1 font-mono text-[0.65rem] text-white/35">{worker.auditAt}</p>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={worker.registryStatus === "Registry Verified" ? "green" : "amber"}>{worker.registryStatus}</Badge>
                </td>
              </tr>
            ))}
            {filteredWorkers.length === 0 && (
              <tr><td className="px-4 py-8 text-center text-white/50" colSpan={6}>No workers match this status filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-[0.68rem] text-white/35 sm:px-6">
        <span>Showing {filteredWorkers.length} of {workers.length} crew records</span>
        <span>Last synced 04:00 CET</span>
      </div>
    </section>
  );
}

function PredictiveExpiry() {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_12px_34px_rgba(0,0,0,0.22)]" aria-labelledby="predictive-ticket-expiry">
      <SectionHeading
        icon="clock"
        title="Predictive Certificate Expiry"
        detail="30-60-90 day predictive alerts via SMS / push, cross-checked against BG, TÜV and SCC certificate records."
        action={<Badge tone="blue">Automated alerts active</Badge>}
      />
      <div className="p-5 sm:p-6">
        <div aria-hidden="true" className="mb-5 grid grid-cols-4 text-[0.68rem] font-semibold text-white/40">
          {["Today", "30d", "60d", "90d"].map((mark, index) => (
            <span className={`${index === 0 ? "text-white" : ""} ${index === 3 ? "text-right" : ""}`} key={mark}>{mark}</span>
          ))}
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute bottom-4 left-3 top-4 w-px bg-white/15 sm:left-4" />
          <ul className="space-y-3">
            {ticketAlerts.map((alert) => (
              <li className="relative grid gap-3 pl-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:pl-10" key={alert.name}>
                <span className={`absolute left-[0.4rem] top-4 h-2 w-2 rounded-full ring-4 ring-[#101a33] ${alert.color === "red" ? "bg-rose-500" : alert.color === "amber" ? "bg-amber-400" : "bg-sky-500"}`} />
                <div className="rounded-xl border border-white/10 bg-[#0b1429] p-3.5">
                  <p className="text-xs font-bold text-white">{alert.name} — {alert.ticket}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[0.68rem] text-white/50">
                    <Icon name="arrow" size={13} /> {alert.notification}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Badge tone={alert.color === "red" ? "red" : alert.color === "amber" ? "amber" : "blue"}>{alert.window}</Badge>
                  <div className="flex items-center gap-2">
                    <Badge tone={alert.status === "Action Required" ? "red" : "amber"}>{alert.status}</Badge>
                    <span className="whitespace-nowrap text-xs font-bold text-white">Expires in {alert.days} Days</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function TarifvertragTracking() {
  const [selectedTab, setSelectedTab] = useState<"Base pay rates" | "Overtime logs" | "Roster verification">("Base pay rates");
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryVertical>("offshore-wind");
  const framework = tarifvertragFrameworks[selectedIndustry];
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_12px_34px_rgba(0,0,0,0.22)]" aria-labelledby="wage-tarifvertrag-compliance-engine">
      <SectionHeading
        icon="file"
        title="Wage & Tarifvertrag Compliance Engine"
        detail="Automated OCR audit of declared wage scales and anonymized payslip declarations (Lohnabrechnungen) against MiLoG, AEntG, and IG Metall / Bau Tarifvertrag standards prior to site mobilisation—protecting Principals against Zoll fines and Generalunternehmerhaftung."
      />
      <div className="space-y-5 p-5 sm:p-6">
        <div className="rounded-xl border border-white/10 bg-[#0b1429] p-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <label className="block text-[0.65rem] font-semibold text-white/50">
                Procurement sector
                <select
                  className="mt-1 block min-h-9 rounded-lg border border-white/10 bg-[#101a33] px-2.5 text-xs text-white outline-none focus:border-flyin"
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (
                      value === "offshore-wind" ||
                      value === "grid-hvdc" ||
                      value === "port-marine" ||
                      value === "chemical" ||
                      value === "civil-rail"
                    ) {
                      setSelectedIndustry(value);
                    }
                  }}
                  value={selectedIndustry}
                >
                  <option value="offshore-wind">Offshore Wind</option>
                  <option value="grid-hvdc">Grid &amp; HVDC</option>
                  <option value="port-marine">Port &amp; Marine</option>
                  <option value="chemical">Chemical</option>
                  <option value="civil-rail">Civil &amp; Rail</option>
                </select>
              </label>
              <p className="mt-3 text-sm font-bold text-white">
                {framework.title}
              </p>
              <p className="mt-1 text-[0.68rem] leading-5 text-white/55">
                {framework.detail} · Last sync 2027-01-04 04:00 CET
              </p>
              <p className="mt-1 text-[0.68rem] text-white/35">{framework.reference}</p>
            </div>
            <div className="w-full sm:w-36">
              <div className="mb-1.5 flex justify-between text-[0.68rem]"><span className="text-white/50">Alignment</span><strong className="text-white">75%</strong></div>
              <ProgressBar label="Tarifvertrag alignment" value={75} />
              <p className="mt-1.5 text-right text-[0.65rem] text-white/35">9 of 12 checks passing</p>
            </div>
          </div>
        </div>
        <div>
          <div aria-label="Tarifvertrag compliance metrics" className="flex overflow-x-auto border-b border-white/10" role="tablist">
            {(["Base pay rates", "Overtime logs", "Roster verification"] as const).map((tab) => (
              <button
                aria-selected={selectedTab === tab}
                className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${selectedTab === tab ? "border-[#fca311] text-flyin" : "border-transparent text-white/40 hover:text-white"}`}
                key={tab}
                onClick={() => setSelectedTab(tab)}
                role="tab"
                type="button"
              >
                {tab === "Roster verification"
                  ? "Payslip audit (Lohnabrechnung)"
                  : tab}
              </button>
            ))}
          </div>
          {selectedTab === "Base pay rates" ? (
            <ul className="divide-y divide-white/10" role="tabpanel">
              {sectorPayRates[selectedIndustry].map((rate) => (
                <li className="flex items-center justify-between gap-3 py-3" key={rate.level}>
                  <div>
                    <p className="text-xs font-bold text-white">{rate.level}</p>
                    <p className="mt-1 text-[0.68rem] text-white/50">Tarifvertrag min {rate.minimum} · Paid {rate.paid}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-emerald-300">{rate.uplift}</span>
                    <p className="mt-0.5 text-[0.65rem] text-emerald-400">Above min</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-3 py-4" role="tabpanel">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b1429] p-3">
                <span className="text-xs font-semibold text-white">{selectedTab === "Overtime logs" ? "Overtime entries reconciled" : "Payslip declarations audited against Tarifvertrag"} </span>
                <Badge tone="green">{selectedTab === "Overtime logs" ? "36 / 36" : "8 / 8 audited"}</Badge>
              </div>
              <p className="text-[0.68rem] leading-5 text-white/50">
                {selectedTab === "Overtime logs"
                  ? "All submitted overtime has been cross-checked with timesheets and approved rates."
                  : "Anonymized payslips are checked against declared wage scales and statutory allowance requirements before site mobilisation."}
              </p>
              <ProgressBar
                label={
                  selectedTab === "Roster verification"
                    ? "Payslip audit (Lohnabrechnung)"
                    : selectedTab
                }
                value={100}
              />
            </div>
          )}
        </div>
        <section className="rounded-xl border border-flyin/20 bg-flyin/[0.06] p-4" aria-labelledby="allowances-title">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="flex items-center gap-2 text-xs font-bold text-white" id="allowances-title"><Icon name="trend" size={15} /> Statutory Allowance Compliance Audit (Auslöse &amp; AEntG)</h3>
            <span className="text-[0.65rem] text-white/50">{framework.reference}</span>
          </div>
          <ul className="mt-3 divide-y divide-white/10">
            {allowances.map((allowance) => (
              <li className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center" key={allowance.title}>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">{allowance.title}</p>
                  <p className="mt-1 text-[0.65rem] leading-4 text-white/50">{allowance.detail}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 sm:justify-end">
                  <div className="text-right"><p className="text-xs font-bold text-white">{allowance.amount}</p><p className="mt-0.5 text-[0.62rem] text-white/45">{allowance.calculation}</p></div>
                  <Badge tone={allowance.status === "Applied" ? "green" : "amber"}>{allowance.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t border-white/10 pt-3 text-[0.68rem] text-white/50"><span>Audit cycle 2027-01-04</span><strong className="text-white">Verified statutory allowance benchmark €2,102.40</strong></div>
        </section>
      </div>
    </section>
  );
}

function MobilizationPipeline({ query }: { query: string }) {
  const [stage, setStage] = useState<"All active" | Stage>("All active");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<(typeof operations)[number] | null>(null);
  const [dossierSent, setDossierSent] = useState(false);
  const stages: ("All active" | Stage)[] = ["All active", "Onboarding", "Compliant", "Deployed", "Completed"];
  const activeQuery = (searchQuery.trim() || query).toLowerCase();
  const matches = operations.filter((operation) => {
    const matchesStage = stage === "All active"
      ? operation.stage !== "Completed"
      : operation.stage === stage;
    const searchText = `${operation.title} ${operation.principal} ${operation.id}`.toLowerCase();
    return matchesStage && searchText.includes(activeQuery);
  });
  const stepNames: Stage[] = ["Onboarding", "Compliant", "Deployed", "Completed"];
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_12px_34px_rgba(0,0,0,0.22)]" aria-labelledby="job-match-mobilisation-pipeline">
      <div className="border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-flyin/20 bg-flyin/10 text-flyin">
            <Icon name="briefcase" size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-white" id="job-match-mobilisation-pipeline">Active Project Matches</h2>
            <p className="mt-1 max-w-3xl text-xs leading-5 text-white/50">Find active principal projects in seconds. Review project details and your crew&apos;s compliance readiness before contacting the principal directly.</p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <label className="relative block">
            <span className="sr-only">Find active project matches</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#c77b00]">
              <Icon name="search" size={17} />
            </span>
            <input
              className="min-h-10 w-full rounded-lg border border-white/10 bg-[#0b1429] pl-10 pr-3 text-xs text-white outline-none placeholder:text-white/35 focus:border-[#fca311] focus:ring-2 focus:ring-[#fca311]/20"
              onChange={(event) => setSearchQuery(event.currentTarget.value)}
              placeholder="Find active projects by scope, principal or location..."
              type="search"
              value={searchQuery}
            />
          </label>
          <div aria-label="Filter project matches by stage" className="flex flex-wrap gap-2" role="group">
            {stages.map((filter) => {
              const selected = stage === filter;
              return (
                <button
                  aria-pressed={selected}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[0.68rem] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fca311] ${
                    selected
                      ? "border-[#fca311]/50 bg-[#fca311]/15 text-[#ffc15a]"
                      : "border-white/10 bg-[#0b1429] text-white/60 hover:border-white/20 hover:text-white"
                  }`}
                  key={filter}
                  onClick={() => setStage(filter)}
                  type="button"
                >
                  {filter === "Onboarding" && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.55)]" />}
                  {filter}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        {matches.map((operation) => {
          const activeStage = stepNames.indexOf(operation.stage);
          return (
            <article className="rounded-xl border border-white/10 bg-[#0b1429] p-4 transition hover:border-white/20 hover:bg-white/[0.035]" key={operation.id}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold tracking-wide text-flyin">{operation.id}</p>
                  <h3 className="mt-1 text-sm font-bold text-white">{operation.title}</h3>
                  <p className="mt-1 text-xs text-white/50">{operation.principal}</p>
                  <span className="mt-2 inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[0.62rem] font-semibold text-white/60">{operation.sector}</span>
                </div>
              </div>
              <ol aria-label={`Status: ${operation.stage}`} className="mt-4 grid grid-cols-4 gap-2">
                {stepNames.map((step, index) => {
                  const complete = index < activeStage;
                  const current = index === activeStage;
                  return (
                    <li className="min-w-0" key={step}>
                      <div className={`h-1.5 rounded-full ${complete ? "bg-emerald-500" : current ? "bg-[#fca311]" : "bg-white/10"}`} />
                      <p className={`mt-1.5 truncate text-[0.62rem] ${current ? "font-bold text-white" : complete ? "text-emerald-300" : "text-white/35"}`}>{step}{current ? " · current" : ""}</p>
                    </li>
                  );
                })}
              </ol>
              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[0.68rem]">
                <div><dt className="text-white/35">Start</dt><dd className="mt-1 font-semibold text-white/75">{operation.start}</dd></div>
                <div><dt className="text-white/35">Duration</dt><dd className="mt-1 font-semibold text-white/75">{operation.duration}</dd></div>
                <div><dt className="text-white/35">Crew</dt><dd className="mt-1 flex items-center gap-1 font-semibold text-white/75"><Icon name="users" size={13} />{operation.crew}</dd></div>
              </dl>
              <button
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-flyin/30 bg-flyin/10 px-4 text-xs font-bold text-flyin transition hover:border-flyin/50 hover:bg-flyin/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flyin"
                onClick={() => {
                  setDossierSent(false);
                  setSelectedProject(operation);
                }}
                type="button"
              >
                <Icon name="arrow" size={15} />
                Share Verified Crew Profile / Contact Principal
              </button>
            </article>
          );
        })}
        {matches.length === 0 && <p className="rounded-xl border border-white/10 bg-[#0b1429] px-4 py-8 text-center text-xs text-white/50">No opportunities match your search or stage filter.</p>}
      </div>
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050914]/80 p-4 backdrop-blur-sm" role="presentation">
          <div aria-labelledby="principal-contact-title" aria-modal="true" className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#101a33] shadow-[0_24px_80px_rgba(0,0,0,0.55)]" role="dialog">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-wide text-flyin">{selectedProject.id}</p>
                <h3 className="mt-1 text-base font-bold text-white" id="principal-contact-title">{selectedProject.title}</h3>
              </div>
              <button
                aria-label="Close principal contact"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
                onClick={() => setSelectedProject(null)}
                type="button"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-white/10 bg-[#0b1429] p-4">
                <p className="text-[0.68rem] font-bold uppercase tracking-wide text-white/45">Direct Principal Procurement</p>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Name</dt><dd className="font-semibold text-white">{selectedProject.contactName}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Role</dt><dd className="text-right font-semibold text-white">{selectedProject.contactRole}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Direct Email</dt><dd><a className="font-semibold text-flyin underline-offset-2 hover:underline" href={`mailto:${selectedProject.contactEmail}`}>{selectedProject.contactEmail}</a></dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Phone</dt><dd><a className="font-semibold text-flyin underline-offset-2 hover:underline" href={`tel:${selectedProject.contactPhone.replace(/\s/g, "")}`}>{selectedProject.contactPhone}</a></dd></div>
                </dl>
              </div>
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] p-4">
                <p className="text-[0.68rem] font-bold uppercase tracking-wide text-emerald-300">Verified crew dossier</p>
                <p className="mt-2 text-xs font-semibold text-white">4/8 Registry Verified · § 48b EStG &amp; Liability Active</p>
              </div>
              {dossierSent ? (
                <div aria-live="polite" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-bold text-emerald-300">
                  Verified dossier sent to {selectedProject.contactName}
                </div>
              ) : (
                <button
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#fca311] px-5 text-sm font-bold text-[#0b132b] transition hover:bg-[#ffb02e]"
                  onClick={() => setDossierSent(true)}
                  type="button"
                >
                  <Icon name="arrow" size={16} />
                  Send Verified Dossier
                </button>
              )}
              <p className="text-[0.68rem] leading-4 text-white/40">GuardGrid enables direct B2B supply and demand matchmaking. It does not process payments or commercial contracts.</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function InductionsPanel() {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_12px_34px_rgba(0,0,0,0.22)]" aria-labelledby="site-specific-inductions-compliance-validation">
      <SectionHeading
        icon="calendar"
        title="Site-Specific Inductions & Compliance Validation"
        detail="Cross-checked through registry and audit integrations with operator induction systems."
        action={<span className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[0.68rem] font-semibold text-emerald-300">Average Time-to-Green: <strong>36h</strong></span>}
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-[#0b1429] text-[0.68rem] uppercase tracking-wide text-white/45"><tr>{["Worker", "Ørsted", "TenneT", "BASF"].map((name) => <th className="px-5 py-3 font-bold" key={name}>{name}</th>)}</tr></thead>
          <tbody className="divide-y divide-white/10">
            {inductions.map((worker) => (
              <tr key={worker.name}>
                <td className="px-5 py-4"><p className="font-bold text-white">{worker.name}</p><p className="mt-1 text-white/50">{worker.role}</p></td>
                {[worker.oersted, worker.tennet, worker.basf].map((value, index) => {
                  const ready = value === 100;
                  const status = index === 1 && (worker.name === "Elena Petrova" || worker.name === "Jonas Becker")
                    ? "85% — Grid Switching Briefing Pending"
                    : value === 100 ? "100% — Ready" : value === 70 ? "Pending — Needs SCC** Match" : value === 15 ? "15% — BG Medical G41 Required" : value === 85 ? "85% — Final Module" : `${value}%`;
                  return <td className="min-w-36 px-5 py-4" key={`${worker.name}-${index}`}><div className="mb-2 flex justify-between gap-2"><span className={`text-[0.65rem] ${ready ? "text-emerald-300" : value === 15 ? "text-rose-300" : "text-amber-300"}`}>{status}</span><span className="text-[0.65rem] text-white/35">{value}</span></div><ProgressBar label={`${worker.name} ${["Ørsted", "TenneT", "BASF"][index]} induction progress`} value={value} /></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CrewOverview() {
  const activeProjectMatches = operations.filter(
    (operation) => operation.stage !== "Completed",
  ).length;
  const metrics = [
    { label: "Active deployments", value: "1", note: "1 active on site · 3 in mobilisation pipeline", icon: "briefcase" as const, tone: "blue" },
    { label: "Verified workers", value: "4 / 8", note: "BG / TÜV Safety Cert and SCC Cert both verified", icon: "users" as const, tone: "green" },
    { label: "Pending cert renewals", value: "4", note: "Flagged before principal compliance cut-off", icon: "clock" as const, tone: "amber" },
    { label: "Active project matches", value: activeProjectMatches, note: "Principal opportunities currently open", icon: "search" as const, tone: "orange" },
  ];
  return (
    <>
      <section className="overflow-hidden rounded-2xl bg-[#080f21] text-white shadow-[0_18px_48px_rgba(11,19,43,0.12)]">
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-[#fca311]"><Icon name="building" size={15} /> Subcontractor workspace</p>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">Offshore Wind, Grid &amp; Industrial Crew — Hamburg</h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/65">
              <span className="flex items-center gap-1.5"><Icon name="pin" size={14} /> Hamburg &amp; North Sea Hub</span>
              <span>HRB 148920 · VAT DE319482011</span>
              <span>Crew lead: Lukas Weber</span>
            </div>
          </div>
          <span className="inline-flex w-fit self-start items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[0.68rem] font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Hamburg hub online · synced 04:00 CET
          </span>
        </div>
      </section>
      <section aria-label="Entity Compliance and Liability Status" className="overflow-hidden rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3">
        <div className="mb-2 flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-emerald-300">
          <Icon name="shield" size={14} /> Entity Compliance &amp; Liability Status
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-white/10 bg-[#0b1429]/70 px-3 py-2"><p className="text-[0.65rem] font-bold text-white">§ 48b EStG Tax Exemption</p><p className="mt-1 text-[0.62rem] text-white/45">Freistellungsbescheinigung</p><p className="mt-1 text-[0.62rem] font-semibold text-emerald-300">Verified · Valid through 2027-12-31</p></div>
          <div className="rounded-lg border border-white/10 bg-[#0b1429]/70 px-3 py-2"><p className="text-[0.65rem] font-bold text-white">Social Security Clearance</p><p className="mt-1 text-[0.62rem] text-white/45">Unbedenklichkeitsbescheinigung Krankenkasse</p><p className="mt-1 text-[0.62rem] font-semibold text-emerald-300">Verified · Synced 2027-01-04</p></div>
          <div className="rounded-lg border border-white/10 bg-[#0b1429]/70 px-3 py-2"><p className="text-[0.65rem] font-bold text-white">Commercial Liability Insurance</p><p className="mt-1 text-[0.62rem] text-white/45">Betriebshaftpflicht</p><p className="mt-1 text-[0.62rem] font-semibold text-emerald-300">Verified · €10M Coverage</p></div>
          <div className="rounded-lg border border-white/10 bg-[#0b1429]/70 px-3 py-2"><p className="text-[0.65rem] font-bold text-white">Handelsregister &amp; VIES VAT</p><p className="mt-1 text-[0.62rem] text-white/45">German entity registry</p><p className="mt-1 text-[0.62rem] font-semibold text-emerald-300">Active · HRB 148920 / DE319482011</p></div>
        </div>
      </section>
      <section aria-label="Crew overview metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article className="rounded-2xl border border-white/10 bg-[#101a33] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.2)] sm:p-5" key={metric.label}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-white/55">{metric.label}</p>
              <span className={`grid h-8 w-8 place-items-center rounded-lg ${metric.tone === "green" ? "bg-emerald-400/10 text-emerald-300" : metric.tone === "amber" ? "bg-amber-400/10 text-amber-300" : metric.tone === "orange" ? "bg-flyin/10 text-flyin" : "bg-sky-400/10 text-sky-300"}`}><Icon name={metric.icon} size={16} /></span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">{metric.value}</p>
            <p className="mt-1.5 text-[0.68rem] leading-4 text-white/40">{metric.note}</p>
          </article>
        ))}
      </section>
    </>
  );
}

export default function SubcontractorDashboard() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  function searchProjects(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTerm = query.trim().toLowerCase();
    const matchCount = operations.filter(
      (operation) =>
        operation.stage !== "Completed" &&
        `${operation.title} ${operation.principal} ${operation.id}`
          .toLowerCase()
          .includes(searchTerm),
    ).length;
    setSubmittedQuery(query.trim());
    setSearchMessage(
      searchTerm
        ? `${matchCount} active ${matchCount === 1 ? "project match" : "project matches"} found.`
        : `Showing ${matchCount} active project matches.`,
    );
    document.getElementById("active-project-matches")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="min-h-screen bg-[#070b16] text-white" id="top">
      <div className="bg-[#070b16] text-white">
        <div aria-label="Platform views" className="mx-auto flex h-11 max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8" role="tablist">
          <a className="flex h-full min-w-36 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white/65 transition hover:bg-white/10 hover:text-white sm:max-w-56" href="/#top"><SendHorizontal aria-hidden="true" className="shrink-0 -rotate-45 text-[#fca311]" size={14} strokeWidth={1.8} />Landing</a>
          <a aria-current="page" className="flex h-full min-w-28 flex-1 items-center justify-center gap-2 rounded-lg bg-[#fca311] px-4 text-xs font-bold text-[#0b132b] sm:max-w-56" href="/dashboard"><Icon name="briefcase" size={14} />Crews</a>
          <a className="flex h-full min-w-28 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white/65 transition hover:bg-white/10 hover:text-white sm:max-w-56" href="/principal"><Icon name="building" size={14} />Principals</a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b132b]/95 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a aria-label="GuardGrid home" className="flex items-center gap-2.5" href="/#top">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#fca311]"><Icon name="plane" size={20} /></span>
            <span className="text-xl font-extrabold tracking-tight text-white">GuardGrid</span>
          </a>
          <p className="text-xs text-white/50">Signed in as <strong className="font-semibold text-white">Lukas Weber</strong> · Crew Lead</p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 lg:px-8">
        <CrewOverview />
        <form className="rounded-2xl border border-[#1E293B] bg-[#111827] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.2)] sm:p-5" onSubmit={searchProjects} role="search">
          <label className="mb-2 block text-xs font-semibold text-white/70" htmlFor="project-search">Find active projects in seconds</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-amber-400"><Icon name="search" size={18} /></span>
              <input
                className="min-h-11 w-full rounded-lg border border-[#1E293B] bg-[#0B1120] pl-10 pr-44 text-sm text-white outline-none placeholder:text-slate-400/70 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                id="project-search"
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Match your registry-verified crew with active Principal projects..."
                type="search"
                value={query}
              />
              <span
                className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[0.68rem] font-semibold text-amber-400"
                title="Compliance is verified against relevant registries and audit records. Our AI only calculates operational fit and readiness scores."
              >
                <Sparkles aria-hidden="true" className="inline-block h-3.5 w-3.5 shrink-0 text-amber-400" />
                AI Opportunity Match
              </span>
            </div>
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#fca311] px-5 text-sm font-bold text-[#0b132b] transition hover:bg-[#ffb02e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fca311]" type="submit">
              <Icon name="search" size={16} /> Find Project Matches
            </button>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-emerald-400">🛡️ 100% Registry-Verified Network</span>
            <span aria-hidden="true">•</span>
            <span>GuardGrid AI is used exclusively to rank and match your crew&apos;s active certifications with compatible site demands—never to verify compliance.</span>
          </p>
          {searchMessage && <p aria-live="polite" className="mt-2 text-xs text-white/50">{searchMessage}</p>}
        </form>

        <ComplianceHub />
        <PredictiveExpiry />
        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-5 xl:gap-6">
          <div className="grid min-w-0 xl:col-span-2"><TarifvertragTracking /></div>
          <div className="min-w-0 xl:col-span-3" id="active-project-matches"><MobilizationPipeline query={submittedQuery} /></div>
        </div>
        <InductionsPanel />
      </main>
      <footer className="mt-8 border-t border-white/10 bg-[#0b132b]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span className="font-extrabold tracking-tight text-white">GuardGrid <span className="font-normal text-white/35">Subcontractor workspace</span></span>
          <span>Workforce compliance for German &amp; European heavy industry.</span>
          <a className="font-semibold transition hover:text-white" href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
