# Content Sources

This document records concise provenance for factual public content. It is not a citation database. Future maintainers should review the source before changing a person's role, affiliation, biography, or research interests.

## Principal Investigator

The expanded public research dossier is maintained at [`docs/jiangjiao-xu-research-dossier.md`](jiangjiao-xu-research-dossier.md). It contains the wider paper, conference, project, service, and achievement inventory used for later content imports. This provenance file remains the concise source register for production content; the dossier preserves review boundaries for records that are not yet suitable for public pages.

- Person: Jiangjiao Xu / 许江蛟
- Stable ID: `jiangjiao-xu`
- Primary source: Shanghai University of Electric Power, Division of Electrical Engineering official faculty profile
- URL: <https://dqxb.shiep.edu.cn/31/5c/c6639a274780/page.htm>
- Last reviewed: 2026-12-26

### Imported facts

- Chinese and English names
- Master's-supervisor role
- The university lists the title 副教授 (Associate Professor). The 2026-12-26 review confirmed the concurrent Tongji appointment in 2025–2027, over 30 articles as first or corresponding author, and 10 IEEE Transactions articles.
- Electrical Engineering affiliation at Shanghai University of Electric Power
- Public institutional email
- Durham University PhD, completed in 2019
- University of Exeter postdoctoral research, 2019–2022
- Three research directions published on the faculty profile

### Editorial decisions

- The source field displayed as `职务: Xu Jiangjiao` is treated as a misplaced English-name field, not an administrative role.
- The biography paraphrases and structures confirmed facts instead of copying the faculty page.
- Academic service, honors, projects, and publication records are now imported only where the expanded dossier and authoritative content bundles provide sufficient provenance. The complete inventory and unresolved review notes remain in `docs/jiangjiao-xu-research-dossier.md`.
- The profile image was not copied because publication rights and a suitable local asset have not been confirmed. The site uses its neutral no-photo presentation.
- Affiliation and education remain in the Markdown biography for now. No person-specific schema fields were added before the formal People milestone.

## Master's graduates

- Reviewed 2026-12-23 against the laboratory maintainer's eight-person roster. The maintainer confirmed the degree group, the Zhuhai and Maoming bureaus of Guangdong Power Grid, Chen'ao Li's spelling and Yibing Dang's doctoral studies in Manchester.
- The maintainer supplied the study periods on 2026-12-23. Ting Zheng and Yibing Dang studied from 2022 to 2025. The other six graduates studied from 2023 to 2026. The university name comes from the bilingual site settings.
- The five State Grid destinations reflect the supplied city or province. No district or employment title was provided. English company names are descriptive translations.
- Organization references include [Zhuhai](https://www.bidding.csg.cn/zbgg/1200454527.jhtml), [Maoming](https://www.bidding.csg.cn/zbhxrgs/1200454362.jhtml) and [the Manchester department](https://www.se.manchester.ac.uk/eee/). The roster supplies the personal destinations.
- The maintainer requested that Yibing Dang appear first in both languages. Remaining entries preserve roster order within each graduation year. Publication relationships require separate author identification.

## Remaining Development Fixtures

- People: Example Student and Example Alumnus
- Publications: all current Example Publication bundles
- Projects: all current Example Project bundles
- News: all current Example News bundles

These fixtures are not evidence of X-Laboratory membership or activity and must be replaced or removed before public launch.

They are marked `draft: true`, so they remain available to `hugo server -D` for relationship and validation testing but are excluded from production output.

## Public Contact and Laboratory Location

- Principal investigator stable ID: `jiangjiao-xu`
- Public contact email: `jiangjiao.xu@outlook.com`
- Institutional email: `jiangjiao.xu@shiep.edu.cn`
- Public phone: `+86 183 2113 7385`
- Laboratory address: 上海市杨浦区长阳路2588号
- English address: 2588 Changyang Road, Yangpu District, Shanghai, China
- Source and authorization: explicitly provided and approved for public display by the user
- Last reviewed: 2026-07-20

The public Outlook address and phone are maintained under `params.contact` for research inquiries. The institutional address remains the PI's `People.email` and is not replaced by the public contact address. Home, Contact, Join Us, Footer, and Organization structured data resolve these values from their authoritative configuration or People entity instead of maintaining copies.

The visible map marker uses `31.2744, 121.5430525`, converted from the Shanghai Yangpu District government report coordinates `N31°16′27.840″ E121°32′34.989″`: <https://www.shyp.gov.cn/shypq/yqyw-wb-hbjzl-wryhjjgxx-spjdgg/20250328/477132/677da4db8d3241a7b3e567a05c210e9a.pdf>. The result aligns with the OpenStreetMap Yangpu Campus feature, way `1068915935`: <https://www.openstreetmap.org/way/1068915935>. The school confirms the campus/address relationship at <https://www.shiep.edu.cn/campus/>.

The home and contact pages display a map drawn from [OpenStreetMap data](https://api.openstreetmap.org/api/0.6/map.json?bbox=121.53585,31.2701,121.55025,31.2788) retrieved on 2026-12-26. The drawing includes Yangpu campus ways `1068915934` and `1068915935`, nearby streets, Metro Line 12 and Longchang Road station (node `5306464718`). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Both localized maps are served by this site. Opening directions takes the visitor to Amap or Google Maps.

## Representative Publications

- Discovery source: Shanghai University of Electric Power official faculty profile, <https://dqxb.shiep.edu.cn/31/5c/c6639a274780/page.htm>
- Bibliographic authority: DOI registration metadata and the corresponding IEEE DOI landing page
- Last reviewed: 2026-07-20

The faculty profile was used to discover the representative-paper seed list. The production site now also includes additional DOI-indexed journal articles, conference papers, one Chinese journal article, and one clearly labelled SSRN preprint from the expanded research dossier. Exact titles, full author names and order, venue, publication year, volume, issue, pages, and DOI values were reviewed against DOI or source metadata. When sources conflict, the DOI/publisher record is used and the difference is recorded rather than silently guessed.

| Stable ID | DOI metadata / IEEE landing page | Review note |
|---|---|---|
| `distributed-deep-rl-water-heater` | <https://api.crossref.org/works/10.1109/TSG.2025.3548653> · <https://ieeexplore.ieee.org/document/10915553/> | Title, five-author order, venue, 2025, volume 16, issue 4, pages 2900–2912, and DOI verified. |
| `meta-rl-energy-storage-control` | <https://api.crossref.org/works/10.1109/TSTE.2025.3555002> · <https://ieeexplore.ieee.org/document/10948374/> | Title capitalization, five-author order without the profile's correspondence asterisk, venue, 2025, volume 16, issue 4, pages 2560–2572, and DOI verified. |
| `multiscale-transformer-insulator-detection` | <https://api.crossref.org/works/10.1109/TIM.2025.3568984> · <https://ieeexplore.ieee.org/document/11000342/> | Publisher title uses “Multiscale,” not the profile's “Multi-Scale”; five-author order, venue, 2025, volume 74, pages 1–13, and DOI verified. Issue omitted because none was present. |
| `preference-online-rl-smart-grid` | <https://api.crossref.org/works/10.1109/TII.2024.3507203> · <https://ieeexplore.ieee.org/document/10795479/> | Formal issue metadata is 2025, volume 21, issue 3, pages 2422–2431. The faculty seed says 2024, matching the DOI registration year but not the final issue year; the site uses 2025. |
| `multioutput-time-series-forecasting` | <https://api.crossref.org/works/10.1109/TII.2024.3396347> · <https://ieeexplore.ieee.org/document/10539288/> | Publisher title uses “Multioutput,” not the profile's “Multi-Output”; three-author order, venue, 2024, volume 20, issue 9, pages 11202–11212, and DOI verified. |

No abstract, citation count, impact factor, ranking, quartile, or local publisher PDF was imported. Exact day-level publication dates were omitted because the reviewed records did not provide reliable day values for all five papers.

The DOI records resolve to the publisher landing pages recorded in the expanded dossier. During the 2026-07-20 automated review, IEEE Xplore presented a bot-verification gate, so page-body metadata could not be independently extracted there; imported fields therefore rely on DOI registration metadata and are not supplemented with guessed IEEE page values.

### December 2026 Early Access addition

- Publication ID: `insulator-defect-detection-shape-perturbations`
- Source: user-provided screenshot of the publisher record, <https://ieeexplore.ieee.org/document/11844123/>.
- The screenshot shows the title, five authors in order, journal, DOI `10.1109/TPWRD.2026.3763225`, pages 1–12, and the Early Access publication date of 2026-12-15. Volume and issue are omitted pending final issue assignment.

### Conference records reviewed on 2026-12-26

The following Crossref records match the titles, ordered authors, years and page ranges in the conference bibliography. Both translations and the corresponding BibTeX files now carry the registered DOIs.

- [EMO 2021](https://api.crossref.org/works/10.1007/978-3-030-72062-9_54) · 684–696
- [ISGT-Europe 2016](https://api.crossref.org/works/10.1109/isgteurope.2016.7856209) · 1–5
- [SMC 2021](https://api.crossref.org/works/10.1109/smc52423.2021.9658699) · 1418–1423

IEEE Xplore also returned the matching [ICC Workshops 2017 paper](https://ieeexplore.ieee.org/document/7962774/). The EMO chapter links to the [authors’ arXiv version](https://arxiv.org/abs/2103.06380). The journal paper also links to the [University of Exeter repository](https://ore.exeter.ac.uk/articles/journal_contribution/Preference_based_multi-objective_reinforcement_learning_for_multi-microgrid_system_optimization_problem_in_smart_grid/29784323). Both Springer titles have registered DOIs, although the publisher returned HTTP 503 during this review. The [2022 journal record](https://api.crossref.org/works/10.1007/s12293-022-00357-w) confirms its existing citation.

## Research Areas and Projects

- Primary source: Shanghai University of Electric Power, Division of Electrical Engineering official faculty profile, <https://dqxb.shiep.edu.cn/31/5c/c6639a274780/page.htm>
- Person responsible: Jiangjiao Xu / 许江蛟 (`jiangjiao-xu`)
- Last reviewed: 2026-07-20

The three public Research pages are concise editorial summaries of the profile's three published research directions. Their stable IDs are maintained in `data/research_areas.yaml`. The English labels and project titles are editorial translations, not official English titles supplied by the source.

| Project ID | Official Chinese title | Period | Verified role | Editorial status |
|---|---|---:|---|---|
| `llm-smart-grid-research-platform` | 上海市教委人工智能范式改革项目：大语言模型赋能的智能电网科研创新平台研究 | 2024–2025 | 主持 | `completed` |
| `knowledge-graph-metering-diagnosis` | 国网上海市电力公司：面向数据驱动知识图谱构建的计量设备异常诊断技术及运维平台 | 2025–2026 | 主持 | `active` |
| `east-china-renewable-output-analysis` | 国家电网有限公司华东分部：基于统计学特征的华东电网新能源出力特性分析与应用技术服务 | 2024 | 主持 | `completed` |

Status is an internal editorial inference from the listed period as reviewed on 2026-07-20: a period ending in or before 2025 is represented as `completed`, while the 2025–2026 project is represented as `active`. Public cards prioritize the verified period and do not display an inferred status badge.

The table retains the full original project titles. Public pages separate the organization into a localized `partner` field. Short English titles and summaries describe the scope of each project. They make no claims about award amounts, deployment or results. Related papers use explicit record relationships.

## Grants and Opportunities

No production Grant or laboratory-specific Opportunity record is currently published. Existing Project titles that mention a commissioning or funding organization do not establish a separate verified Grant record, role, award number, amount, or exact award period. General university admissions guidance does not establish an X-Laboratory vacancy, quota, scholarship, funding commitment, eligibility rule, or deadline.

Research Support draws its project partners and years from the three listed projects. Graduate Admissions links to the university notices. The draft grant and opportunity fixtures stay out of production.

## News Sources

News entries have a day-precise date and a direct connection to the lab. The homepage and archive also link to published papers at their actual year, month or day precision. Related announcements take precedence over duplicate publication entries. The event directory includes news categorized as events.

### `2025-10-10-virtual-power-plant-talk`

- Event: Second International Summit Forum on the New Ecology of Source–Grid–Load–Storage–Hydrogen Power Systems
- Event date and location source: SNEC organizer forum page, <https://hfc.snec.org.cn/channel/Summit%20on%20New%20Ecology%20of%20Source-Grid-Load-Storage-Hydrogen%20of%20Power%20System>
- Participation and talk-title source: International Energy Network post-event report, <https://mpower.in-en.com/html/power-2465022.shtml>
- Verified date: 2025-10-10
- Relationship: the post-event report identifies Jiangjiao Xu as the speaker and gives the talk title used in the News body.
- Review note: the organizer's advance agenda lists Lin Shunfu for the same talk slot, while the post-event report attributes the delivered talk to Jiangjiao Xu. The News item uses the post-event report for actual participation and the organizer page for the exact event date and location. It does not call the presentation a keynote.
- Faculty-title note: the post-event report calls Jiangjiao Xu an associate professor. The News entry identifies him as the principal investigator.

### `2024-12-12-preference-online-rl-published`

- Publication: *A Preference-Based Online Reinforcement Learning With Embedded Communication Failure Solutions in Smart Grid*
- Stable Publication ID: `preference-online-rl-smart-grid`
- Exact online-publication source: Durham University institutional repository, <https://durham-repository.worktribe.com/output/3102293/a-preference-based-online-reinforcement-learning-with-embedded-communication-failure-solutions-in-smart-grid>
- Supporting DOI metadata: Crossref, <https://api.crossref.org/works/10.1109/TII.2024.3507203>
- Verified online date: 2024-12-12
- Relationship: Jiangjiao Xu is a named co-author and is explicitly mapped to the existing Publication entity.
- Date decision: the repository's `Online Publication Date` is used as the first formal public date. The 2025-03 issue date remains Publication metadata and is not substituted for the News event date.

### Candidates not imported

- The other four representative papers expose only year or year-month publication values in the reviewed Crossref records. Crossref creation timestamps were not promoted to publication dates.
- The three real Projects have year or year-range periods only, so no launch or completion News was created.
- No laboratory launch or establishment News was created because no authoritative date or source exists.

## Official Admissions Information

- Source: Shanghai University of Electric Power official Admissions Information index
- URL: <https://yjsc.shiep.edu.cn/948/list.htm>
- Scope: university graduate-admissions notices and policies
- Last reviewed: 2026-12-26
- The admissions URL in `config/_default/params.yaml` points to the graduate school’s public notices index. The earlier general information URL led to a sign-in page during the 2026-12-26 review.
- Accuracy boundary: this source describes university admissions. It does not establish an X-Laboratory vacancy, individual supervisor quota, scholarship, funding offer, or admission guarantee.

## 2026-12-26 reader and editor update

The bilingual publication overviews describe the research questions and methods in the 21 published catalog records, including the SSRN preprint. They are editorial summaries based on the original titles and accompanying bibliographic records. Use the DOI or paper link on the corresponding page for the primary publication. The December 2026 insulator paper retains the online-first date and co-authors from its existing entry. Dates for other records keep their original month or year precision.

Faculty affiliation comes from the existing PI and university records. Monograms identify members who have no supplied portrait. Project graphics illustrate the three research areas. The project periods, commissioning organizations, public email, telephone and campus coordinates retain their existing values. The Join Us tabs organize the existing contact guidance without setting new admission conditions.
