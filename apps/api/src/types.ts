export type SystemLevel = "stable" | "surveiller" | "sensible";

export interface ReportPayload {
  vehicle: {
    vin?: string;
    make: string;
    model: string;
    year: number;
    vehicle_key: string;
  };
  score15: number;
  confidence: "faible" | "moyen" | "fort";
  profile: "favorable" | "moyen" | "a_surveiller";
  systems: { name: string; level: SystemLevel; rationale: string }[];
  checklist: string[];
  premium: {
    budget: "€" | "€€" | "€€€";
    recommendation: "achat_conseille" | "achat_a_negocier" | "achat_risque";
    comparisonHints: string[];
  };
}

export interface Entitlement {
  premium_active: boolean;
  premium_until: string | null;
  pack_credits: number;
}
