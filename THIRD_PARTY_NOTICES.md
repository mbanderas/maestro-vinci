# Third-party notices

## Design doctrine

The bundled craft chapters and checklists were exported from the publisher's canonical design guide and are distributed with this package under the repository's MIT License.

## External design catalog

`skills/vinci/references/catalog/` contains derived design and motion observations and public source URLs for a bounded set of public websites. It contains no third-party screenshots, logos, source code, font files, or product imagery.

The catalog references Ace Hotel, Analogue, Apple (MacBook Air), Astro, Base Web, Chronicle, Codrops (Tympanus), Cooper Hewitt, Cosmos, Craft, Figma, Fluent 2, GOV.UK, the GOV.UK Design System, Kinfolk, Linear, Material Design 3, Mercury, MoMA, Motion, Ncase, Next.js, Noema, Observable, Pentagram, Plausible Analytics, PostHog, The Pudding, Radix UI, Rauno Freiberg, Raycast, Rive, shadcn/ui, Shopify, Snøhetta, Stripe, Teenage Engineering, Typewolf, the U.S. Web Design System, Vercel, and Zendesk Garden.

Names, marks, site content, and designs remain the property of their respective owners. Catalog inclusion does not imply affiliation, sponsorship, endorsement, accessibility certification, performance validation, or permission to clone a source identity.

## Visual identity assets

The Vinci icon and banner were generated with OpenAI ImageGen from approved Maestro family assets. See `assets/PROVENANCE.md` for the public provenance record. OpenAI and ImageGen are names or marks of their respective owner. Use of the tool does not imply endorsement.

## Runtime dependencies

The Vinci runtime skill bundles no third-party executable dependency, npm runtime package, MCP server, browser profile, database, or remote service. Its optional verification scripts (`skills/vinci/scripts/copy-lint.mjs` and `skills/vinci/scripts/page-check.mjs`) use only built-in Node.js APIs and, when explicitly invoked on a local page, connect to an operator-installed local Chromium/Chrome/Edge browser over localhost only. npm is used only to distribute and run the local installer and release checks.
