# Bill's portfolio site

A Quarto website, built in R. The finished site lives in the `docs/` folder, which GitHub Pages serves.

## Open it

1. Unzip this folder somewhere easy, like `BZAN 6351/bill-portfolio`.
2. In RStudio: File > New Project > Existing Directory, and pick this folder.
3. In the Terminal tab, run `quarto preview`. The site opens in your browser and reloads when you save a file.

## Where things live

| To change | Edit |
|---|---|
| Home page | `index.qmd` |
| About Me | `about.qmd` |
| Resume | `resume.qmd` |
| Projects | `projects/*.qmd` (one file per case study) |
| Now (home page list) | `index.qmd`, in the `#now` section |
| 60-second brief (recruiter path) | `brief.qmd` |
| Model against simple guess strip | `projects/index.qmd` (numbers come from each case study; update a row if its page changes) |
| Share card (LinkedIn preview) | `assets/img/share-card.png`, set in `_quarto.yml` |
| Game | `play.qmd` and `assets/js/game.js` |
| Live well view (home) | `assets/js/drillview.js` |
| Music engine | `assets/js/field.js` (tracks, chords, tempo at the top) |
| Record player | `assets/js/site.js` (the corner player) and `radio/index.html` (the pop-out) |
| Journey map (home) | `assets/js/journeymap.js` (the route and the small plane) |
| Mini Bill, the guide (every page) | `assets/js/minime.js` (home page lines are in `STOPS`, other pages in `pageLine`, the song in `TUNE` and `WORDS`, the game console under "The driller's seat") |
| Resume download | `assets/resume/Duc_Le_Resume.pdf` (the public copy: no phone, no email, no Oliden figures) |
| Career log (resume) | `assets/js/careerlog.js` |
| Colors | `styles/light.scss` and `styles/dark.scss` |
| Layout and look | `styles/site.css` |
| Menu and footer | `_quarto.yml` |

## To-do list for Bill

- **B-side songs:** the YouTube video ids are in two places, `PICKS` in `assets/js/site.js` and `youtubeVideos` in `radio/index.html`. Keep them the same.
- **Music:** the A-side plays the tracks listed in `assets/audio/playlist.js`. Put the mp3 files in `assets/audio/` and add one line per track there. While the list is empty, the site plays its built-in music. Music starts at 38% volume from the entrance choice on the home page, or on the visitor's first click elsewhere. Pausing lasts for that visit only.
- **Personal page and Notes:** both are marked `draft: true`, so they are left out of the site and the menu. When one is ready, delete that line and add it back to the menu in `_quarto.yml`.
- **Projects:** each project page links to `github.com/ducle26/<repo>`: rig-count-forecast, late-delivery-risk, tx-midterm-turnout, melbourne-housing.
- **Rig count data:** to refresh, download the latest EIA file and replace `projects/data/NG_ENR_DRILL_S1_M.xls`, then render.

## Later list

- **Vietnamese version:** removed for now. Brainstorm the voice and wording first so it reads naturally to a native speaker, then add it back.
- **Game leaderboard:** shared scores need a small free database (Firebase was the plan). Scores are saved per device for now.
- **Live rig on every page:** a small version to replace the depth ruler.

## Adding R to a project page

Project pages are R Markdown in all but name (`.qmd`). Add a chunk like this and Quarto runs it when you render:

```{r}
library(tidyverse)
```

## Publish on GitHub Pages

1. The repo is `ducle26/bill-portfolio`, served at https://ducle26.github.io/bill-portfolio/.
2. In the repo: Settings > Pages > Deploy from a branch > `main` / `docs`.
3. After any change: run `quarto render`, then commit and push with GitHub Desktop.
