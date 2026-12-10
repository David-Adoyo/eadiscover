# East Africa Discover

Premium travel discovery for Kenya, Tanzania, Zanzibar (Tanzania), Uganda and Rwanda.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
```

- Brand configuration and owner placeholders: `config/site.ts`
- Design tokens: `app/globals.css` · living reference: `/styleguide`
- Content model (markets, experiences, sample listings, sourced seasons): `lib/data.ts`
- Photography: `scripts/images.manifest.mjs` → `node scripts/prepare-images.mjs <source-dir>` regenerates `/public/images`, `lib/images.generated.ts` and `docs/asset-register.csv`
- Preview each Living Hero state: `/?hero=dawn|day|golden|night`
- Form submissions are written to `./data/*.ndjson` (git-ignored) until Supabase is connected in Stage 4.

Project status: `docs/STATUS.md` · history: `docs/CHANGELOG.md`
