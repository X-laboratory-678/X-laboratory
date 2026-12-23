# Pages CMS Access and Publishing

Pages CMS is the active content editor for the X-Laboratory website.

## Open the editor

- Admin landing page: https://x-laboratory-678.github.io/X-laboratory/admin/
- Pages CMS on the production branch: https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main

Sign in with GitHub, or use the email invitation sent by a repository maintainer. Confirm that the repository header says `X-laboratory-678/X-laboratory`. The official Pages CMS GitHub App is installed for this repository only.

## Editor access

A GitHub user with repository write access can edit the repository, including site code and workflows. Give that access only to trusted maintainers.

For editors without GitHub accounts, a maintainer can invite them by email in Pages CMS. These collaborators can edit configured content and media and run the available actions. To manage Pages CMS settings and collaborators, accept the separate GitHub repository invitation and sign into Pages CMS with the GitHub account that has write access. Collection operation limits apply to managers too.

## Collections and language labels

Pages CMS has ten collections: People, Publications, Projects and Tools, Research, News, Grants, Opportunities, Events, Resources, and Materials. Each item appears with a `【英文】` or `【中文】` marker. The English and Chinese files remain separate entries in the same page bundle.

Research directions are maintained with their controlled vocabulary by a maintainer. Creating a Research entry is disabled.

## Add a member from the People form

1. Open [新增人员（先填中文）](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main/collection/people/new) on `main`. Enter a new lowercase ID such as `zhang-san` in **新增人员专用 ID**. Leave this field empty when editing an existing record. Type the Chinese name and role, select the category and status, and save. Choose the year for a master's student when known.
2. Wait for the [Pages build](https://github.com/X-laboratory-678/X-laboratory/actions/workflows/pages.yml) to succeed. Refresh [人员](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main/collection/people). The English draft initially uses the Chinese name with a **待填写** marker so the correct record is easy to find.
3. Fill in the English name, role, biography and research information as appropriate. Check shared fields and provide translated portrait text if using an image. Save, then choose **发布中英文版本**. The English list label updates on publication.

The native form writes `content/people/<id>/index.zh.md` with `draft: true`. On the production branch, `prepare-people` recognizes a new draft only when its temporary ID matches the directory and it has no existing identity. It assigns both stable keys and creates the missing English draft. Only language-independent fields carry over. Both drafts stay off the public site. After the build and audits succeed, the write job repeats that preparation at the same revision and commits only member files. It never overwrites an existing English file or force-pushes. If another save advances the branch first, check the newest build or rerun the deployment on the latest `main`.

## Create a bilingual draft using the collection action

For People, Publications, Projects and Tools, News, Grants, Opportunities, Events, Resources, or Materials:

1. Open the collection and choose **创建双语草稿**. For People, **创建双语草稿（仅填姓名）** is an alternative to starting with the Chinese form. Use one method per member.
2. Enter a lowercase English ID using letters, numbers, and hyphens, plus an English title and a Chinese title.
3. Confirm. The action uses the matching Hugo archetype to create `index.en.md` and `index.zh.md` in one page bundle.
4. Edit both language entries. Fill in every field marked required; keep the ID, translation key, bundle path, and relationships unchanged.

The two new files start as drafts and do not appear on the public website. IDs cannot be reused. Renaming and deleting records remain disabled.

## Publish both languages

Save each edited entry first. The action reads the files on the selected branch and cannot save pending edits in the browser. Saving a published record on `main` already triggers deployment.

When both drafts are complete or you want to rebuild a published pair:

1. Open either language entry and choose **发布中英文版本**.
2. Confirm the action.
3. The workflow checks that both files exist, their IDs and translation keys match, both have the same explicit draft status, language labels are correct, and required fields are filled.
4. It then runs the bilingual file audit, a strict production Hugo build using the GitHub Pages base path, and the generated-site audit.
5. After validation, a draft pair is committed together. A published pair is rebuilt without changing the files or creating an empty commit. On `main`, the workflow deploys the verified site artifact.

If the draft states differ or a check fails, the action stops before committing or deploying. Read the failed GitHub Actions run and ask a maintainer for help.

Use the production `main` branch for changes intended for the live site. Testing on another branch will commit to that branch; publishing there does not deploy to the production website.

## Edit existing records

Pages CMS saves edits to the currently selected branch. On `main`, each save continues to run the existing bilingual check, strict Hugo build, site audit, and deployment workflow. Edit the matching English and Chinese entries when the change applies to both languages.

Check the [English directory](https://x-laboratory-678.github.io/X-laboratory/docs/home/members/) and the [Chinese directory](https://x-laboratory-678.github.io/X-laboratory/zh/docs/home/members/) separately. Member cards show the first three research interests. The profile displays the full list and any detailed research description, even when no tags are present.

Existing page-bundle images remain read-only. People portraits can be uploaded to `static/uploads/`; use the same uploaded image path in both language files and provide suitable alt text. Other image fields remain read-only.

A failed existing-record check does not remove the content commit from `main`; the live website stays on the last successful deployment. Record the failed run and ask a maintainer to fix or revert it.

## Safe editing rules

- Do not change stable IDs, translation keys, filenames, or existing relationships.
- Do not put passwords, API tokens, private keys, webhook secrets, or one-time setup links in website content.
- Confirm permission before publishing a person's photo and provide descriptive alt text.
- Ask a maintainer if a required value is unclear or a publishing check fails.

## Legacy editor

The Cloudflare Worker editor at https://x-lab-cms-editor.fangx6531.workers.dev/editor/ is a maintainer-only fallback during the observation period. Editors should use Pages CMS and must not edit the same record in both systems.

The previous Sveltia CMS configuration remains in `static/admin/config.yml` for reference; it is not the current `/admin/` entry.
