# Mechanics exam kit

A study web app for KTU Engineering Mechanics (EST100, S1/S2, 2019 scheme).

- **Plan:** study plans from 3 hours to 1 week, for a safe pass, 75+ or 90+
- **Learn:** five modules, 40 topics, a formula sheet and exam notes in simple English
- **Practice:** past paper questions with full steps, the reason for each step and a golden tip
- **Test:** MCQ tests and timed exams, by module or mixed
- **Papers:** past papers with answers, and one predicted mock paper

It works on phones and computers, in light and dark mode. Progress is saved in the browser.

The answers are not official KTU answers, and the mock paper is only a prediction.

## Open it

Open `index.html` in a browser. The whole app is in that one file.

## Change it

You need Node.js 22 or newer. There is nothing to install.

    node build/build.mjs           # makes index.html from src
    node build/check-content.mjs   # checks the notes, questions and plans
    node build/check-bank.mjs      # checks that every paper adds up
    node build/check-long.mjs      # checks the long answers

| Folder | What is in it |
| --- | --- |
| `src/content` | notes, questions, answers, MCQs, plans and video links |
| `src` | the app, its styles and its diagrams |
| `build` | the build and check scripts |

Do not edit `index.html` by hand. The next build replaces it.

## Put it online

On Vercel, import this repository and choose "Other" as the framework. Leave the build command empty.

## Credits

Sources for the notes and papers are linked inside the app. It also uses GSAP, Temml, and the Inter and STIX Two Math fonts, each under its own licence.
