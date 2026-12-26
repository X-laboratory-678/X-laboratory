# X-Laboratory Website

Official website source for **X-Laboratory** at Shanghai University of Electric Power / 上海电力大学.

- Live site: <https://x-laboratory-678.github.io/X-laboratory/>
- Repository: <https://github.com/X-laboratory-678/X-laboratory>
- Production branch: `main`
- [点选编辑与发布](https://x-laboratory-678.github.io/X-laboratory/admin/live/) · [新增与表单](https://x-laboratory-678.github.io/X-laboratory/admin/) · [中文操作指南](docs/editing.zh.md) · [Pages CMS](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main)

Hugo builds the English and Simplified Chinese sites from Git. Anyone can prepare changes in a browser. Maintainers can publish directly from the page or form after signing in with GitHub. Pages CMS also supports invited editors. GitHub Actions validates the result before deployment to GitHub Pages.

## Technology

- Hugo Extended `0.164.0`, pinned in `.hugo-version`
- Custom Hugo layouts
- Markdown Leaf Page Bundles
- YAML controlled vocabularies
- Native CSS
- Minimal native JavaScript ES Modules
- GitHub Actions and GitHub Pages

English is published at `/`; Simplified Chinese is published at `/zh/`. The live Project Pages base path is `/X-laboratory/`, and templates derive it dynamically rather than hard-coding it.

Public content uses documentation-style route groups:

```text
/docs/home/members/          People
/docs/home/news/             News
/docs/home/join-us/          Join Us
/docs/home/contact/          Contact
/docs/research/              Research
/docs/research/publications/ Publications
/docs/research/projects/     Projects
/docs/research/grants/       Research Support
/docs/home/opportunities/    Graduate Admissions
/docs/events/                Talks & Events
/materials/                  Reading Lists
/admin/live/                 Point-and-click editing, review, handoff and publishing
/admin/                      Bilingual forms for editing and adding records
```

Chinese routes use the same stable ASCII paths below `/zh/`. Legacy top-level routes remain redirect aliases.

## Content Architecture

```text
content/people/        People profiles
content/research/      Research area pages
content/publications/  Publication records and BibTeX
content/projects/      Project records
content/news/          Source-backed News
content/grants/        Verified research funding records
content/opportunities/ Confirmed laboratory-specific opportunities
content/join/          Join Us guidance
content/contact/       Contact and location page copy
data/                  Controlled IDs, labels, categories, and ordering
i18n/                  Shared interface translations
```

The inline editor covers the bilingual site and shared directory entries. The form can also create people, news and publications. The hosted Pages CMS editor manages ten collections with nine draft actions and a native member form. Rename and delete remain disabled. Only People portraits accept uploads in `static/uploads/`.

At [the editing desk](https://x-laboratory-678.github.io/X-laboratory/admin/) a contributor can prepare a proposal, preview the text and share a link or JSON file. Maintainers can use **一键发布** in either editor or the Pages CMS **发布改稿** action for a form submission. Both routes validate the revision, check the bilingual site and deploy. Ordinary Pages CMS saves to `main` commit directly before the deployment checks run. See [editing and publishing](docs/cms-setup.md).

Research Support lists project partners, Admissions links to the university and Talks includes events from News. Reading Lists groups publications by research area. Old links to inactive sections resolve to relevant published pages in the same language.

Permanent IDs connect page bundles. The site builds recent news, related work, search results and the public editing catalog from these sources. Public email and phone come from the paired Contact pages. The postal address and map location live in `config/_default/params.yaml`. The PI profile contains the institutional email.

Draft Example bundles remain development fixtures for validation and are excluded from production. Factual provenance is recorded in `docs/content-sources.md`.

## Prerequisites

- Git
- Hugo Extended matching `.hugo-version` exactly
- Python 3 for the zero-dependency generated-site audit

Verify Hugo before development:

```bash
hugo version
```

The output must contain `v0.164.0` and `extended`.

## Local Development

Preview production content:

```bash
hugo server
```

Include draft fixtures or new draft content:

```bash
hugo server -D
```

## Strict Build and Audit

The production checks use the pinned Hugo Extended, Ruby and Python 3. The optional browser module tests run on Node 22 or newer.

```bash
ruby scripts/pages-cms-content.rb audit-config
ruby scripts/test-pages-cms-content.rb
python3 scripts/audit-content-pairs.py
hugo --gc --minify --cleanDestinationDir --environment production --panicOnWarning --printPathWarnings
python3 scripts/audit-site.py public
node --test scripts/test-editor.mjs
```

The strict build must have zero warnings, and the audit must report zero critical errors. Generated `public/` and `resources/_gen/` output must not be committed.

The local production configuration intentionally uses a reserved `example.invalid` base URL. GitHub Actions replaces it with the URL supplied by GitHub Pages; do not hard-code the live domain or repository path in layouts or content.

## Deployment

GitHub Actions deploys the audited build from the production branch.

```text
Push or Pages CMS save to main
→ GitHub Actions bilingual bundle audit
→ pinned Hugo strict build and generated-site audit
→ Pages artifact upload
→ automatic GitHub Pages deployment
```

Do not create a `gh-pages` branch or manually upload `public/`. The current site has no custom domain or `CNAME`.

## Documentation

- [网站改稿与发布指南](docs/editing.zh.md)

- [Routine maintenance](docs/maintenance.md)
- [CMS setup and repository publishing](docs/cms-setup.md)
- [Pages CMS image and media scope](docs/pages-cms-media-pilot.md)
- [Project handover](docs/handover.md)
- [Contribution guide](CONTRIBUTING.md)
- [Content models](docs/content-models.md)
- [Content provenance](docs/content-sources.md)
- [Missing information registry](docs/missing-information.md)
- [Architecture decisions](docs/architecture.md)
- [Launch and domain-change checklist](docs/launch-checklist.md)

The current favicon is an original provisional mark, not an approved official X-Laboratory or university logo. See the handover document for known limitations and optional future work.
