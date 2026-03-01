# CheckAutOccasion (Monorepo)

MVP complet pour application mobile + backend + base de données.

## Stack
- Mobile: Expo React Native + TypeScript (`apps/mobile`)
- Backend: Node.js + Fastify + Zod (`apps/api`)
- DB/Auth: Supabase Postgres (`supabase/schema.sql`)
- IAP: `react-native-iap` (Android Billing + iOS StoreKit)
- Ads: `react-native-google-mobile-ads` (version gratuite uniquement)

## Structure
- `apps/mobile`: app mobile (onboarding, auth invité/login, recherche VIN/modèle, résultat, favoris, commentaires premium, mémo, confidentialité)
- `apps/api`: API REST (VIN decode vPIC, report, quotas, favoris, commentaires, entitlements, suppression compte)
- `supabase/schema.sql`: schéma SQL

## Installation
```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/mobile/.env.example apps/mobile/.env
```

## Lancer en local
### API
```bash
npm run dev:api
```

### Mobile (Expo)
```bash
npm run dev:mobile
```

## Variables d'environnement
### API (`apps/api/.env`)
- `PORT`, `HOST`, `NODE_ENV`
- `CORS_ORIGIN`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMOB_ENABLED_BY_DEFAULT`

### Mobile (`apps/mobile/.env`)
- `EXPO_PUBLIC_API_BASE_URL` : URL de l'API accessible depuis le téléphone
- `EXPO_PUBLIC_ADMOB_ENABLED` : `true|false`

## Fonctions implémentées (MVP)
- Quota gratuit: 3 analyses / 7 jours (clé user sinon device+IP)
- Pack 10 crédits: consommation d'un crédit par analyse si pack actif (sans premium)
- Premium mensuel: analyses illimitées + pas de pub + commentaires
- Rapport: score /15, profil, confiance, systèmes (6), checklist (10), premium insights
- Favoris
- Commentaires premium: lecture/écriture/édition/signalement
  - limite 400 chars front + backend
  - anti-coller best effort (context menu hidden + détection insertion massive)
  - suspicion backend si soumission trop rapide
- Mémo administratif (liens officiels service-public + Histovec)
- Confidentialité + suppression compte

## Supabase
1. Créer un projet Supabase.
2. Exécuter `supabase/schema.sql` dans SQL Editor.
3. Configurer `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` dans `apps/api/.env`.
4. (Recommandé) Ajouter politiques RLS selon vos exigences.

## Test sur téléphone avec Expo Go
1. Mettre `EXPO_PUBLIC_API_BASE_URL` à l'IP LAN du poste API (ex: `http://192.168.x.x:8080`).
2. Lancer API + Expo (`npm run dev:api` et `npm run dev:mobile`).
3. Scanner le QR code Expo Go.

## Build Android (store)
1. Configurer EAS: `npm i -g eas-cli && eas login`.
2. Dans `apps/mobile`, configurer `eas.json` et credentials.
3. Lancer build: `eas build -p android --profile production`.
4. Configurer produits IAP (`premium_monthly_399`, `pack10_499`) dans Google Play Console.

## Notes conformité
- Aucune clé sensible exposée côté mobile.
- Vérification IAP côté serveur prévue via `/entitlements/verify` (MVP avec placeholder de validation receipt).
- Ne pas scraper de sites non autorisés (La Centrale, L’Argus, etc.).
