# Plan: Mobile audit of every page

> **Rule:** when a phase is finished, update this file in the same commit:
> tick its boxes, set the phase Status, fill in "Findings / Notes", and add the commit hash.
> Never start the next phase until the previous one is marked ✅.

**Status legend:** ⬜ not started · 🔄 in progress · ✅ done · ⏸ blocked

| Phase | Scope | Status | Commit |
|---|---|---|---|
| 0 | Test setup + audit checklist | ✅ | `e29fde9` |
| 1 | Shared components (Header, Footer, floating UI, modals) | ✅ | `e29fde9` |
| 2 | Home (re-verify after the 2026 work) | ✅ | `ef221d4` |
| 3 | Courses + Apply modal | ✅ | `74226f2` |
| 4 | Mentors + Mentor modal | ✅ | `09fdeae` |
| 5 | Achievements | ✅ | `a1bab62` |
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
- [x] Re-run the checklist at 360/390/414/768.
- [x] Contact section on Home: form layout and spacing.
- [x] Hero first screen on a short phone (360×640).
- Status / Notes: ✅ Verified at 360 (also 360x640), 390, 414, 768 via iframe harness + scan.js; desktop ~1536 spot-checked (mentor arrows unchanged, no overflow). No horizontal scroll at any width; 0 images missing alt; inputs all >=16px; lightbox open/next/close works, body scroll lock released. Fixed: HoF filter chips 38px -> 44px on phones; HoF/mentor/toppers carousel dots got invisible 44px hit areas; lightbox close/prev/next 40->44px and action links 36->44px on phones; why-seagull card titles + course 'Apply Now' 12->14px; mentor/topper meta 11->12px; contact cards p-8 -> p-5 on phones (wider form fields); CTA call buttons 40->44px; Home contact phone numbers now tel: links; mentor/topper carousel arrows were clipped off-screen at 768-1023 (-left-20), now inset below lg. Not fixed (P3): hero 'NEW' pill 32px tall; first HoF banner loads eager below fold (intentional, cache warm); contact website link 22px; phone links 32px; 12px swipe hints/stat labels; CET popup expanded at 768 overlaps the NEW pill (Phase 1 component). `npm run build` passes (remaining eslint errors in Home.jsx are pre-existing unused vars).

## Phase 3 – Courses (`Courses.jsx`, `ApplyModal`)
- [x] Course cards grid, filters/tabs scroll horizontally.
- [x] Apply modal fits screen; fields, keyboard, submit and success state.
- Status / Notes: ✅ Verified at 360 (also 360x640), 390, 414, 768 via iframe harness + scan; desktop ~1536 spot-checked (cards/modal unchanged, no overflow). No horizontal scroll at any width; no filter tabs exist on this page (nothing to scroll); 6 cards kept as 1-col on phones but condensed (page 3576 -> 3098px at 390) since 2-col would be too narrow for titles/chips. Fixed in `Courses.jsx`: ApplyModal was nested in a z-10 stacking context so the sticky header, CET pill and chat launcher drew over it (P1) - now `createPortal` to body at z-[70] (also fixes Home); modal max-h 90dvh + internal scroll, p-5 on phones, 44px close button, Esc closes, body scroll lock (restored on close), sticky submit footer on phones, inputs text-base (16px), error text 14px, email field gained onBlur/required so its validation message actually shows. Types verified: text/tel/email. Backdrop click + Esc + close button verified; form NOT submitted (submit button rendered/enabled); success state checked by code only. Home apply modal verified to open/close. Not fixed (P3): modal success icon is an exclamation glyph; hero/cards from shared Header/CET pill items (12px CET title, nav links 38-42px) belong to Phase 1; phone validation requires digits only (no +/spaces). `npm run build` passes (1 pre-existing react-refresh lint error for exported COURSES).

## Phase 4 – Mentors (`Mentors.jsx`, `MentorCard`, `MentorModal`, `FilterTabs`)
- [x] Filter tabs become a horizontal scroll row.
- [x] Mentor grid 2-col; modal scrolls and closes.
- Status / Notes: ✅ Verified at 360 (also 360x640), 390, 414, 768 via iframe harness + scan; desktop ~1536 spot-checked (3-col grid, centered wrapped filters unchanged). No horizontal scroll at any width; 0 small tap targets / 0 text <14px in main; images all load. Fixed: filter tabs now a single swipe row on phones (snap, hidden scrollbar, bleeds to screen edge, 46px tall; wrap+centered from sm up; tap filter verified); grid 2-col on phones with compact card (p-3, 80px photo, 16px name, 44px View Profile) - page 4387 -> 2413px at 360; hero/section padding and h1 reduced on phones; card images lazy. MentorModal: createPortal to body at z-[70] (was z-50 inside page, so sticky header/CET pill drew over it), 90dvh + internal scroll, 44px close button, p-5 on phones. Esc, backdrop click and close verified, body scroll lock released. Not fixed (P3): chat launcher still floats over the lowest card row (shared); hover scale on cards on touch; qualification text clamped to 2 lines; modal photo header fixed 192px. `npm run build` passes.

## Phase 5 – Achievements (`Achievements.jsx`)
- [x] Hall of Fame 2026 block on this page (already reused).
- [x] Stats section, 2025 student carousel, testimonials: stack or swipe cleanly.
- [x] Auto-scrolling carousel is touch-friendly.
- Status / Notes: ✅ Verified at 360 (also 360x640), 390, 414, 768 via iframe harness + scan; desktop 1500 spot-checked (no overflow, md+ layouts untouched); Home still renders (72 imgs, STUDENT_ACHIEVEMENTS still exported). No horizontal scroll at any width; 0 images missing alt; no console errors. HoF block renders correctly here (Phase 2 fixes); page then continues with its own h1 'Our Achievements' - two big headings back to back, acceptable (P3, not changed). Fixed in `Achievements.jsx`: carousel JS touch handlers (set scrollLeft from touchmove, fought native swipe) removed - native overflow scroll used; auto-scroll now loops at scrollWidth/2 (old loop width ignored card margins), keeps its position after manual swipe/arrows, pauses on touch and resumes 2.5s after touch end, disabled for prefers-reduced-motion; permanent scrollbar under carousel hidden; testimonial arrows 44->48px, dots got 44px hit areas; TestimonialModal: createPortal to body z-[70] (section transform trapped it under header), Esc + body scroll lock, 90dvh scroll, 44px close, p-5 on phones; achievement cards/headings/section padding condensed on phones (page 5475 -> 5098px at 390); card images lazy. Carousel arrows are hidden below sm (swipe only). Not fixed (P3): testimonial/mentor-style images are Cloudinary (no randomuser.me placeholders found on this page); HoF 12px stat labels and its dots (shared HoF/Phase 2); 4 testimonial cards per group still a long column; STUDENT_ACHIEVEMENTS has duplicate people per exam; react-refresh lint error for the data export (pre-existing). `npm run build` passes.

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
| 10 | Home | HoF filter chips 38px tall on phones | P2 | 2 | Phase 2 |
| 11 | Home | Carousel dots (HoF, mentors, toppers) 10-12px tap targets | P2 | 2 | Phase 2 |
| 12 | Home | Lightbox close/prev/next 40px, action links 36px on phones | P2 | 2 | Phase 2 |
| 13 | Home | Card titles 12px (why-seagull, Apply Now), mentor/topper meta 11px | P2 | 2 | Phase 2 |
| 14 | Home | Contact section cards p-8 squeeze form fields at 360; CTA call buttons 40px; phones not tappable | P2 | 2 | Phase 2 |
| 15 | Home | Mentor/topper carousel arrows clipped off-screen at 768-1023 (-left-20) | P2 | 2 | Phase 2 |
| 16 | Home | NEW pill 32px, website link 22px, phone links 32px, 12px hints, first HoF banner eager | P3 | 2 | not fixed |
| 17 | Courses | ApplyModal rendered inside z-10 section: header, CET pill, chat launcher covered it (also on Home) | P1 | 3 | Phase 3 |
| 18 | Courses | Modal: no max-height (overflowed short phones), close 24px, no Esc/scroll lock, 14px error text, submit could scroll off | P2 | 3 | Phase 3 |
| 19 | Courses | Email field had no onBlur/required so its error never showed | P2 | 3 | Phase 3 |
| 20 | Courses | Cards: 540px tall on phones (long single column), hero py-20/mb-20 too airy | P2 | 3 | Phase 3 |
| 21 | Courses | Modal success icon is an exclamation mark; phone regex rejects +/spaces; success/error state of failed API shows nothing | P3 | 3 | not fixed |
| 22 | Mentors | MentorModal nested under page stacking (z-50): header/CET pill covered it; 36px close button; no dvh cap | P1 | 4 | Phase 4 |
| 23 | Mentors | Filter tabs wrapped to 3 rows on phones; grid 1 column (4387px page); hero py-20/text-4xl too large; View Profile 40px | P2 | 4 | Phase 4 |
| 24 | Mentors | Chat launcher overlaps last card row; card hover-scale on touch; fixed-height modal header | P3 | 4 | not fixed |
| 25 | Achievements | Carousel: touchmove handler set scrollLeft manually (fights native swipe), loop width ignored margins, no reduced-motion handling, visible scrollbar | P2 | 5 | Phase 5 |
| 26 | Achievements | TestimonialModal inside transformed section: header/CET pill covered it; 24px close, no Esc/scroll lock/dvh cap | P1 | 5 | Phase 5 |
| 27 | Achievements | Testimonial dots 12px, arrows 44px; 4 achievement cards p-6/text-2xl made a 1685px column; hero/section py-16 | P2 | 5 | Phase 5 |
| 28 | Achievements | Back-to-back large headings (Hall of Fame + Our Achievements); 4 testimonials stacked per group; HoF 12px labels | P3 | 5 | not fixed |
