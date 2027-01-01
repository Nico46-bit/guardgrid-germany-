"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";
import { supabase } from "../lib/supabase/client";

type IconName =
  | "plane"
  | "arrow"
  | "shield"
  | "users"
  | "pin"
  | "check"
  | "menu"
  | "close"
  | "briefcase"
  | "file"
  | "clock"
  | "globe"
  | "building"
  | "search"
  | "spark"
  | "lock";

type RegistrationDetails = {
  company: string;
  businessId: string;
  specialisation: string;
  email: string;
  password: string;
  fairWorkStatus: string;
  ebaStatus: string;
  labourHireDeclarationConfirmed: boolean;
  postcode: string;
  indigenousTarget: string;
  publicLiabilityConfirmed: boolean;
  policyNumber: string;
  headOfficeLocation: string;
  operatingHubs: string[];
  annualSpend: string;
  tierOneContractor: boolean;
};

type EarlyAccessDetails = {
  company_name: string;
  country: string;
  specialisation: string;
  crew_size: string;
  email: string;
  phone: string;
};

type WaitlistRecord = {
  specialisation: string;
  country: string;
  crew_size: number;
  created_at: string;
};

function isSubcontractorRole(
  role: "Subcontractor" | "Principal",
): boolean {
  return role === "Subcontractor";
}

type LegalModal = "impressum" | "terms" | "privacy" | "gdpr";

type LegalDocument = {
  title: string;
  subtitle: string;
  content: string;
};

const legalDocuments: Record<Exclude<LegalModal, "impressum">, LegalDocument> = {
  terms: {
    title: "Terms of Use",
    subtitle:
      "GuardGrid Workforce Compliance Infrastructure — Institutional Access",
    content:
      "GuardGrid operates strictly as an automated B2B discovery and compliance-verification SaaS marketplace for incorporated entities. GuardGrid does not act as a labour-hire provider (Arbeitnehmerüberlassung), does not process commercial payments, and is not a party to off-platform contracts executed between Principals and Subcontractors.",
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "Data Protection & Sovereign Hosting Standards",
    content:
      "Corporate and compliance records are encrypted in transit and at rest (AES-256) and hosted exclusively on sovereign servers in Frankfurt, Germany, in full compliance with EU GDPR (DSGVO). Personal and corporate verification data is processed solely for statutory compliance checks and B2B matchmaking. For privacy inquiries, contact: nicobellini@flyincompliance.com.",
  },
  gdpr: {
    title: "GDPR Notice (DSGVO)",
    subtitle:
      "EU General Data Protection Regulation (Regulation (EU) 2016/679)",
    content:
      "Data processing is based on Art. 6(1)(b) and Art. 6(1)(f) GDPR for B2B verification (Handelsregister, EU VIES, A1, § 48b EStG, SOKA-BAU, BG/TÜV, and Krankenkasse clearances). Authorized entities retain full rights of access, rectification, erasure, and restriction of processing via nicobellini@flyincompliance.com.",
  },
};

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  const paths: Record<IconName, React.ReactNode> = {
    plane: (
      <>
        <path d="M12 2.5 20 5.8v5.1c0 5.2-3.2 8.8-8 10.6-4.8-1.8-8-5.4-8-10.6V5.8l8-3.3Z" strokeWidth="2.2" />
        <path d="m7.8 12.1 2.7 2.7 5.7-5.7" strokeWidth="2.2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: (
      <>
        <path d="M4 6h16" />
        <path d="M4 12h16" />
        <path d="M4 18h16" />
      </>
    ),
    close: (
      <>
        <path d="m18 6-12 12" />
        <path d="m6 6 12 12" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
      </>
    ),
    building: (
      <>
        <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
        <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01M16 13v.01M16 16v.01M16 19v.01" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1 2.5 2 1-2 1L19 21l-1-2.5-2-1 2-1 1-2.5Z" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
      </>
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}

const hubs = [
  {
    name: "Hamburg & North Sea",
    state: "HH",
    description:
      "Offshore wind farms, port infrastructure, shipyards & heavy logistics.",
    crews: 140,
    clans: [],
    indigenousOwned: false,
    supplyNationCertified: false,
  },
  {
    name: "Ruhr Valley",
    state: "NRW",
    description:
      "Chemical plant turnarounds, steelworks & industrial retrofits.",
    crews: 120,
    clans: [],
    indigenousOwned: false,
    supplyNationCertified: false,
  },
  {
    name: "Frankfurt & Rhine-Main",
    state: "HE",
    description:
      "Hyperscale data centers, Deutsche Bahn rail corridors & substations.",
    crews: 80,
    clans: [],
    indigenousOwned: false,
    supplyNationCertified: false,
  },
  {
    name: "Bavaria & Baden-Württemberg",
    state: "BY/BW",
    description:
      "Automotive plant turnarounds & SuedLink high-voltage grids.",
    crews: 75,
    clans: [],
    indigenousOwned: false,
    supplyNationCertified: false,
  },
  {
    name: "Baltic Coast & Rostock",
    state: "MV",
    description:
      "Offshore wind assembly, maritime engineering & green hydrogen hubs.",
    crews: 40,
    clans: [],
    indigenousOwned: false,
    supplyNationCertified: false,
  },
];

const subcontractorTypes = [
  "All Subcontractors",
  "Standard Companies",
  "EU Cross-Border & Regional Mittelstand",
] as const;

type SubcontractorType = (typeof subcontractorTypes)[number];

const integrationItems = [
  {
    title: "BG / TÜV safety verified",
    label: "GERMAN SAFETY CERTIFICATIONS",
    description:
      "BG and TÜV safety certifications cross-checked against statutory certificates before deployment.",
  },
  {
    title: "EU Posted Worker Validation",
    label: "A1 CERTIFICATE REGISTRY",
    description:
      "EU Posted Worker A1 Certificates and Vander Elst Visas for non-EU nationals employed by EU firms verified before mobilisation.",
  },
  {
    title: "Site Safety Certification",
    label: "CONTINUOUS DOCUMENT AUDIT",
    description:
      "Required trade, safety and site-induction certificates are audited and kept current.",
  },
  {
    title: "Insurance & corporate registry checks",
    label: "BUSINESS COMPLIANCE",
    description:
      "Handelsregister, EU VIES VAT data and €10M public & operational liability cover validated before engagement.",
  },
  {
    title: "German wage compliance",
    label: "INDUSTRIAL RELATIONS",
    description:
      "MiLoG, AEntG and applicable Tarifvertrag classifications and rates cross-referenced for compliant project delivery.",
  },
  {
    title: "Tax & social fund clearance",
    label: "FREISTELLUNGSBESCHEINIGUNG & SOKA-BAU",
    description:
      "Freistellungsbescheinigung (§ 48b EStG), SOKA-BAU social fund clearance, and Krankenkasse Unbedenklichkeitsbescheinigung (social security clearance) covered by automated OCR document auditing and expiry monitoring.",
  },
];

type PastProject = {
  name: string;
  milestones: { deliveredOnTime: number; total: number };
  workPackages: { completed: number; defectiveClaims: number; reworks: number };
  equipment: { condition: number; ageYears: number; preventiveMaintenance: number }[];
  hseAudits: { compliantChecks: number; totalChecks: number };
};

type HealthPillarKey = "schedule" | "quality" | "assets" | "site";

const pastProjects: PastProject[] = [
  {
    name: "North Sea Offshore Wind Expansion",
    milestones: { deliveredOnTime: 48, total: 52 },
    workPackages: { completed: 34, defectiveClaims: 1, reworks: 1 },
    equipment: [
      { condition: 4.5, ageYears: 3, preventiveMaintenance: 98 },
      { condition: 4, ageYears: 5, preventiveMaintenance: 94 },
      { condition: 5, ageYears: 2, preventiveMaintenance: 100 },
    ],
    hseAudits: { compliantChecks: 143, totalChecks: 150 },
  },
  {
    name: "Hamburg Port & Energy Transition",
    milestones: { deliveredOnTime: 36, total: 38 },
    workPackages: { completed: 28, defectiveClaims: 0, reworks: 1 },
    equipment: [
      { condition: 4.5, ageYears: 4, preventiveMaintenance: 96 },
      { condition: 4, ageYears: 6, preventiveMaintenance: 95 },
    ],
    hseAudits: { compliantChecks: 126, totalChecks: 130 },
  },
  {
    name: "Regional Grid Connection",
    milestones: { deliveredOnTime: 29, total: 32 },
    workPackages: { completed: 22, defectiveClaims: 1, reworks: 0 },
    equipment: [
      { condition: 4, ageYears: 5, preventiveMaintenance: 93 },
      { condition: 4.5, ageYears: 3, preventiveMaintenance: 97 },
    ],
    hseAudits: { compliantChecks: 108, totalChecks: 115 },
  },
];

function scoreFromPercentage(percentage: number) {
  return 1 + (Math.min(100, Math.max(0, percentage)) / 100) * 4;
}

function roundScore(score: number) {
  return Math.round(score * 10) / 10;
}

function calculateHealthPillars(projects: PastProject[]) {
  const milestoneTotals = projects.reduce(
    (totals, project) => ({
      onTime: totals.onTime + project.milestones.deliveredOnTime,
      total: totals.total + project.milestones.total,
    }),
    { onTime: 0, total: 0 },
  );
  const qualityTotals = projects.reduce(
    (totals, project) => ({
      completed: totals.completed + project.workPackages.completed,
      issues:
        totals.issues +
        project.workPackages.defectiveClaims +
        project.workPackages.reworks,
    }),
    { completed: 0, issues: 0 },
  );
  const equipment = projects.flatMap((project) => project.equipment);
  const auditTotals = projects.reduce(
    (totals, project) => ({
      compliant: totals.compliant + project.hseAudits.compliantChecks,
      total: totals.total + project.hseAudits.totalChecks,
    }),
    { compliant: 0, total: 0 },
  );
  const average = (values: number[]) =>
    values.reduce((total, value) => total + value, 0) / values.length;
  const onTimePercentage =
    (milestoneTotals.onTime / milestoneTotals.total) * 100;
  const defectFreePackages = Math.max(
    0,
    qualityTotals.completed - qualityTotals.issues,
  );
  const defectFreePercentage =
    (defectFreePackages / qualityTotals.completed) * 100;
  const equipmentCondition = average(equipment.map((asset) => asset.condition));
  const equipmentAge = average(equipment.map((asset) => asset.ageYears));
  const preventiveMaintenance = average(
    equipment.map((asset) => asset.preventiveMaintenance),
  );
  const ageRating = 5 - Math.min(4, Math.max(0, (equipmentAge - 1) / 2));
  const assetScore =
    equipmentCondition * 0.5 +
    ageRating * 0.2 +
    scoreFromPercentage(preventiveMaintenance) * 0.3;
  const siteCompliancePercentage =
    (auditTotals.compliant / auditTotals.total) * 100;

  return [
    {
      key: "schedule" as const,
      label: "Schedule Compliance",
      sublabel: "Milestones delivered on time",
      score: roundScore(scoreFromPercentage(onTimePercentage)),
      detail: `${milestoneTotals.onTime} of ${milestoneTotals.total} milestones across ${projects.length} past projects were delivered on or before the agreed date (${onTimePercentage.toFixed(1)}%).`,
      tooltip:
        "Calculated from the percentage of past-project milestones delivered on or before their agreed dates.",
    },
    {
      key: "quality" as const,
      label: "Quality Assurance",
      sublabel: "Defect-free work packages",
      score: roundScore(scoreFromPercentage(defectFreePercentage)),
      detail: `${defectFreePackages} of ${qualityTotals.completed} completed work packages had no defective-work claims or reworks (${defectFreePercentage.toFixed(1)}%).`,
      tooltip:
        "Calculated from the share of completed past-project work packages without defective-work claims or reworks.",
    },
    {
      key: "assets" as const,
      label: "Asset Reliability",
      sublabel: "Equipment condition and maintenance",
      score: roundScore(assetScore),
      detail: `${equipment.length} declared assets average ${equipmentCondition.toFixed(1)}/5 in mechanical condition, ${equipmentAge.toFixed(1)} years in age, and ${preventiveMaintenance.toFixed(1)}% preventive-maintenance completion. Condition, age and maintenance are weighted 50%, 20% and 30%.`,
      tooltip:
        "Calculated from declared equipment: mechanical condition (50%), age (20%) and preventive-maintenance completion (30%).",
    },
    {
      key: "site" as const,
      label: "Site Management & HSE",
      sublabel: "Safety, health and environment",
      score: roundScore(scoreFromPercentage(siteCompliancePercentage)),
      detail: `${auditTotals.compliant} of ${auditTotals.total} safety, health and environmental audit checks across past major projects met site standards (${siteCompliancePercentage.toFixed(1)}%).`,
      tooltip:
        "Calculated from past major project safety, health and environmental checks completed in compliance with site standards.",
    },
  ];
}

function OperationalHealthScore() {
  const [expandedPillar, setExpandedPillar] =
    useState<HealthPillarKey | null>("schedule");
  const pillars = calculateHealthPillars(pastProjects);
  const statutoryMetrics = [
    {
      label: "Posted-Worker & Wage Compliance",
      score: 5,
      detail:
        "A1 certificates, MiLoG/AEntG wage compliance and mandatory safety certifications verified across 100% of active personnel.",
    },
    {
      label: "Industrial Relations & Wage Fidelity",
      score: 5,
      detail:
        "MiLoG, AEntG and Tarifvertrag wage and collective bargaining compliance.",
    },
  ];
  const overallScore = roundScore(
    [
      ...pillars.map((pillar) => pillar.score),
      ...statutoryMetrics.map((metric) => metric.score),
    ].reduce((total, score) => total + score, 0) /
      (pillars.length + statutoryMetrics.length),
  );

  return (
    <section
      aria-labelledby="operational-health-heading"
      className="rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            className="text-sm font-bold text-white"
            id="operational-health-heading"
          >
            Operational Health Score
          </h3>
          <p className="mt-1 text-xs text-white/45">
            Based on {pastProjects.length} completed Tier-1 projects
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-label="Registry APIs and document audits verified"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[0.68rem] font-semibold text-emerald-300"
            title="Handelsregister and EU VIES are checked via registry APIs; A1 and related compliance documents are audited with automated OCR and expiry monitoring."
          >
            <Icon name="shield" size={14} />
            Registry APIs &amp; Document Audits
          </span>
          <span
            aria-label="Principal-Verified Track Record"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/25 bg-slate-400/10 px-2.5 py-1.5 text-[0.68rem] font-semibold text-slate-300"
            title="Project performance ratings submitted by verified Principals upon completion."
          >
            <Icon name="shield" size={14} />
            Principal-Verified Track Record
          </span>
          <span
            aria-label={`Overall operational health score: ${overallScore} out of 5 stars`}
            className="inline-flex items-center gap-1.5 rounded-full border border-flyin/25 bg-flyin/10 px-2.5 py-1.5 text-xs font-bold text-flyin"
          >
            <span aria-hidden="true">★</span>
            {overallScore} / 5
          </span>
        </div>
      </div>

      <div
        aria-label={`Overall operational health score ${overallScore} out of 5 stars`}
        className="sr-only"
        role="img"
      >
        {`${overallScore} out of 5 stars`}
      </div>

      <div className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
        <p className="sm:col-span-2 text-[0.62rem] font-bold tracking-[0.08em] text-slate-400">
          VERIFIED BY TIER-1 PRINCIPALS &amp; COMPLETION CERTIFICATES
        </p>
        {pillars.map((pillar) => {
          const isExpanded = expandedPillar === pillar.key;
          const detailId = `health-pillar-${pillar.key}-detail`;

          return (
            <div className="min-w-0" key={pillar.key}>
              <button
                aria-controls={detailId}
                aria-expanded={isExpanded}
                aria-label={`${pillar.label}: ${pillar.score} out of 5 stars. ${pillar.tooltip}`}
                className="w-full rounded-lg text-left outline-none transition hover:bg-white/[0.045] focus-visible:ring-2 focus-visible:ring-flyin"
                onClick={() =>
                  setExpandedPillar(isExpanded ? null : pillar.key)
                }
                title={pillar.tooltip}
                type="button"
              >
                <span className="flex items-center justify-between gap-2 px-2 pt-2">
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-white/85">
                      {pillar.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[0.65rem] text-white/40">
                      {pillar.sublabel}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xs font-bold text-flyin"
                  >
                    ★ {pillar.score} / 5
                  </span>
                </span>
                <span className="mx-2 mb-2 mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-flyin transition-[width] duration-300"
                    style={{ width: `${(pillar.score / 5) * 100}%` }}
                  />
                </span>
              </button>
              {isExpanded && (
                <p
                  className="px-2 pb-2 text-[0.68rem] leading-5 text-white/55"
                  id={detailId}
                >
                  {pillar.detail}
                </p>
              )}
            </div>
          );
        })}
        <p className="sm:col-span-2 mt-2 text-[0.62rem] font-bold tracking-[0.08em] text-emerald-300">
          VERIFIED BY REGISTRY APIS &amp; DOCUMENT AUDITS (HANDELSREGISTER · EU VIES · A1)
        </p>
        {statutoryMetrics.map((metric) => (
          <div className="min-w-0 rounded-lg px-2 pt-2" key={metric.label}>
            <span className="flex items-center justify-between gap-2">
              <span className="min-w-0 text-xs font-semibold text-white/85">
                {metric.label}
              </span>
              <span className="shrink-0 text-xs font-bold text-flyin">
                ★ {metric.score.toFixed(1)} / 5
              </span>
            </span>
            <span className="my-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-flyin"
                style={{ width: `${(metric.score / 5) * 100}%` }}
              />
            </span>
            <span className="block text-[0.68rem] leading-5 text-white/55">
              {metric.detail}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 border-t border-white/10 pt-3 text-[0.65rem] leading-5 text-white/40">
        Statutory compliance is verified via official registry APIs and automated document audits with expiry monitoring. Performance ratings come exclusively from verified Principals upon project completion—never self-reported by subcontractors.
      </p>
    </section>
  );
}

function AssetVerificationPassport() {
  return (
    <section
      aria-labelledby="asset-passport-heading"
      className="mt-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            className="text-sm font-bold text-white"
            id="asset-passport-heading"
          >
            Asset Verification Passport
          </h3>
          <p className="mt-1 text-xs text-white/45">
            Verified machinery inventory and operating documentation
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[0.68rem] font-semibold text-emerald-300">
          <Icon name="shield" size={14} />
          Assets Verified
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <article className="rounded-lg border border-white/10 bg-[#0f1933] p-4">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-xs font-bold leading-5 text-white/85">
              Insurance &amp; Registration Document Audit
            </h4>
            <span
              aria-label="Verified"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"
            >
              <Icon name="check" size={14} />
            </span>
          </div>
          <p className="mt-2 text-[0.68rem] leading-5 text-white/50">
            Automated OCR and digital certificate auditing of heavy vehicle
            registration papers (Zulassungsbescheinigung) and active plant
            machinery insurance policies verify asset age, coverage, and legal
            operation status.
          </p>
        </article>
        <article className="rounded-lg border border-white/10 bg-[#0f1933] p-4">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-xs font-bold leading-5 text-white/85">
              Digital Maintenance Log &amp; Compliance
            </h4>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-[0.62rem] font-bold text-emerald-300">
              <Icon name="check" size={12} />
              Active
            </span>
          </div>
          <p className="mt-2 text-[0.68rem] leading-5 text-white/50">
            Plant risk assessments and statutory BG / TÜV technical
            certificates required for German worksites are attached and active.
          </p>
        </article>
      </div>
    </section>
  );
}

function CheckLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-sm leading-6 text-slate-600">
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700">
        <Icon name="check" size={13} />
      </span>
      <span>{children}</span>
    </li>
  );
}

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModal | null>(
    null,
  );
  const [preOnboardingOpen, setPreOnboardingOpen] = useState(false);
  const [partnerRequestSubmitted, setPartnerRequestSubmitted] = useState(false);
  const [registrationPanelMode, setRegistrationPanelMode] = useState<
    "project" | "subcontractor"
  >("project");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeState, setActiveState] = useState("All Regions");
  const [activeClan, setActiveClan] = useState("All Regional Partners");
  const [subcontractorType, setSubcontractorType] =
    useState<SubcontractorType>("All Subcontractors");
  const [crewSearch, setCrewSearch] = useState("");
  const [registrationRole, setRegistrationRole] = useState<
    "Subcontractor" | "Principal"
  >("Subcontractor");
  const [previewMode, setPreviewMode] = useState<
    "Subcontractor" | "Megaproject"
  >("Subcontractor");
  const [submitted, setSubmitted] = useState(false);
  const [earlyAccessDetails, setEarlyAccessDetails] =
    useState<EarlyAccessDetails>({
      company_name: "",
      country: "",
      specialisation: "",
      crew_size: "",
      email: "",
      phone: "",
    });
  const [earlyAccessError, setEarlyAccessError] = useState("");
  const [earlyAccessSubmitting, setEarlyAccessSubmitting] = useState(false);
  const [waitlistRecords, setWaitlistRecords] = useState<WaitlistRecord[]>([]);
  const [waitlistLoading, setWaitlistLoading] = useState(true);
  const [waitlistError, setWaitlistError] = useState("");
  const [registrationStep, setRegistrationStep] = useState(1);
  const [registrationError, setRegistrationError] = useState("");
  const [registrationSubmitting, setRegistrationSubmitting] = useState(false);
  const [registrationErrors, setRegistrationErrors] = useState<
    Record<string, string>
  >({});
  const [registrationDetails, setRegistrationDetails] =
    useState<RegistrationDetails>({
      company: "",
      businessId: "",
      specialisation: "",
      email: "",
      password: "",
      fairWorkStatus: "",
      ebaStatus: "",
      labourHireDeclarationConfirmed: false,
      postcode: "",
      indigenousTarget: "",
      publicLiabilityConfirmed: false,
      policyNumber: "",
      headOfficeLocation: "",
      operatingHubs: [],
      annualSpend: "",
      tierOneContractor: false,
    });
  const canContinueFromAccountStep =
    registrationDetails.company.trim().length > 0 &&
    registrationDetails.email.trim().includes("@") &&
    registrationDetails.password.trim().length > 0;
  const activeLegalDocument =
    activeLegalModal && activeLegalModal !== "impressum"
      ? legalDocuments[activeLegalModal]
      : null;
  const registrationFormRef = useRef<HTMLFormElement>(null);
  const registrationPanelFormRef = useRef<HTMLFormElement>(null);

  const filteredHubs = hubs.filter((hub) => {
    const stateMatches =
      activeState === "All Regions" || hub.state === activeState;
    const typeMatches = true;
    const clanMatches = true;
    const searchMatches = [
      hub.name,
      hub.state,
      hub.description,
      ...hub.clans,
    ]
      .join(" ")
      .toLowerCase()
      .includes(crewSearch.trim().toLowerCase());
    return stateMatches && typeMatches && clanMatches && searchMatches;
  });
  const hubGridColumns =
    "md:grid-cols-[minmax(0,1.8fr)_minmax(0,0.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]";

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!partnerModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPartnerModalOpen(false);
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [partnerModalOpen]);

  useEffect(() => {
    if (!activeLegalModal) return;

    const previousOverflow = document.body.style.overflow;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveLegalModal(null);
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeLegalModal]);

  useEffect(() => {
    if (!preOnboardingOpen) return;

    const previousOverflow = document.body.style.overflow;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPreOnboardingOpen(false);
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [preOnboardingOpen]);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<
      NonNullable<typeof supabase>["channel"]
    > | null = null;

    async function loadWaitlist() {
      if (!supabase) {
        setWaitlistError("Pre-registered crews could not be loaded.");
        setWaitlistLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("subcontractor_waitlist")
          .select("specialisation,country,crew_size,created_at")
          .eq("approved", true)
          .order("created_at", { ascending: false })
          .limit(12);

        if (!active) return;
        if (error) throw error;

        setWaitlistRecords((data ?? []) as WaitlistRecord[]);
        setWaitlistError("");
      } catch {
        if (active) {
          setWaitlistError("Pre-registered crews could not be loaded.");
        }
      } finally {
        if (active) setWaitlistLoading(false);
      }
    }

    loadWaitlist();

    if (supabase) {
      try {
        channel = supabase
          .channel("subcontractor_waitlist_changes")
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "subcontractor_waitlist",
            },
            (payload) => {
              const record = payload.new as WaitlistRecord & {
                approved?: boolean;
              };
              if (record.approved !== true) return;

              setWaitlistRecords((current) =>
                [
                  {
                    specialisation: record.specialisation,
                    country: record.country,
                    crew_size: record.crew_size,
                    created_at: record.created_at,
                  },
                  ...current,
                ].slice(0, 12),
              );
            },
          )
          .subscribe();
      } catch {
        if (active) {
          setWaitlistError("Pre-registered crews could not be loaded.");
        }
      }
    }

    return () => {
      active = false;
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, []);

  async function handleRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateRegistrationStep(event.currentTarget)) return;

    if (registrationRole !== "Principal") {
      setSubmitted(true);
      return;
    }

    setRegistrationError("");
    setRegistrationSubmitting(true);

    try {
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      const details = {
        headOfficeLocation: registrationDetails.headOfficeLocation.trim(),
        indigenousTarget: registrationDetails.indigenousTarget,
        operatingHubs: registrationDetails.operatingHubs,
        annualSpend: registrationDetails.annualSpend,
        tierOneContractor: registrationDetails.tierOneContractor,
      };

      const { error } = await supabase
        .from("principal_waitlist")
        .insert([
          {
            company_name: registrationDetails.company.trim(),
            industry_sector: registrationDetails.specialisation,
            work_email: registrationDetails.email.trim(),
            details,
          },
        ]);

      if (error) throw error;

      setRegistrationDetails((current) => ({ ...current, password: "" }));
      setSubmitted(true);
    } catch (error) {
      const supabaseError = error as { message?: string };
      setRegistrationError(
        supabaseError?.message ||
          JSON.stringify(error) ||
          "Unable to submit the Principal registration.",
      );
    } finally {
      setRegistrationSubmitting(false);
    }
  }

  async function handleEarlyAccessRegistration(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setEarlyAccessError("");
    setEarlyAccessSubmitting(true);

    try {
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      const crewSize = Number(earlyAccessDetails.crew_size);
      const { error } = await supabase
        .from("subcontractor_waitlist")
        .insert([
          {
            company_name: earlyAccessDetails.company_name.trim(),
            country: earlyAccessDetails.country,
            specialisation: earlyAccessDetails.specialisation,
            crew_size: crewSize,
            email: earlyAccessDetails.email.trim(),
            phone: earlyAccessDetails.phone.trim() || null,
          },
        ]);

      if (error) throw error;
      setSubmitted(true);
    } catch (error) {
      const supabaseError = error as { message?: string };
      setEarlyAccessError(
        supabaseError?.message ||
          JSON.stringify(error) ||
          "Unknown Supabase error",
      );
    } finally {
      setEarlyAccessSubmitting(false);
    }
  }

  function updateEarlyAccessField<K extends keyof EarlyAccessDetails>(
    field: K,
    value: EarlyAccessDetails[K],
  ) {
    setEarlyAccessDetails((current) => ({ ...current, [field]: value }));
  }

  function validateRegistrationStep(
    form = registrationFormRef.current,
  ) {
    const stepElement =
      form?.querySelector<HTMLElement>(
        `[data-registration-step="${registrationStep}"]`,
      );
    if (!stepElement) {
      setRegistrationError("The registration step could not be validated.");
      return false;
    }

    const fields = Array.from(
      stepElement.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        "input, select",
      ),
    );
    const errors: Record<string, string> = {};
    for (const field of fields) {
      const { validity, name, value } = field;
      let message = "";

      if (validity.valueMissing) {
        if (name === "publicLiability") {
          message =
            "Please accept the mandatory €10M EUR Public & Operational Liability (Betriebshaftpflicht) compliance requirement to proceed.";
        } else if (name === "labourHireDeclaration") {
          message =
            "Please confirm the incorporated entity and independent subcontractor declaration to proceed.";
        } else if (name === "tierOneContractor") {
          message = "Please confirm your Tier-1 contractor status to proceed.";
        } else {
          message = "This field is required.";
        }
      } else if (name === "businessId" && !/^\d{11}$/.test(value)) {
        message = "Enter a valid Handelsregister ID or EU VIES VAT ID.";
      } else if (validity.typeMismatch) {
        message = "Enter a valid email address.";
      } else if (validity.patternMismatch) {
        message = "Enter a valid 5-digit German postcode.";
      } else if (validity.tooShort) {
        message = `Enter at least ${field.getAttribute("minlength")} characters.`;
      } else if (validity.rangeUnderflow || validity.rangeOverflow) {
        message = "Enter a percentage between 0 and 100.";
      }
      if (message) errors[name] = message;
    }

    if (registrationStep === 2) {
      if (
        registrationRole === "Subcontractor" &&
        !registrationDetails.labourHireDeclarationConfirmed
      ) {
        errors.labourHireDeclaration =
          "Please confirm the incorporated entity and independent subcontractor declaration to proceed.";
      }
      if (
        registrationRole === "Principal" &&
        registrationDetails.operatingHubs.length === 0
      ) {
        errors.operatingHubs = "Select at least one main regional operating hub.";
      }
    }

    if (registrationStep === 3) {
      if (
        registrationRole === "Subcontractor" &&
        !registrationDetails.publicLiabilityConfirmed
      ) {
        errors.publicLiability =
          "Please accept the mandatory €10M EUR Public & Operational Liability (Betriebshaftpflicht) compliance requirement to proceed.";
      }
      if (
        registrationRole === "Principal" &&
        !registrationDetails.tierOneContractor
      ) {
        errors.tierOneContractor =
          "Please confirm your Tier-1 contractor status to proceed.";
      }
    }

    setRegistrationErrors((current) => {
      const next = { ...current };
      for (const field of fields) delete next[field.name];
      delete next.operatingHubs;
      Object.assign(next, errors);
      return next;
    });
    setRegistrationError("");
    return Object.keys(errors).length === 0;
  }

  function updateRegistrationField<K extends keyof RegistrationDetails>(
    field: K,
    value: RegistrationDetails[K],
  ) {
    setRegistrationDetails((current) => ({ ...current, [field]: value }));
    setRegistrationErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function registrationFieldProps(name: string) {
    const hasError = Boolean(registrationErrors[name]);
    return {
      "aria-describedby": hasError ? `registration-error-${name}` : undefined,
      "aria-invalid": hasError,
    };
  }

  function renderRegistrationFieldError(name: string) {
    const message = registrationErrors[name];
    return message ? (
      <p
        className="mt-1.5 text-xs text-red-500"
        id={`registration-error-${name}`}
        role="alert"
      >
        {message}
      </p>
    ) : null;
  }

  function continueRegistration(form?: HTMLFormElement | null) {
    if (!validateRegistrationStep(form ?? undefined)) return;
    setRegistrationStep((step) => Math.min(step + 1, 3));
  }

  function openSubcontractorRegistration() {
    setRegistrationRole("Subcontractor");
    setRegistrationStep(1);
    setRegistrationErrors({});
    setRegistrationError("");
    setRegistrationPanelMode("subcontractor");
    setIsOpen(true);
  }

  function openProjectRegistration() {
    setRegistrationPanelMode("project");
    setIsOpen(true);
  }

  function openPartnerModal() {
    setPartnerRequestSubmitted(false);
    setPartnerModalOpen(true);
  }

  function closePartnerModal() {
    setPartnerModalOpen(false);
  }

  function handlePartnerRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPartnerRequestSubmitted(true);
  }

  function handleProjectRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function goToPreview(mode: "Subcontractor" | "Megaproject") {
    setPreviewMode(mode);
    document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main>
      <div className="bg-[#070b16] text-white">
        <div
          aria-label="Platform views"
          className="page-shell flex h-11 items-center gap-1 overflow-x-auto py-1.5"
          role="tablist"
        >
          <button
            aria-selected="true"
            className="flex h-full min-w-36 flex-1 items-center justify-center gap-2 rounded-lg bg-flyin px-4 text-xs font-bold text-ink sm:max-w-56"
            role="tab"
          >
            <SendHorizontal aria-hidden="true" className="shrink-0 -rotate-45" size={14} strokeWidth={1.8} />
            Landing
          </button>
          <a
            className="flex h-full min-w-28 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white sm:max-w-56"
            href="/dashboard"
          >
            <Icon name="briefcase" size={14} />
            Crews
          </a>
          <a
            className="flex h-full min-w-28 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white sm:max-w-56"
            href="/principal"
          >
            <Icon name="building" size={14} />
            Principals
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="page-shell flex h-16 items-center justify-between">
          <a
            aria-label="GuardGrid home"
            className="flex shrink-0 items-center gap-2.5"
            href="#top"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-flyin shadow-sm">
              <Icon name="plane" size={21} />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-ink">
              GuardGrid
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="#how-it-works">
              How it works
            </a>
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="#availability">
              Live availability
            </a>
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="#pricing">
              Pricing
            </a>
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="#register">
              Register
            </a>
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="/principal">
              Principals
            </a>
            <a className="text-sm font-medium text-slate-600 hover:text-ink" href="#partners">
              Local Content
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              className="button-dark hidden min-h-10 rounded-xl px-4 text-sm sm:inline-flex"
              href="#register"
            >
              Get started
            </a>
            <button
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-ink transition hover:bg-slate-50 lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              <Icon name={menuOpen ? "close" : "menu"} size={20} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="absolute inset-x-0 top-full border-t border-slate-100 bg-white px-4 pb-5 pt-2 shadow-lg lg:hidden"
          >
            {[
              ["How it works", "#how-it-works"],
              ["Live availability", "#availability"],
              ["Pricing", "#pricing"],
              ["Register", "#register"],
              ["Principals", "/principal"],
              ["Local Content", "#partners"],
            ].map(([label, href]) => (
              <a
                className="block border-b border-slate-100 py-3.5 text-sm font-semibold text-slate-700 last:border-0"
                href={href}
                key={href}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <section
        className="relative isolate overflow-hidden bg-ink text-white"
        id="top"
      >
        <img
          alt="Industrial engineers wearing safety helmets and high-visibility vests viewing an electrical substation and offshore wind farm in Germany"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-30"
          fetchPriority="high"
          src="/images/hero-germany.jpg"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 via-ink/80 to-ink"
        />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 md:py-32 lg:px-8">
          <div className="max-w-[760px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-flyin/40 bg-ink/45 px-3.5 py-1.5 text-[0.69rem] font-bold uppercase tracking-[0.1em] text-flyin backdrop-blur-sm sm:text-xs">
              <Icon name="shield" size={15} />
              Workforce compliance for German &amp; European heavy industry
            </div>
            <h1 className="text-balance max-w-[740px] text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl lg:leading-tight">
              Verified industrial crews, matched in{" "}
              <span className="text-flyin">seconds.</span>
            </h1>
            <p className="mt-6 max-w-[680px] text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              GuardGrid instantly matches pre-vetted specialist subcontractors with active principal projects across Germany&apos;s offshore wind, port infrastructure, energy transmission, chemical turnarounds, and civil engineering sectors.
            </p>
            <aside
              aria-label="German and EU compliance verification"
              className="mt-6 flex max-w-[680px] items-start gap-4 rounded-xl border border-white/10 bg-zinc-900/50 p-4 sm:p-5"
              role="note"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-flyin/20 bg-flyin/10 text-flyin">
                <Icon name="lock" size={18} />
              </span>
              <p className="text-sm leading-6 text-white/75">
                GuardGrid operates as an independent software-as-a-service compliance infrastructure for German and European heavy industry. Live Handelsregister and EU VIES VAT registry APIs are combined with automated OCR and AI document auditing for Freistellungsbescheinigung (§ 48b EStG), SOKA-BAU clearance, EU Posted Worker A1 Certificates, MiLoG, AEntG, Tarifvertrag and BG / TÜV safety certifications. Continuous expiry monitoring suspends non-compliant crews before site access.
              </p>
            </aside>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a className="button-primary w-full sm:w-auto" href="#register">
                Register your crew <Icon name="arrow" size={17} />
              </a>
              <a
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                href="#availability"
              >
                View live availability
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-white/80 sm:text-sm">
              {[
                "Instant B2B matching",
                "Pre-verified compliance",
                "Cross-state coverage",
                "Handelsregister + EU VIES VAT APIs",
                "OCR & AI certificate audits",
                "A1 Posted Worker verification",
                "MiLoG / AEntG / Tarifvertrag compliance",
                "BG / TÜV safety monitoring",
                "Sozialversicherung & Krankenkasse Audits",
              ].map((benefit) => (
                <span className="inline-flex items-center gap-2" key={benefit}>
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-400/20 text-emerald-300">
                    <Icon name="check" size={11} />
                  </span>
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0B1120] py-20 text-white md:py-28">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Trusted Architecture
            </span>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Verified by Official APIs. Matched by AI.
            </h2>
            <p className="mt-5 text-sm leading-6 text-slate-400 sm:text-base sm:leading-7">
              In heavy industry, compliance cannot be guessed. Every company
              and crew on GuardGrid is pre-vetted through German and EU
              registries and document audits before entering the network—our AI is dedicated
              strictly to finding your best operational match.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <Icon name="shield" size={24} />
                </span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-emerald-400">
                  Layer 1 <span aria-hidden="true">•</span> Hard Compliance
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold tracking-tight text-white">
                Live Registry APIs &amp; Document Audits
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Real-time corporate and tax registry verification via Handelsregister
                API and EU VIES VAT API is combined with automated OCR and AI
                document auditing for Freistellungsbescheinigung (§ 48b EStG),
                SOKA-BAU clearance, EU Posted Worker A1 Certificates, MiLoG,
                AEntG, Tarifvertrag and BG / TÜV safety certifications, plus
                Sozialversicherung (Krankenkasse) clearance documents audited
                for Generalunternehmerhaftung risk.
                Continuous expiry monitoring suspends non-compliant crews before
                site access.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                  <Icon name="spark" size={24} />
                </span>
                <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-amber-400">
                  Layer 2 <span aria-hidden="true">•</span> Smart Discovery
                </span>
              </div>
              <h3 className="mt-6 text-xl font-bold tracking-tight text-white">
                AI-Powered Operational Matching
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Once verified, our AI engine works exclusively to connect the
                right people to the right site. It analyzes principal project
                requirements and matches them with pre-vetted Subcontractor
                crews based on skills, site inductions, and mobilisation
                readiness. AI only supports matchmaking and ranking; it never
                verifies compliance.
              </p>
            </article>
          </div>

          <p className="mx-auto mt-8 flex max-w-fit flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-slate-800 bg-[#111827] px-4 py-3 text-center text-xs font-medium text-slate-300 sm:gap-x-3 sm:px-5 sm:text-sm">
            <span>Official Registries (API)</span>
            <span aria-hidden="true" className="text-emerald-400">➔</span>
            <span>Pre-Verified Network</span>
            <span aria-hidden="true" className="text-amber-400">➔</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles aria-hidden="true" className="inline-block h-3.5 w-3.5 shrink-0 text-amber-400" />
              AI Match Engine
            </span>
            <span aria-hidden="true" className="text-amber-400">➔</span>
            <span>Faster Mobilisation</span>
          </p>
        </div>
      </section>

      <section className="scroll-mt-16 bg-white py-20 md:py-28" id="how-it-works">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">How GuardGrid works</span>
            <h2 className="section-heading mt-4">
              Verified crews and active projects, matched in seconds
            </h2>
            <p className="section-copy">
              GuardGrid is a discovery and compliance-verification marketplace for
              Germany&apos;s and Europe&apos;s heavy-industry businesses. Find a relevant crew
              or active project, review its compliance profile, then connect
              directly.
            </p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {[
              {
                icon: "users" as const,
                title: "For Subcontractors",
                copy: "List your crew once and find active principal projects in your region as they become available. Your verified profile helps principals assess fit quickly.",
                points: ["Pre-verified profile", "Instant project matching", "Regional opportunities"],
              },
              {
                icon: "building" as const,
                title: "For Principals",
                copy: "Find and shortlist pre-verified field crews in seconds, with regional availability and compliance information visible before you connect.",
                points: [
                  "Instant crew matching",
                  "Pre-verified compliance",
                  "Regional availability",
                  "Generalunternehmerhaftung (Solidary Liability) & Zoll Audit Trail: Automated verification across the tier-1 supply chain to mitigate principal and customs risk.",
                ],
              },
              {
                icon: "globe" as const,
                title: "For Local Communities",
                copy: "Keep project opportunities close to home. GuardGrid gives regional Mittelstand businesses visibility, access and proof of local economic impact.",
                points: [
                  "Local-first procurement",
                  "Verified local businesses",
                  "Transparent reporting",
                ],
              },
            ].map((role) => (
              <article className="card flex flex-col p-6 sm:p-7" key={role.title}>
                <span className="icon-box">
                  <Icon name={role.icon} size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">
                  {role.title}
                </h3>
                <p className="mt-3 min-h-[108px] text-sm leading-6 text-slate-600">
                  {role.copy}
                </p>
                <ul className="mt-3 space-y-2 border-t border-slate-100 pt-4">
                  {role.points.map((point) => (
                    <CheckLine key={point}>{point}</CheckLine>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-4xl rounded-xl bg-amber-50 px-5 py-4 text-center text-xs leading-5 text-amber-950/80 sm:text-sm">
            Includes mandatory validation of €10M EUR Public &amp; Operational Liability
            (Betriebshaftpflicht), Professional Indemnity, and statutory German
            employees&apos; compensation insurance policies.
          </p>
        </div>
      </section>

      <section className="scroll-mt-16 bg-muted py-20 md:py-28" id="availability">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">Live regional availability</span>
            <h2 className="section-heading mt-4">
              Crews mobilising across tier-1 hubs
            </h2>
            <p className="section-copy">
              Real-time field personnel capacity across Germany&apos;s offshore
              wind, ports, energy transmission, chemical and infrastructure sectors. Figures
              update as crews clear compliance and confirm mobilisation.
            </p>
          </div>

          <label className="relative mx-auto mt-10 block max-w-2xl">
            <span className="sr-only">Search crews by skill, equipment, or region</span>
            <Icon
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              name="search"
              size={19}
            />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-flyin focus:ring-2 focus:ring-flyin/20"
              onChange={(event) => {
                const query = event.currentTarget.value;
                setCrewSearch(query);
                if (!query.trim()) {
                  setActiveState("All Regions");
                  setActiveClan("All Regional Partners");
                }
              }}
              placeholder="Search crews by skill, equipment, or region..."
              type="search"
              value={crewSearch}
            />
          </label>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "All Regions", number: "455", active: true },
              { label: "HH", detail: "Hamburg & North Sea", number: "140" },
              { label: "NRW", detail: "Ruhr Valley", number: "120" },
              { label: "HE", detail: "Frankfurt & Rhine-Main", number: "80" },
              { label: "BY/BW", detail: "Bavaria & Baden-Württemberg", number: "75" },
              { label: "MV", detail: "Baltic Coast & Rostock", number: "40" },
            ].map((state) => (
              <button
                aria-pressed={activeState === state.label}
                className={`flex min-h-[78px] items-center justify-between rounded-xl border px-4 text-left transition ${
                  activeState === state.label
                    ? "border-ink bg-ink text-white shadow-md"
                    : "border-slate-200 bg-white text-ink hover:border-flyin"
                }`}
                key={state.label}
                onClick={() => setActiveState(state.label)}
                type="button"
              >
                <span>
                  <span className="block font-bold">{state.label}</span>
                  {state.detail && (
                    <span
                      className={`mt-0.5 block text-xs ${
                        activeState === state.label
                          ? "text-white/60"
                          : "text-slate-500"
                      }`}
                    >
                      {state.detail}
                    </span>
                  )}
                </span>
                <span className="text-2xl font-extrabold">{state.number}</span>
              </button>
            ))}
          </div>

          <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div>
              <p className="text-[0.68rem] font-extrabold tracking-[0.12em] text-slate-500">
                SUBCONTRACTOR TYPE
              </p>
              <div
                aria-label="Filter by subcontractor type"
                className="mt-3 flex flex-wrap gap-2"
                role="group"
              >
                {subcontractorTypes.map((type) => (
                  <button
                    aria-pressed={subcontractorType === type}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      subcontractorType === type
                        ? "border-ink bg-ink text-white"
                        : "border-slate-200 text-slate-600 hover:border-flyin"
                    }`}
                    key={type}
                    onClick={() => {
                      setSubcontractorType(type);
                      if (type !== "EU Cross-Border & Regional Mittelstand") {
                        setActiveClan("All Regional Partners");
                      }
                    }}
                    type="button"
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            {subcontractorType === "EU Cross-Border & Regional Mittelstand" && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-[0.68rem] font-extrabold tracking-[0.12em] text-slate-500">
                  REGIONAL PROCUREMENT PARTNERS
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "All Regional Partners",
                    "IHK Hamburg",
                    "IHK NRW",
                    "IHK Frankfurt",
                    "Bavarian Industry Partners",
                  ].map((clan) => (
                    <button
                      aria-pressed={activeClan === clan}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        activeClan === clan
                          ? "border-amber-300 bg-amber-50 text-amber-950"
                          : "border-slate-200 text-slate-600 hover:border-amber-300"
                      }`}
                      key={clan}
                      onClick={() => setActiveClan(clan)}
                      type="button"
                    >
                      {clan}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
            <span>
              Showing {filteredHubs.length} hubs ·{" "}
              {filteredHubs.reduce((total, hub) => total + hub.crews, 0)} crews
              nationally
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Available crews by region hub
            </span>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className={`hidden ${hubGridColumns} gap-4 border-b border-slate-200 bg-slate-50 px-6 py-3 text-[0.68rem] font-extrabold tracking-[0.08em] text-slate-500 md:grid`}>
              <span>REGION HUB</span>
              <span>STATE</span>
              <span>AVAILABLE CREWS</span>
              <span>STATUS</span>
              <span>CONTACT</span>
            </div>
            {filteredHubs.map((hub) => (
              <article
                className={`grid gap-3 border-b border-slate-100 px-5 py-5 last:border-0 sm:px-6 ${hubGridColumns} md:items-center md:gap-4`}
                key={hub.name}
              >
                <div>
                  <h3 className="font-bold text-ink">{hub.name}</h3>
                  <p className="mt-1 max-w-lg text-xs leading-5 text-slate-500">
                    {hub.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded bg-slate-100 px-2 py-1 text-[0.63rem] font-semibold text-slate-600">
                      Handelsregister / EU VIES Verified
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-1 text-[0.63rem] font-semibold text-slate-600">
                      €10M EUR Liability
                    </span>
                    {hub.supplyNationCertified && (
                      <span
                        aria-label="A1 Posted Worker and regional Mittelstand verified"
                        className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-[0.63rem] font-semibold text-emerald-800"
                      >
                        <Icon name="check" size={12} />
                        EU Cross-Border &amp; Regional Mittelstand Verified
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-600">
                  <span className="mr-2 text-xs font-bold text-slate-400 md:hidden">
                    STATE
                  </span>
                  {hub.state}
                </span>
                <span className="text-sm font-semibold text-ink">
                  <span className="mr-2 text-xs font-bold text-slate-400 md:hidden">
                    AVAILABLE CREWS
                  </span>
                  <strong className="text-lg">{hub.crews}</strong>{" "}
                  <span className="text-slate-500">crews</span>
                </span>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available now
                </span>
                <a
                  aria-label={`Contact ${hub.name} directly`}
                  className="button-primary inline-flex w-fit items-center justify-center gap-2 whitespace-nowrap px-4 py-2.5 text-xs"
                  href="#register"
                >
                  Contact Direct <Icon name="arrow" size={14} />
                </a>
              </article>
            ))}
            {filteredHubs.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-slate-500">
                No hubs match your search and selected filters. Try another
                search, state, or Traditional Owner group.
              </p>
            )}
          </div>

          <div className="mt-12">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[0.68rem] font-extrabold tracking-[0.14em] text-flyin">
                  PRE-REGISTERED CREWS READY FOR GERMANY Q1
                </p>
                <h3 className="mt-2 text-xl font-bold text-ink">
                  Live Early Access registrations
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Company identities remain private.
              </p>
            </div>

            {waitlistLoading ? (
              <p className="mt-5 text-sm text-slate-500">
                Loading pre-registered crews...
              </p>
            ) : waitlistError ? (
              <p className="mt-5 text-sm text-rose-600" role="alert">
                {waitlistError}
              </p>
            ) : waitlistRecords.length === 0 ? (
              <p className="mt-5 rounded-xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
                No crews have pre-registered yet.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {waitlistRecords.map((record, index) => (
                  <article
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    key={`${record.created_at}-${record.specialisation}-${index}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                        {record.specialisation}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {record.country}
                      </span>
                    </div>
                    <p className="mt-4 text-2xl font-extrabold text-ink">
                      {record.crew_size}{" "}
                      <span className="text-sm font-semibold text-slate-500">
                        crew members
                      </span>
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      Registered{" "}
                      {new Date(record.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">German &amp; European regional impact</span>
            <h2 className="section-heading mt-4">
              Built for local content and regional retention
            </h2>
            <p className="section-copy">
              GuardGrid measures and reports the metrics that matter to IHKs,
              government partners, grid operators and tier-1 principals — keeping
              spend and employment inside the communities that host these
              projects.
            </p>
          </div>
          <div className="mt-11 grid gap-4 sm:grid-cols-3">
            {[
              {
                metric: "94.2%",
                title: "Regional workforce retention rate",
                copy: "Local and cross-border crews retained within their operating regions each quarter.",
              },
              {
                metric: "+38%",
                title: "Local spend optimisation",
                copy: "Uplift in regional procurement routed to local business associates.",
              },
              {
                metric: "1,240+",
                title: "Registered regional Mittelstand associates",
                copy: "Verified subcontractors across German and European heavy-industry hubs.",
              },
            ].map((stat) => (
              <article className="card p-6 sm:p-7" key={stat.title}>
                <p className="text-4xl font-extrabold tracking-tight text-[#c77b00]">
                  {stat.metric}
                </p>
                <h3 className="mt-3 font-bold text-[#c77b00]">{stat.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {stat.copy}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-16">
            <p className="text-center text-xs font-extrabold tracking-[0.14em] text-slate-500">
              DESIGNED TO INTEGRATE WITH INDUSTRY ECOSYSTEMS
            </p>
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {integrationItems.map((item) => (
                <article
                  className="rounded-xl border border-slate-200 bg-white p-5"
                  key={item.title}
                >
                  <div className="flex items-center justify-between">
                    <span className="icon-box h-10 w-10 rounded-xl">
                      <Icon name="shield" size={19} />
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[0.65rem] font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Live check
                    </span>
                  </div>
                  <h3 className="mt-5 font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.63rem] font-bold tracking-[0.08em] text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-3 text-xs leading-5 text-slate-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
            <aside
              aria-label="Enterprise security and data sovereignty"
              className="mt-5 rounded-xl border border-white/10 bg-[#0b132b] px-5 py-4 text-white"
              role="note"
            >
              <p className="text-xs leading-6 text-white/65 sm:text-sm">
                Enterprise-Grade Security &amp; Data Sovereignty: All
                corporate, identity and compliance records are encrypted in
                transit and at rest using AES-256 standards. Data is hosted
                exclusively on sovereign servers in Frankfurt, Germany, in strict
                compliance with EU GDPR (DSGVO).
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-y border-[#1c2541] bg-[#0b132b] py-14 text-white">
        <div className="page-shell flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-flyin/25 bg-white/5 px-3 py-1.5 text-[0.68rem] font-bold tracking-[0.08em] text-flyin">
              <Icon name="shield" size={15} />
              MiLoG / AEntG FRAMEWORK ENFORCED
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              German Wage &amp; Tarifvertrag Integration
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/65">
              Automated compliance cross-referenced against MiLoG minimum
              wage requirements, AEntG posting rules and applicable
              Tarifvertrag rates. Prevents wage undercutting and guarantees
              operational integrity for major project
              lifecycles.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[390px] lg:max-w-[470px]">
            {[
              ["MiLoG / AEntG", "German minimum wage & posted-worker compliance"],
              [
                "TARIFVERTRAG",
                "Applicable collective bargaining classifications and rates",
              ],
            ].map(([directive, award]) => (
              <div
                className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                key={directive}
              >
                <p className="text-[0.62rem] font-bold tracking-[0.12em] text-white/45">
                  {directive}
                </p>
                <p className="mt-2 text-sm font-semibold text-white/90">
                  {award}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="scroll-mt-16 bg-ink py-20 text-white md:py-28"
        id="government-access"
      >
        <div className="page-shell grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <span className="eyebrow !text-flyin">
              For IHKs, grid operators &amp; infrastructure partners
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Government &amp; Association Access
            </h2>
            <p className="mt-4 text-lg font-semibold leading-7 text-white/85">
              How GuardGrid drives regional development, procurement, and
              industrial integrity.
            </p>
            <p className="mt-4 text-sm leading-7 text-white/60">
              Observer access provides strictly aggregated and anonymized
              regional telemetry, never exposing individual company identities,
              private subcontractor lists, or commercial contract values.
            </p>
            <button
              className="button-primary mt-8"
              onClick={openPartnerModal}
              type="button"
            >
              Request Regional Observer Access <Icon name="arrow" size={17} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: "file" as const,
                title: "Local Content Reporting",
                copy: "Automated compliance dashboards enabling regional chambers to track, audit, and report capital spend retention within the host community.",
                feature: "Quarterly spend-retention exports",
                second: "Anonymized regional audit trail",
              },
              {
                icon: "pin" as const,
                title: "Verified Local Onboarding",
                copy: "Algorithmic prioritisation that highlights and promotes subcontractors operating directly within project-adjacent regional postcodes.",
                feature: "Postcode-weighted crew ranking",
                second: "Regional business verification",
              },
              {
                icon: "globe" as const,
                title: "EU & Regional Mittelstand Procurement",
                copy: "Clear visibility of incorporated, A1-verified subcontractors across active project hubs and cross-border supply chains.",
                feature: "A1 Posted Worker verification",
                second: "Local participation reporting",
              },
              {
                icon: "search" as const,
                title: "Independent Oversight",
                copy: "Give trusted regional partners a read-only view of aggregated, anonymized regional compliance and workforce outcomes.",
                feature: "Role-based observer access",
                second: "Anonymized & aggregated telemetry",
              },
            ].map((item) => (
              <article
                className="rounded-2xl border border-white/10 bg-white/[0.045] px-6 py-6 sm:px-8"
                key={item.title}
              >
                <span className="icon-box border-flyin/20 bg-flyin/10 text-flyin">
                  <Icon name={item.icon} size={20} />
                </span>
                <h3 className="mt-4 font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-5 text-white/60">
                  {item.copy}
                </p>
                <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-white/75">
                  <li className="flex items-center gap-2">
                    <Icon name="check" size={13} className="text-flyin" />
                    {item.feature}
                  </li>
                  <li className="flex items-center gap-2">
                    <Icon name="check" size={13} className="text-flyin" />
                    {item.second}
                  </li>
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="scroll-mt-16 bg-white py-16 md:py-20" id="partners">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">Regional procurement</span>
            <h2 className="section-heading mt-4">Mittelstand Procurement Framework</h2>
            <p className="section-copy">
              Industry Associations (IHK), grid operators and regional infrastructure partners utilize GuardGrid to strengthen regional buying power, maximize local job retention, and track compliance telemetry across major project locations.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {[
              ["IHK", "Industry Associations (IHK)"],
              ["GRID", "Grid Operators & Energy Partners"],
              ["EU", "Regional Infrastructure Partners"],
            ].map(([monogram, name]) => (
              <div
                className="flex min-h-[100px] items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-5"
                key={name}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-50 text-sm font-extrabold text-ink">
                  {monogram}
                </span>
                <span className="text-sm font-bold text-slate-700">{name}</span>
              </div>
            ))}
          </div>
          <div className="mt-7 text-center">
            <button className="button-outline" onClick={openPartnerModal} type="button">
              Explore partner access <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
      </section>

      <section
        className="scroll-mt-16 bg-[#080f21] py-20 text-white md:py-28"
        id="pricing"
      >
        <div className="page-shell">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow !text-flyin">
              SIMPLE, TRANSPARENT PRICING
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Enterprise Compliance, Built for Growth.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
              Access GuardGrid through a tailored private subscription designed for
              operational scale, from individual projects to European programmes.
            </p>
          </div>

          <div className="mx-auto mt-11 grid max-w-6xl grid-cols-1">
            <article className="flex w-full flex-col rounded-2xl border border-flyin/30 bg-[#101a33] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.28)] sm:p-10">
              <div className="mx-auto w-full max-w-3xl text-center">
                <p className="text-xs font-extrabold tracking-[0.14em] text-flyin">
                  ENTERPRISE &amp; TIER-1 PROJECTS
                </p>
                <p className="mt-4 text-5xl font-extrabold tracking-[-0.06em] text-white sm:text-6xl">
                  Private Fee
                </p>
                <p className="mt-3 text-sm leading-6 text-white/60">
                  Tailored monthly or annual subscription. Designed for Tier 1
                  contractors, energy &amp; grid operators, and high-frequency users.
                </p>
              </div>

              <div className="mx-auto mt-8 w-full max-w-3xl rounded-xl border border-flyin/30 bg-flyin/10 p-4 sm:p-5">
                <p className="text-xs leading-6 text-white/80 sm:text-sm">
                  <strong className="font-bold text-flyin">
                    Predictive Fiscal Flow:
                  </strong>{" "}
                  A fixed subscription provides predictable platform costs
                  across all active workfronts.
                </p>
              </div>

              <ul className="mx-auto mt-8 grid w-full max-w-5xl gap-x-10 gap-y-4 border-t border-white/10 pt-7 md:grid-cols-2">
                {[
                  "Handelsregister & EU VIES VAT verification",
                  "MiLoG / AEntG / Tarifvertrag compliance",
                  "German and European project matching",
                  "Digital compliance audit trail",
                  "Continuous certification expiry monitoring",
                  "Dedicated compliance support 24/7",
                ].map((feature, index) => (
                  <li
                    className={`flex items-start gap-3 text-sm leading-6 ${
                      index === 5 ? "font-semibold text-flyin" : "text-white/80"
                    }`}
                    key={feature}
                  >
                    <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                      <Icon name="check" size={13} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <a
                className="mx-auto mt-10 flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded-lg border border-flyin px-5 py-3 text-center text-sm font-bold text-flyin transition hover:bg-flyin/10"
                href="#register"
              >
                Contact Sales for Private Subscription
                <Icon name="arrow" size={16} />
              </a>
            </article>
          </div>
        </div>
      </section>

      <section
        className="scroll-mt-16 border-t border-slate-900 bg-slate-950 px-4 py-20 text-white md:px-8"
        id="register"
      >
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="pt-2">
            <span className="eyebrow !text-flyin">
              {registrationRole === "Principal"
                ? "ENTERPRISE PROCUREMENT ECOSYSTEM"
                : "B2B corporate ecosystem"}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {registrationRole === "Principal"
                ? "Source verified contractors for your projects."
                : "Get matched to mobilising projects in your region"}
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/65">
              {registrationRole === "Principal"
                ? "Onboard your principal entity in under two minutes. Connect directly with compliance-vetted subcontractors across German offshore wind, transmission, chemical, port and civil infrastructure projects."
                : "Register your incorporated subcontracting business or principal entity in under two minutes. GuardGrid connects vetted corporate crews to offshore wind, energy transmission, chemical, port and civil infrastructure projects."}
            </p>
            <ul className="mt-7 space-y-4">
              {(registrationRole === "Principal"
                ? [
                    "Instant access to API-verified subcontractor profiles",
                    "Automated Handelsregister, EU VIES, A1 and BG / TÜV compliance tracking",
                    "Real-time cross-border & regional Mittelstand procurement reporting",
                  ]
                : [
                    "Verification typically completed within 48 hours.",
                    "State-based matching to tier-1 project hubs.",
                    "Access via institutional private subscription.",
                  ]
              ).map((point) => (
                <li
                  className="flex items-start gap-3 text-sm leading-6 text-white/80"
                  key={point}
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
                    <Icon name="check" size={13} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-5 text-ink shadow-2xl sm:p-7">
            <div
              aria-label="Registration type"
              className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
              role="tablist"
            >
              {(["Subcontractor", "Principal"] as const).map((role) => (
                <button
                  aria-selected={registrationRole === role}
                  className={`min-h-11 rounded-lg px-2 text-xs font-bold transition sm:text-sm ${
                    registrationRole === role
                      ? "bg-white text-ink shadow-sm"
                      : "text-slate-500 hover:text-ink"
                  }`}
                  key={role}
                  onClick={() => {
                    setRegistrationRole(role);
                    updateRegistrationField("specialisation", "");
                    setSubmitted(false);
                    setRegistrationStep(1);
                    setRegistrationError("");
                    setRegistrationErrors({});
                  }}
                  role="tab"
                  type="button"
                >
                  Register as {role}
                </button>
              ))}
            </div>

            {submitted ? (
              <div className="py-12 text-center" role="status">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                  <Icon name="check" size={27} />
                </span>
                <h3 className="mt-5 text-xl font-bold text-ink">
                  {registrationRole === "Subcontractor"
                    ? "Germany Priority Waitlist confirmed"
                    : "You&apos;re on your way"}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  {registrationRole === "Subcontractor"
                    ? "Your company is now registered on the Germany Priority Waitlist with free lifetime verification."
                    : `Your ${registrationRole.toLowerCase()} registration details have been captured. Our team will be in touch.`}
                </p>
                <button
                  className="button-outline mt-6"
                  onClick={() => {
                    setSubmitted(false);
                    setRegistrationStep(1);
                  }}
                  type="button"
                >
                  Submit another registration
                </button>
              </div>
            ) : (
              isSubcontractorRole(registrationRole) ? (
                <form
                  className="mt-6 space-y-4"
                  onSubmit={handleEarlyAccessRegistration}
                >
                  <div>
                    <p className="text-[0.68rem] font-extrabold tracking-[0.14em] text-flyin">
                      EARLY ACCESS / GERMANY Q1 PRIORITY WAITLIST
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-ink">
                      Register your company
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Join the priority waitlist for Germany Q1 availability.
                    </p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      COMPANY NAME <span className="text-rose-600">*</span>
                    </span>
                    <input
                      autoComplete="organization"
                      className="registration-input"
                      name="company_name"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "company_name",
                          event.currentTarget.value,
                        )
                      }
                      placeholder="Registered business name"
                      required
                      value={earlyAccessDetails.company_name}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      COUNTRY <span className="text-rose-600">*</span>
                    </span>
                    <select
                      className="registration-input"
                      name="country"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "country",
                          event.currentTarget.value,
                        )
                      }
                      required
                      value={earlyAccessDetails.country}
                    >
                      <option disabled value="">Select country</option>
                      <option>Poland</option>
                      <option>Romania</option>
                      <option>Croatia</option>
                      <option>Lithuania</option>
                      <option>Latvia</option>
                      <option>Czech Republic</option>
                      <option>Germany</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      SPECIALISATION <span className="text-rose-600">*</span>
                    </span>
                    <select
                      className="registration-input"
                      name="specialisation"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "specialisation",
                          event.currentTarget.value,
                        )
                      }
                      required
                      value={earlyAccessDetails.specialisation}
                    >
                      <option disabled value="">Select specialisation</option>
                      <option>Civil</option>
                      <option>Mechanical</option>
                      <option>Electrical</option>
                      <option>Renewables</option>
                      <option>Offshore &amp; Marine</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      CREW SIZE <span className="text-rose-600">*</span>
                    </span>
                    <input
                      className="registration-input"
                      min="1"
                      name="crew_size"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "crew_size",
                          event.currentTarget.value,
                        )
                      }
                      required
                      step="1"
                      type="number"
                      value={earlyAccessDetails.crew_size}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      EMAIL <span className="text-rose-600">*</span>
                    </span>
                    <input
                      autoComplete="email"
                      className="registration-input"
                      name="email"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "email",
                          event.currentTarget.value,
                        )
                      }
                      placeholder="you@company.eu"
                      required
                      type="email"
                      value={earlyAccessDetails.email}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      PHONE <span className="font-normal text-slate-400">(optional)</span>
                    </span>
                    <input
                      autoComplete="tel"
                      className="registration-input"
                      name="phone"
                      onChange={(event) =>
                        updateEarlyAccessField(
                          "phone",
                          event.currentTarget.value,
                        )
                      }
                      placeholder="+49..."
                      type="tel"
                      value={earlyAccessDetails.phone}
                    />
                  </label>
                  {earlyAccessError && (
                    <p className="text-sm text-rose-600" role="alert">
                      {earlyAccessError}
                    </p>
                  )}
                  <button
                    className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={earlyAccessSubmitting}
                    type="submit"
                  >
                    {earlyAccessSubmitting
                      ? "Registering..."
                      : "Join Germany Priority Waitlist"}
                    <Icon name="arrow" size={16} />
                  </button>
                  <p className="text-center text-[0.68rem] leading-5 text-slate-400">
                    Free lifetime verification is included with Early Access.
                  </p>
                </form>
              ) : (
              <form
                className="mt-6"
                noValidate
                onSubmit={handleRegistration}
                ref={registrationFormRef}
              >
                {registrationRole === "Subcontractor" && (
                  <button
                    className="mb-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-flyin/60 bg-[#0b132b] px-4 py-3 text-center text-xs font-bold text-flyin shadow-sm transition hover:border-flyin hover:bg-[#111d3b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flyin sm:text-sm"
                    onClick={() => setPreOnboardingOpen(true)}
                    type="button"
                  >
                    <Icon name="shield" size={17} />
                    View Technical Pre-Onboarding Checklist (Required Documents)
                  </button>
                )}
                <div className="mb-5">
                  <div
                    aria-label={`Registration step ${registrationStep} of 3`}
                    className="flex items-center gap-2"
                  >
                      {[
                        "Account",
                        registrationRole === "Subcontractor" ? "Framework" : "Settings",
                        registrationRole === "Subcontractor" ? "Insurance" : "Scope",
                      ].map((label, index) => {
                      const step = index + 1;
                      return (
                        <div className="flex flex-1 items-center gap-2" key={label}>
                          <span
                            aria-current={registrationStep === step ? "step" : undefined}
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                              registrationStep >= step
                                ? "bg-flyin text-ink"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {step}
                          </span>
                          <span
                            className={`hidden text-xs font-semibold sm:inline ${
                              registrationStep === step
                                ? "text-ink"
                                : "text-slate-400"
                            }`}
                          >
                            {label}
                          </span>
                          {step < 3 && (
                            <span
                              aria-hidden="true"
                              className={`h-px flex-1 ${
                                registrationStep > step
                                  ? "bg-flyin"
                                  : "bg-slate-200"
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="space-y-4 transition-opacity duration-200"
                  data-registration-step="1"
                  hidden={registrationStep !== 1}
                >
                  <div>
                    <h3 className="text-sm font-bold text-ink">Basic information</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {registrationRole === "Principal"
                        ? "Set up your Principal entity and select your industry sector."
                        : "Set up your business account and select your primary specialisation."}
                    </p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      COMPANY NAME <span className="text-rose-600">*</span>
                    </span>
                    <input
                      autoComplete="organization"
                      className="registration-input"
                      name="company"
                      {...registrationFieldProps("company")}
                      onChange={(event) =>
                        updateRegistrationField("company", event.currentTarget.value)
                      }
                      placeholder={
                        registrationRole === "Principal"
                          ? "e.g. NordGrid Energy GmbH"
                          : "Your registered business name"
                      }
                      required
                      value={registrationDetails.company}
                    />
                  </label>
                  {renderRegistrationFieldError("company")}
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      {registrationRole === "Principal"
                        ? "INDUSTRY SECTOR"
                        : "PRIMARY SPECIALISATION"}{" "}
                      <span className="text-rose-600">*</span>
                    </span>
                    <select
                      className="registration-input"
                      name="specialisation"
                      {...registrationFieldProps("specialisation")}
                      onChange={(event) =>
                        updateRegistrationField(
                          "specialisation",
                          event.currentTarget.value,
                        )
                      }
                      required
                      value={registrationDetails.specialisation}
                    >
                      <option disabled value="">
                        {registrationRole === "Principal"
                          ? "Select industry sector"
                          : "Select specialisation"}
                      </option>
                      {registrationRole === "Principal" ? (
                        <>
                          <option>Offshore &amp; Onshore Wind Energy</option>
                          <option>Power Grids &amp; High-Voltage Transmission</option>
                          <option>Ports, Marine &amp; Maritime Infrastructure</option>
                          <option>Chemical &amp; Heavy Process Industry</option>
                          <option>Major Civil &amp; Industrial Construction</option>
                        </>
                      ) : (
                        <>
                          <option>Civil</option>
                          <option>Mechanical</option>
                          <option>Electrical</option>
                          <option>Renewables</option>
                          <option>Offshore &amp; Marine</option>
                        </>
                      )}
                    </select>
                  </label>
                  {renderRegistrationFieldError("specialisation")}
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      {registrationRole === "Principal"
                        ? "WORK EMAIL"
                        : "CORPORATE EMAIL"}{" "}
                      <span className="text-rose-600">*</span>
                    </span>
                    <input
                      autoComplete="email"
                      className="registration-input"
                      name="email"
                      {...registrationFieldProps("email")}
                      onChange={(event) =>
                        updateRegistrationField("email", event.currentTarget.value)
                      }
                      placeholder="you@company.eu"
                      required
                      type="email"
                      value={registrationDetails.email}
                    />
                  </label>
                  {renderRegistrationFieldError("email")}
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-bold text-slate-700">
                      PASSWORD <span className="text-rose-600">*</span>
                    </span>
                    <input
                      autoComplete="new-password"
                      className="registration-input"
                      minLength={8}
                      name="password"
                      {...registrationFieldProps("password")}
                      onChange={(event) =>
                        updateRegistrationField("password", event.currentTarget.value)
                      }
                      placeholder="At least 8 characters"
                      required
                      type="password"
                      value={registrationDetails.password}
                    />
                  </label>
                  {renderRegistrationFieldError("password")}
                </div>

                <div
                  className="space-y-4 pb-8 transition-opacity duration-200"
                  data-registration-step="2"
                  hidden={registrationStep !== 2}
                >
                  <div>
                    <h3 className="text-sm font-bold text-ink">
                      {registrationRole === "Subcontractor"
                        ? "Legal & industrial framework"
                        : "Principal settings"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {registrationRole === "Subcontractor"
                        ? "Provide your Handelsregister / EU VIES identity and workplace framework."
                        : "Set your head office, regional hubs, and procurement target."}
                    </p>
                  </div>
                  {registrationRole === "Subcontractor" ? (
                    <>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          HANDELSREGISTER (HRB/HRA) &amp; EU VIES VAT ID <span className="text-rose-600">*</span>
                        </span>
                        <input
                          className="registration-input"
                          inputMode="text"
                          maxLength={30}
                          name="businessId"
                          {...registrationFieldProps("businessId")}
                          onChange={(event) => {
                            updateRegistrationField(
                              "businessId",
                              event.currentTarget.value.slice(0, 30),
                            );
                          }}
                          placeholder="HRB/HRA number or DE VAT ID"
                          required
                          value={registrationDetails.businessId}
                        />
                      </label>
                      {renderRegistrationFieldError("businessId")}
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          MiLoG / AEntG COMPLIANCE STATUS{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <select
                          className="registration-input"
                          name="fairWorkStatus"
                          {...registrationFieldProps("fairWorkStatus")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "fairWorkStatus",
                              event.currentTarget.value,
                            )
                          }
                          required
                          value={registrationDetails.fairWorkStatus}
                        >
                          <option disabled value="">
                            Select status
                          </option>
                          <option value="compliant">Compliant</option>
                          <option value="under-review">Under Review</option>
                        </select>
                      </label>
                      {renderRegistrationFieldError("fairWorkStatus")}
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          COLLECTIVE BARGAINING (TARIFVERTRAG) STATUS{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <select
                          className="registration-input"
                          name="ebaStatus"
                          {...registrationFieldProps("ebaStatus")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "ebaStatus",
                              event.currentTarget.value,
                            )
                          }
                          required
                          value={registrationDetails.ebaStatus}
                        >
                          <option disabled value="">
                            Select status
                          </option>
                          <option value="active">Tarifvertrag in place</option>
                          <option value="award-reliant">
                            MiLoG statutory minimum only
                          </option>
                        </select>
                      </label>
                      {renderRegistrationFieldError("ebaStatus")}
                      <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#101a33] p-4">
                        <label className="flex cursor-pointer items-start gap-3">
                          <input
                            checked={
                              registrationDetails.labourHireDeclarationConfirmed
                            }
                            className="mt-0.5 h-5 w-5 shrink-0 rounded border border-zinc-700 bg-[#0b132b] accent-[#fca311] focus:ring-2 focus:ring-flyin/40"
                            name="labourHireDeclaration"
                            {...registrationFieldProps("labourHireDeclaration")}
                            onChange={(event) =>
                              updateRegistrationField(
                                "labourHireDeclarationConfirmed",
                                event.currentTarget.checked,
                              )
                            }
                            required
                            type="checkbox"
                          />
                          <span className="text-sm leading-relaxed text-zinc-400">
                            I certify that our incorporated entity operates with its own employed personnel and German/EU trade, tax and social-security registrations. I authorize GuardGrid to verify Handelsregister and EU VIES through their registry APIs, and to review Freistellungsbescheinigung (§ 48b EStG), SOKA-BAU, A1, BG / TÜV and Sozialversicherung (Krankenkasse) clearance through automated OCR document auditing and expiry monitoring.
                            <span className="mt-2 block">
                              • Strict B2B Architecture: GuardGrid exclusively onboards incorporated entities with employed staff under active German social-security and commercial-law obligations. Solo self-employed persons, Scheinselbstständige and entities without employed staff are prohibited, preventing sham self-employment.
                            </span>
                          </span>
                        </label>
                        {!registrationDetails.labourHireDeclarationConfirmed && (
                          <p className="pl-8 text-xs leading-5 text-amber-400/80">
                            Required to continue.
                          </p>
                        )}
                        {renderRegistrationFieldError("labourHireDeclaration")}
                      </div>
                      <button
                        className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:transform-none disabled:hover:bg-slate-300"
                        disabled={
                          !registrationDetails.labourHireDeclarationConfirmed
                        }
                        onClick={() => continueRegistration()}
                        type="button"
                      >
                        Continue to insurance
                        <Icon name="arrow" size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          CORPORATE HEAD OFFICE LOCATION{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <input
                          autoComplete="address-level2"
                          className="registration-input"
                          name="headOfficeLocation"
                          {...registrationFieldProps("headOfficeLocation")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "headOfficeLocation",
                              event.currentTarget.value,
                            )
                          }
                          placeholder="e.g. Hamburg, North Rhine-Westphalia, or Rotterdam"
                          required
                          value={registrationDetails.headOfficeLocation}
                        />
                      </label>
                      {renderRegistrationFieldError("headOfficeLocation")}
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          REGIONAL MITTELSTAND &amp; LOCAL CONTENT TARGET{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <div className="relative">
                          <input
                            className="registration-input pr-12"
                            max={100}
                            min={0}
                            name="indigenousTarget"
                            {...registrationFieldProps("indigenousTarget")}
                            onChange={(event) =>
                              updateRegistrationField(
                                "indigenousTarget",
                                event.currentTarget.value,
                              )
                            }
                            placeholder="5"
                            required
                            type="number"
                            value={registrationDetails.indigenousTarget}
                          />
                          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-500">
                            %
                          </span>
                        </div>
                      </label>
                      {renderRegistrationFieldError("indigenousTarget")}
                      <fieldset>
                        <legend className="mb-2 text-xs font-bold text-slate-700">
                          MAIN REGIONAL OPERATING HUBS{" "}
                          <span className="text-rose-600">*</span>
                        </legend>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {[
                            "Hamburg & North Sea",
                            "Ruhr Valley (NRW)",
                            "Frankfurt & Rhine-Main",
                            "Bavaria & Baden-Württemberg",
                            "Baltic Coast & Rostock",
                          ].map((hub) => (
                            <label
                              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                                registrationDetails.operatingHubs.includes(hub)
                                  ? "border-flyin bg-orange-50 text-ink"
                                  : "border-slate-200 text-slate-600 hover:border-slate-300"
                              }`}
                              key={hub}
                            >
                              <input
                                checked={registrationDetails.operatingHubs.includes(
                                  hub,
                                )}
                                className="h-3.5 w-3.5 accent-[#fca311]"
                                aria-describedby={
                                  registrationErrors.operatingHubs
                                    ? "registration-error-operatingHubs"
                                    : undefined
                                }
                                aria-invalid={Boolean(
                                  registrationErrors.operatingHubs,
                                )}
                                onChange={(event) =>
                                  updateRegistrationField(
                                    "operatingHubs",
                                    event.currentTarget.checked
                                      ? [...registrationDetails.operatingHubs, hub]
                                      : registrationDetails.operatingHubs.filter(
                                          (selectedHub) => selectedHub !== hub,
                                        ),
                                  )
                                }
                                type="checkbox"
                              />
                              {hub}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      {renderRegistrationFieldError("operatingHubs")}
                    </>
                  )}
                </div>

                <div
                  className="space-y-4 transition-opacity duration-200"
                  data-registration-step="3"
                  hidden={registrationStep !== 3}
                >
                  {registrationRole === "Subcontractor" ? (
                    <>
                      <div>
                        <h3 className="text-sm font-bold text-ink">
                          Insurance &amp; liability verification
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Confirm mandatory public liability coverage.
                        </p>
                      </div>
                      <>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <input
                            checked={registrationDetails.publicLiabilityConfirmed}
                            className="mt-0.5 h-4 w-4 accent-[#fca311]"
                            name="publicLiability"
                            {...registrationFieldProps("publicLiability")}
                            onChange={(event) =>
                              updateRegistrationField(
                                "publicLiabilityConfirmed",
                                event.currentTarget.checked,
                              )
                            }
                            required
                            type="checkbox"
                          />
                          <span className="text-xs leading-5 text-slate-700">
                            I confirm our incorporated business holds minimum €10M EUR
                            Public &amp; Operational Liability (Betriebshaftpflicht) coverage as required by Tier-1 projects.
                          </span>
                        </label>
                        {renderRegistrationFieldError("publicLiability")}
                      </>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          CERTIFICATE OF CURRENCY / POLICY NUMBER{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <input
                          className="registration-input"
                          name="policyNumber"
                          {...registrationFieldProps("policyNumber")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "policyNumber",
                              event.currentTarget.value,
                            )
                          }
                          placeholder="Enter policy number"
                          required
                          value={registrationDetails.policyNumber}
                        />
                      </label>
                      {renderRegistrationFieldError("policyNumber")}
                    </>
                  ) : (
                    <>
                      <div>
                        <h3 className="text-sm font-bold text-ink">
                          Project scope
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Provide an indicative scale for your procurement activity.
                        </p>
                      </div>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-slate-700">
                          ESTIMATED ANNUAL PROCUREMENT / PROJECT SPEND{" "}
                          <span className="text-rose-600">*</span>
                        </span>
                        <select
                          className="registration-input"
                          name="annualSpend"
                          {...registrationFieldProps("annualSpend")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "annualSpend",
                              event.currentTarget.value,
                            )
                          }
                          required
                          value={registrationDetails.annualSpend}
                        >
                          <option disabled value="">
                            Select annual spend range
                          </option>
                          <option value="under-10m">Under $10M</option>
                          <option value="10m-50m">$10M–$50M</option>
                          <option value="50m-plus">$50M+</option>
                        </select>
                      </label>
                      {renderRegistrationFieldError("annualSpend")}
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <input
                          checked={registrationDetails.tierOneContractor}
                          className="mt-0.5 h-4 w-4 accent-[#fca311]"
                          name="tierOneContractor"
                          {...registrationFieldProps("tierOneContractor")}
                          onChange={(event) =>
                            updateRegistrationField(
                              "tierOneContractor",
                              event.currentTarget.checked,
                            )
                          }
                          required
                          type="checkbox"
                        />
                        <span className="text-xs leading-5 text-slate-700">
                          I confirm that this business is a Tier-1 contractor.
                        </span>
                      </label>
                      {renderRegistrationFieldError("tierOneContractor")}
                    </>
                  )}
                </div>

                {registrationError && (
                  <p className="mt-4 text-xs font-medium text-rose-600" role="alert">
                    {registrationError}
                  </p>
                )}

                {registrationRole === "Subcontractor" && registrationStep === 3 && (
                  <p className="mt-4 text-xs leading-5 text-slate-500">
                    By registering the crew, the subcontractor guarantees that it has obtained express, documented consent from every worker to transmit certificate, A1, wage and safety data to GuardGrid for automated German/EU regulatory verification under DSGVO.
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  {registrationStep > 1 && (
                    <button
                      className="button-outline flex-1"
                      onClick={() => {
                        setRegistrationStep((step) => Math.max(step - 1, 1));
                        setRegistrationError("");
                      }}
                      type="button"
                    >
                      Back
                    </button>
                  )}
                  {registrationStep < 3 ? (
                    registrationStep === 2 &&
                    registrationRole === "Subcontractor" ? null : (
                      <button
                        className="button-primary flex-1 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none disabled:hover:transform-none disabled:hover:bg-slate-300"
                        disabled={
                          registrationStep === 1 && !canContinueFromAccountStep
                        }
                        onClick={() => continueRegistration()}
                        type="button"
                      >
                        Continue to {registrationStep === 1
                          ? registrationRole === "Subcontractor"
                            ? "framework"
                            : "settings"
                          : "project scope"}
                        <Icon name="arrow" size={16} />
                      </button>
                    )
                  ) : (
                    <button
                      className="button-primary flex-1 disabled:cursor-not-allowed disabled:opacity-70"
                      disabled={registrationSubmitting}
                      type="submit"
                    >
                      {registrationRole === "Subcontractor"
                        ? "Submit for verification"
                        : registrationSubmitting
                          ? "Submitting..."
                          : `Complete ${registrationRole} Registration`}
                      <Icon name="arrow" size={16} />
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-[0.68rem] leading-5 text-slate-400">
                  By registering, you agree to GuardGrid&apos;s{" "}
                  <a
                    className="text-slate-300 underline decoration-slate-500 underline-offset-2 transition hover:text-white"
                    href="/terms"
                    onClick={(event) => {
                      event.preventDefault();
                      setActiveLegalModal("terms");
                    }}
                  >
                    Terms of Use
                  </a>
                  ,{" "}
                  <a
                    className="text-slate-300 underline decoration-slate-500 underline-offset-2 transition hover:text-white"
                    href="/privacy"
                    onClick={(event) => {
                      event.preventDefault();
                      setActiveLegalModal("privacy");
                    }}
                  >
                    Privacy Policy (Datenschutzerklärung)
                  </a>
                  , and{" "}
                  <a
                    className="text-slate-300 underline decoration-slate-500 underline-offset-2 transition hover:text-white"
                    href="/collection-notice"
                    onClick={(event) => {
                      event.preventDefault();
                      setActiveLegalModal("gdpr");
                    }}
                  >
                    EU GDPR Data Processing Notice
                  </a>
                  .
                </p>
              </form>
              )
            )}
          </div>
        </div>
      </section>

      <section
        className="border-t border-[#1c2541] bg-[#0b132b] py-16 text-white"
        id="preview"
      >
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="eyebrow !text-flyin">Platform preview</span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">
                Enterprise Operational Telemetry
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">
                Operational overview of the information available to crews and
                Tier-1 partners.
              </p>
            </div>
            <div
              aria-label="Dashboard preview type"
              className="flex w-fit rounded-xl border border-white/10 bg-white/5 p-1"
              role="tablist"
            >
              {(["Subcontractor", "Megaproject"] as const).map((mode) => (
                <button
                  aria-selected={previewMode === mode}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition sm:px-4 ${
                    previewMode === mode
                      ? "bg-flyin text-ink"
                      : "text-white/65 hover:text-white"
                  }`}
                  key={mode}
                  onClick={() => setPreviewMode(mode)}
                  role="tab"
                  type="button"
                >
                  {mode === "Megaproject" ? "Principal View" : "Subcontractor View"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0f1933]">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-flyin/15 text-flyin">
                  <Icon
                    name={previewMode === "Subcontractor" ? "users" : "building"}
                    size={20}
                  />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">
                    {previewMode === "Subcontractor"
                      ? "Project Tenders & Compliance Tracking"
                      : "Project Compliance & Crew Sourcing"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/45">
                    {previewMode === "Subcontractor"
                      ? "Find verified Tier-1 project packages and maintain your mobilization readiness."
                      : "Set project compliance baselines and find verified subcontractors for your sites."}
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[0.68rem] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Illustrative system data
              </span>
            </div>
            {previewMode === "Subcontractor" && (
              <div className="border-b border-white/10 p-5 sm:p-6">
                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:flex-row sm:items-center">
                  <Icon
                    name="search"
                    size={19}
                    className="shrink-0 text-flyin"
                  />
                  <input
                    aria-label="Search active project packages, RFPs, and local tender opportunities"
                    className="registration-input min-w-0 flex-1 bg-slate-950 text-white border border-slate-800"
                    placeholder="Search active project packages, RFPs, and local tender opportunities..."
                    type="search"
                  />
                  <button
                    className="rounded-lg bg-flyin px-4 py-3 text-xs font-bold text-ink transition hover:bg-orange-300"
                    onClick={openSubcontractorRegistration}
                    type="button"
                  >
                    Search Projects
                  </button>
                </div>
              </div>
            )}
            {previewMode === "Subcontractor" && (
              <div className="border-b border-white/10 p-5 sm:p-6">
                <section
                  aria-labelledby="public-profile-heading"
                  className="rounded-2xl border border-white/10 bg-[#101a33] p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-flyin/15 text-flyin">
                      <Icon name="briefcase" size={21} />
                    </span>
                    <div>
                      <h3
                        className="text-sm font-bold text-white"
                        id="public-profile-heading"
                      >
                        Public Subcontractor Profile
                      </h3>
                      <p className="mt-1 text-xs text-white/45">
                        Nordic Offshore &amp; Industrial Welding GmbH
                      </p>
                    </div>
                  </div>
                  <OperationalHealthScore />
                  <AssetVerificationPassport />
                </section>
              </div>
            )}
            {previewMode === "Megaproject" && (
              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    ["Open project packages", "12", "Across 5 regional hubs"],
                    ["Verified crews available", "40", "Ready for mobilisation"],
                    ["Compliance status", "100%", "Audit-ready workforce"],
                  ].map(([label, value, note]) => (
                    <article
                      className="rounded-xl border border-white/10 bg-white/[0.035] p-5"
                      key={label}
                    >
                      <p className="text-xs text-white/55">{label}</p>
                      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
                      <p className="mt-2 text-xs text-white/40">{note}</p>
                    </article>
                  ))}
                </div>

                <section
                  aria-labelledby="project-onboarding-heading"
                  className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3
                        className="text-sm font-bold text-white"
                        id="project-onboarding-heading"
                      >
                        Project Registration &amp; Compliance Onboarding
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-white/50">
                        Establish the project baseline before sourcing crews.
                      </p>
                    </div>
                    <button
                      className="button-primary min-h-11 w-fit px-4 text-xs"
                      onClick={openProjectRegistration}
                      type="button"
                    >
                      Register Project &amp; Set Compliance Baseline{" "}
                      <Icon name="arrow" size={15} />
                    </button>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[
                      [
                        "Project Details & Postcode Location",
                        "Project name, site address and regional postcode",
                      ],
                      [
                        "Legal & Regulatory Framework Selection",
                        "MiLoG, AEntG and Tarifvertrag compliance",
                      ],
                      [
                        "Mandatory €10M EUR Public & Operational Liability Verification",
                        "€10M EUR minimum Betriebshaftpflicht coverage",
                      ],
                      [
                        "EU Cross-Border & Regional Mittelstand Procurement Settings",
                        "Set local participation and procurement targets",
                      ],
                    ].map(([title, detail]) => (
                      <div
                        className="rounded-xl border border-white/10 bg-[#0f1933] p-4"
                        key={title}
                      >
                        <p className="text-xs font-semibold text-white/80">
                          {title}
                        </p>
                        <p className="mt-1.5 text-xs leading-5 text-white/45">
                          {detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:flex-row sm:items-center">
                  <Icon
                    name="search"
                    size={19}
                    className="shrink-0 text-flyin"
                  />
                  <input
                    aria-label="Search verified subcontractors and specialised crews"
                    className="registration-input min-w-0 flex-1 bg-slate-950 text-white border border-slate-800"
                    placeholder="Search Verified Subcontractors & Specialised Crews..."
                    type="search"
                  />
                  <button
                    className="rounded-lg bg-flyin px-4 py-3 text-xs font-bold text-ink transition hover:bg-orange-300"
                    onClick={openProjectRegistration}
                    type="button"
                  >
                    Search Subcontractors
                  </button>
                </div>
              </div>
            )}
            <section
              aria-labelledby="capacity-optimization-heading"
              className="space-y-5 border-t border-white/10 p-5 sm:p-6"
            >
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-flyin">
                  Capacity &amp; Idle Resource Management
                </p>
                <h3
                  className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl"
                  id="capacity-optimization-heading"
                >
                  Capacity Optimization &amp; Idle Resource Matching
                </h3>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-white/55">
                  Mitigate bench costs and eliminate resource friction. Track
                  subcontractor availability windows and deploy pre-vetted crews
                  precisely when demand spikes.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {[
                  {
                    label: "Average Bench Cost Reduction",
                    value: "22.4%",
                    context:
                      "Saved by local subcontractors through proactive capacity offloading.",
                  },
                  {
                    label: "Mobilization-Ready Crews (Next 14 Days)",
                    value: "18 Active Fleets",
                    context:
                      "Fully verified personnel completing current tiers and transitioning to open capacity.",
                  },
                  {
                    label: "Idle Window Absorption Rate",
                    value: "72h Average",
                    context:
                      "Mean time to match verified field crews with active project needs.",
                  },
                ].map(({ label, value, context }) => (
                  <article
                    className="rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
                    key={label}
                  >
                    <p className="text-xs font-semibold leading-5 text-white/55">
                      {label}
                    </p>
                    <p className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {value}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-white/40">
                      {context}
                    </p>
                  </article>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.035]">
                <div className="border-b border-white/10 px-4 py-4 sm:px-5">
                  <h4 className="text-sm font-bold text-white">
                    Upcoming Subcontractor Availability
                  </h4>
                  <p className="mt-1 text-xs text-white/45">
                    Capacity windows available for regional project mobilisation.
                  </p>
                </div>
                <ul className="divide-y divide-white/10">
                  {[
                    {
                      name: "Hamburg Offshore Wind Riggers",
                      personnel: "8 Personnel",
                      availability: "Available Feb 10",
                      window: "21-Day Gap",
                      location: "Hamburg & North Sea Hub",
                    },
                    {
                      name: "Ruhr Chemical Turnaround Welders",
                      personnel: "6 Personnel",
                      availability: "Available Feb 16",
                      window: "14-Day Gap",
                      location: "Ruhr Valley (NRW)",
                    },
                  ].map((crew) => (
                    <li
                      className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] sm:items-center sm:px-5"
                      key={crew.name}
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {crew.name}
                        </p>
                        <p className="mt-1 text-xs text-white/45">
                          {crew.personnel}
                        </p>
                      </div>
                      <div>
                        <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-white/35 sm:hidden">
                          Availability
                        </p>
                        <span className="mt-1 inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 sm:mt-0">
                          {crew.availability}
                        </span>
                      </div>
                      <div>
                        <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-white/35">
                          Capacity window
                        </p>
                        <p className="mt-1 text-xs text-white/70">{crew.window}</p>
                      </div>
                      <div>
                        <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-white/35">
                          Operating hub
                        </p>
                        <p className="mt-1 text-xs text-white/70">{crew.location}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#080f21] py-8 text-white">
        <div className="page-shell mb-6">
          <aside
            aria-label="Legal disclaimer"
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-xs leading-5 text-slate-400"
            role="note"
          >
            <p>
              <strong className="font-semibold text-zinc-300">
                Legal Disclaimer:
              </strong>{" "}
              GuardGrid acts strictly as a discovery and compliance-verification
              marketplace. It does not process payments, create or execute
              commercial agreements, provide, recruit, or assign personnel, or
              act as a labour-hire provider or principal contractor. Principals
              and subcontractors are responsible for assessing matches and
              negotiating and executing their own direct commercial agreements
              off-platform. Subcontractors retain operational direction,
              supervision, and employer obligations for their crews.
            </p>
            <p className="mt-3">
              • Strict B2B Architecture: GuardGrid exclusively onboards incorporated
              entities with employed staff under German commercial-law, social-security
              and workers&apos; compensation obligations. Solo self-employed persons,
              Scheinselbstständige and entities without employed staff are prohibited.
            </p>
          </aside>
        </div>
        <div className="page-shell flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <a aria-label="GuardGrid home" className="flex items-center gap-2" href="#top">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-flyin">
              <Icon name="plane" size={17} />
            </span>
            <span className="font-extrabold tracking-tight">
              GuardGrid
            </span>
          </a>
          <p className="text-xs text-white/45">
            Workforce compliance for German &amp; European heavy industry.
          </p>
          <a
            className="text-xs font-semibold text-white/65 transition hover:text-white"
            href="#top"
          >
            Back to top ↑
          </a>
        </div>
        <nav
          aria-label="Legal"
          className="page-shell mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/55"
        >
          <a
            className="transition hover:text-white"
            href="/terms"
            onClick={(event) => {
              event.preventDefault();
              setActiveLegalModal("terms");
            }}
          >
            Terms of Use
          </a>
          <a
            className="transition hover:text-white"
            href="/privacy"
            onClick={(event) => {
              event.preventDefault();
              setActiveLegalModal("privacy");
            }}
          >
            Privacy Policy
          </a>
          <a
            className="transition hover:text-white"
            href="/collection-notice"
            onClick={(event) => {
              event.preventDefault();
              setActiveLegalModal("gdpr");
            }}
          >
            GDPR Notice (DSGVO)
          </a>
          <button
            className="transition hover:text-white"
            onClick={() => setActiveLegalModal("impressum")}
            type="button"
          >
            Impressum
          </button>
        </nav>
        <p className="page-shell mt-3 text-center text-[10px] leading-4 text-slate-500">
          Corporate registry data is powered by the Handelsregister API and EU VIES VAT verification.
        </p>
        <p className="page-shell mt-1 text-center text-[10px] leading-4 text-slate-500">
          German/EU Compliance: Automated verification covers Freistellungsbescheinigung
          (§ 48b EStG), SOKA-BAU, Sozialversicherung (Krankenkasse) clearance,
          A1 Certificates, MiLoG/AEntG, Tarifvertrag and BG / TÜV certifications,
          with automated document auditing and continuous expiry monitoring.
        </p>
      </footer>

      {preOnboardingOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#030712]/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setPreOnboardingOpen(false);
          }}
        >
          <section
            aria-labelledby="pre-onboarding-modal-title"
            aria-modal="true"
            className="relative max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0b132b] text-white shadow-2xl"
            role="dialog"
          >
            <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-flyin">
                  Subcontractor compliance
                </p>
                <h2
                  className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
                  id="pre-onboarding-modal-title"
                >
                  GuardGrid Technical Pre-Onboarding Compliance Checklist
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/55">
                  Required documents and evidence for subcontractor onboarding.
                </p>
              </div>
              <button
                aria-label="Close technical pre-onboarding checklist"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-flyin"
                onClick={() => setPreOnboardingOpen(false)}
                type="button"
              >
                <Icon name="close" size={19} />
              </button>
            </header>

            <div className="space-y-5 p-5 sm:p-7">
              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-base font-bold text-flyin">
                  1. Mandatory File Rules
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-white/75">
                  <li>Submit original digital PDFs only.</li>
                  <li>
                    PDFs must pass PAdES signature validation where a digital
                    signature is present.
                  </li>
                  <li>No smartphone photos or scans are accepted.</li>
                  <li>
                    The registered entity name must match exactly across every
                    submitted document.
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-base font-bold text-flyin">
                  2. Corporate &amp; Tax Identity
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-white/75">
                  <li>
                    German entities: HRB/HRA extract, Gewerbeanmeldung/HWK
                    registration, Steuernummer and USt-IdNr.
                  </li>
                  <li>
                    EU cross-border entities: an active EU VIES VAT ID and an
                    official electronic commercial register extract, such as
                    KRS or ONRC.
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-base font-bold text-flyin">
                  3. German Fiscal, Social &amp; Insurance Clearance
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-white/75">
                  <li>
                    Freistellungsbescheinigung (§ 48b EStG), valid for the
                    onboarding period.
                  </li>
                  <li>
                    Public &amp; Operational Liability (Betriebshaftpflicht)
                    coverage of at least €10M EUR, explicitly stating territorial
                    coverage in Germany (Geltungsbereich Deutschland).
                  </li>
                  <li>
                    Krankenkasse Unbedenklichkeitsbescheinigung issued within
                    the last 30 days.
                  </li>
                  <li>SOKA-BAU clearance.</li>
                  <li>BG occupational accident insurance evidence.</li>
                </ul>
              </article>

              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-base font-bold text-flyin">
                  4. Personnel &amp; Posted Worker Dossier (Per Operative)
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-white/75">
                  <li>Valid EU ID or passport for every operative.</li>
                  <li>
                    Form A1, plus the latest social security payment receipt and
                    a digital sworn declaration when the A1 is not digital.
                  </li>
                  <li>
                    Vander Elst Visa for non-EU nationals employed by EU firms.
                  </li>
                  <li>MiLoG/AEntG/Tarifvertrag compliance evidence.</li>
                  <li>
                    Applicable trade and HSE safety certifications, including
                    ISO 9606, SCC/VCA and BG/TÜV qualifications.
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                <h3 className="text-base font-bold text-flyin">
                  5. GDPR &amp; Data Sovereignty
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/75">
                  GuardGrid uses AES-256 encryption on Frankfurt servers.
                  Worker files remain hidden until the subcontractor explicitly
                  clicks &quot;Authorize Dossier Access&quot;.
                </p>
              </article>
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-white/10 px-5 py-5 sm:flex-row sm:justify-end sm:px-7">
              <button
                className="min-h-11 rounded-lg border border-white/15 px-5 text-sm font-bold text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-flyin"
                onClick={() => setPreOnboardingOpen(false)}
                type="button"
              >
                Close
              </button>
              <button
                className="min-h-11 rounded-lg bg-flyin px-5 text-sm font-bold text-ink transition hover:bg-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flyin"
                onClick={() => window.print()}
                type="button"
              >
                Print / Save as PDF
              </button>
            </footer>
          </section>
        </div>
      )}

      {activeLegalModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030712]/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveLegalModal(null);
          }}
        >
          <section
            aria-labelledby="legal-modal-title"
            aria-modal="true"
            className="relative max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0b132b] text-white shadow-2xl"
            role="dialog"
          >
            <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-flyin">
                  {activeLegalModal === "impressum"
                    ? "Anbieterkennzeichnung"
                    : "Legal information"}
                </p>
                <h2
                  className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
                  id="legal-modal-title"
                >
                  {activeLegalDocument?.title ?? "Impressum"}
                </h2>
                <p className="mt-1 text-sm text-white/55">
                  {activeLegalDocument?.subtitle ?? "Angaben gemäß § 5 DDG"}
                </p>
              </div>
              <button
                aria-label={`Close ${activeLegalDocument?.title ?? "Impressum"}`}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-flyin"
                onClick={() => setActiveLegalModal(null)}
                type="button"
              >
                <Icon name="close" size={19} />
              </button>
            </header>
            {activeLegalModal === "impressum" ? (
              <dl className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7">
                {[
                  ["Anbietername / Marke", "GuardGrid"],
                  ["Rechtsträger / Rechtsform", "Angabe wird ergänzt."],
                  ["Vertreten durch", "Angabe wird ergänzt."],
                  ["Geschäftsanschrift", "Angabe wird ergänzt."],
                  ["Kontakt", "nicobellini@flyincompliance.com"],
                  ["Registereintrag", "Registergericht und Registernummer werden ergänzt."],
                  ["Umsatzsteuer-Identifikationsnummer (§ 27a UStG)", "Angabe wird ergänzt."],
                  ["Verantwortlich gemäß § 18 Abs. 2 MStV", "Name und Anschrift werden ergänzt."],
                ].map(([label, value]) => (
                  <div
                    className="rounded-xl border border-white/10 bg-white/[0.035] p-4"
                    key={label}
                  >
                    <dt className="text-xs font-semibold text-white/50">{label}</dt>
                    <dd className="mt-2 text-sm leading-6 text-white/85">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="grid gap-3 p-5 sm:p-7">
                <div
                  className="rounded-xl border border-white/10 bg-white/[0.035] p-4"
                >
                  <p className="text-sm leading-6 text-white/85">
                    {activeLegalDocument?.content}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      <div
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${
          isOpen ? "visible" : "invisible pointer-events-none"
        }`}
        inert={!isOpen}
      >
        <button
          aria-label="Close project registration panel"
          className={`absolute inset-0 h-full w-full bg-[#030712]/75 backdrop-blur-sm transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsOpen(false)}
          tabIndex={isOpen ? 0 : -1}
          type="button"
        />
        <aside
          aria-labelledby="project-registration-title"
          aria-modal="true"
          className={`absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-white/10 bg-[#0b132b] text-white shadow-2xl transition-transform duration-300 ease-out ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-flyin">
                {registrationPanelMode === "subcontractor"
                  ? "Subcontractor onboarding"
                  : "Project onboarding"}
              </p>
              <h2
                className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
                id="project-registration-title"
              >
                {registrationPanelMode === "subcontractor"
                  ? "Register as a subcontractor"
                  : "Register a project"}
              </h2>
              <p className="mt-1 text-sm leading-5 text-white/55">
                {registrationPanelMode === "subcontractor"
                  ? "Create your account and verify your workforce compliance."
                  : "Set the compliance baseline before sourcing regional crews."}
              </p>
            </div>
            <button
              aria-label="Close registration panel"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-flyin"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <Icon name="close" size={19} />
            </button>
          </div>

          {registrationPanelMode === "subcontractor" ? (
            <form
              className="flex min-h-0 flex-1 flex-col"
              noValidate
              onSubmit={handleRegistration}
              ref={registrationPanelFormRef}
            >
              <div className="border-b border-white/10 px-5 py-4 sm:px-7">
                <div
                  aria-label={`Subcontractor registration step ${registrationStep} of 3`}
                  className="flex items-center gap-2"
                >
                  {["Account", "Framework", "Insurance"].map((label, index) => {
                    const step = index + 1;
                    return (
                      <div className="flex flex-1 items-center gap-2" key={label}>
                        <span
                          aria-current={registrationStep === step ? "step" : undefined}
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                            registrationStep >= step
                              ? "bg-flyin text-ink"
                              : "bg-white/10 text-white/45"
                          }`}
                        >
                          {step}
                        </span>
                        <span
                          className={`hidden text-xs font-semibold sm:inline ${
                            registrationStep === step
                              ? "text-white"
                              : "text-white/45"
                          }`}
                        >
                          {label}
                        </span>
                        {step < 3 && (
                          <span
                            aria-hidden="true"
                            className={`h-px flex-1 ${
                              registrationStep > step
                                ? "bg-flyin"
                                : "bg-white/15"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
                <div
                  className="space-y-4"
                  data-registration-step="1"
                  hidden={registrationStep !== 1}
                >
                  <div>
                    <h3 className="text-sm font-bold text-white">Account</h3>
                    <p className="mt-1 text-xs text-white/50">
                      Add your business details to get started.
                    </p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Company name
                    </span>
                    <input
                      autoComplete="organization"
                      className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                      name="company"
                      {...registrationFieldProps("company")}
                      onChange={(event) =>
                        updateRegistrationField("company", event.currentTarget.value)
                      }
                      placeholder="Registered business name"
                      required
                      value={registrationDetails.company}
                    />
                    {renderRegistrationFieldError("company")}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Primary specialisation
                    </span>
                    <select
                      className="registration-input border-white/10 bg-[#101a33] text-white"
                      name="specialisation"
                      {...registrationFieldProps("specialisation")}
                      onChange={(event) =>
                        updateRegistrationField(
                          "specialisation",
                          event.currentTarget.value,
                        )
                      }
                      required
                      value={registrationDetails.specialisation}
                    >
                      <option disabled value="">Select specialisation</option>
                      <option>Civil</option>
                      <option>Mechanical</option>
                      <option>Electrical</option>
                      <option>Renewables</option>
                      <option>Mining</option>
                    </select>
                    {renderRegistrationFieldError("specialisation")}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Corporate email
                    </span>
                    <input
                      autoComplete="email"
                      className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                      name="email"
                      {...registrationFieldProps("email")}
                      onChange={(event) =>
                        updateRegistrationField("email", event.currentTarget.value)
                      }
                      placeholder="you@company.eu"
                      required
                      type="email"
                      value={registrationDetails.email}
                    />
                    {renderRegistrationFieldError("email")}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Password
                    </span>
                    <input
                      autoComplete="new-password"
                      className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                      minLength={8}
                      name="password"
                      {...registrationFieldProps("password")}
                      onChange={(event) =>
                        updateRegistrationField("password", event.currentTarget.value)
                      }
                      placeholder="At least 8 characters"
                      required
                      type="password"
                      value={registrationDetails.password}
                    />
                    {renderRegistrationFieldError("password")}
                  </label>
                </div>

                <div
                  className="space-y-4 pb-8"
                  data-registration-step="2"
                  hidden={registrationStep !== 2}
                >
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Framework &amp; industrial compliance
                    </h3>
                    <p className="mt-1 text-xs text-white/50">
                      Verify your business identity and workplace framework.
                    </p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Handelsregister (HRB/HRA) &amp; EU VIES VAT ID
                    </span>
                    <input
                      className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                      inputMode="numeric"
                      maxLength={11}
                      name="businessId"
                      {...registrationFieldProps("businessId")}
                      onChange={(event) =>
                        updateRegistrationField(
                          "businessId",
                          event.currentTarget.value.replace(/\D/g, "").slice(0, 11),
                        )
                      }
                      pattern="[0-9]{11}"
                      placeholder="HRB/HRA number or DE VAT ID"
                      required
                      value={registrationDetails.businessId}
                    />
                    {renderRegistrationFieldError("businessId")}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      MiLoG / AEntG compliance status
                    </span>
                    <select
                      className="registration-input border-white/10 bg-[#101a33] text-white"
                      name="fairWorkStatus"
                      {...registrationFieldProps("fairWorkStatus")}
                      onChange={(event) =>
                        updateRegistrationField(
                          "fairWorkStatus",
                          event.currentTarget.value,
                        )
                      }
                      required
                      value={registrationDetails.fairWorkStatus}
                    >
                      <option disabled value="">Select status</option>
                      <option value="compliant">Compliant</option>
                      <option value="under-review">Under Review</option>
                    </select>
                    {renderRegistrationFieldError("fairWorkStatus")}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Collective Bargaining (Tarifvertrag) status
                    </span>
                    <select
                      className="registration-input border-white/10 bg-[#101a33] text-white"
                      name="ebaStatus"
                      {...registrationFieldProps("ebaStatus")}
                      onChange={(event) =>
                        updateRegistrationField("ebaStatus", event.currentTarget.value)
                      }
                      required
                      value={registrationDetails.ebaStatus}
                    >
                      <option disabled value="">Select status</option>
                      <option value="active">Tarifvertrag in place</option>
                      <option value="statutory-only">MiLoG statutory minimum only</option>
                    </select>
                    {renderRegistrationFieldError("ebaStatus")}
                  </label>
                  <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#101a33] p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        checked={
                          registrationDetails.labourHireDeclarationConfirmed
                        }
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border border-zinc-700 bg-[#0b132b] accent-[#fca311] focus:ring-2 focus:ring-flyin/40"
                        name="labourHireDeclaration"
                        {...registrationFieldProps("labourHireDeclaration")}
                        onChange={(event) =>
                          updateRegistrationField(
                            "labourHireDeclarationConfirmed",
                            event.currentTarget.checked,
                          )
                        }
                        required
                        type="checkbox"
                      />
                      <span className="text-sm leading-relaxed text-zinc-400">
                        I certify that our incorporated entity operates with its own employed personnel and German/EU trade, tax and social-security registrations. I authorize GuardGrid to verify Handelsregister and EU VIES through their registry APIs, and to review Freistellungsbescheinigung (§ 48b EStG), SOKA-BAU, A1, BG / TÜV and Sozialversicherung (Krankenkasse) clearance through automated OCR document auditing and expiry monitoring.
                        <span className="mt-2 block">
                          • Strict B2B Architecture: GuardGrid exclusively onboards incorporated entities with employed staff under German commercial-law, social-security and workers&apos; compensation obligations. Solo self-employed persons, Scheinselbstständige and entities without employed staff are prohibited.
                        </span>
                      </span>
                    </label>
                    {!registrationDetails.labourHireDeclarationConfirmed && (
                      <p className="pl-8 text-xs leading-5 text-amber-400/80">
                        Required to continue.
                      </p>
                    )}
                    {renderRegistrationFieldError("labourHireDeclaration")}
                  </div>
                  <button
                    className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50 disabled:saturate-50 disabled:hover:transform-none"
                    disabled={
                      !registrationDetails.labourHireDeclarationConfirmed
                    }
                    onClick={() =>
                      continueRegistration(registrationPanelFormRef.current)
                    }
                    type="button"
                  >
                    Continue to insurance
                    <Icon name="arrow" size={16} />
                  </button>
                </div>

                <div
                  className="space-y-4"
                  data-registration-step="3"
                  hidden={registrationStep !== 3}
                >
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Insurance verification
                    </h3>
                    <p className="mt-1 text-xs text-white/50">
                      Confirm the required public liability cover.
                    </p>
                  </div>
                  <div>
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-4">
                      <input
                        checked={registrationDetails.publicLiabilityConfirmed}
                        className="mt-0.5 h-4 w-4 accent-[#fca311]"
                        name="publicLiability"
                        {...registrationFieldProps("publicLiability")}
                        onChange={(event) =>
                          updateRegistrationField(
                            "publicLiabilityConfirmed",
                            event.currentTarget.checked,
                          )
                        }
                        required
                        type="checkbox"
                      />
                      <span className="text-xs leading-5 text-white/75">
                        I confirm our incorporated business holds minimum €10M EUR
                        Public &amp; Operational Liability (Betriebshaftpflicht) coverage as required by Tier-1 projects.
                      </span>
                    </label>
                    {renderRegistrationFieldError("publicLiability")}
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-white/70">
                      Certificate of Currency / Policy Number
                    </span>
                    <input
                      className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                      name="policyNumber"
                      {...registrationFieldProps("policyNumber")}
                      onChange={(event) =>
                        updateRegistrationField("policyNumber", event.currentTarget.value)
                      }
                      placeholder="Enter policy number"
                      required
                      value={registrationDetails.policyNumber}
                    />
                    {renderRegistrationFieldError("policyNumber")}
                  </label>
                </div>
              </div>

              <div className="border-t border-white/10 bg-[#0b132b] px-5 py-4 sm:px-7">
                {registrationError && (
                  <p className="mb-3 text-xs text-red-500" role="alert">
                    {registrationError}
                  </p>
                )}
                {registrationStep === 3 && (
                  <p className="mb-3 text-xs leading-5 text-slate-400">
                    By registering the crew, the subcontractor guarantees that it has obtained express, documented consent from every worker to transmit certificate, A1, wage and safety data to GuardGrid for automated German/EU regulatory verification under DSGVO.
                  </p>
                )}
                <div className="mt-6 flex gap-3">
                  {registrationStep > 1 && (
                    <button
                      className="button-outline flex-1"
                      onClick={() => {
                        setRegistrationStep((step) => Math.max(step - 1, 1));
                        setRegistrationErrors({});
                      }}
                      type="button"
                    >
                      Back
                    </button>
                  )}
                  {registrationStep < 3 ? (
                    registrationStep === 2 ? null : (
                      <button
                        className="button-primary flex-1"
                        onClick={() =>
                          continueRegistration(registrationPanelFormRef.current)
                        }
                        type="button"
                      >
                        Continue
                        <Icon name="arrow" size={16} />
                      </button>
                    )
                  ) : (
                    <button className="button-primary flex-1" type="submit">
                      Complete Subcontractor Registration
                      <Icon name="arrow" size={16} />
                    </button>
                  )}
                </div>
              </div>
            </form>
          ) : (
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={handleProjectRegistration}
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
              <fieldset className="space-y-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <legend className="px-1 text-sm font-bold text-white">
                  01 <span className="ml-2 text-flyin">Project details</span>
                </legend>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Project name
                  </span>
                  <input
                    autoComplete="organization-title"
                    className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                    name="projectName"
                    placeholder="e.g. North Sea Offshore Wind Expansion"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Site physical address
                  </span>
                  <input
                    autoComplete="street-address"
                    className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                    name="siteAddress"
                    placeholder="Street address, locality, state"
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Regional postcode
                  </span>
                  <input
                    autoComplete="postal-code"
                    className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                    inputMode="numeric"
                    maxLength={5}
                    minLength={5}
                    name="postcode"
                    pattern="[0-9]{5}"
                    placeholder="5-digit German postcode"
                    required
                  />
                </label>
              </fieldset>

              <fieldset className="space-y-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <legend className="px-1 text-sm font-bold text-white">
                  02 <span className="ml-2 text-flyin">Framework &amp; legal</span>
                </legend>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    MiLoG / AEntG compliance status
                  </span>
                  <select
                    className="registration-input border-white/10 bg-[#101a33] text-white"
                    defaultValue=""
                    name="fairWorkStatus"
                    required
                  >
                    <option disabled value="">
                      Select status
                    </option>
                    <option value="compliant">Compliant</option>
                    <option value="under-review">Under Review</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Collective Bargaining (Tarifvertrag) status
                  </span>
                  <select
                    className="registration-input border-white/10 bg-[#101a33] text-white"
                    defaultValue=""
                    name="ebaStatus"
                    required
                  >
                    <option disabled value="">
                      Select status
                    </option>
                    <option value="in-place">Tarifvertrag in place</option>
                    <option value="under-negotiation">Collective agreement under negotiation</option>
                    <option value="not-applicable">Not applicable</option>
                  </select>
                </label>
              </fieldset>

              <fieldset className="space-y-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <legend className="px-1 text-sm font-bold text-white">
                  03 <span className="ml-2 text-flyin">Insurance verification</span>
                </legend>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-3.5">
                  <input
                    className="mt-0.5 h-4 w-4 accent-[#fca311]"
                    name="publicLiability"
                    required
                    type="checkbox"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      €10M EUR Public &amp; Operational Liability (Betriebshaftpflicht)
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-white/50">
                      I verify a minimum of €10M EUR public and operational liability cover.
                    </span>
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Professional Indemnity Insurance
                  </span>
                  <input
                    className="registration-input border-white/10 bg-white/5 text-white placeholder:text-white/30"
                    name="professionalIndemnity"
                    placeholder="Coverage amount or policy details"
                    required
                  />
                </label>
              </fieldset>

              <fieldset className="space-y-3 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <legend className="px-1 text-sm font-bold text-white">
                  04 <span className="ml-2 text-flyin">Local impact</span>
                </legend>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    EU &amp; Regional Mittelstand procurement target
                  </span>
                  <div className="relative">
                    <input
                      className="registration-input pr-12 bg-slate-950 text-white border border-slate-800"
                      max={100}
                      min={0}
                      name="mittelstandProcurementTarget"
                      placeholder="5"
                      required
                      type="number"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-white/50">
                      %
                    </span>
                  </div>
                  <span className="mt-1.5 block text-xs text-white/40">
                    Set the percentage of project spend targeted for EU cross-border and regional Mittelstand businesses. GuardGrid verifies A1 posted-worker status and incorporated local credentials.
                  </span>
                </label>
              </fieldset>
            </div>

            <div className="border-t border-white/10 bg-[#0b132b] px-5 py-4 sm:px-7">
              <button
                className="button-primary min-h-12 w-full text-sm"
                type="submit"
              >
                Continue to compliance review
                <Icon name="arrow" size={16} />
              </button>
              <p className="mt-2 text-center text-[0.68rem] text-white/40">
                You can review these details before final submission.
              </p>
            </div>
          </form>
          )}
        </aside>
      </div>

      <div
        aria-hidden={!partnerModalOpen}
        className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-[visibility] duration-200 ${
          partnerModalOpen ? "visible" : "invisible pointer-events-none"
        }`}
        inert={!partnerModalOpen}
      >
        <button
          aria-label="Close partner access modal"
          className={`absolute inset-0 h-full w-full bg-[#030712]/80 backdrop-blur-sm transition-opacity duration-200 ${
            partnerModalOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={closePartnerModal}
          tabIndex={partnerModalOpen ? 0 : -1}
          type="button"
        />
        <section
          aria-labelledby="partner-access-title"
          aria-modal="true"
          className={`relative max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0F172A] text-white shadow-2xl transition-all duration-200 ${
            partnerModalOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-[0.98] opacity-0"
          }`}
          role="dialog"
        >
          <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-flyin">
                Institutional &amp; Regional Access
              </p>
              <h2
                className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
                id="partner-access-title"
              >
                Request Partner &amp; Observer Access
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-white/60">
                Gain read-only access to aggregated, anonymized compliance telemetry, regional spend metrics, and EU / regional Mittelstand procurement reporting across project hubs.
              </p>
            </div>
            <button
              aria-label="Close partner access modal"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-flyin"
              onClick={closePartnerModal}
              type="button"
            >
              <Icon name="close" size={19} />
            </button>
          </header>

          {partnerRequestSubmitted ? (
            <div className="px-5 py-10 text-center sm:px-7">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                <Icon name="check" size={22} />
              </span>
              <p className="mx-auto mt-5 max-w-md text-base font-semibold leading-7 text-white">
                Request received. Our Institutional Partnerships team will verify your credentials and respond within 48 hours.
              </p>
              <button
                className="button-primary mt-7"
                onClick={closePartnerModal}
                type="button"
              >
                Close
              </button>
            </div>
          ) : (
            <form className="px-5 py-5 sm:px-7 sm:py-6" onSubmit={handlePartnerRequest}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Organisation / IHK Name
                  </span>
                  <input
                    autoComplete="organization"
                    className="registration-input border border-slate-700 bg-slate-900/60 text-white placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="organisation"
                    placeholder="e.g., IHK Hamburg"
                    required
                    type="text"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Partner Category
                  </span>
                  <select
                    className="registration-input border border-slate-700 bg-slate-900/60 text-white focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="partnerCategory"
                    required
                    defaultValue=""
                  >
                    <option className="bg-slate-900 text-white" disabled value="">Select category</option>
                    <option className="bg-slate-900 text-white">Regional Chamber of Commerce</option>
                    <option className="bg-slate-900 text-white">Local Government / Council</option>
                    <option className="bg-slate-900 text-white">Industry Association</option>
                    <option className="bg-slate-900 text-white">Regional Mittelstand Network</option>
                    <option className="bg-slate-900 text-white">German/EU Infrastructure Regulator</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Primary Jurisdiction / Region
                  </span>
                  <select
                    className="registration-input border border-slate-700 bg-slate-900/60 text-white focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="jurisdiction"
                    required
                    defaultValue=""
                  >
                    <option className="bg-slate-900 text-white" disabled value="">Select jurisdiction</option>
                    <option className="bg-slate-900 text-white">Hamburg / North Sea</option>
                    <option className="bg-slate-900 text-white">North Rhine-Westphalia (NRW)</option>
                    <option className="bg-slate-900 text-white">Frankfurt / Rhine-Main (HE)</option>
                    <option className="bg-slate-900 text-white">Bavaria & Baden-Württemberg</option>
                    <option className="bg-slate-900 text-white">Baltic Coast / Rostock (MV)</option>
                    <option className="bg-slate-900 text-white">European Union</option>
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Contact Full Name &amp; Role
                  </span>
                  <input
                    autoComplete="name"
                    className="registration-input border border-slate-700 bg-slate-900/60 text-white placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="contactName"
                    placeholder="e.g., Sarah Jenkins — Regional Development Lead"
                    required
                    type="text"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Official Corporate / Gov Email
                  </span>
                  <input
                    autoComplete="email"
                    className="registration-input border border-slate-700 bg-slate-900/60 text-white placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="email"
                    placeholder="name@organisation.de"
                    required
                    type="email"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">
                    Primary Objective <span className="font-normal text-white/45">(Optional)</span>
                  </span>
                  <textarea
                    className="min-h-24 w-full resize-y rounded-lg border border-slate-700 bg-slate-900/60 px-3.5 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    name="objective"
                    placeholder="Tell us which aggregated regional economic impact metrics, workforce retention trends, or EU / Mittelstand procurement statistics your IHK or association aims to analyse."
                  />
                </label>
              </div>
              <div className="mt-6 border-t border-white/10 pt-5">
                <button className="button-primary w-full" type="submit">
                  Submit Access Request
                  <Icon name="arrow" size={16} />
                </button>
                <p className="mt-3 text-center text-xs leading-5 text-white/45">
                  Observer access is strictly read-only, displays anonymized regional data only, and is subject to institutional verification within 24–48 business hours.
                </p>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
