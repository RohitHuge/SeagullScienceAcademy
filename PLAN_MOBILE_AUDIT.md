# Plan: Mobile audit of every page

> **Rule:** when a phase is finished, update this file in the same commit:
> tick its boxes, set the phase Status, fill in "Findings / Notes", and add the commit hash.
> Never start the next phase until the previous one is marked ✅.

**Status legend:** ⬜ not started · 🔄 in progress · ✅ done · ⏸ blocked

| Phase | Scope | Status | Commit |
|---|---|---|---|
| 0 | Test setup + audit checklist | ✅ | `e29fde9` |
| 1 | Shared components (Header, Footer, floating UI, modals) | ✅ | `e29fde9` |
| 2 | Home (re-verify after the 2026 work) | ⬜ | – |
| 3 | Courses + Apply modal | ⬜ | – |
| 4 | Mentors + Mentor modal | ⬜ | – |
| 5 | Achievements | ⬜ | – |
| 6 | About | ⬜ | – |
| 7 | Gallery | ⬜ | – |
| 8 | Contact (forms) | ⬜ | – |
| 9 | Login + Admin dashboard pages | ⬜ | – |
| 10 | Final regression, tablet + desktop check, push | ⬜ | – |

Already done before this plan: Home page first pass (hero, courses/why grids, mentor + 2025 swipe rows, CET popup pill, Hall of Fame) — commit `6f9f758`.

---

## Phase 0 – Test setup + checklist
- [x] Dev server on `http://localhost:5199`; Chrome extension connected (`/chrome`).
- [x] Test in a phone-width iframe (390px) since the browser window cannot shrink; also check 360px (small Android), 414px, and 768px (tablet).
- [x] Confirm the checklist below and the severity levels (P1 broken, P2 ugly, P3 polish).

**Per-page checklist (apply to every page)**
1. No horizontal scroll (`scrollWidth <= innerWidth`).
2. First screen (above the fold) looks intentional; headings not oversized.
3. Long lists become 2-col grids or swipe rows; avoid one very long column.
4. Tap targets ≥ 44px; buttons full-width where it helps.
5. Images: correct crop, no layout shift, `loading="lazy"` below the fold.
6. Text readable (≥ 14px body), no truncated or overlapping text.
7. Floating UI (CET pill, anchor dock, chat button) does not hide content or buttons.
8. Forms: correct input types (`tel`, `email`), keyboard does not hide the submit button.
9. Modals fit the viewport, scroll inside, can be closed.
10. No console errors; sensible `<title>`/meta.

- Status / Notes: ✅ Iframe harness verified at 360/390/414/768 (`innerWidth` matches). Tooling in `docs/mobile-audit/` (`scan.js`, `README.md`). Sanity scan of Home: no horizontal scroll at 390; ~40 small tap targets, 0 images missing alt, 72 images, page height ~6659px at 390. At 768 the desktop nav/Apply Now sit beyond the viewport edge (clipped, no scroll) - check in Phase 1/2 (header breakpoint md=768 looks too tight). Tool output truncates at ~1000 chars; slice the scan JSON.

## Phase 1 – Shared components
Files: `Header.jsx`, `Footer.jsx`, `AnchorNavigation.jsx`, `FloatingChatLauncher.jsx`, `ui/ChatbotWidget.jsx`, `CETCrashCoursePopup.jsx`, `ui/Toast.jsx`
- [x] Header: hamburger menu opens/closes, links work, "Apply Now" reachable.
- [x] Footer: columns stack neatly, tap-to-call links.
- [x] Anchor dock: does not cover content/buttons; hide on pages where it is not useful.
- [x] Chat launcher + widget: opens full-screen on phones, input above keyboard.
- [x] CET popup: pill → expanded panel fits 360px and scrolls.
- [x] Toasts do not sit under the header or dock.
- Status / Notes: ✅ Verified at 360/390/414/768 (+1024/1100/1280 header fit) via iframe harness; desktop 1536 checked, no visual change. Header switch moved md→lg (nav gaps tightened below xl). Chat launcher only navigates to /contact (no floating widget); the ChatbotWidget is an inline card on Contact, so "full-screen" not applicable - capped height, 16px input, 44px send button instead. Not fixed (P3): CET pill and dock can still overlap on short desktop windows (pre-existing); Toast not live-tested (no safe trigger), checked by code. `npm run build` passes.

## Phase 2 – Home (re-verify)
- [ ] Re-run the checklist at 360/390/414/768.
- [ ] Contact section on Home: form layout and spacing.
- [ ] Hero first screen on a short phone (360×640).
- Status / Notes:

## Phase 3 – Courses (`Courses.jsx`, `ApplyModal`)
- [ ] Course cards grid, filters/tabs scroll horizontally.
- [ ] Apply modal fits screen; fields, keyboard, submit and success state.
- Status / Notes:

## Phase 4 – Mentors (`Mentors.jsx`, `MentorCard`, `MentorModal`, `FilterTabs`)
- [ ] Filter tabs become a horizontal scroll row.
- [ ] Mentor grid 2-col; modal scrolls and closes.
- Status / Notes:

## Phase 5 – Achievements (`Achievements.jsx`)
- [ ] Hall of Fame 2026 block on this page (already reused).
- [ ] Stats section, 2025 student carousel, testimonials: stack or swipe cleanly.
- [ ] Auto-scrolling carousel is touch-friendly.
- Status / Notes:

## Phase 6 – About (`About.jsx`)
- [ ] Sections stack, timeline/team images, placeholder `randomuser.me` photos reviewed (replace or flag).
- Status / Notes:

## Phase 7 – Gallery (`Gallery.jsx`)
- [ ] Image grid 2-col, category filters scroll, lightbox/preview works with touch.
- Status / Notes:

## Phase 8 – Contact (`Contact.jsx`)
- [ ] Form fields, validation messages, submit button; map/embed does not overflow.
- [ ] Submit sends an enquiry successfully (test the dashboard Worker).
- Status / Notes:

## Phase 9 – Login + Admin (`Login.jsx`, `pages/dashboard/*`, `Admin*` components)
- [ ] Login form fits; no zoom-on-focus (inputs ≥ 16px).
- [ ] Admin sidebar becomes a drawer; tables become cards or scroll horizontally.
- [ ] Enquiries / Applications status updates usable on phone.
- Status / Notes:

## Phase 10 – Final regression and push
- [ ] Re-test all pages at 390px + one tablet + desktop (no desktop regressions).
- [ ] `npm run build` passes; fix lint errors introduced by this work.
- [ ] Update this file, commit, push to `dev`.
- Status / Notes:

---
## Findings log
| # | Page | Issue | Severity | Phase | Fixed in |
|---|---|---|---|---|---|
| 1 | Shared | Header: desktop nav + Apply Now overflow viewport at 768-1023 (md breakpoint too tight) | P1 | 1 | Phase 1 |
| 2 | Shared | Header: mobile menu max-h-96 clips Browse Courses; links 40px, hamburger 40px; logo text tight at 360 | P2 | 1 | Phase 1 |
| 3 | Shared | CET popup at md (768-1023) sat on top of header, hiding hamburger/nav | P1 | 1 | Phase 1 |
| 4 | Shared | CET pill/panel: pill 32px, close button 28px, CTA buttons 41px; panel max-h 85vh could overflow short phones | P2 | 1 | Phase 1 |
| 5 | Shared | CET pill showed above open mobile menu (header z raised) | P3 | 1 | Phase 1 |
| 6 | Shared | Anchor dock: 40px icons, overlapped chat launcher at 360 | P2 | 1 | Phase 1 |
| 7 | Shared | Footer: contact/quick links 20-40px tall; wrapped quick links had uneven left offset (space-x) | P2 | 1 | Phase 1 |
| 8 | Shared | ChatbotWidget: unbounded height on phones, 14px input (iOS zoom), send button 40px | P2 | 1 | Phase 1 |
| 9 | Shared | Toast: fixed top-4 right-4 sat over header/hamburger on mobile, no width cap on narrow screens, 24px close | P2 | 1 | Phase 1 |
