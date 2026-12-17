# Mobile page audit - how to run

Dev server: `npm run dev` (port 5199). Chrome extension connected. The browser window can't shrink
below ~1500px, so audit inside a phone-width iframe (its width drives media queries).

## 1. Harness (navigate a tab to http://localhost:5199/ first, then run in javascript_tool)
```js
document.open(); document.write('<!doctype html><body style="margin:0;background:#222;display:flex;justify-content:center"><iframe id="f" src="http://localhost:5199/PATH" style="width:390px;height:650px;border:0;background:#fff"></iframe></body>'); document.close();
```
Change page: `document.getElementById('f').src='http://localhost:5199/courses'`.
Resize: `f.style.width='360px'` (wait ~500ms, then check `f.contentWindow.innerWidth`).
Screenshots: `computer` action `zoom` on the iframe region (~x 573-963 at 390px wide, y 0-650).

## 2. Widths to test
360 (small Android, use height 640), 390 (main), 414, 768 (tablet). Page height can be 650 or 800.

## 3. Scan
Paste the contents of `scan.js` into `javascript_tool` (run in the OUTER page, it reads `#f`).
It returns a JSON string: overflow, small tap targets (<44px), small text (<14px), image
issues, inputs <16px, page height, fixed/sticky elements. The tool truncates output at ~1000
chars: wrap as `const r=<script>; r.slice(1000,2000)` or read the parts you need.
Notes: `scrollWidth` is compared with `clientWidth` (excludes scrollbar). Elements hidden by an
overflow-clipping ancestor are ignored. Scroll the iframe (`f.contentWindow.scrollTo(0,y)`) to
check fixed UI over content. Then walk the 10-point checklist in `PLAN_MOBILE_AUDIT.md` visually.
Tap-target hits on inline text links are usually P3; judge by context.

## 4. Severity
- P1 broken: horizontal scroll, content cut off/unreachable, overlapping UI blocking actions,
  modal can't be closed/scrolled, console errors, form unusable.
- P2 ugly: oversized headings, long single columns, tiny primary buttons (<44px), text <14px
  in body copy, floating UI covering content, layout shift.
- P3 polish: spacing, minor tap targets, missing lazy/width/height, nice-to-have.

## 5. Logging
Add each finding to the "Findings log" table at the bottom of `PLAN_MOBILE_AUDIT.md`
(`# | Page | Issue | Severity | Phase | Fixed in`). Fix P1 and P2 in the phase; defer P3 if time-boxed.
Do not submit real forms or trigger alert/confirm dialogs during audits.
