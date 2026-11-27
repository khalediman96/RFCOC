# RCOC Portal

Bilingual (`/en`, `/ar`) Request for CoC portal with gateway persona login, Beneficiary Affairs and Applications workflows, and ADSSA-themed UI.

## Quick start

```bash
cd rcoc-portal
docker compose up -d
cp server/.env.example server/.env   # if needed
npm run seed
npm run dev:server   # http://localhost:4000
npm run dev:client   # http://localhost:3000
```

Open [http://localhost:3000/en](http://localhost:3000/en) and choose a gateway role card.

## Stack

- **Client:** Next.js App Router, TypeScript, Tailwind CSS v4, next-intl, React Query, Zod, Axios
- **Server:** Express, Mongoose (MongoDB 7), JWT access + refresh cookies, role-scoped RCOC queries, BA/AP workflow services, audit + notifications