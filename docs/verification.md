# NewsLens verification
Production URL: https://newslens-eta.vercel.app/
Latest deployment: dpl_GCbVFdS2Kws8ga6A9xWPJ2aXikub — READY, production.
Checked production HTTP frontend and backend 200; SQLite catalog returned 9 demo articles and 4 references. Live RSS route returned HTTP 200 with BBC headlines and links. RSS source availability varies.

Local automated suite: 9/9 tests passed. JS syntax check passed.
Live browser: observed dashboard, supported NASA assertion and contradicted Louvre assertion; generated synthetic PNG test, rendered an actual computed recompression map (mean 1.87/255, 1.13% high difference; inconclusive), reloaded history and observed saved verification. Captured actual dashboard screenshots from the first production revision; subsequent revision narrowed claim patterns, added RSS and SQLite-backed catalog load.
Local Playwright automated browser runner was blocked by missing browser binary. Mobile viewport, full E2E regression, and broad security audit are not verified. A tiny synthetic sentiment evaluation (6 test cases, accuracy and macro-F1 1.00) is included, and is not evidence of production accuracy.
No Supabase, paid APIs, or external database provisioned. Vercel team was on Hobby.
GitHub repository creation was initially blocked. After the owner created the public repository, all 28 project files were published to main and verified in commit 7d752230a8dffa01bb1a9602268db4c857fca8c4. Repository: https://github.com/Codewizard1312/NewsLens.
