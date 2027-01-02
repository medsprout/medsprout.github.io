# الباطنية وعلم النفس

Medicine and psychology revision site for third-year medical students (Al-Ameed University). Arabic interface, English medical terms. Everything comes from the course lectures; each heading and question gives its slide number.

- 20 lectures (12 Psychology, 8 Internal medicine including Pulmonary and Al-Zubaidi) in 76 short parts, 13 drawings where a picture explains more than a table
- 483 questions, all single best answer, each with its own list of options and a reason for every wrong option
- 342 cards scheduled with FSRS: four answers, swipe right for known and left for forgotten, undo; the table of all cards has its own tab
- Search in lessons, questions and cards with Fuse.js: Arabic or English, British or American spelling, small typing mistakes; the match is marked
- A one-page summary of each lecture
- Made for iPad first: on its side the explanation or the map of questions stands beside the question; also phone, Split View and desktop
- "Review today": a question comes back after 1, 3, 7, 14 and 30 days, a card on the day FSRS gives it; the steps get shorter near the exam date
- Mock exams: 60 questions in 2 hours or 30 in 1 hour, from everything, Medicine only or Psychology only
- Study mode (explanation after each answer) and exam mode (clock, results at the end, weakest lectures first)
- Patient with Chest Problems follows the slides marked by the lecturer: deleted slides are closed and have no questions or cards (`$`, `%off` and `%dr` lines in src/m06.txt)
- Every slide reference opens its explanation in a sheet; the weakest slides have their own list; each lecture shows what is new, being learned and mastered
- Mistake log, saved questions, progress copy in a file, light and dark mode, works offline first (sw.js, its file list is written by tools/build.py)

No framework and no server. Progress is stored in the browser only (`localStorage`, keys `medStudy.*`).

## Edit the content

Lessons and questions are plain text in `src/`. After a change:

    python3 tools/build.py

The script checks the questions (five options, one answer, slide inside the part, no two questions with nearly the same options) and writes `data/*.js`. Drawings are in `js/art*.js`, the app in `js/app.js`, styles in `src/app.css`. `css/app.css` is made from it (plain colours instead of `light-dark()`, for iPads older than iPadOS 17.5), so do not edit that one. Run it after any change to css or js too: it marks their addresses in `index.html`, so visitors get the update at once. After changing the list of files, raise the version in `sw.js`.

"Report a mistake" appears under each explanation once `REPORT` in `js/app.js` holds a link, for example `https://t.me/NAME`.

## Run it

    python3 -m http.server

Fonts: IBM Plex Sans and IBM Plex Sans Arabic, SIL Open Font License 1.1. Libraries, kept in `js/`: ts-fsrs 5.4.2 (MIT) and Fuse.js 7.5.0 (Apache 2.0).
