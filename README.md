# Gapday

A 28-day cash timing lab for students. Open index.html locally. No dependencies, external data, tracking, storage or sign-in. All example amounts are fictional whole rupees. Change any amount or date and use the ledger to check the chart. A CSV is saved only when you export it.

The model applies that day's stipend before rent, a one-off course fee and daily spending. It tracks end-of-day cash, including unmet costs as negative balances. The gap is the smallest extra opening balance needed to keep each day nonnegative. It searches later rent dates through day 28 and shows the earliest feasible date. This is a hypothetical comparison. A landlord must agree to any change. No interest, borrowing, late penalties or intraday settlement model. No financial advice.

Try the five-day delay. A ₹3,760 closing balance hides a ₹1,160 gap on day 12. Shift rent to day 13 to compare. The original schedule in each chart uses the displayed rent date and no stipend delay.

Run node --test test.js with Node 22. Run python -B browser.py from this folder with Playwright, Chrome and a writable temporary directory for three offline viewport checks and six screenshots.

Built during Global FinTech Innovation Challenge 2026 with substantial AI assistance for concept development, code, tests, writing and demo production. Synthetic narration. No reused project or third-party financial data. Browser and test tooling are separate from the app.

Browser checks use temporary screenshots. The public demo uses only index.html, style.css, engine.js and app.js. No build step is needed.
