# Grace Hopper and Margaret Hamilton: interactive website

Here where you will find the interactive website about two pioneers of computing: **Grace Hopper**, who worked to make programming more human, and **Margaret Hamilton** code source.

This product was realized for the **Project Management (GP/ Gestion de Projet) module, 2026-2027**, of a group of student that studies at the University of Science and Technology Houari Boumediene. studying this module by the professor: **L. Mahdaoui**. 

- **Live website:** https://interactive-website-for-pm-project.netlify.app
- **Live report file:**  https://www.overleaf.com/project/6b04085724dce76550920793/share#aa863fa182ae395c19c0098f397de019613318e92269c543

## What the website offers

| Page | File | What you can do |
|---|---|---|
| Home | `index.html` | Choose between Grace Hopper, Margaret Hamilton and the comparison page |
| Grace Hopper | `grace-hopper.html` | Read a short biography, follow an interactive timeline, learn the basics of COBOL (program structure, variables, output and calculations), run example programs (`HELLO.COB`, `HOPPER.COB`), see where COBOL is used today, and try a small COBOL library-management demo (search titles, add a book, borrow or return copies) |
| Margaret Hamilton | `margaret-hamilton.html` | Read a short biography, follow a timeline of key milestones, and understand fault-tolerant software: the Apollo Guidance Computer, the priority-based executive, restart protection and priority displays |
| Comparison | `comparison.html` | See the two pioneers side by side: roles, projects, contributions, impact, similarities and differences |
| Moon Lander Lab | `game.html` | Play a small Moon landing simulation, switch between **COBOL** and **AGC Assembly** listings, choose a difficulty (Easy, Normal, Hard) and watch a simulated **1202 alarm** drop low-priority work while landing-critical tasks continue |

## Educational disclaimers

- The COBOL and AGC Assembly listings are **simplified teaching examples**, not Apollo flight software.
- The COBOL example buttons and the library demo **simulate** the program's behaviour in JavaScript. They do not compile real COBOL.
- The Moon Lander Lab is **not an AGC emulator**. The dropped angle display during the 1202 alarm is only a teaching analogy for priority scheduling.

## Project structure

```text
.
├── index.html               Home page
├── grace-hopper.html        Grace Hopper page
├── margaret-hamilton.html   Margaret Hamilton page
├── comparison.html          Side-by-side comparison
├── game.html                Moon Lander Lab
├── README.md
└── assets/                  Stylesheets, JavaScript, images and the USTHB logo
```

## Tools ad technologies

- HTML5, CSS3 and JavaScript, delivered as static files
- Some state (for example the best score in the game) may be kept in your browser's local storage

## Deploy with GitHub Pages

- The files are pushed to the `main` branch.

## Credits

**Team**

| Name |
|---|
| Ammi Said Hadjer |
| Azzedine Safaa |
| Bensalma Feriel Imene |
| Daghor Sarra |

**Images**

| File | Source and license |
|---|---|
| `assets/hamilton-portrait-*.jpg` | Source: https://inahof.org/members/2023-class/margaret-hamilton/|
| `assets/hamilton-apollo-*.jpg` | Source: https://news.mit.edu/2026/margaret-hamilton-computing-pioneer-dies-1007 |
| `assets/hamilton-code-*.jpg` | source: https://www.ledevoir.com/actualites/science/1015544/informaticienne-margaret-hamilton-mere-systeme-programme-apollo-est-morte |
| Grace Hopper and UNIVAC photo |https://www.myscience.ch/fr/news/wire/grace_hopper_mathematicienne_et_pionniere_de_l_informatique-2024-hes-so|
| `assets/usthb-*.svg` | USTHB logo |

**Content.** The historical content was written for a university assignment, and everything in was checked.
