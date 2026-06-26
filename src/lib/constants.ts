export const PROJECT_TYPES = [
  { value: "ROAD", label: "Road", labelHi: "सड़क", labelMr: "रस्ता" },
  { value: "BRIDGE", label: "Bridge", labelHi: "पुल", labelMr: "पूल" },
  { value: "PIPELINE", label: "Pipeline", labelHi: "पाइपलाइन", labelMr: "पाइपलाइन" },
  { value: "BUILDING", label: "Building", labelHi: "भवन", labelMr: "इमारत" },
  { value: "DRAINAGE", label: "Drainage", labelHi: "जल निकासी", labelMr: "ड्रेनेज" },
  { value: "SMART_CITY", label: "Smart City", labelHi: "स्मार्ट सिटी", labelMr: "स्मार्ट सिटी" },
] as const;

export const MATERIAL_TYPES = [
  { value: "CEMENT", label: "Cement", unit: "bags" },
  { value: "STEEL", label: "Steel", unit: "MT" },
  { value: "SAND", label: "Sand", unit: "cum" },
  { value: "GRAVEL", label: "Gravel", unit: "cum" },
  { value: "CONCRETE", label: "Concrete", unit: "cum" },
  { value: "PIPES", label: "Pipes", unit: "nos" },
  { value: "FUEL", label: "Fuel", unit: "liters" },
  { value: "MACHINERY", label: "Machinery", unit: "hours" },
] as const;

export const WEATHER_OPTIONS = [
  "Clear",
  "Cloudy",
  "Rainy",
  "Heavy Rain",
  "Hot",
  "Windy",
] as const;

export const WORK_CATEGORIES = [
  "Earthwork",
  "Foundation",
  "Structure",
  "Finishing",
  "Electrical",
  "Plumbing",
  "Road Work",
  "Drainage",
  "Other",
] as const;

export const USER_ROLES = {
  ADMIN: "Admin",
  SITE_ENGINEER: "Site Engineer",
  SUPERVISOR: "Supervisor",
  CONTRACTOR: "Contractor",
  PROJECT_MANAGER: "Project Manager",
  MUNICIPAL_OFFICER: "Municipal/PWD Officer",
} as const;

export const SUBSCRIPTION_TIERS = {
  SMALL: { name: "Small Contractor", price: 2000, maxProjects: 3, maxUsers: 5 },
  MEDIUM: { name: "Medium Infra", price: 15000, maxProjects: 15, maxUsers: 25 },
  GOVERNMENT: { name: "Government Dept", price: 50000, maxProjects: 50, maxUsers: 100 },
  ENTERPRISE: { name: "Enterprise", price: 100000, maxProjects: 999, maxUsers: 500 },
} as const;
