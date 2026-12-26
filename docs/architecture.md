# Architecture Decision Records

These decisions define the initial architecture. A future change that conflicts with them requires an explicit review and an updated or superseding decision record.

## ADR-001 — Use Hugo Extended

**Decision:** Build the site with the exact Hugo Extended version recorded in `.hugo-version`.

**Reason:** Hugo produces a fast static site without a database or backend. The Extended edition preserves access to the complete asset and image-processing feature set.

**Consequences:** Local development and CI must use the same pinned version. Upgrades are deliberate and tested rather than automatic.

## ADR-002 — Use Custom Layouts

**Decision:** Build project-owned Hugo layouts instead of adopting a third-party full theme.

**Reason:** The laboratory needs specialized People, Publication, Project, and multilingual relationships without inheriting a theme's content model or upgrade constraints.

**Consequences:** The project owns its HTML, accessibility, and visual maintenance. Reusable UI belongs in Hugo Partials, not a premature standalone theme.

## ADR-003 — Use Page Bundles for Primary Content Entities

**Decision:** Store People, Publications, Projects, and News as Hugo Leaf Page Bundles with YAML Front Matter and Markdown bodies.

**Reason:** Page Bundles keep each entity, image, PDF, BibTeX file, and translation logically together while allowing independent pages and clean Git reviews.

**Consequences:** Contributors edit multiple small bundles instead of a large central YAML file. `data/` remains limited to controlled shared data.

## ADR-004 — Use Native CSS

**Decision:** Use project-owned native CSS rather than a CSS framework.

**Reason:** Modern CSS provides the required responsive layout and design system without framework weight, naming constraints, or upgrade cost.

**Consequences:** The project must define clear design tokens and component conventions. Bootstrap, Tailwind, and similar frameworks require a new approved decision.

## ADR-005 — Use Minimal Native JavaScript

**Decision:** Use small native ES Modules only for progressive enhancement.

**Reason:** Core content is static and does not require a client application framework. Minimal JavaScript improves performance, resilience, and accessibility.

**Consequences:** Navigation and content remain usable without JavaScript. Interactive modules must be isolated and justified.

## ADR-006 — Use GitHub Actions and GitHub Pages

**Decision:** Build with GitHub Actions and deploy the generated static artifact to GitHub Pages.

**Reason:** This provides an auditable `git push` deployment flow without operating a server.

**Consequences:** The workflow must pin Hugo, handle GitHub Project Pages base paths, and avoid committing generated `public/` output.

## ADR-007 — Use Stable Slug/ID Relationships

**Decision:** Represent internal relationships with stable slugs or IDs, never mutable display names.

**Reason:** Names and titles can change, and string matching creates fragile or ambiguous relationships.

**Consequences:** Published IDs should rarely change. Content validation must detect missing or duplicate references.

## ADR-008 — Prepare Multilingual Architecture from the Beginning

**Decision:** Reserve English at `/`, Simplified Chinese at `/zh/`, use Hugo language keys `en` and `zh`, and emit document locales `en` and `zh-CN`.

**Reason:** Establishing stable language and URL conventions early avoids a disruptive content and URL migration later.

**Consequences:** Slugs and translation keys must remain stable, interface text will move to `i18n/`, and templates must emit correct language relationships when multilingual implementation begins.

## ADR-009 — Split Research Vocabulary from Research Pages

**Decision:** Keep stable research-area IDs, localized short labels, and ordering in `data/research_areas.yaml`; store public descriptions, Markdown narrative, and SEO metadata in multilingual Research Page Bundles.

**Reason:** Filters and relationship validation need one small controlled vocabulary, while public research pages need reviewable prose, translations, routes, and automatic related-content aggregation.

**Consequences:** Every published Research bundle ID and title must match its vocabulary entry. Projects and Publications reference only the stable ID; Research pages never duplicate relationship arrays.

## ADR-010 — Represent Verified Project Periods as Years

**Decision:** Use integer `startYear` and optional `endYear` fields for Projects instead of day-level dates.

**Reason:** Current authoritative sources publish project periods only at year precision. Full dates would imply unsupported precision and complicate maintenance.

**Consequences:** Project cards and details format a single year or inclusive year range. The build validates plausible values and rejects an end year earlier than the start year.

## ADR-011 — Generate Factual SEO Metadata at Build Time

**Decision:** Generate canonical URLs, reciprocal language alternates, Open Graph metadata, and JSON-LD from Hugo page objects and verified Front Matter. Validate the generated production site with the zero-dependency `scripts/audit-site.py` command.

**Reason:** Build-time metadata remains consistent with translated routes and GitHub Pages subpaths without adding client-side code or duplicating content. A generated-output audit catches failures that source-only checks cannot see.

**Consequences:** Templates use `.Permalink`, `.AllTranslations`, and language configuration rather than string replacement or a hard-coded domain. Home pages emit `WebSite` and `Organization`; People emit `Person`; Publications emit `ScholarlyArticle`; News emits `NewsArticle`; other pages use a conservative `WebPage`. Unknown images, logos, addresses, authors, dates, and organization facts are omitted. Publication years remain year-precision values unless a verified full date exists.

## ADR-012 — Deploy a Validated Pages Artifact

**Decision:** Deploy through `.github/workflows/pages.yml` using separate build and deploy jobs. The build reads the Hugo Extended version from `.hugo-version`, obtains the public URL from `actions/configure-pages`, runs the strict Hugo build and generated-site audit, and uploads only `public/` as a Pages artifact. The deploy job publishes that artifact to the `github-pages` environment.

**Reason:** GitHub's Pages artifact flow avoids committing generated files or maintaining a `gh-pages` branch. Using the Pages-provided base URL supports repository subpaths and a future configured custom domain without changing templates.

**Consequences:** A failed version check, Hugo warning, build error, or audit error prevents artifact upload and deployment. Pull requests targeting `main` run the bilingual content-pair audit and strict site build without uploading or deploying an artifact. Only pushes to `main` and manual dispatches on `main` upload and deploy the artifact. Repository administrators must select GitHub Actions as the Pages source and require the `Build and audit` check before merging content. The authorized repository is `X-laboratory-678/X-laboratory`; it is deployed as Project Pages at `https://x-laboratory-678.github.io/X-laboratory/`. GitHub supplies the base URL at build time, so the repository subpath remains correct without hard-coded deployment URLs in templates. No custom domain or `CNAME` is currently configured.

## ADR-013 — Group Public Routes by Documentation Area

**Decision:** Publish People, News, Join Us, and Contact below `/docs/home/`; publish Research, Publications, and Projects below `/docs/research/`. English uses these paths at the site root and Chinese uses the same ASCII paths below `/zh/`. Leaf routes use the stable Page Bundle directory name through Hugo's `:contentbasename` token.

**Reason:** A grouped documentation-style URL hierarchy makes the information architecture visible in the URL and follows the requested laboratory-site reference without coupling public paths to translated titles.

**Consequences:** Hugo permalink configuration is the single source of truth for canonical routes. Templates continue to use page-reference helpers, canonical and `hreflang` metadata follow the new routes automatically, and legacy top-level routes are retained as Hugo redirect aliases. Future content must preserve its bundle directory name after publication.

## ADR-014 — Use a Progressive Hierarchical Navigation

**Decision:** Define the full navigation hierarchy in Hugo's menu configuration. Render enabled routes as linked parent items with separate disclosure buttons for children. Keep future groups disabled until their routes are implemented.

**Reason:** The platform will grow beyond seven sections, but a wide flat menu does not scale. Hugo menus preserve multilingual, base-path-safe page references without introducing a client framework.

**Consequences:** JavaScript enhances disclosure state, Escape handling, outside-click closing, and keyboard focus. Without JavaScript, all enabled links remain visible. A menu entry may be enabled only when its destination exists in both supported languages.

## ADR-015 — Separate Research Entities by Meaning

**Decision:** Grants, Opportunities, Events, Resources, and Materials are independent multilingual Leaf Page Bundle types. Projects remain the reusable model for research, software, platforms, datasets, benchmarks, initiatives, competitions, and tools. Relationships use stable IDs.

**Reason:** A grant is not a project, an event is not news, and a downloadable resource is not a publication. Separate entities avoid duplicated facts and support reliable reverse aggregation.

**Consequences:** Controlled values live in small YAML vocabularies. New production records require provenance, valid IDs, valid dates, resolved relationships, and matching invariant fields across translations. Missing facts remain in `docs/missing-information.md`, never public output.

## ADR-016 — Use an Original Documentation-Style Site Shell

**Decision:** Present the existing X-Laboratory content through a custom documentation-style shell: a persistent hierarchical sidebar on desktop, a compact sticky header and disclosure navigation on smaller screens, a central content column, and generated breadcrumbs on interior pages.

**Reason:** The laboratory has a growing hierarchy of people, research, outputs, opportunities, and future resources. A documentation-style shell makes those relationships visible and supports direct, stable links without replacing Hugo's content architecture or adding a theme dependency.

**Consequences:** Navigation remains sourced from Hugo menus and localized through `i18n/`. Current groups are expanded by default, all links remain available without JavaScript, and the mobile disclosure is a progressive enhancement. The shell, tokens, mark, typography, and component CSS are X-Laboratory-owned implementations; reference-site CSS, templates, branding, prose, and media are not copied.

## ADR-017 — Expose Content Directories Without Inventing Records (Superseded by ADR-018)

**Decision:** Publish bilingual top-level directories for Events, Resources, and Tools with factual empty states while keeping their record-level child destinations disabled until verified content exists. This decision's restriction on record-level destinations is superseded by ADR-018.

**Reason:** The documentation-style information architecture should make planned laboratory areas discoverable, but missing events, resources, software, datasets, benchmarks, and deadlines must not be represented by fabricated records or copied reference content.

**Consequences:** The directories are stable, base-path-safe Hugo routes with localized explanatory copy. New records still require the relevant schema, provenance, permissions, and build validation before publication; the empty states can be replaced by real Page Bundles without changing the top-level URLs.

## ADR-018 — Add Sveltia CMS as a GitHub Editorial Interface (Superseded by ADR-019)

**Decision:** Use Sveltia CMS at `/admin/` to create, edit, and delete existing bilingual content bundles stored in Git. Configure collections for People, Publications, Projects and Tools, Research (edit-only), News, Grants, Opportunities, Events, Resources, and Materials. Use the GitHub backend with editorial workflow so CMS edits become pull requests. Require paired English and Chinese files, the content-pair audit, the strict Hugo build, generated-site audit, and owner review before changes reach `main`. Keep controlled vocabularies, site settings, and new content types outside the CMS.

**Reason:** Routine factual updates should be manageable through a form-based interface while retaining Markdown as the authoritative source, normal Git history, Hugo's existing page-bundle model, and review before publication. A static CMS interface and a small OAuth Worker avoid adding a content database or site application server.

**Consequences:** The CMS JavaScript is pinned to a version and loaded from unpkg; that external dependency must be upgraded deliberately. GitHub CMS users need repository Write access, which also grants source-code access and write capability outside the CMS. The OAuth Worker URL and secret configuration, Pages source, CODEOWNERS enforcement, required CI checks, and repository rulesets require owner-side setup and are documented in `docs/cms-setup.md`. Until those external settings are completed, `/admin/` is present but sign-in is unavailable. Hugo includes future-dated entries in production so events can be published before their scheduled date; merging the PR is the publication action, not the front matter date. Existing event-series pages are site structure and excluded from event editing; Tools are Projects with `projectType: tool`.

## ADR-013 — Keep Existing Portrait Bundles While Supporting Pages CMS Uploads

**Decision:** Preserve every existing People portrait in its Hugo Page Bundle. For the Pages CMS pilot, add an optional `photoUpload` field whose new files are stored in `static/uploads`; when set, Hugo serves that image using a base-path-aware URL. The existing `photo` field remains read-only and continues to resolve through the page bundle.

**Reason:** Pages CMS currently configures one fixed media destination for an image field and does not derive an upload directory from the selected entry. A separate field and destination allow a safe upload pilot without moving or rewriting existing content assets.

**Consequences:** The new field must reference an existing file under `static/uploads`, must have `photoAlt`, and must use the same path in both language files. Keep other image fields read-only until they receive an equivalent rendering and validation path. This is an additive media exception; it does not authorize bulk migration of existing Page Bundle assets.

## ADR-019 — Use Pages CMS for Existing Content

**Decision:** Use the hosted Pages CMS app at the link on /admin/ to edit existing bilingual records in the X-laboratory-678/X-laboratory repository. The repository-scoped GitHub App reads and writes the selected repository. The production link opens main, where each save creates a commit and triggers the existing bilingual audit, strict Hugo build, generated-site audit, and Pages deployment. Keep the Cloudflare Worker editor available as a rollback during an observation period.

**Reason:** Pages CMS provides a hosted form-based editor with email collaborators while keeping Markdown Page Bundles as the source of truth. The pilot verified editing existing records, preserving translated fields, and uploading an optional People portrait without relocating existing page-bundle images.

**Consequences:** The CMS configuration is .pages.yml. Existing records are editable across ten collections, but create, rename, and delete operations are disabled to protect stable bundles and bilingual pairs. Stable IDs and translation keys are read-only. Only People portraits can be uploaded to static/uploads; other image fields remain read-only. English and Chinese records are separate entries and must be updated separately. A save to main commits before the workflow runs. A failed build or audit does not remove that commit, so a maintainer must fix or revert it; the live site remains at the last successful deployment. The former Sveltia config remains for reference and is not active.

## ADR-020 — Share edits before publishing

This updates the creation and publishing rules in ADR-019. An occasional contributor can use `/admin/` without a Pages CMS or GitHub account. The editor is a static HTML page with native JavaScript modules. It loads a generated catalog of published, paired entries. Hugo gets the editable fields from `data/editor.yaml`. The same definition supplies the Ruby workflow with the allowed sections, options, input lengths and required fields.

Each existing entry has a version derived from the English file, a newline and the Chinese file with CRLF normalized to LF. The form shares only the changed fields, version and record identity. A link stores that JSON in its fragment, which anyone with the link can read. A file offers the same handoff for larger proposals. Local drafts are stored on the contributor’s device. A stale draft stays available for comparison. The public editor has no credentials and sends no writes.

A Pages CMS sidebar action passes the reviewed proposal to the existing bilingual workflow. The workflow validates the repository and branch, derives both paths from an allowed section and slug, checks the version and rejects fields outside the schema. The build and audits run before the content commit. A normal push protects against a competing branch update. Only `main` deploys. The existing native member form, nine collection draft actions and direct Pages CMS edits remain available to trusted editors.

## ADR-021 — Build visitor directories from published records

The year and month feed combines News and published papers without inventing day precision. An explicit news relationship suppresses duplicate announcements. Reading Lists groups papers by their research IDs and bundles their existing citations. Talks includes event news. Research Support reads the localized partner and year range from each project. Admissions links to graduate school notices.

Legacy bookmarks for deadlines, inactive resources, tools and empty event series use locale-preserving Hugo aliases. Before reactivating one of those source pages, remove the corresponding aliases in the same change, restore real copy and check both languages with the strict release build. The generated search index and editor catalog use the same published page set.

## ADR-022 — Edit the bilingual site in place

The public Hugo templates attach a field name and, for linked content, a localized canonical path. They carry no authoring JavaScript. The native editor at `/admin/live/` uses a same-origin frame limited to paths in the generated catalog. It maps public elements back to field names and stable records. Preview renders text with DOM methods. Neither the frame nor a proposal can supply a file path, branch or workflow identifier for publishing.

Both the form and the inline editor use the existing GitHub OAuth authenticator or a short-lived repository-specific credential. Sign-in is restricted to the production editor. The opener checks the expected window and origin. GitHub enforces repository access and workflow permissions. Public readers can draft and hand off changes without credentials. Receiving a draft requires explicit review, and publication is a separate action. The browser checks the latest versions before dispatch, follows the run when an ID is returned and verifies the deployed catalog. The original Pages CMS action remains available for invited editors.

Version 1 carries one proposal. Version 2 carries several distinct edits of existing bilingual records. The server derives every path, checks both source revisions, rejects duplicate targets and validates all fields before writing. The workflow builds and audits the complete site and commits only the inspected paths. A stale pair or rejected build leaves the branch unchanged. The submission limit is 52,000 UTF-8 bytes to leave room for the dispatch envelope. The workflow accepts a cropped JPEG up to 33,000 encoded characters, validates its dimensions and stores a content-addressed file in `static/uploads/`. Both member records point to this asset. Existing bundle photos are preserved.
