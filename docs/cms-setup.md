# Editing access and publishing

[中文操作指南](editing.zh.md) · [Open the no-login editing form](https://x-laboratory-678.github.io/X-laboratory/admin/)

## Open the editor

- Contributors can prepare and share a revision without an account at [the editing form](https://x-laboratory-678.github.io/X-laboratory/admin/).
- Maintainers can publish from the page editor or form using GitHub. Invited editors can use [Pages CMS on the production branch](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main).

Sign in with GitHub, or use the email invitation sent by a repository maintainer. Confirm that the repository header says `X-laboratory-678/X-laboratory`. The official Pages CMS GitHub App is installed for this repository only.

## Edit and publish on the website

Open **Edit this page** in any public footer or use the [inline editor](https://x-laboratory-678.github.io/X-laboratory/admin/live/). Choose **编辑** to change a highlighted field or replace a portrait. Choose **预览** to follow links. **改动** shows the original and proposed values, with an option to revert each field. The addressed page is in the query string. To send the edits use **交稿**, then copy a proposal link or download the file. An incoming proposal opens for review and never publishes on arrival.

Sign in using **登录** in the toolbar or the form review dialog. The login popup uses the existing Sveltia CMS Authenticator for GitHub. Its public repository scope includes other public repositories the user can write to. The repository owner can instead select only this repository and grant Actions read and write access using a short-lived fine-grained token. Keep credentials out of proposals. The browser holds credentials in memory for this page and sends them only to the GitHub API. Refreshing the editor, leaving the page or choosing **断开连接** ends the session.

Press **一键发布** after reviewing the intended changes. This sends a single dispatch to the bilingual workflow on `main`. Check the linked run if the connection is interrupted. A completion message requires the deployed catalog to match each submitted field, including the name of an uploaded portrait. A rejected revision stays available for review. Inline edits use tab session storage. Download the revision before closing the tab.

## Review and publish a form proposal

1. Send the contributor a link from **复制填写链接**. For an addition use **新增成员**, **新增动态** or **新增论文**. The sender can also select an entry directly.
2. The contributor edits the text and chooses **核对并交稿**. **复制改稿链接** includes the edits in the URL fragment. A downloaded JSON file is preferable for long edits. Anyone with the file or link can read the proposal.
3. Open the link or choose **导入改稿**. Check authorship, both languages, public contact information and the before/after view. Use **返回编辑** to amend the proposal.
4. A GitHub maintainer can choose **登录** and then **一键发布**. For an invited Pages CMS account, choose **复制发布内容** and sign into Pages CMS. In the sidebar choose **发布改稿**, paste the copied content and confirm. An existing entry must match the current version of both source files. A new entry needs an unused ID. Publication DOIs are checked for duplicates.
5. Check the [content action run](https://github.com/X-laboratory-678/X-laboratory/actions/workflows/pages-cms-content.yml). It applies the edit in the workflow checkout, validates both languages, builds and audits the site before committing the pair. On `main` it deploys that artifact. Verify the two public URLs.

The form keeps a local draft per record in the current browser. An update to either source file makes the previous local draft read-only. Use **查看旧稿** to compare it with the latest text. A new submission link must be prepared against the latest version. No link grants repository access.

## Editor access

A GitHub user with repository write access can edit the repository, including site code and workflows. Give that access only to trusted maintainers.

Managers can [invite collaborators by email](https://pagescms.org/docs/guides/collaborators/). By default they can edit exposed content and media across branches and run available actions. Hosted Pages CMS offers [role restrictions on Pro](https://pagescms.org/docs/guides/roles/). Use a form link to collect suggestions from occasional contributors. Only a manager signed in through a GitHub account with write permission can administer collaborators.

## Collections and language labels

Pages CMS exposes People, Publications, Projects and Tools, Research, News, Grants, Opportunities, Events, Resources and Materials. The list shows `【英文】` or `【中文】` next to each entry. English and Chinese are separate files in the same bundle.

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
