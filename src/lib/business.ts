export const BUSINESS = {
  name: "AC Services, LLC",
  location: "41538 State Highway 194 E, Phelps, KY 41553",
  serviceArea: "Eastern Kentucky (Phelps, Pikeville, Prestonsburg, and surrounding areas)",
  phones: ["(859) 953-1847", "(606) 625-7375"] as const,
  hours: "Monday–Friday, 24/7 emergency service calls",
  warranties: "10-year installation warranty and 2-year service and repair warranty",
  financing: "Financing options available",
  confirmation:
    "Thanks! Adam, Kenneth & the AC Services crew got your message. For urgent no-heat/no-AC emergencies, call (859) 953-1847.",
} as const;

export const SERVICE_TYPES = [
  "No Heat / No AC",
  "New System Estimate",
  "Generac Generator",
  "Maintenance / Tune-Up",
  "Hours & Service Area",
  "Other",
] as const;

export const LEAD_STATUSES = ["New", "Contacted", "Scheduled", "Closed"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
