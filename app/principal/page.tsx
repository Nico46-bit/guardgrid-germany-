"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { SendHorizontal, Sparkles } from "lucide-react";

type HubId = "hamburg" | "ruhr" | "suedlink";
type IndustryVertical =
  | "offshore-wind"
  | "grid-hvdc"
  | "port-marine"
  | "chemical-petrochemical"
  | "heavy-civil-rail"
  | "industrial-renewables";
const industryVerticals: { value: IndustryVertical; label: string }[] = [
  { value: "offshore-wind", label: "Offshore Wind" },
  { value: "grid-hvdc", label: "Grid & HVDC" },
  { value: "port-marine", label: "Port & Marine" },
  { value: "chemical-petrochemical", label: "Chemical & Petrochemical" },
  { value: "heavy-civil-rail", label: "Heavy Civil & Rail" },
  { value: "industrial-renewables", label: "Industrial Renewables" },
];
type SectorContext = {
  label: string;
  operationName: string;
  operationsDescription: string;
};
const sectorContexts: Record<IndustryVertical, SectorContext> = {
  "offshore-wind": {
    label: "Offshore Wind",
    operationName: "North Sea Offshore & Grid Hub",
    operationsDescription: "Energy & port infrastructure",
  },
  "grid-hvdc": {
    label: "Grid & HVDC",
    operationName: "North Sea Offshore & Grid Hub",
    operationsDescription: "Energy & grid infrastructure",
  },
  "port-marine": {
    label: "Port & Marine",
    operationName: "Hamburg Port & Marine Hub",
    operationsDescription: "Port and marine infrastructure",
  },
  "chemical-petrochemical": {
    label: "Chemical & Petrochemical",
    operationName: "Rhine-Ruhr Process Industry Hub",
    operationsDescription: "Chemical and petrochemical operations",
  },
  "heavy-civil-rail": {
    label: "Heavy Civil & Rail",
    operationName: "SuedLink & Rail Infrastructure Hub",
    operationsDescription: "Grid, civil and rail infrastructure",
  },
  "industrial-renewables": {
    label: "Industrial Renewables",
    operationName: "German Industrial Renewables Hub",
    operationsDescription: "Industrial energy transition projects",
  },
};
type Status = "Verified" | "Expiring Soon" | "Action Required";
type EventType = "Incident" | "Hazard" | "Safety brief" | "Fatigue";
type Supplier = {
  id: string;
  name: string;
  rating: string;
  specialty: string;
  location: string;
  distance: number;
  available: number;
  a1SccVerified: boolean;
  handelsregisterValidated: boolean;
  publicLiability: boolean;
  };
type ProjectRegistrationDetails = {
  projectName: string;
  projectId: string;
  industry: IndustryVertical;
  siteAddress: string;
  postcode: string;
  milogAentgStatus: string;
  tarifvertragStatus: string;
  publicLiability: boolean;
  professionalIndemnity: string;
  mittelstandProcurementTarget: string;
};

type VaultEntity = {
  id: string;
  name: string;
  work: string;
  people: number;
  registryId: string;
  safety: Status;
  supplyChain: Status;
  insurances: Status;
  details: { title: string; value: string; source: string; status: Status }[];
};

const hubs: {
  id: HubId;
  name: string;
  shortName: string;
  description: string;
  state: "HH" | "NRW" | "BY";
  region: string;
  crews: number;
  personnel: number;
  contentSpend: number;
  target: number;
  zeroHarmDays: number;
  trifr: string;
  auditEntities: number;
  openPackages: number;
  verified: number;
  supplierCount: number;
  readyWorkers: number;
  radius: number;
}[] = [
  {
    id: "hamburg",
    name: "Hamburg & North Sea — HH / SH",
    shortName: "Hamburg & North Sea Hub",
    description: "Hamburg / Cuxhaven, HH",
    state: "HH",
    region: "HAMBURG & NORTH SEA HUB",
    crews: 42,
    personnel: 318,
    contentSpend: 38.4,
    target: 35,
    zeroHarmDays: 214,
    trifr: "2.1",
    auditEntities: 5,
    openPackages: 12,
    verified: 96,
    supplierCount: 5,
    readyWorkers: 51,
    radius: 150,
  },
  {
    id: "ruhr",
    name: "Ruhr Valley & Rhine — NRW",
    shortName: "Ruhr Valley & Rhine Hub",
    description: "Ruhr Valley / Rhine-Ruhr, NRW",
    state: "NRW",
    region: "RUHR VALLEY & RHINE",
    crews: 28,
    personnel: 206,
    contentSpend: 32.1,
    target: 30,
    zeroHarmDays: 128,
    trifr: "2.8",
    auditEntities: 4,
    openPackages: 8,
    verified: 93,
    supplierCount: 4,
    readyWorkers: 36,
    radius: 120,
  },
  {
    id: "suedlink",
    name: "Frankfurt & SuedLink — HE / BY",
    shortName: "Frankfurt & SuedLink Hub",
    description: "Frankfurt / SuedLink corridor, HE / BY",
    state: "BY",
    region: "FRANKFURT & SUEDLINK",
    crews: 19,
    personnel: 142,
    contentSpend: 29.6,
    target: 25,
    zeroHarmDays: 302,
    trifr: "1.4",
    auditEntities: 3,
    openPackages: 6,
    verified: 98,
    supplierCount: 3,
    readyWorkers: 27,
    radius: 180,
  },
];

const suppliersByHub: Record<HubId, Supplier[]> = {
  hamburg: [
    { id: "SC-8802", name: "Nordic Offshore & Industrial Welding GmbH", rating: "4.9", specialty: "Offshore Welding / Steel", location: "Hamburg-Waltershof", distance: 8, available: 12, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-8803", name: "Hanseatic Heavy Rigging & Crane GmbH", rating: "4.7", specialty: "Heavy Lift / Rigging", location: "Cuxhaven", distance: 38, available: 6, a1SccVerified: false, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-8806", name: "Elbe High-Voltage & Grid Systems GmbH", rating: "4.8", specialty: "HVDC Electrical / Substations", location: "Stade", distance: 22, available: 9, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-8804", name: "Norddeutsche Industrie-Montage GmbH", rating: "4.5", specialty: "Mechanical / Turnaround", location: "Brunsbüttel", distance: 45, available: 14, a1SccVerified: false, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-8807", name: "Küstenschutz & Marinebau GmbH", rating: "4.9", specialty: "Port & Marine Civil Works", location: "Bremerhaven", distance: 71, available: 10, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
  ],
  ruhr: [
    { id: "SC-7712", name: "Rhein-Ruhr Anlagenservice GmbH", rating: "4.8", specialty: "Chemical / Process Plant", location: "Essen", distance: 18, available: 11, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-7714", name: "Ruhrgebiet Schweißtechnik GmbH", rating: "4.6", specialty: "Mechanical / Turnaround", location: "Duisburg", distance: 13, available: 8, a1SccVerified: false, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-7717", name: "Westfalen Grid Engineering GmbH", rating: "4.7", specialty: "Electrical / HVDC", location: "Dortmund", distance: 21, available: 7, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-7719", name: "Rhein-Ruhr Civil & Rail GmbH", rating: "4.9", specialty: "Heavy Civil / Rail", location: "Bochum", distance: 46, available: 10, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
  ],
  suedlink: [
    { id: "SC-6605", name: "SuedLink Grid Construction GmbH", rating: "4.9", specialty: "HVDC / Converter Stations", location: "Würzburg", distance: 32, available: 12, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-6608", name: "Mainfranken Energietechnik GmbH", rating: "4.7", specialty: "Electrical / Grid Systems", location: "Schweinfurt", distance: 15, available: 8, a1SccVerified: false, handelsregisterValidated: true, publicLiability: true },
    { id: "SC-6611", name: "Hessen Industrie- und Anlagenbau GmbH", rating: "4.8", specialty: "Industrial / Mechanical", location: "Fulda", distance: 28, available: 10, a1SccVerified: true, handelsregisterValidated: true, publicLiability: true },
  ],
};

const hamburgRadarTargets = [
  { name: "Nordic Offshore & Industrial Welding GmbH", distance: 8, bearing: 225, dot: "bg-emerald-300", glow: "bg-amber-400/60", text: "text-emerald-300" },
  { name: "Hanseatic Heavy Rigging & Crane GmbH", distance: 38, bearing: 315, dot: "bg-cyan-300", glow: "bg-cyan-400/60", text: "text-cyan-300" },
  { name: "Elbe High-Voltage & Grid Systems GmbH", distance: 22, bearing: 90, dot: "bg-emerald-300", glow: "bg-emerald-400/60", text: "text-emerald-300" },
  { name: "Norddeutsche Industrie-Montage GmbH", distance: 45, bearing: 45, dot: "bg-orange-300", glow: "bg-orange-400/60", text: "text-orange-300" },
  { name: "Küstenschutz & Marinebau GmbH", distance: 71, bearing: 180, dot: "bg-sky-300", glow: "bg-sky-400/60", text: "text-sky-300" },
];

const events: {
  id: string;
  time: string;
  type: EventType;
  title: string;
  location: string;
  status: "Compliant" | "Monitor" | "Escalated";
}[] = [
  { id: "EV-5521", time: "07:42", type: "Safety brief", title: "Pre-start safety brief completed — 42/42 crews", location: "Hamburg and North Sea sites · HSE Coordinator", status: "Compliant" },
  { id: "EV-5520", time: "07:18", type: "Fatigue", title: "Fatigue flag: operator at 6th consecutive night shift", location: "Hamburg Port · Hanseatic Heavy Rigging & Crane GmbH", status: "Monitor" },
  { id: "EV-5519", time: "06:55", type: "Hazard", title: "Hazard report: missing toe-board on scaffold Section 4", location: "Stade converter site · Norddeutsche Industrie-Montage GmbH", status: "Monitor" },
  { id: "EV-5518", time: "06:31", type: "Incident", title: "Near miss: suspended load swing during tandem lift", location: "Cuxhaven wind terminal · Hanseatic Heavy Rigging & Crane GmbH", status: "Escalated" },
  { id: "EV-5517", time: "06:05", type: "Safety brief", title: "Confined space permit brief signed — 6 entrants", location: "Hamburg industrial site · Nordic Offshore & Industrial Welding GmbH", status: "Compliant" },
  { id: "EV-5516", time: "05:48", type: "Fatigue", title: "Fitness-for-work checks: 318 of 318 cleared", location: "Hamburg site access · Site Access Control", status: "Compliant" },
];

const vaultByHub: Record<HubId, VaultEntity[]> = {
  hamburg: [
    { id: "SC-8805", name: "Nordic Offshore & Industrial Welding GmbH", work: "Offshore welding and steel works", people: 14, registryId: "HRB 148920 · DE319482011", safety: "Action Required", supplyChain: "Verified", insurances: "Action Required", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 148920 · VAT DE319482011", source: "Handelsregister / EU VIES · Checked 2027-01-04 04:00 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "Safety certificate renewal evidence missing", source: "BG / TÜV registry · Checked 2027-01-04 04:02 CET", status: "Action Required" }, { title: "LkSG / Zoll Audit Sign-off", value: "Current supplier due-diligence statement on file", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR public and operational liability policy renewal due soon", source: "Certificate of insurance · Review required", status: "Action Required" }] },
    { id: "SC-8801", name: "Hanseatic Heavy Rigging & Crane GmbH", work: "Heavy lift and rigging", people: 8, registryId: "HRB 169302 · DE325104618", safety: "Verified", supplyChain: "Expiring Soon", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 169302 · VAT DE325104618", source: "Handelsregister / EU VIES · Checked 2027-01-04 04:00 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All crew safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 04:02 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Supplier due-diligence review due within 30 days", source: "Supplier declaration · Renewal requested", status: "Expiring Soon" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-8802", name: "Elbe High-Voltage & Grid Systems GmbH", work: "HVDC electrical and substations", people: 24, registryId: "HRB 154781 · DE318401625", safety: "Verified", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 154781 · VAT DE318401625", source: "Handelsregister / EU VIES · Checked 2027-01-04 04:00 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All required safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 04:02 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Current supplier due-diligence declaration on file", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-8803", name: "Norddeutsche Industrie-Montage GmbH", work: "Mechanical and turnaround works", people: 11, registryId: "HRB 131780 · DE274905331", safety: "Verified", supplyChain: "Action Required", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 131780 · VAT DE274905331", source: "Handelsregister / EU VIES · Checked 2027-01-04 04:00 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All crew safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 04:02 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Updated supplier due-diligence declaration requested", source: "Supplier declaration · Follow-up required", status: "Action Required" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-8804", name: "Küstenschutz & Marinebau GmbH", work: "Port and marine civil works", people: 36, registryId: "HRB 110284 · DE254081906", safety: "Verified", supplyChain: "Verified", insurances: "Expiring Soon", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 110284 · VAT DE254081906", source: "Handelsregister / EU VIES · Checked 2027-01-04 04:00 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All required safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 04:02 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Current supplier due-diligence declaration on file", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR policy renewal due soon", source: "Certificate of insurance · Review required", status: "Expiring Soon" }] },
  ],
  ruhr: [
    { id: "SC-7710", name: "Rhein-Ruhr Anlagenservice GmbH", work: "Chemical plant services", people: 18, registryId: "HRB 207641 · DE341820165", safety: "Verified", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 207641 · VAT DE341820165", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "Crew safety certificates current", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Due-diligence declaration verified", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-7712", name: "Ruhrgebiet Schweißtechnik GmbH", work: "Industrial welding and turnaround", people: 22, registryId: "HRB 184503 · DE319550842", safety: "Expiring Soon", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 184503 · VAT DE319550842", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "One safety certificate renewal approaching", source: "BG / TÜV registry · Review due 2027-02-18 CET", status: "Expiring Soon" }, { title: "LkSG / Zoll Audit Sign-off", value: "Due-diligence declaration verified", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-7714", name: "Westfalen Grid Engineering GmbH", work: "Grid and HVDC electrical works", people: 16, registryId: "HRB 172638 · DE298411037", safety: "Verified", supplyChain: "Action Required", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 172638 · VAT DE298411037", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All required safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Supplier due-diligence declaration overdue", source: "Supplier portal · Follow-up required", status: "Action Required" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-7717", name: "Rhein-Ruhr Civil & Rail GmbH", work: "Heavy civil and rail works", people: 12, registryId: "HRB 193027 · DE329070128", safety: "Verified", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 193027 · VAT DE329070128", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "Crew safety certificates current", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Due-diligence declaration verified", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
  ],
  suedlink: [
    { id: "SC-6605", name: "SuedLink Grid Construction GmbH", work: "HVDC and converter station works", people: 20, registryId: "HRB 116502 · DE260718492", safety: "Verified", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 116502 · VAT DE260718492", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "Crew safety certificates current", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Due-diligence declaration verified", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-6608", name: "Mainfranken Energietechnik GmbH", work: "Electrical and grid systems", people: 15, registryId: "HRB 138790 · DE289530614", safety: "Verified", supplyChain: "Expiring Soon", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 138790 · VAT DE289530614", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "All required safety certificates verified", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Annual due-diligence review due soon", source: "Supplier declaration · Renewal requested", status: "Expiring Soon" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
    { id: "SC-6611", name: "Hessen Industrie- und Anlagenbau GmbH", work: "Industrial plant maintenance", people: 17, registryId: "HRB 104337 · DE242805118", safety: "Verified", supplyChain: "Verified", insurances: "Verified", details: [{ title: "Handelsregister / EU VIES VAT status", value: "Active — HRB 104337 · VAT DE242805118", source: "Handelsregister / EU VIES · Checked 2027-01-04 CET", status: "Verified" }, { title: "BG / TÜV Safety Check", value: "Plant maintenance safety certificates current", source: "BG / TÜV registry · Checked 2027-01-04 CET", status: "Verified" }, { title: "LkSG / Zoll Audit Sign-off", value: "Current due-diligence declaration on file", source: "Supplier declaration · Checked 2027-01-04 CET", status: "Verified" }, { title: "Public Liability Insurance", value: "€10M EUR coverage current", source: "Certificate of insurance · Checked 2027-01-04 CET", status: "Verified" }] },
  ],
};

function Icon({ name, size = 18 }: { name: "plane" | "building" | "pin" | "users" | "shield" | "clock" | "search" | "arrow" | "check" | "calendar" | "briefcase" | "file" | "trend" | "download" | "filter" | "plus" | "close"; size?: number }) {
  const paths: Record<typeof name, ReactNode> = {
    plane: <><path d="M12 2.5 20 5.8v5.1c0 5.2-3.2 8.8-8 10.6-4.8-1.8-8-5.4-8-10.6V5.8l8-3.3Z" strokeWidth="2.2" /><path d="m7.8 12.1 2.7 2.7 5.7-5.7" strokeWidth="2.2" /></>,
    building: <><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  };
  return <svg aria-hidden="true" className="shrink-0" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width={size}>{paths[name]}</svg>;
}

function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "green" | "amber" | "red" | "blue" | "slate" }) {
  const palette = {
    green: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    amber: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    red: "border-rose-400/20 bg-rose-400/10 text-rose-300",
    blue: "border-sky-400/20 bg-sky-400/10 text-sky-300",
    slate: "border-white/10 bg-white/[0.06] text-white/65",
  };
  const dot = { green: "bg-emerald-400", amber: "bg-amber-400", red: "bg-rose-400", blue: "bg-sky-400", slate: "bg-white/35" };
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold ${palette[tone]}`}><span className={`h-1.5 w-1.5 rounded-full ${dot[tone]}`} />{children}</span>;
}

function Card({ children, className = "", ...props }: React.HTMLAttributes<HTMLElement>) {
  return <section className={`overflow-hidden rounded-2xl border border-white/10 bg-[#101a33] shadow-[0_18px_48px_rgba(0,0,0,0.2)] ${className}`} {...props}>{children}</section>;
}

function PanelTitle({ icon, title, detail, right }: { icon: Parameters<typeof Icon>[0]["name"]; title: string; detail: string; right?: ReactNode }) {
  return <header className="flex flex-col gap-3 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-flyin/20 bg-flyin/10 text-flyin"><Icon name={icon} size={18} /></span><div><h2 className="text-sm font-bold text-white sm:text-base">{title}</h2><p className="mt-1 text-xs leading-5 text-white/45">{detail}</p></div></div>{right}</header>;
}

function Progress({ value, label, color = "bg-emerald-400" }: { value: number; label: string; color?: string }) {
  return <div aria-label={label} aria-valuemax={100} aria-valuemin={0} aria-valuenow={value} className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar"><span className={`block h-full rounded-full transition-[width] duration-500 ${color}`} style={{ width: `${value}%` }} /></div>;
}

function statusTone(status: Status): "green" | "amber" | "red" {
  return status === "Verified" ? "green" : status === "Expiring Soon" ? "amber" : "red";
}

function PrincipalOverview({ hub, sectorContext, onHubChange }: { hub: (typeof hubs)[number]; sectorContext: SectorContext; onHubChange: (id: HubId) => void }) {
  const metrics = [
    { label: "Outsourced crews", value: hub.crews, note: `${hub.auditEntities} under active audit in vault`, tone: "blue" },
    { label: "On-site personnel", value: hub.personnel, note: "All passed fitness-for-work at gate", tone: "green" },
    { label: "Regional Mittelstand spend", value: `${hub.contentSpend}%`, note: `Target ${hub.target}% · optimised above target`, tone: "orange" },
    { label: "HSEC zero harm", value: `${hub.zeroHarmDays} days`, note: `LTI-free · TRIFR ${hub.trifr} (rolling 12-mo)`, tone: "purple" },
  ];
  const toneClasses: Record<string, string> = {
    blue: "border-sky-400/20 bg-sky-400/10 text-sky-300",
    green: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    orange: "border-flyin/20 bg-flyin/10 text-flyin",
    purple: "border-violet-400/20 bg-violet-400/10 text-violet-300",
  };
  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-[#080f21] p-5 text-white shadow-[0_20px_55px_rgba(0,0,0,0.22)] sm:p-6">
        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
          <div>
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.15em] text-flyin">Principal procurement hub</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{sectorContext.operationName}</h1>
            <p className="mt-2 text-sm text-white/55">{sectorContext.operationsDescription} · {hub.description}</p>
          </div>
          <label className="block w-full xl:max-w-sm">
            <span className="mb-1.5 block text-[0.65rem] font-bold uppercase tracking-[0.12em] text-white/45">Procurement hub</span>
            <select className="min-h-11 w-full rounded-lg border border-white/10 bg-[#101a33] px-3 text-sm font-semibold text-white outline-none transition focus:border-flyin" onChange={(event) => onHubChange(event.currentTarget.value as HubId)} value={hub.id}>
              {hubs.map((option) => <option className="bg-[#101a33]" key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </label>
        </div>
      </section>
      <section aria-label="Principal overview metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article className="rounded-2xl border border-white/10 bg-[#101a33] p-4 shadow-[0_12px_30px_rgba(0,0,0,0.16)] sm:p-5" key={metric.label}>
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-white/50">{metric.label}</p><span className={`grid h-8 w-8 place-items-center rounded-lg border ${toneClasses[metric.tone]}`}><Icon name={metric.tone === "blue" ? "briefcase" : metric.tone === "green" ? "users" : metric.tone === "orange" ? "trend" : "shield"} size={16} /></span></div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white">{metric.value}</p>
            <p className="mt-1.5 text-[0.68rem] leading-4 text-white/40">{metric.note}</p>
          </article>
        ))}
      </section>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open project packages", value: hub.openPackages, caption: "Across active regional opportunities", pct: Math.min(100, 50 + hub.openPackages * 3), color: "bg-flyin" },
          { label: "Regional hubs active", value: "3 / 3", caption: "HH · NRW · HE/BY procurement coverage", pct: 100, color: "bg-emerald-400" },
          { label: "Compliance status", value: `${hub.verified}%`, caption: `${hub.auditEntities} suppliers in the active compliance vault`, pct: hub.verified, color: "bg-sky-400" },
        ].map((item) => <article className="rounded-xl border border-white/10 bg-[#0d162d] p-4" key={item.label}><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-semibold text-white/50">{item.label}</p><p className="mt-2 text-xl font-bold text-white">{item.value}</p></div><span className="text-[0.65rem] text-white/35">{item.caption}</span></div><div className="mt-3"><Progress label={item.label} value={item.pct} color={item.color} /></div></article>)}
      </div>
    </>
  );
}

function SourcingTerminal({ hub, query, radius, onRadiusChange, onShortlist }: { hub: (typeof hubs)[number]; query: string; radius: number; onRadiusChange: (radius: number) => void; onShortlist: (supplier: Supplier) => void }) {
  const [state, setState] = useState("All");
  const [certifiedOnly, setCertifiedOnly] = useState(false);
  const [maxDistance, setMaxDistance] = useState(250);
  const [selectedRadarTarget, setSelectedRadarTarget] = useState<(typeof hamburgRadarTargets)[number] | null>(null);
  const [hoveredSubcontractor, setHoveredSubcontractor] = useState<string | null>(null);
  const radarGridScale = maxDistance > 0 ? Math.min(250 / maxDistance, 3) : 3;
  const suppliers = useMemo(() => suppliersByHub[hub.id].filter((supplier) => {
    const matchesSearch = `${supplier.name} ${supplier.specialty} ${supplier.location}`.toLowerCase().includes(query.toLowerCase());
    const matchesState = state === "All" || state === hub.state;
    return matchesSearch && matchesState && supplier.distance <= radius && (!certifiedOnly || supplier.a1SccVerified);
  }), [hub.id, query, radius, state, certifiedOnly]);
  return (
    <Card className="h-full">
      <PanelTitle icon="search" title="Instant Verified Crew Matches" detail="Find pre-verified subcontractors by location, capability, and compliance posture in seconds." right={<Badge tone="green">LIVE · {hub.region}</Badge>} />
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b1429] p-3">
          <div><p className="text-xs font-bold text-white">{hub.region} · {hub.supplierCount} crews · {hub.readyWorkers} workers ready</p><p className="mt-1 text-[0.65rem] text-white/40">Showing active suppliers inside the selected operating radius</p></div>
          <div className="flex flex-wrap gap-1.5">{["HH", "NRW", "BY"].map((region) => <button aria-pressed={state === region} className={`rounded-md border px-2.5 py-1 text-[0.65rem] font-bold transition ${state === region ? "border-flyin/40 bg-flyin/10 text-flyin" : "border-white/10 text-white/45 hover:bg-white/5"}`} key={region} onClick={() => setState(state === region ? "All" : region)} type="button">{region}</button>)}</div>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button aria-pressed={certifiedOnly} className={`rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold transition ${certifiedOnly ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-white/10 text-white/50 hover:border-white/20"}`} onClick={() => setCertifiedOnly((value) => !value)} type="button">A1 &amp; SCC** Verified</button>
            <Badge tone="blue">Handelsregister / EU VIES</Badge>
            <Badge tone="green">€10M EUR Liability</Badge>
          </div>
          <label className="flex min-w-40 items-center gap-3 text-[0.65rem] text-white/50">Radius <input aria-label="Sourcing radius in kilometres" className="w-24 accent-[#fca311]" max={300} min={25} onChange={(event) => onRadiusChange(Number(event.currentTarget.value))} step={25} type="range" value={radius} /><strong className="whitespace-nowrap text-white">{radius} km</strong></label>
        </div>
        <div className="space-y-2">
          {suppliers.map((supplier) => (
            <article className="rounded-xl border border-white/10 bg-[#0d162d] p-3.5 transition hover:border-white/20 sm:p-4" key={supplier.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-bold text-white sm:text-sm">{supplier.name}</h3><span className="inline-flex items-center gap-1 rounded-full border border-flyin/20 bg-flyin/10 px-2 py-0.5 text-[0.65rem] font-bold text-flyin"><span aria-hidden="true">★</span>{supplier.rating}</span></div>
                  <p className="mt-1.5 text-[0.68rem] text-white/50">{supplier.specialty} · {supplier.location} · {supplier.distance} km · <strong className="text-white/75">{supplier.available} avail.</strong></p>
                  <div className="mt-2 flex flex-wrap gap-1.5">{supplier.a1SccVerified && <Badge tone="green">A1 &amp; SCC** Verified</Badge>}{supplier.handelsregisterValidated && <Badge tone="blue">Handelsregister / EU VIES</Badge>}{supplier.publicLiability && <Badge tone="green">€10M EUR Liability</Badge>}</div>
                </div>
                <button className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-flyin px-3 py-2 text-xs font-bold text-[#0b132b] transition hover:bg-orange-300" onClick={() => onShortlist(supplier)} type="button"><Icon name="users" size={14} /> Shortlist crew</button>
              </div>
            </article>
          ))}
          {suppliers.length === 0 && <p className="rounded-xl border border-white/10 bg-[#0d162d] px-4 py-8 text-center text-xs text-white/45">No suppliers match the selected filters for this hub.</p>}
        </div>
        {hub.id === "hamburg" && (
          <div className="space-y-3">
          <label className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#0b1429] px-3.5 py-3">
            <span className="text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-white/45">Radius</span>
            <input
              aria-label="Radar subcontractor distance limit in kilometres"
              className="h-1.5 min-w-28 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-[#fca311]"
              max={250}
              min={0}
              onChange={(event) => {
                const distance = Number(event.currentTarget.value);
                setMaxDistance(distance);
                setSelectedRadarTarget((current) => current && current.distance > distance ? null : current);
              }}
              step={1}
              type="range"
              value={maxDistance}
            />
            <span className="min-w-16 rounded-md border border-flyin/25 bg-flyin/10 px-2.5 py-1 text-center text-[0.65rem] font-bold tabular-nums text-flyin">{maxDistance} km</span>
          </label>
          <section aria-labelledby="hamburg-radar-title" className="rounded-xl border border-white/10 bg-[#0b1429] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-white" id="hamburg-radar-title">Hamburg Hub · Live crew radar</h3>
                <p className="mt-1 text-[0.63rem] text-white/40">Active subcontractor groups by distance</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-wide text-emerald-300">
                <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                Live
              </span>
            </div>
            <div className="mx-auto mt-4 aspect-square w-full max-w-[17rem]">
              <div aria-label="Hamburg Hub subcontractor radar" className="relative h-full w-full overflow-hidden rounded-full border border-emerald-400/30 bg-[radial-gradient(circle,rgba(16,185,129,0.12)_0%,rgba(11,20,41,0.85)_68%)]">
                {[12, 27, 42].map((baseInset, index) => {
                  const scaledInset = 50 - (50 - baseInset) * radarGridScale;
                  return (
                    <div
                      aria-hidden="true"
                      className={`absolute rounded-full border transition-[inset,opacity] duration-300 ease-out ${index === 0 ? "border-emerald-300/15" : index === 1 ? "border-emerald-300/20" : "border-emerald-300/25"}`}
                      key={baseInset}
                      style={{
                        inset: `${scaledInset}%`,
                        opacity: maxDistance === 0 ? 0.45 : 0.7 + (maxDistance / 250) * 0.3,
                      }}
                    />
                  );
                })}
                <div aria-hidden="true" className="absolute left-1/2 top-0 h-full border-l border-dashed border-emerald-300/15" />
                <div aria-hidden="true" className="absolute left-0 top-1/2 w-full border-t border-dashed border-emerald-300/15" />
                <div aria-hidden="true" className="absolute inset-0 animate-[spin_8s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_292deg,rgba(16,185,129,0.02)_330deg,rgba(16,185,129,0.18)_360deg)]" />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-flyin shadow-[0_0_14px_rgba(252,163,17,0.8)]" />
                <span className="absolute left-1/2 top-[calc(50%+0.75rem)] z-10 -translate-x-1/2 whitespace-nowrap rounded bg-[#0b1429]/80 px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-wider text-white/55">Hamburg Hub</span>
                {hamburgRadarTargets.map((target) => (
                  (() => {
                    const inRange = target.distance <= maxDistance;
                    const isHighlighted = hoveredSubcontractor === target.name || selectedRadarTarget?.name === target.name;
                    const distancePercent = maxDistance > 0 ? (target.distance / maxDistance) * 100 : 0;
                    const angle = (target.bearing * Math.PI) / 180;
                    const offset = distancePercent / 2;
                    const left = 50 + Math.cos(angle) * offset;
                    const top = 50 + Math.sin(angle) * offset;
                    return (
                      <button
                        aria-label={`${target.name}, ${target.distance} kilometres from Hamburg Hub`}
                        aria-pressed={selectedRadarTarget?.name === target.name}
                        className={`group absolute z-20 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-[left,top,opacity] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${inRange ? "opacity-100" : "pointer-events-none opacity-0"}`}
                        disabled={!inRange}
                        key={target.name}
                        onClick={() => setSelectedRadarTarget(target)}
                        onMouseEnter={() => setHoveredSubcontractor(target.name)}
                        onMouseLeave={() => setHoveredSubcontractor(null)}
                        style={{ left: `${left}%`, opacity: inRange ? 1 : 0, top: `${top}%` }}
                        title={`${target.name} · ${target.distance} km away`}
                        type="button"
                      >
                        <span aria-hidden="true" className={`absolute h-5 w-5 rounded-full ${target.glow} ${isHighlighted ? "animate-ping opacity-100" : "animate-ping opacity-50"}`} />
                        <span aria-hidden="true" className={`relative h-2.5 w-2.5 rounded-full ${target.dot} shadow-[0_0_10px_currentColor] transition duration-200 ${isHighlighted ? "scale-150 shadow-[0_0_18px_currentColor] brightness-150" : "scale-100"}`} />
                      </button>
                    );
                  })()
                ))}
              </div>
            </div>
            <p aria-live="polite" className="mt-3 min-h-4 text-center text-[0.65rem] text-white/65">
              {selectedRadarTarget && selectedRadarTarget.distance <= maxDistance ? <><span className={`font-semibold ${selectedRadarTarget.text}`}>{selectedRadarTarget.name}</span> · {selectedRadarTarget.distance} km away</> : "Select a radar blip to view crew distance"}
            </p>
            <ul aria-label="Mapped subcontractor groups" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {hamburgRadarTargets.map((target) => (
                <li key={target.name}>
                  <button
                    aria-hidden={target.distance > maxDistance}
                    className={`flex min-h-9 w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-[opacity,border-color,background-color,box-shadow] duration-300 ${hoveredSubcontractor === target.name || selectedRadarTarget?.name === target.name ? "border-emerald-300/35 bg-emerald-300/[0.08] shadow-[0_0_14px_rgba(16,185,129,0.12)]" : "border-white/5 bg-[#101a33]"} ${target.distance <= maxDistance ? "opacity-100 hover:border-white/15" : "pointer-events-none opacity-0"}`}
                    disabled={target.distance > maxDistance}
                    onClick={() => setSelectedRadarTarget(target)}
                    onMouseEnter={() => setHoveredSubcontractor(target.name)}
                    onMouseLeave={() => setHoveredSubcontractor(null)}
                    style={{ opacity: target.distance <= maxDistance ? 1 : 0 }}
                    type="button"
                  >
                    <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${target.dot} shadow-[0_0_8px_currentColor]`} />
                    <span className="min-w-0 flex-1 truncate text-[0.6rem] font-medium text-white/75">{target.name}</span>
                    <span className={`shrink-0 text-[0.58rem] font-bold ${target.text}`}>{target.distance} km</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          </div>
        )}
      </div>
    </Card>
  );
}

function ComplianceVault({ hub }: { hub: (typeof hubs)[number] }) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"name" | "people" | "safety" | "supplyChain">("name");
  const [sortAscending, setSortAscending] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const entities = vaultByHub[hub.id];
  const flaggedCount = entities.filter((item) => [item.safety, item.supplyChain, item.insurances].includes("Action Required")).length;
  const sortedEntities = [...entities].sort((a, b) => {
    let comparison = 0;
    if (sortBy === "name") comparison = a.name.localeCompare(b.name);
    else if (sortBy === "people") comparison = a.people - b.people;
    else comparison = a[sortBy].localeCompare(b[sortBy]);
    return sortAscending ? comparison : -comparison;
  });
  function changeSort(column: typeof sortBy) {
    if (sortBy === column) setSortAscending((value) => !value);
    else {
      setSortBy(column);
      setSortAscending(true);
    }
  }
  function toggleExpand(id: string) {
    setExpanded((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }
  function sortableHeader(label: string, key: typeof sortBy) {
    return <button className="inline-flex items-center gap-1 whitespace-nowrap text-left transition hover:text-white" onClick={() => changeSort(key)} type="button">{label}<span aria-hidden="true">{sortBy === key ? sortAscending ? "↑" : "↓" : "↕"}</span></button>;
  }
  function sendChatMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = chatDraft.trim();
    if (!message) return;
    setSentMessages((current) => [...current, message]);
    setChatDraft("");
  }
  return (
    <>
    <Card>
      <PanelTitle icon="file" title="Audit-Ready Compliance Vault" detail="Master register of deployed subcontractors with BG / TÜV safety, and LkSG / Generalunternehmerhaftung checks." right={<div className="flex gap-2"><Badge tone="red">{flaggedCount} flagged</Badge><Badge tone="blue">{entities.length} entities</Badge></div>} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] text-left text-xs">
          <caption className="sr-only">Deployed subcontractors. Expand a row to see live compliance checks.</caption>
          <thead className="bg-[#0b1429] text-[0.63rem] font-bold uppercase tracking-wide text-white/45">
            <tr><th className="px-3 py-3 font-semibold">Expand</th><th className="px-3 py-3">{sortableHeader("Subcontractor", "name")}</th><th className="px-3 py-3">{sortableHeader("Personnel", "people")}</th><th className="px-3 py-3">HRB / EU VIES VAT</th><th className="px-3 py-3">{sortableHeader("BG / TÜV", "safety")}</th><th className="px-3 py-3">Public &amp; Operational Liability</th><th className="px-3 py-3">{sortableHeader("LkSG / Zoll Audit", "supplyChain")}</th></tr>
          </thead>
          {sortedEntities.map((entity) => {
            const isExpanded = expanded.includes(entity.id);
            return (
          <tbody className="divide-y divide-white/10 border-t border-white/10" key={entity.id}>
            <tr className="bg-[#101a33] transition hover:bg-white/[0.035]">
              <td className="px-3 py-3"><button aria-expanded={isExpanded} aria-label={`${isExpanded ? "Collapse" : "Expand"} ${entity.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/55 transition hover:bg-white/10 hover:text-white" onClick={() => toggleExpand(entity.id)} type="button"><span aria-hidden="true" className="text-base leading-none">{isExpanded ? "−" : "+"}</span></button></td>
              <td className="px-3 py-3"><p className="font-bold text-white">{entity.name}</p><p className="mt-1 text-[0.65rem] text-white/40">{entity.work} · {entity.id}</p></td>
              <td className="px-3 py-3 font-semibold text-white/80">{entity.people}</td>
              <td className="px-3 py-3"><Badge tone="green">Validated</Badge><p className="mt-1.5 whitespace-nowrap font-mono text-[0.62rem] text-white/45">{entity.registryId}</p></td>
              <td className="px-3 py-3"><Badge tone={statusTone(entity.safety)}>{entity.safety}</Badge></td>
              <td className="px-3 py-3"><Badge tone={statusTone(entity.insurances)}>{entity.insurances}</Badge></td>
              <td className="px-3 py-3"><Badge tone={statusTone(entity.supplyChain)}>{entity.supplyChain}</Badge></td>
            </tr>
            {isExpanded && <tr className="bg-[#0b1429]"><td className="px-4 py-4" colSpan={7}>
              <div className="grid gap-3 md:grid-cols-3">
                {entity.details.slice(0, 3).map((detail) => (
                  <article className="rounded-xl border border-white/10 bg-[#101a33] p-3.5" key={detail.title}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[0.68rem] font-bold leading-4 text-white/80">{detail.title}</h3>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Badge tone={statusTone(detail.status)}>{detail.status}</Badge>
                        {detail.status === "Action Required" && <button className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[0.6rem] font-semibold text-white/65 transition hover:bg-white/10 hover:text-white" onClick={() => setIsChatOpen(true)} type="button">[ Send Update Reminder ]</button>}
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-white">{detail.value}</p>
                    {detail.title === "Public Liability Insurance" && <p className="mt-2 text-xs leading-5 text-emerald-300">Public &amp; Operational Liability: Verified · €10M EUR coverage current</p>}
                    {detail.title === "BG / TÜV Safety Check" && <p className="mt-2 text-[0.63rem] leading-4 text-sky-300">{detail.status === "Verified" ? "BG / TÜV Safety Check: Verified (Last checked: 2 hours ago)" : `BG / TÜV Safety Check: ${detail.status} (Last checked: 2 hours ago)`}</p>}
                    <p className="mt-2 text-[0.6rem] leading-4 text-white/35">{detail.source}</p>
                  </article>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.63rem] text-white/40"><span>Supplier insurance and registry evidence linked to {entity.registryId}</span><span>Registry snapshot · {hub.shortName}</span></div>
            </td></tr>}
          </tbody>
            );
          })}
        </table>
      </div>
      <div className="flex flex-col justify-between gap-2 border-t border-white/10 px-4 py-3 text-[0.63rem] text-white/35 sm:flex-row sm:items-center sm:px-5"><span>Deployed subcontractors · expand a row to see live compliance checks.</span><span>Registry synchronisation · 2027-01-04 04:00 CET</span></div>
    </Card>
    {isChatOpen && (
      <div className="fixed inset-0 z-[120] flex items-end justify-end bg-black/60 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsChatOpen(false);
      }}>
        <section aria-labelledby="supplier-chat-title" aria-modal="true" className="flex max-h-[min(42rem,calc(100dvh-1.5rem))] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1d] text-white shadow-2xl" role="dialog">
          <header className="flex items-start justify-between gap-4 border-b border-white/10 px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-sm font-bold" id="supplier-chat-title">Direct Message · Nordic Offshore &amp; Industrial Welding GmbH</h2>
              <p className="mt-1 flex items-center gap-1.5 text-[0.65rem] text-white/50"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Online</p>
            </div>
            <button aria-label="Close direct message" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-lg leading-none text-white/55 transition hover:bg-white/10 hover:text-white" onClick={() => setIsChatOpen(false)} type="button">×</button>
          </header>
          <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            <p className="max-w-[90%] rounded-xl rounded-tl-sm border border-sky-400/15 bg-sky-400/[0.07] p-3 text-xs leading-5 text-sky-100/90">System Notification: Automated reminder generated regarding the LkSG / Zoll Audit supplier due-diligence declaration update.</p>
            <p className="ml-auto max-w-[90%] rounded-xl rounded-tr-sm border border-emerald-400/15 bg-emerald-400/[0.07] p-3 text-xs leading-5 text-emerald-100/90">Subcontractor Representative: Acknowledged, procurement team. Reviewing the supplier declaration portal link now. Uploading by tomorrow morning.</p>
            {sentMessages.map((message, index) => <p className="ml-auto max-w-[90%] rounded-xl rounded-tr-sm border border-white/10 bg-white/[0.06] p-3 text-xs leading-5 text-white/85" key={`${index}-${message}`}>{message}</p>)}
          </div>
          <form className="flex items-center gap-2 border-t border-white/10 p-3 sm:p-4" onSubmit={sendChatMessage}>
            <input aria-label="Message to subcontractor" className="min-h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs text-white outline-none placeholder:text-white/35 focus:border-flyin/50" onChange={(event) => setChatDraft(event.currentTarget.value)} placeholder="Type a message to subcontractor..." value={chatDraft} />
            <button className="inline-flex min-h-10 items-center justify-center rounded-lg bg-flyin px-4 text-xs font-bold text-[#0b132b] transition hover:bg-orange-300 disabled:cursor-not-allowed disabled:opacity-50" disabled={!chatDraft.trim()} type="submit">Send</button>
          </form>
        </section>
      </div>
    )}
    </>
  );
}

function InductionsPanel() {
  const clientNames = ["Ørsted", "TenneT", "BASF"] as const;
  const records: {
    name: string;
    role: string;
    oersted: number;
    tennet: number;
    basf: number;
    medicalDue: Partial<Record<(typeof clientNames)[number], string>>;
  }[] = [
    { name: "Lukas Weber", role: "Rigger · SCC**: DE-1092834", oersted: 100, tennet: 70, basf: 40, medicalDue: { "Ørsted": "Dec 2027" } },
    { name: "Marek Kowalski", role: "HV Electrician · BG-DGUV: EC-88341", oersted: 100, tennet: 100, basf: 40, medicalDue: { "Ørsted": "Oct 2027", TenneT: "Oct 2027" } },
    { name: "Elena Petrova", role: "Crane Operator · TÜV: EO-55219", oersted: 100, tennet: 70, basf: 15, medicalDue: { "Ørsted": "Feb 2028" } },
    { name: "Tomasz Nowak", role: "Industrial Scaffolder · SCC**: DE-103842", oersted: 85, tennet: 100, basf: 40, medicalDue: { TenneT: "Aug 2027" } },
  ];
  function progressLabel(value: number) {
    return value === 100 ? "100% — Ready" : value === 70 ? "Pending — Needs SCC** Match" : value === 15 ? "15% — BG Medical G41 Required" : value === 85 ? "85% — Final Module" : `${value}%`;
  }
  return (
    <Card>
      <PanelTitle icon="calendar" title="Site-Specific Inductions & Compliance Validation" detail="Cross-checked via live registry APIs (Handelsregister, EU VIES) and automated BG / TÜV safety certificate audits." right={<div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[0.65rem] text-emerald-300">Average Time-to-Green: <strong>36h</strong></div>} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-xs">
          <caption className="sr-only">Crew induction progress by site principal</caption>
          <thead className="bg-[#0b1429] text-[0.63rem] font-bold uppercase tracking-wide text-white/45"><tr><th className="px-4 py-3">Worker</th>{clientNames.map((name) => <th className="px-4 py-3" key={name}>{name}</th>)}</tr></thead>
          <tbody className="divide-y divide-white/10">
            {records.map((worker) => <tr key={worker.name}><td className="px-4 py-4"><p className="font-bold text-white">{worker.name}</p><p className="mt-1 text-[0.63rem] text-white/40">{worker.role}</p><span className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[0.58rem] font-semibold text-emerald-300"><Icon name="check" size={11} />A1 Certificate: Verified</span></td>{[worker.oersted, worker.tennet, worker.basf].map((value, index) => {
              const medicalDue = worker.medicalDue[clientNames[index]];
              return <td className="min-w-40 px-4 py-4" key={clientNames[index]}><div className="mb-2 flex items-start justify-between gap-2"><span className="max-w-36 text-[0.62rem] leading-4"><span className={value === 100 ? "text-emerald-300" : value === 15 ? "text-rose-300" : "text-amber-300"}>{progressLabel(value)}</span>{value === 100 && medicalDue && <span className="mt-0.5 block text-[0.58rem] leading-4 text-white/45">(Medical due: {medicalDue})</span>}</span><span className="text-[0.6rem] text-white/35">{value}</span></div><Progress label={`${worker.name} ${clientNames[index]} induction progress`} value={value} color={value === 100 ? "bg-emerald-400" : value < 50 ? "bg-rose-400" : "bg-amber-400"} /></td>;
            })}</tr>)}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function PrincipalDashboard() {
  const [activeSector, setActiveSector] = useState<IndustryVertical>("offshore-wind");
  const [hubId, setHubId] = useState<HubId>("hamburg");
  const [sourcingRadius, setSourcingRadius] = useState(hubs[0].radius);
  const [isProjectRegistrationSuccessOpen, setIsProjectRegistrationSuccessOpen] = useState(false);
  const [submittedProjectRegistration, setSubmittedProjectRegistration] = useState<ProjectRegistrationDetails | null>(null);
  const [projectRegistration, setProjectRegistration] = useState<ProjectRegistrationDetails>({
    projectName: "",
    projectId: "",
    industry: "offshore-wind",
    siteAddress: "",
    postcode: "",
    milogAentgStatus: "",
    tarifvertragStatus: "",
    publicLiability: false,
    professionalIndemnity: "",
    mittelstandProcurementTarget: "",
  });
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [shortlistedSuppliers, setShortlistedSuppliers] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [auditReport, setAuditReport] = useState<{ issuedAt: string; reportId: string } | null>(null);

  const hub = hubs.find((item) => item.id === hubId);
  const sectorContext = sectorContexts[activeSector];
  const hamburgHub = hubs.find((item) => item.id === "hamburg");
  const hamburgSuppliers = vaultByHub.hamburg;

  function changeSector(industry: IndustryVertical) {
    setActiveSector(industry);
    setProjectRegistration((current) => ({ ...current, industry }));
  }

  function changeHub(id: HubId) {
    setHubId(id);
    setSourcingRadius(hubs.find((item) => item.id === id)?.radius ?? hubs[0].radius);
  }

  function shortlistSupplier(supplier: Supplier) {
    setShortlistedSuppliers((current) =>
      current.includes(supplier.name) ? current : [...current, supplier.name],
    );
  }

  function exportAudit() {
    const issuedAt = new Intl.DateTimeFormat("de-DE", {
      dateStyle: "long",
      timeStyle: "medium",
      timeZone: "Europe/Berlin",
    }).format(new Date());

    const reportYear = new Date().getFullYear();
    const reportSuffix = Array.from(crypto.getRandomValues(new Uint8Array(3)))
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();

    setAuditReport({ issuedAt, reportId: `GG-REG-${reportYear}-${reportSuffix}` });
    window.setTimeout(() => window.print(), 0);
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query.trim());
    setNotice(
      query.trim()
        ? `Crew matches updated for “${query.trim()}”.`
        : "Showing all verified subcontractors in this hub.",
    );
  }

  function submitProjectRegistration(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedProjectRegistration({ ...projectRegistration });
    setIsProjectRegistrationSuccessOpen(true);
  }

  useEffect(() => {
    if (!isProjectRegistrationSuccessOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsProjectRegistrationSuccessOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isProjectRegistrationSuccessOpen]);



  return (
    <>
    <div className="principal-dashboard-shell min-h-screen bg-[#070b16] text-white" id="top">
      <div className="border-b border-white/5 bg-[#050914]">
        <div aria-label="Platform views" className="mx-auto flex h-11 max-w-[1440px] items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8" role="tablist">
          <a className="flex min-w-28 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white/55 transition hover:bg-white/10 hover:text-white sm:max-w-52" href="/#top"><SendHorizontal aria-hidden="true" className="shrink-0 -rotate-45 text-[#fca311]" size={14} strokeWidth={1.8} />Landing</a>
          <a className="flex min-w-28 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white/55 transition hover:bg-white/10 hover:text-white sm:max-w-52" href="/dashboard"><Icon name="briefcase" size={14} />Crews</a>
          <a aria-current="page" className="flex min-w-28 flex-1 items-center justify-center gap-2 rounded-lg bg-flyin px-4 py-2 text-xs font-bold text-[#0b132b] sm:max-w-52" href="/principal"><Icon name="building" size={14} />Principals</a>
        </div>
      </div>
      <header className="border-b border-white/10 bg-[#0b132b]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <a aria-label="GuardGrid home" className="flex items-center gap-2.5" href="/#top"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-flyin"><Icon name="plane" size={20} /></span><span className="text-xl font-extrabold tracking-tight text-white">GuardGrid</span></a>
          <p className="text-right text-xs text-white/50">Signed in as <strong className="font-semibold text-white/85">Procurement Lead</strong> · Tier-1 Project Principal</p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-[0.68rem] font-extrabold uppercase tracking-[0.15em] text-flyin">Principal procurement dashboard</p><p className="mt-1 text-sm text-white/50">Find pre-verified field crews in seconds across German &amp; European Hubs.</p></div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-flyin px-4 text-xs font-bold text-[#0b132b] shadow-[0_7px_18px_rgba(252,163,17,0.15)] transition hover:bg-orange-300 print:hidden" onClick={exportAudit} type="button"><Icon name="download" size={15} />1-Click Compliance Audit Export (PDF)</button>
            <p className="max-w-sm text-[0.62rem] leading-4 text-white/35 sm:text-right">Generates a regulator-ready compliance report. Use &apos;Save as PDF&apos; in the print dialog.</p>
          </div>
        </div>

        <section aria-labelledby="project-registration-heading" className="rounded-2xl border border-white/10 bg-[#101a33] p-4 sm:p-5">
          <div className="mb-5">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.15em] text-flyin">Project onboarding</p>
            <h2 className="mt-1 text-sm font-bold text-white" id="project-registration-heading">Register a project</h2>
            <p className="mt-1 text-xs leading-5 text-white/50">Establish the project and compliance baseline before sourcing crews.</p>
          </div>
          <form className="space-y-5" onSubmit={submitProjectRegistration}>
            <fieldset className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:grid-cols-2 lg:grid-cols-3">
              <legend className="px-1 text-xs font-bold text-white/75">Project details</legend>
              <label className="block text-xs font-semibold text-white/70">
                Project name
                <input autoComplete="organization-title" className="registration-input mt-2 border-white/10 bg-white text-zinc-900 placeholder:text-zinc-500" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, projectName: value })); }} placeholder={`e.g. ${sectorContext.operationName} Expansion`} required value={projectRegistration.projectName} />
              </label>
              <label className="block text-xs font-semibold text-white/70">
                Project ID / Reference
                <input className="registration-input mt-2 border-white/10 bg-white text-zinc-900 placeholder:text-zinc-500" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, projectId: value })); }} placeholder="e.g., GG-2027-NORTH-SEA" required value={projectRegistration.projectId} />
              </label>
              <label className="block text-xs font-semibold text-white/70">
                Project Sector / Energy Vertical
                <select className="registration-input mt-2 border-white/10 bg-white text-zinc-900" name="projectSector" onChange={(event) => changeSector(event.currentTarget.value as IndustryVertical)} required value={activeSector}>
                  {industryVerticals.map(({ value, label }) => (
                    <option className="bg-white text-zinc-900" key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-semibold text-white/70">
                Site physical address
                <input autoComplete="street-address" className="registration-input mt-2 border-white/10 bg-white text-zinc-900 placeholder:text-zinc-500" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, siteAddress: value })); }} placeholder="Street address, city, federal state" required value={projectRegistration.siteAddress} />
              </label>
              <label className="block text-xs font-semibold text-white/70 sm:col-span-2 lg:col-span-3">
                Regional postcode
                <input autoComplete="postal-code" className="registration-input mt-2 border-white/10 bg-white text-zinc-900 placeholder:text-zinc-500" inputMode="numeric" maxLength={5} minLength={5} onChange={(event) => { const value = event.currentTarget.value.replace(/\D/g, "").slice(0, 5); setProjectRegistration((current) => ({ ...current, postcode: value })); }} pattern="[0-9]{5}" placeholder="5-digit postcode" required value={projectRegistration.postcode} />
              </label>
            </fieldset>
            <fieldset className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:grid-cols-2">
              <legend className="px-1 text-xs font-bold text-white/75">Compliance baseline</legend>
              <label className="block text-xs font-semibold text-white/70">
                MiLoG / AEntG compliance status
                <select className="registration-input mt-2 border-white/10 bg-white text-zinc-900" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, milogAentgStatus: value })); }} required value={projectRegistration.milogAentgStatus}>
                  <option className="bg-white text-zinc-900" disabled value="">Select status</option>
                  <option className="bg-white text-zinc-900" value="Fully Compliant">Fully Compliant</option>
                  <option className="bg-white text-zinc-900" value="Under Review">Under Review</option>
                  <option className="bg-white text-zinc-900" value="Non-Compliance Notice Active">Non-Compliance Notice Active</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-white/70">
                Tarifvertrag / collective agreement status
                <select className="registration-input mt-2 border-white/10 bg-white text-zinc-900" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, tarifvertragStatus: value })); }} required value={projectRegistration.tarifvertragStatus}>
                  <option className="bg-white text-zinc-900" disabled value="">Select status</option>
                  <option className="bg-white text-zinc-900" value="Tarifvertrag in place">Tarifvertrag in place</option>
                  <option className="bg-white text-zinc-900" value="Company Collective Agreement">Company Collective Agreement</option>
                  <option className="bg-white text-zinc-900" value="Under Negotiation">Under Negotiation</option>
                  <option className="bg-white text-zinc-900" value="MiLoG Statutory Minimum">MiLoG Statutory Minimum</option>
                </select>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-3.5 text-xs leading-5 text-white/70 sm:col-span-2">
                <input className="mt-0.5 h-4 w-4 accent-[#fca311]" checked={projectRegistration.publicLiability} onChange={(event) => { const { checked } = event.currentTarget; setProjectRegistration((current) => ({ ...current, publicLiability: checked })); }} required type="checkbox" />
                <span>I verify a minimum of €10M EUR Public &amp; Operational Liability (Betriebshaftpflicht) cover.</span>
              </label>
              <label className="block text-xs font-semibold text-white/70">
                Professional Indemnity Insurance
                <input className="registration-input mt-2 border-white/10 bg-white text-zinc-900 placeholder:text-zinc-500" onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, professionalIndemnity: value })); }} placeholder="Coverage amount or policy details" required value={projectRegistration.professionalIndemnity} />
              </label>
              <label className="block text-xs font-semibold text-white/70">
                EU &amp; Regional Mittelstand procurement target (%)
                <span className="relative mt-2 block">
                  <input className="registration-input border-white/10 bg-white pr-12 text-zinc-900 placeholder:text-zinc-500" max={100} min={0} onChange={(event) => { const { value } = event.currentTarget; setProjectRegistration((current) => ({ ...current, mittelstandProcurementTarget: value })); }} placeholder="e.g., 7.5%" required type="number" value={projectRegistration.mittelstandProcurementTarget} />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-white/50">%</span>
                </span>
              </label>
            </fieldset>
            <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-flyin px-5 text-sm font-extrabold text-[#0b132b] transition hover:bg-orange-300" type="submit">
              Continue to compliance review <Icon name="arrow" size={16} />
            </button>
          </form>
        </section>

        <form className="rounded-2xl border border-slate-800 bg-[#111827] p-4 sm:p-5 print:hidden" onSubmit={submitSearch} role="search">
          <label className="mb-2 block text-xs font-semibold text-white/65" htmlFor="subcontractor-search">Find verified crews in seconds</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400"><Icon name="search" size={17} /></span><input className="min-h-11 w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-10 pr-40 text-sm text-white outline-none placeholder:text-slate-400/70 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20" id="subcontractor-search" onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search pre-verified crews by trade, site inductions, or project scope..." type="search" value={query} /><span className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-400"><Sparkles aria-hidden="true" className="inline-block h-3.5 w-3.5 shrink-0 text-amber-400" />AI Smart Match</span></div>
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-flyin px-5 text-sm font-bold text-[#0b132b] transition hover:bg-orange-300" type="submit"><Icon name="search" size={16} />Find Crew Matches</button>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400"><span className="font-medium text-emerald-400">🛡️ All listed contractors are pre-verified via live registry APIs &amp; automated document audits</span><span aria-hidden="true">•</span><span>AI is used exclusively to match and rank the best operational fit for your site requirements.</span></p>
          {notice && <p aria-live="polite" className="mt-2 text-xs text-white/55">{notice}</p>}
          {shortlistedSuppliers.length > 0 && <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.65rem] text-emerald-300"><span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-2 py-1 text-[0.6rem] font-semibold text-sky-300">Shortlisted crews</span><span>{shortlistedSuppliers.join(", ")}</span></p>}
        </form>

        {hub && <PrincipalOverview hub={hub} sectorContext={sectorContext} onHubChange={changeHub} />}
        {hub && <SourcingTerminal key={hub.id} hub={hub} query={submittedQuery} radius={sourcingRadius} onRadiusChange={setSourcingRadius} onShortlist={shortlistSupplier} />}
        {hub && <ComplianceVault hub={hub} />}
        <InductionsPanel />
      </main>
      <footer className="mt-8 border-t border-white/10 bg-[#0b132b]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:px-6 lg:px-8"><span className="font-extrabold tracking-tight text-white">GuardGrid <span className="font-normal text-white/35">Principal procurement workspace</span></span>        <span>Workforce compliance for German &amp; European heavy industry.</span><a className="font-semibold hover:text-white" href="#top">Back to top ↑</a></div>
      </footer>
    </div>
    {isProjectRegistrationSuccessOpen && (
      <div
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsProjectRegistrationSuccessOpen(false);
        }}
      >
        <section aria-labelledby="project-registration-success-title" aria-modal="true" className="w-full max-w-md rounded-2xl border border-emerald-400/20 bg-[#0b132b] p-6 text-center text-white shadow-2xl sm:p-8" role="dialog">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
            <Icon name="check" size={28} />
          </span>
          <h2 className="mt-5 text-lg font-extrabold leading-7" id="project-registration-success-title">Project Registered Successfully</h2>
          <p className="mt-2 text-sm leading-6 text-white/60">
            Compliance baseline for {submittedProjectRegistration?.projectName} (
            {submittedProjectRegistration?.projectId}) has been captured and
            submitted for review.
          </p>
          <button className="mt-6 min-h-11 rounded-lg bg-flyin px-6 text-sm font-bold text-[#0b132b] transition hover:bg-orange-300" onClick={() => setIsProjectRegistrationSuccessOpen(false)} type="button">Dismiss</button>
        </section>
      </div>
    )}
    {auditReport && hamburgHub && (
      <article aria-label="Statutory Compliance Audit Report" className="audit-report">
        <header className="audit-report-header">
          <div className="audit-report-brand">GUARDGRID <span>COMPLIANCE SYSTEMS</span></div>
          <p className="audit-report-kicker">HAMBURG &amp; NORTH SEA HUB · HH · DEMONSTRATION RECORD</p>
          <h1>STATUTORY COMPLIANCE<br />AUDIT REPORT</h1>
          <p className="audit-report-subtitle">Commercial supply-chain and workforce verification summary</p>
          <dl className="audit-report-metadata">
            <div><dt>Issued to</dt><dd>{sectorContext.operationName} ({sectorContext.label} Operations)</dd></div>
            <div><dt>Governing law references</dt><dd>MiLoG; AEntG; LkSG; ArbSchG</dd></div>
            <div><dt>Audit timestamp</dt><dd>{auditReport.issuedAt} (CET)</dd></div>
            <div><dt>Report ID</dt><dd className="audit-mono">{auditReport.reportId}</dd></div>
            <div><dt>Record classification</dt><dd>Demonstration dataset · not a statutory or regulator-issued instrument</dd></div>
          </dl>
          <p className="audit-report-notice"><strong>IMPORTANT — SIMULATED DATA:</strong> This report is generated from local demonstration records. It is not evidence of a live government database check, insurance certificate, cryptographic verification, legal advice, or completed statutory declaration.</p>
        </header>

        <section className="audit-report-section">
          <h2><span>01</span> Executive Summary &amp; Supply Chain Health</h2>
          <p className="audit-report-lead">Snapshot of the Hamburg &amp; North Sea procurement dashboard. Metrics below are illustrative dashboard values and should be confirmed against primary records before commercial or regulatory reliance.</p>
          <div className="audit-metric-grid">
            <div><span>Regional Mittelstand spend</span><strong>{hamburgHub.contentSpend}%</strong><small>Target {hamburgHub.target}% · dashboard figure</small></div>
            <div><span>Workforce record coverage</span><strong>100%</strong><small>318 of 318 represented in aggregate dashboard coverage; not a compliance pass rate</small></div>
            <div><span>Supplier verification posture</span><strong>{hamburgHub.verified}%</strong><small>{hamburgHub.auditEntities} supplier records in the Hamburg vault</small></div>
          </div>
          <p>The workforce coverage figure denotes the portion represented in the dashboard summary only. It does not certify that every worker, ticket, or site condition is compliant. The supplier verification posture includes items requiring follow-up in the demonstration vault.</p>
        </section>

        <section className="audit-report-section">
          <h2><span>02</span> Subcontractor Verification Matrix</h2>
          <p className="audit-report-lead">Five Hamburg &amp; North Sea supplier records included in the dashboard vault. HRB / EU VIES VAT and insurance statuses below are transcribed from mock records, not independently validated. Tarifvertrag evidence was not included in the source dataset.</p>
          <table className="audit-table">
            <thead><tr><th>Supplier / record ID</th><th>HRB / EU VIES VAT</th><th>Tarifvertrag agreement</th><th>€10M EUR Liability</th><th>BG / TÜV record</th></tr></thead>
            <tbody>
              {hamburgSuppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td><strong>{supplier.name}</strong><small>{supplier.id} · {supplier.work}</small></td>
                  <td>{supplier.registryId}<small>Listed in demo record · live Handelsregister / EU VIES validation not performed</small></td>
                  <td>Not supplied<small>Requires documentary verification</small></td>
                  <td>{supplier.insurances}<small>{supplier.details.find((detail) => detail.title === "Public Liability Insurance")?.value ?? "Mock vault status; certificate not attached"}</small></td>
                  <td>{supplier.safety}<small>Mock vault status · BG / TÜV registry check not performed for this report</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="audit-report-section">
          <h2><span>03</span> Registry &amp; Audit Validation Logs</h2>
          <p className="audit-report-lead">The following ledger identifiers are generated placeholders for demonstration. No cryptographic signature, live registry token, or government database response is contained in this export.</p>
          <table className="audit-table audit-ledger">
            <thead><tr><th>Log reference</th><th>Scope represented</th><th>Demo token / status</th><th>Source / verification result</th></tr></thead>
            <tbody>
              {events.slice(0, 4).map((event, index) => (
                <tr key={event.id}>
                  <td className="audit-mono">{event.id}<small>{event.time} CET · {event.type}</small></td>
                  <td>{event.location}<small>{event.title}</small></td>
                  <td className="audit-mono">DEMO-{auditReport.reportId.slice(-6)}-{String(index + 1).padStart(2, "0")}<small>Placeholder only · not cryptographic</small></td>
                  <td>Simulated dashboard event<small>No direct government API query or live ticket cross-check performed</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="audit-report-section audit-declaration">
          <h2><span>04</span> Compliance Declaration &amp; Legal Disclaimer</h2>
          <p className="audit-report-lead">Draft compliance wording only — this page is not a statutory declaration or legal attestation and has not been issued or witnessed by a German competent authority.</p>
          <blockquote>I, the undersigned authorised representative, declare that after reviewing the underlying source documents and live verification results (which are not included in this demonstration export), the records adopted for the relevant procurement decision are true and correct to the best of my knowledge and belief.</blockquote>
          <p>This statement must not be relied on as a legal attestation unless reviewed and completed in the legally required manner. This demonstration report is not legal advice, does not determine compliance, and does not replace original certificates, registry checks, or independent professional review.</p>
          <div className="audit-signature">
            <div><span>Authorised digital signature</span><strong>[ Signature placeholder — not signed ]</strong></div>
            <div><span>Name / role</span><strong>Procurement Lead · Hamburg &amp; North Sea Hub</strong></div>
            <div><span>Date / time</span><strong>{auditReport.issuedAt} (CET)</strong></div>
          </div>
        </section>
        <footer className="audit-report-footer">
          <span>{auditReport.reportId} · Generated {auditReport.issuedAt} (CET)</span>
          <span>CONFIDENTIAL DEMONSTRATION COPY · Verify against primary evidence</span>
        </footer>
      </article>
    )}
    </>
  );
}
