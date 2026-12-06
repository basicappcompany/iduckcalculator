# Why iDuck traffic went to zero, and what to do (analysis of 6 Dec 2026)

**Limits of this analysis.** Search Console cannot be read from here (the Chrome tool times out on it), so no query, page or date data was seen. The evidence is the repos' own notes (AUDIT.md, SEARCH-CHECKLIST.md, TODO.md, memory of the 5 Dec exports) and a live check of all four sites on 6 Dec. Causes below are ranked by likelihood. They are hypotheses, not proof. Nobody outside Google can prove a cause. Re-measure with fresh exports.

## What the evidence says
- iduckimg: 12 clicks and about 12,800 impressions in 3 months; impressions peaked at 1,917 on 18 Nov and fell to about 1 a day by 25 Nov. About 70% of impressions came from machine-translated pages. The site was 2 weeks old.
- iduckpdf: 0 impressions on 14 Nov (data from 7 to 10 Nov only); some impressions after 25 Nov, when the other sites disappeared; zero again now.
- iduckcalculator: pages stayed indexed but stopped being shown (demotion). All 68 "Google chose different canonical" pages were /en-gb/ copies of US pages.
- No manual action on any site (owner checked 5 Dec). So it is algorithmic: the November 2026 core update and/or new-site behaviour.
- Live check 6 Dec: every site returns 200 with `index,follow`, a self canonical, no `X-Robots-Tag`, and identical HTML for a browser and Googlebot (no cloaking). Translations and en-GB are `noindex,follow` and out of the sitemaps. Sitemaps: calculator 266 URLs, pdf 133, img 138, convert 189. No `pushState`, `popstate` or `beforeunload` back-button tricks and no meta keywords in any live site code. So the technical side is not the cause.

## Likely causes, ranked
1. **Brand-new domains with no authority.** All four are 3 to 5 weeks old, have almost no external links (checklist item A9), no brand searches and no history. Google often shows a new site briefly while it tests it, then pulls it back until it earns trust. A burst to 1,900 impressions a day with 12 clicks in total and a sudden stop matches this. iduckpdf's late bump and fall fits the same test-then-withdraw pattern.
2. **A large templated launch all at once.** About 1,600 pages on the calculator site, plus about 130 to 190 per other site, each in up to 11 languages, appeared within weeks. Google's quality systems (now part of core ranking) and the scaled content abuse policy treat mass, templated pages on a young domain with suspicion even without a manual action. The conversion pages ("kg to lbs", "mov to mp4"), the exam photo pages and the 124 extra calculators are the pattern that gets judged as one batch.
3. **Unreviewed machine translation.** About 1,100 pages per site in nine languages, never read by a native speaker, were the largest share of impressions (70% on iduckimg). Thin or low-quality translations lower how Google rates the whole site. en-GB was a duplicate of en-US with British spelling. This is already stopped (noindex since 5 Dec), but the harm to the domain's quality score can last weeks.
4. **Changing signals during recrawl.** Noindex went on and off translations (PR #55 on 14 Nov, then the 5 Dec change), sitemaps and hreflang changed, and the pdf sitemap still shows one identical lastmod (2026-11-29) on all 133 URLs. Google gives lastmod little weight when it is the same everywhere. Expect a few weeks of unsettled results after each change.
5. **Competition.** PDF, image and unit tools and calculators are dominated by established sites with millions of links. A new site with no links cannot beat them on head terms. Only specific long-tail pages can win early.
6. **Thin trust signals.** Money and health pages are covered by sources and review dates (good), but there is no named person or company with a track record on the pages, no external mentions, no reviews.
7. **Cross-site footer links** between four same-owner sites with the same template can look like a link network if they are large and sitewide. Low risk; verify and keep them to one brand link.

## Possible violations to flag (none confirmed; checked code and live pages)
- **Doorway or scaled content risk:** many near-identical templated pages (extra calculators, X-to-Y converters, exam photo-size pages). Each needs its own useful content: worked example, reference table, FAQs. Calculator extras have those, plus 7 guides since today.
- **Unreviewed machine-translated pages:** live for visitors but now noindex. Keep them noindex until a native speaker has read them.
- **Structured data (FAQPage) must match visible FAQs:** the calculator site writes FAQPage JSON-LD; confirm on every page that each question is visible text. Not yet verified on all 4 sites.
- **`keywords` fields in the calculator data** are used for search matching only; confirm they never render (not found in a meta tag).
- **Duplicate and near-duplicate content:** en-GB (noindex now), the same article text across sister sites would be a problem: check guides are not copied between sites.
- **Footer cross-links** between the four sites (see 7).
Nothing found: cloaking, sneaky redirects, hidden text, meta keywords, back-button hijacking, intrusive popups, blocked resources, soft 404s on the home pages.

## Action items
### This week (owner)
1. Export from Search Console for each site, Performance by Page and by Query (last 3 months) and the Pages report with the reasons. Put them in Downloads and ask me to read them. This turns the hypotheses above into facts.
2. Check Manual actions and Security issues for each of the 4 domains (and leaflock-pdf if it has a domain). Request indexing only for the top 5 English URLs per site, not everything.
3. Bing Webmaster Tools: resubmit the sitemaps (Bing and DuckDuckGo send traffic that Google does not).
4. Resubmit the 4 English-only sitemaps in Search Console.

### Next 2 to 4 weeks (code, I can do)
5. Quality over count: pick the best 30 to 50 pages per site (highest search demand, strongest content) and make each excellent: original examples, a diagram or table, clear answer first, FAQs from real questions. Do not add more templated pages until these earn impressions.
6. Merge or noindex weak pages: pages that answer the same question as another (for example reverse conversions that share one tool) should canonical to one page or be dropped.
7. Real lastmod: write each page's actual last change date in the sitemap (pdf sitemap has one date on all pages).
8. E-E-A-T: an About page with the company name, who builds it, a contact address, and how the tools are tested; a named author or reviewer on tax, finance and health guides; a corrections and sources policy. Keep the "last reviewed" dates.
9. Core Web Vitals: run PageSpeed Insights on the home page and the top tool of each site (LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less). The iduckpdf home page is a 198 KB Expo web build: check its JavaScript weight.
10. Internal links: every page reachable in 3 clicks, each tool linked from its guide and related pages with descriptive anchor text.
11. Structured data audit across all sites against visible content, and validate in the Rich Results Test.
12. Guides that answer real questions people search (how to, vs, for-exam, errors) with the tool embedded. English-only guides for the 124 extra calculators started today (7 done).

### Links, brand and traffic outside Google (owner and me)
13. Earn real links, not buy them: Product Hunt launch for each tool (the Product Hunt tools are connected), Hacker News "Show HN" for the privacy-first browser-only angle, Reddit and Indian student communities (exam photo sizes, CGPA, EMI), Stack Overflow style answers with a link where it helps, free tool directories (AlternativeTo, SaaSHub, Futurepedia), and outreach to blogs that list PDF, image and calculator tools. Do not use link exchanges or paid links.
14. YouTube and short videos: "how to compress a PDF to 100 KB for a form", exam photo sizes, EMI explained. Link in the description.
15. Brand searches: a consistent name (iDuck), a presence on social profiles and GitHub, so people search "iduckpdf". Brand searches are a trust signal.
16. Email or WhatsApp-shareable results (share a calculation) and a "save/bookmark" prompt, to turn first visits into return visits (direct traffic does not depend on Google).
17. Bing, DuckDuckGo, Brave and AI answer engines: robots.txt already welcomes their crawlers; add `llms.txt` (calculator has it) to the other sites.

### Revenue (after there is traffic; do not rush)
18. Do not add ads or affiliate links to thin pages: that adds a spam risk (thin affiliation) and ad approval needs real content. Revisit at about 1,000 visits a day.
19. Options in order: (a) display ads (AdSense or a privacy-friendly network) on guides and calculators once the site is approved; (b) honest affiliate links on guides where a product really fits (loan comparison, tax software, scanners), marked `rel="sponsored"`; (c) a paid plan for heavy users (larger files, batch, no limits) with Dodo Payments as the merchant of record, which is already connected; (d) API or embeddable calculators for other sites (with a visible link back); (e) sponsorship of specific category pages.
20. Track per site: impressions, clicks, average position, indexed pages (Search Console), plus a privacy-friendly analytics tool, weekly. Set a target: 100 English impressions a day by the end of December, 1,000 by end of January, from specific pages that rank, not the whole site.

### Do not do
- Do not add more languages or re-index translations until a native speaker has reviewed them.
- Do not bulk-generate pages or rewrite text with AI in bulk to cover more keywords.
- Do not buy links, run link swaps, or use "SEO" services that promise rankings.
- Do not change titles or canonicals again every few days: give each change 2 to 4 weeks.

## Update 2026-12-06: phased release (decided by the owner: remove nothing, release in cohorts)
Built in `src/lib/waves.ts`. Wave 1 is live in the index now (all original pages, the country tax pages, the guides, plus 14 strong extra calculators and 4 guides). Waves 2 to 5 (104 extra calculators and 3 guides) stay live for visitors but are `noindex,follow` and out of the sitemap until released. Suggested order and gates: release wave 2 (electric conversions) two weeks after this change if wave 1 pages are indexed and show impressions; then 3, 4 and 5 at least two weeks apart. Before each release, give the wave's pages the improvements from action item 5 (original examples, reference table, FAQ review) and re-run `pnpm seo:check`.

## Search Console coverage and impressions, read 2026-12-06 (exports of 5 Dec, data to 30 Nov)
Only the Coverage exports were provided (indexed counts, reasons, daily impressions). There are no query, page, click, position or country data yet.

| Site | Impressions ramp | Peak | Cliff | Indexed, last day (peak) | Main "not indexed" reasons |
|---|---|---|---|---|---|
| iduckcalculator | from 14 Nov | 5,809 on 22 Nov | 23 Nov 3,371, 24 Nov 606, 25 Nov 3 | 1,229 (1,229) | Discovered not indexed 407, alternate canonical 589, duplicate canonical 68 (all en-GB), redirect 22 |
| iduckconvert | from 14 Nov | 2,997 on 17 Nov | 21 Nov 1,231, 22 Nov 5 | 570 (981 on 14 Nov) | Crawled not indexed 701, discovered not indexed 359, alternate canonical 193 |
| iduckimg | from 13 Nov | 1,917 on 18 Nov | 23 Nov 718, 24 Nov 139, 25 Nov 4 | 685 (808) | noindex 545 (the translations), redirect 5 |
| iduckpdf | none until 22 Nov | 3,726 on 25 Nov | 25 Nov 3,726, 26 Nov 9 | 76 (489 on 17 Nov) | Crawled not indexed 691, discovered not indexed 471, duplicate canonical 35, noindex 50 |
| leaflockpdf.com | never | 0 | none | 0 of 790 known | Discovered not indexed 156 |
| opuscalculator.com | not exported | | | | one 404: Cloudflare's `/cdn-cgi/l/email-protection` |

### What this proves and what it does not
1. **All four iDuck sites fell off a cliff within five days of each other (21 to 26 Nov), from thousands of impressions to 0 to 10 a day.** This is not four separate quality problems. It is one event that hit the whole family: either the November core update acting on all of them at once, or Google treating the four same-owner, same-template, cross-linked, same-age domains as one site group.
2. **iduckpdf rose until 25 Nov and then fell off a cliff the next day (3,726 to 9).** A site that was still gaining and then lost everything in one day was not "slowly judged on quality"; it was caught by the same event. Its first impressions came only on 22 Nov, so it was also the newest.
3. **The translation `noindex` did not cause the fall.** iduckimg's noindex dates from 14 Nov, when its impressions were rising; the fall came 9 days later on all four sites; the calculator's noindex came on 5 Dec, after the fall. The earlier note that "the cause is the noindex on nine languages" (SEARCH-CHECKLIST.md) is wrong. Translated pages were most of the impressions, so removing them lowered the total, but the cliff on the English pages came from elsewhere.
4. **Google also removed pages from the index, not only from results.** iduckconvert went from 981 indexed to 570 and iduckpdf from 489 to 76. On those two sites Google "crawled, currently not indexed" 701 and 691 pages: it fetched them and judged them not worth keeping. That is a page-quality verdict, the strongest signal in the files. The calculator site kept 1,229 indexed pages that it no longer shows (demotion rather than removal).
5. **The early impressions never turned into clicks.** 12 clicks on iduckimg in three months. The impressions were test exposure at deep positions on rarely searched queries, mostly on translated pages. A real ranking would have shown clicks.
6. **Dates line up:** calculator, convert and img all started getting impressions on 13 to 14 Nov (the day sitemaps and indexing requests were made), peaked and fell together. This looks like a "new site test window" that Google closed for all of them at once.

### What I cannot tell yet (needs Performance exports)
Which queries and pages had the impressions, the positions, and whether the English pages ever ranked. Without them I cannot say whether the content was wrong or the sites were simply untrusted. Export for each site, last 3 months: Performance, tabs Queries, Pages, Countries and Devices (the Export button, "Download Excel").

### New action items from this data
- **A1. Break the "one network" signal.** Check the footer, header and "Also try" links between the four sites (`alsoTry` in AppShell and its equivalents). Keep at most one small brand link, no sitewide links on every page, and mark them `rel="noopener"` as now. Do not interlink at scale until each site has its own independent links. Hypothesis, not proven, but it costs nothing.
- **A2. Raise the quality of "crawled, currently not indexed" pages first** (iduckconvert 701, iduckpdf 691): these are the pages Google read and refused. Find which ones (Pages report, reason "Crawled - currently not indexed", export the URL list), look for what they share (thin, duplicate of siblings, translated), and fix or merge. Give the list to me.
- **A3. leaflockpdf.com: 790 known pages and none indexed; 156 "discovered, not indexed".** Check what the 790 URLs are (translations? app routes?), that the app pages are not meant for search, and that the sitemap lists only real public pages.
- **A4. opuscalculator.com: add `Disallow: /cdn-cgi/` to robots.txt** (as done for the calculator) so Cloudflare's email-protection link stops showing as a 404.
- **A5. iduckcalculator redirects (22) and alternate-canonical pages (589)** are mostly the translated and en-GB pages: expected. The 407 "discovered, not indexed" are the pages Google has not got round to crawling: strong internal links and a smaller, better set help (this is what the waves do).
- **A6. Do not request indexing in bulk or resubmit often.** Wait 2 to 4 weeks, then compare with new exports. Expect recovery, if it comes, in weeks, and mainly after a core update ends or the next one runs.
