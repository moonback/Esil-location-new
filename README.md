# ESIL-LOCATION

Plateforme de location de matériel événementiel : catalogue, panier, demandes de devis, espace client, administration (produits, catégories, demandes, devis PDF, locations, stocks, clients, messages, paramètres).

Pas de paiement en ligne : le processus commercial fonctionne par **demande de devis → devis → acceptation en ligne → confirmation manuelle de la location**.

## Stack

| Couche | Choix |
| --- | --- |
| Front | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui (Radix), Lucide |
| Formulaires | React Hook Form + Zod 4 (schémas partagés client/serveur, `src/lib/validation.ts`) |
| Back | Supabase : PostgreSQL, Auth, Storage, RLS, fonctions RPC |
| Emails | Resend (+ gabarits Supabase Auth pour la création de compte et le mot de passe oublié) |
| PDF | pdf-lib (génération côté serveur) |
| Tests | Vitest (unitaires + intégration contre un Supabase local) |

## Démarrage local

Prérequis : Node.js 20+ (testé avec 24), Docker Desktop lancé.

```powershell
npm install
```

```powershell
npx supabase start
```

```powershell
npx supabase status -o env
```

Copiez `.env.example` en `.env.local` et renseignez `NEXT_PUBLIC_SUPABASE_URL` (`API_URL`), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`PUBLISHABLE_KEY`) et `SUPABASE_SECRET_KEY` (`SECRET_KEY`) depuis la commande précédente.

```powershell
npm run db:reset
```

```powershell
npm run admin:create -- vous@exemple.fr "un-mot-de-passe-long"
```

```powershell
npm run dev
```

- Site : http://localhost:3000 — administration : http://localhost:3000/admin
- Emails d'authentification en local : Mailpit, http://127.0.0.1:54324
- `npm run db:reset` réapplique les migrations et `supabase/seed.sql` (catalogue de démonstration). **Il efface les données locales.**

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` / `build` / `start` | Développement, build et serveur de production |
| `npm run typecheck` | Génère les types de routes Next puis `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Tests unitaires (tarifs, panier, PDF, uploads, slugs) |
| `npm run test:integration` | Tests base de données (RLS, RPC, stock, devis…). **Réinitialise la base locale avant et après.** |
| `npm run db:reset` | Migrations + seed en local |
| `npm run db:types` | Régénère `src/types/database.ts` depuis la base locale |
| `npm run admin:create -- <email> [mot de passe]` | Crée un administrateur, ou promeut un compte existant |

## Variables d'environnement

| Variable | Portée | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | URL publique du site, sans `/` final (liens des emails, sitemap, Open Graph) |
| `NEXT_PUBLIC_SUPABASE_URL` | public | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Clé publishable (ou anon) — protégée par la RLS |
| `SUPABASE_SECRET_KEY` | **serveur uniquement** | Clé secrète / service_role. Utilisée côté serveur pour le journal des emails, les emails des demandes invitées et le script admin. Jamais préfixée `NEXT_PUBLIC_`. |
| `RESEND_API_KEY` | serveur | Clé Resend. Absente : les emails sont journalisés en `skipped`, sans erreur côté utilisateur. |
| `EMAIL_FROM` | serveur | Expéditeur sur un domaine vérifié dans Resend, ex. `ESIL-LOCATION <devis@votre-domaine.fr>` |
| `ADMIN_NOTIFICATION_EMAIL` | serveur | Destinataire des notifications admin si aucun n'est défini dans *Paramètres* |

## Architecture

```
supabase/
  migrations/      schéma, fonctions/triggers, RLS, RPC, storage, messages de contact, save_quote
  seed.sql         8 catégories, 26 produits de démonstration (photos Unsplash)
  templates/       emails Auth (confirmation de compte, réinitialisation)
src/
  app/(site)/      pages publiques + espace client (/compte)
  app/(auth)/      connexion, inscription, mot de passe
  app/admin/       administration
  app/actions/     Server Actions (chaque action revérifie l'utilisateur et son rôle)
  app/api/         PDF des devis (jeton client, aperçu admin)
  components/      ui (shadcn), site, product, cart, forms, admin
  lib/             pricing, validation, errors, auth, supabase, email, pdf, services, data
tests/unit, tests/integration
```

### Règles métier garanties par la base

- **Prix en centimes entiers.** `line_total_cents` est une colonne générée (`quantité × prix × jours`) ; les totaux de devis sont recalculés par trigger (`sous-total + livraison + frais − remise`, jamais négatif).
- **Demande de devis** uniquement via la RPC `submit_quote_request` : le navigateur n'envoie que des identifiants de produits et des quantités ; prix, statut et stock sont relus en base dans une transaction. Numéros uniques `DEM-AAAA-000001`, `DEV-…`, `LOC-…` par séquences.
- **Une demande ne bloque pas le stock** : seules les locations confirmées, en préparation ou livrées l'engagent.
- **Disponibilité** : pour chaque produit, le pic d'unités engagées sur chaque jour de la période (dates incluses) doit rester ≤ stock. Vérifié par trigger à la confirmation et à chaque changement de dates, de quantité ou de statut, avec verrou `FOR UPDATE` sur le produit.
- **Devis** : modifiable uniquement en brouillon ; transitions de statut contrôlées ; le client accepte ou refuse via un jeton secret (`respond_to_quote`), seulement si le devis est envoyé et non expiré.
- **Locations** : `confirmée → en préparation → livrée → retournée → clôturée` (ou annulée avant livraison). Mouvements de stock journalisés à la sortie et au retour ; historique des changements importants dans `audit_log`.
- **Rôles** `customer` / `admin` dans `profiles` ; un client ne peut pas modifier son rôle (trigger). La RLS limite un client à ses demandes et à ses devis envoyés ; notes internes, locations, stocks, journaux et messages sont réservés aux admins.
- **Demandes invitées** : rattachées automatiquement au compte créé ensuite avec le même email, une fois l'email confirmé.

## Mise en production

1. **Supabase** : créez un projet, puis liez-le et poussez le schéma :

   ```powershell
   npx supabase login
   ```

   ```powershell
   npx supabase link --project-ref <ref-du-projet>
   ```

   ```powershell
   npx supabase db push
   ```

   Le seed n'est pas appliqué en production : saisissez votre catalogue depuis l'admin (ou ajoutez `--include-seed` pour reprendre la démo).
2. **Supabase Auth** (Dashboard → Authentication) :
   - *URL Configuration* : Site URL = votre domaine ; Redirect URLs = `https://votre-domaine.fr/**`.
   - *Sign In / Providers → Email* : activer « Confirm email ».
   - *Emails → Templates* : coller `supabase/templates/confirmation.html` (Confirm signup) et `recovery.html` (Reset password).
   - *Emails → SMTP* : configurer un SMTP (Resend en fournit un) — l'envoi par défaut de Supabase est limité à quelques emails par heure.
3. **Resend** : vérifiez votre domaine, créez une clé API, renseignez `RESEND_API_KEY` et `EMAIL_FROM`.
4. **Hébergement** (Vercel ou tout hébergeur Node.js 20+) : définissez les variables ci-dessus (`SUPABASE_SECRET_KEY` et `RESEND_API_KEY` en secrets), puis `npm run build` et `npm start`.
5. **Premier administrateur** : créez votre compte via `/inscription`, confirmez l'email, puis lancez (avec les variables de production dans l'environnement) :

   ```powershell
   npm run admin:create -- vous@votre-domaine.fr
   ```

6. **Paramètres** (`/admin/parametres`) : nom, logo, adresse, téléphone, email, SIRET, mentions légales, conditions générales, frais de livraison, validité et conditions par défaut des devis, email de notification. Aucune information d'entreprise n'est préremplie.
7. Remplacez les photos de démonstration par les vôtres (admin → Produits / Catégories).
