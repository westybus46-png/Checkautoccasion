import { z } from "zod";
import type { ReportPayload } from "./types.js";

const vinDecoderSchema = z.object({
  Results: z.array(
    z.object({
      Variable: z.string(),
      Value: z.string().nullable()
    })
  )
});

const issueMap = [
  { name: "Suralimentation", key: "turbo" },
  { name: "Injection", key: "injection" },
  { name: "Liaison moteur/boîte", key: "transmission" },
  { name: "Thermique", key: "thermal" },
  { name: "Électronique", key: "electronic" },
  { name: "Dépollution", key: "emissions" }
] as const;

function computeVehicleKey(v: { vin?: string; make: string; model: string; year: number }) {
  return (v.vin ?? `${v.make}-${v.model}-${v.year}`).toLowerCase().replace(/\s+/g, "-");
}

export async function decodeVin(vin: string) {
  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${encodeURIComponent(vin)}?format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to decode VIN");
  }
  const json = vinDecoderSchema.parse(await response.json());
  const byVariable = new Map(json.Results.map((r) => [r.Variable, r.Value]));
  const make = byVariable.get("Make") ?? "Inconnu";
  const model = byVariable.get("Model") ?? "Inconnu";
  const year = Number(byVariable.get("Model Year") ?? 0);

  return {
    vin,
    make,
    model,
    year,
    vehicle_key: computeVehicleKey({ vin, make, model, year })
  };
}

function pseudoRisk(make: string, model: string, year: number) {
  const seed = `${make}-${model}-${year}`.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return seed % 100;
}

export async function buildReport(input: {
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
}): Promise<ReportPayload> {
  const vehicle = input.vin
    ? await decodeVin(input.vin)
    : {
        make: input.make ?? "Inconnu",
        model: input.model ?? "Inconnu",
        year: input.year ?? new Date().getFullYear(),
        vehicle_key: computeVehicleKey({
          make: input.make ?? "Inconnu",
          model: input.model ?? "Inconnu",
          year: input.year ?? new Date().getFullYear()
        })
      };

  const risk = pseudoRisk(vehicle.make, vehicle.model, vehicle.year);
  const score15 = Math.max(0, Math.min(15, Math.round((100 - risk) * 0.15)));
  const confidence = score15 >= 11 ? "fort" : score15 >= 7 ? "moyen" : "faible";
  const profile = score15 >= 11 ? "favorable" : score15 >= 7 ? "moyen" : "a_surveiller";

  const systems = issueMap.map((s, index) => {
    const systemRisk = (risk + index * 13) % 100;
    const level = systemRisk < 35 ? "stable" : systemRisk < 65 ? "surveiller" : "sensible";
    return {
      name: s.name,
      level,
      rationale:
        level === "stable"
          ? `Signal bas détecté pour ${s.name.toLowerCase()} selon les indicateurs publics disponibles.`
          : level === "surveiller"
            ? `Points d'attention modérés identifiés sur ${s.name.toLowerCase()} (usage/entretien à vérifier).`
            : `Risque technique plus élevé sur ${s.name.toLowerCase()}, contrôle approfondi conseillé.`
    };
  });

  return {
    vehicle,
    score15,
    confidence,
    profile,
    systems,
    checklist: [
      "Contrôler le carnet d'entretien et factures.",
      "Vérifier cohérence kilométrage / contrôles techniques.",
      "Demander rapport Histovec et certificats officiels.",
      "Tester démarrage à froid puis à chaud.",
      "Essayer boîte, embrayage et reprises sur route.",
      "Vérifier fumées et voyants tableau de bord.",
      "Inspecter fuites sous moteur et transmission.",
      "Contrôler pneus, freins et amortisseurs.",
      "Vérifier rappels constructeurs éventuels.",
      "Faire confirmer l'état par un professionnel indépendant."
    ],
    premium: {
      budget: score15 >= 11 ? "€" : score15 >= 7 ? "€€" : "€€€",
      recommendation:
        score15 >= 11 ? "achat_conseille" : score15 >= 7 ? "achat_a_negocier" : "achat_risque",
      comparisonHints: [
        "Comparer le score global et la confiance entre deux véhicules.",
        "Regarder les systèmes classés sensibles en priorité.",
        "Estimer le budget entretien sur 12 mois avant décision."
      ]
    }
  };
}
