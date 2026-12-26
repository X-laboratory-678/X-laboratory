# Site Maintenance

This guide covers routine content maintenance for X-Laboratory. Read `CONTRIBUTING.md` and keep stable IDs, bundle paths, and translation keys unchanged after publication.

## Routine edits

Send contributors the [Chinese editing guide](editing.zh.md). They can prepare text and share revisions at [the editing form](https://x-laboratory-678.github.io/X-laboratory/admin/). An authorized maintainer can publish directly in the [page editor](https://x-laboratory-678.github.io/X-laboratory/admin/live/), the form or Pages CMS. See [the workflow guide](cms-setup.md) for the checks, upload scope and access model.

## Maintaining the source

1. Create a focused branch.
2. Edit the authoritative Markdown Page Bundles or controlled YAML vocabulary.
3. Keep new or unreviewed content at `draft: true`.
4. Preview both languages locally.
5. Run the strict build and generated-site audit.
6. Review the diff and use a pull request when available.

Do not edit Hugo-generated `public/` files or upload them manually.

## Add or Update Content with Pages CMS

Open [Pages CMS](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main). Sign in with an authorized GitHub account or use an email invitation from a repository maintainer.

The production editor opens `main`; saving writes a commit directly to that branch. GitHub Actions then runs the bilingual audit, strict Hugo build, generated-site audit, and Pages deployment. If any check fails, the content commit remains on `main`, but the public site stays on its last successful deployment. A maintainer must correct or revert the commit and verify the next deployment.

In People, create a new Chinese draft with a unique member ID. Once the workflow prepares the bilingual pair, refresh the collection, complete the English draft and choose “发布中英文版本”. Edit existing English and Chinese records separately and keep shared fields aligned. Preserve stable IDs, translation keys, filenames and relationships. Only People portraits support new uploads. See `pages-cms-media-pilot.md` for details.

- Use only the configured category, status, type, and research-area options. Adding or changing a vocabulary requires a reviewed code change.
- Keep software projects in Projects. The old Tools route currently redirects there. Restore the directory and retire the redirect together if a dedicated software catalog becomes useful.
- Record authoritative sources and review dates in `docs/content-sources.md`. The CMS does not replace factual review, privacy consent, or image-rights checks.

Repository write access also permits changes outside the content editor. Invite only trusted maintainers to GitHub. Pages CMS email collaborators can edit content and media in their invited repository but cannot manage its configuration or invite other collaborators.

## Update the Principal Investigator

The PI content is maintained in:

```text
content/people/jiangjiao-xu/index.en.md
content/people/jiangjiao-xu/index.zh.md
```

Update both language files together. Verify roles, affiliation, public email, biography, and research directions against an authoritative source, then update the review record in `docs/content-sources.md`. Do not adopt a title from an event report when it conflicts with the current official faculty profile.

## Add a Member

Create both translations in the same Page Bundle:

```bash
hugo new content --kind people people/new-member/index.en.md
hugo new content --kind people people/new-member/index.zh.md
```

Keep the bundle slug, `id`, and `translationKey` identical. Localize the display name where appropriate, role, research interests, and biography. Publish contact details or a portrait only with approval and documented image rights.

## Move a Member to Alumni

Keep the existing bundle directory, stable `id`, `translationKey` and public URL. For a master's graduate, use the following values in both translations.

```yaml
category: alumni
status: alumni
alumniGroup: master
```

In Pages CMS, choose 校友 for 成员类别, 已离开 for 状态 and 硕士毕业生 for 校友分组. Clear 硕士年级 and update the localized role. Enter the destination separately in each language under 后续去向. A master's graduate who starts a PhD elsewhere remains in the master's group. Use `phd` for a doctorate completed in the lab and `other` for other alumni. Omit unknown dates or destinations.

Fill in 加入时间 (`joined`) and 离开时间 (`left`) with the admission and graduation years when known. Choose 工作去向 (`career`) or 继续深造 (`study`) under 校友去向类型 (`alumniPath`) for the profile. Keep the years, type and sorting weight identical across both languages.

The directory shows the latest graduating class first, with lower weights first within a class. A negative 排序权重 (`weight`) pins an entry ahead of all years in its group. Use a nonnegative value to return it to year order.

The directory labels all destinations Career / 毕业去向. Enter a single destination as plain text. For multiple confirmed stages in 后续去向, separate them with ` → ` from earliest to latest. The template aligns wrapped stages under the first destination.

Check `#people-group-alumni` in both member directories and open the person's name to verify that the years, university and destination match the profile.

## Add a Publication

Create paired bundles with the same stable ID:

```bash
hugo new content --kind publications publications/paper-slug/index.en.md
hugo new content --kind publications publications/paper-slug/index.zh.md
```

- Verify the exact title, author order, venue, year, and DOI against publisher or DOI metadata.
- Store authors in publication order; add `person` only for explicitly identified laboratory members.
- Keep `labMembers` consistent with author `person` IDs.
- Preserve bibliographic fields in the Chinese bundle; official English paper titles need not be translated.
- Put checked BibTeX in `citation.bib` and reference it with `bibtex: citation.bib`.
- Do not commit a publisher PDF unless redistribution rights are explicit.
- Use only controlled research IDs from `data/research_areas.yaml`.

## Add a Project

Create English and Chinese bundles under `content/projects/<stable-id>/`.

- Preserve the official Chinese title; document that the English title is an editorial translation.
- Record only source-supported year precision in `startYear` and `endYear`.
- Use stable People, Publication, and Research Area IDs for relationships.
- Do not infer publications, datasets, code, demonstrations, outcomes, grant numbers, or amounts.
- Record the authoritative source and review date in `docs/content-sources.md`.

## Add News

Use a verified day-prefixed bundle slug:

```bash
hugo new content --kind news news/2026-07-20-example-news/index.en.md
hugo new content --kind news news/2026-07-20-example-news/index.zh.md
```

Production News requires a reliable source, an exact event or publication date, and a direct relationship to X-Laboratory or Jiangjiao Xu. Never invent dates or laboratory launch, hiring, award, or project-start claims. Record the source, date decision, relationship, and review date in `docs/content-sources.md`.

## Update Join Us

General guidance is in `content/join/index.en.md` and `index.zh.md`. The admissions URL lives in `config/_default/params.yaml`. The Contact pages supply the lab address. The People bundle supplies the PI name and institutional email.

Keep university admissions separate from laboratory availability. Do not add openings, quotas, funding, scholarships, eligibility rules, response promises, or application requirements without an authoritative source or explicit laboratory confirmation.

## Add a Grant or Opportunity

Create the English and Chinese files with the matching archetype. Keep `draft: true` until the official title, role/status, dates, relationships, URLs, and any funding claims are verified and recorded in `docs/content-sources.md`. A Project is not automatically a Grant, and general admissions information is not an Opportunity.

For Opportunities, use a timezone-qualified deadline when a deadline exists. The page computes an effective closed state after that instant, but the source record should be reviewed and moved to `closed` or `archived`. Never publish an application button without an official HTTPS application URL.

## Update Contact and Location

Use the shared email and phone fields on the Contact page or Home. A single edit updates both Contact files under `content/contact/`. The street address, coordinates and PI ID live in `config/_default/params.yaml`.

- `labEmail` is the public inquiry address.
- The PI bundle's `email` remains the institutional address and continues to appear on the PI profile and as a secondary Contact/Join link.
- Use a leading `+` and an international number for `labPhone`. The template removes spaces to form the telephone link.
- Update localized and structured-address fields together after confirmation.
- Home and Contact share `layouts/partials/contact/map.html` and the localized drawing in `assets/maps/yangpu.svg`. Verify any change to the marker against [the campus sources](content-sources.md). Review the street and campus geometry and the projection in the partial when changing the map extent.
- Preserve the visible OpenStreetMap attribution. Check both languages on a phone and a desktop. The image must render without WebGL or third-party scripts. The Chinese image opens Amap and the English image opens Google Maps. Amap is also linked below both images.
- A future interactive Amap upgrade may be considered after the laboratory obtains an Amap Web JS API key. Do not commit keys or placeholder secrets; document the key-management and privacy design before adding the SDK, marker controls, or route planning.
- Update `docs/content-sources.md` with the authorization/source and review date after a factual change.

## Assets and Branding

- Put content-specific assets inside their Page Bundle.
- Confirm publication rights and meaningful alt text before committing an image.
- Do not copy university logos, publisher covers, event images, or publisher PDFs without permission.
- `static/favicon.svg` is an original provisional mark, not the approved official X-Laboratory logo.
- Do not commit Hugo-generated image variants.

## Local Preview

Preview normal production content:

```bash
hugo server
```

Include draft fixtures or new draft content when needed:

```bash
hugo server -D
```

## Strict Build and Site Audit

Use the full [release checks](../README.md#strict-build-and-audit) for changes to the form, workflow or content model.

Use the exact Hugo Extended version in `.hugo-version`:

```bash
hugo --gc --minify --cleanDestinationDir --environment production --panicOnWarning --printPathWarnings
python scripts/audit-site.py public
```

The strict build must finish without warnings. The audit must report zero critical errors. It checks metadata, language links, JSON-LD, internal links and fragments, accessibility structure, placeholders, XML output, and robots rules.

## Deployment

The supported deployment path is:

```text
merge or push to main
→ GitHub Actions strict build and audit
→ GitHub Pages artifact
→ automatic Pages deployment
```

Confirm the workflow and live site after deployment. Never commit or manually upload `public/`. Repository administrators should keep Pages configured to use GitHub Actions.

## Periodic Review

- Recheck PI role, institutional email, public Contact email/phone/address, source provenance, admissions index, and News claims.
- Recheck DOI and external links when updating Publications.
- Review image and PDF rights before every public asset addition.
- Replace the provisional favicon only after final branding approval.
- Repeat `docs/launch-checklist.md` after a custom-domain or public base-URL change.
- Review `docs/missing-information.md` when the laboratory supplies a new grant, opportunity, event, resource, software project, material, conference deadline, member, or metrics identifier. Resolve the registry entry and add provenance in the same change.
