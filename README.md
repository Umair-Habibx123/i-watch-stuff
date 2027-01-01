# I Watch Stuff

**A scrapbook of everything I've watched: a top 10, lists for every mood, and all of it searchable.**

[![Deploy](https://github.com/Umair-Habibx123/i-watch-stuff/actions/workflows/pages.yml/badge.svg)](https://github.com/Umair-Habibx123/i-watch-stuff/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**[▶️ See it live](https://umair-habibx123.github.io/i-watch-stuff/)**

![The cover: I Watch Stuff in cut-out paper letters above two halftone eyes, one of them crying](docs/screenshots/home.jpg)

| Top 10 | Pick a mood |
| --- | --- |
| ![Top 10 posters taped to a black wall, each with its own drawing](docs/screenshots/top-10.jpg) | ![A scrapbook page listing the titles in one mood](docs/screenshots/lists.jpg) |
| **Everything** | **On a phone** |
| ![Every title in three columns, with search and filters](docs/screenshots/everything.jpg) | <img src="docs/screenshots/phone.jpg" width="220" alt="The cover on a phone"> |

## What's on it

- **Top 10, No Debate:** ten posters, each drawn from scratch in SVG
- **Pick a mood:** lists like *Wait, What Just Happened?* and *Great, Never Again*
- **Everything:** every title, with search, filters for kind, genre and decade, and sorting
- **Up next** and a log of what I finish this year

The cover is drawn from the text art in my IMDb bio: the block letters become paper cut-outs and the eyes become ink dots.

## Run it

Download the code and open `index.html`. It's plain HTML, CSS and JavaScript, with nothing to install.

## Update it from IMDb

You need [Node.js](https://nodejs.org) for this.

1. On IMDb, open your Watchlist, choose **Export**, and download the CSV file when it's ready.
2. Do the same for any list you changed. Lists you didn't change can be left out.
3. Put the files in the `imdb-exports` folder. If it isn't there, run step 4 once to create it.
4. Double-click `update.bat`, or run `node update.mjs`. It tells you what changed.
5. Refresh the page to check it.
6. Commit and push. The live site updates by itself.

The update works out which list each file is from its contents. If it skips one, rename the file to the list's name. The first time you export Watched in 2027, name the file `Watched in 2027.csv`.

Everything in your Watchlist counts as watched unless it's in Up Next.

**Your own ratings stay private.** IMDb puts them in the export files, so the update never reads them and Git ignores the whole folder.

**To undo an update:** delete `watching.js` and rename `watching.backup.js` to `watching.js`.

## Change something by hand

- **List names and descriptions:** edit `lists` in `watching.js`. Updates keep them.
- **Top 10 drawings:** these are in `ART` in `app.js`, by IMDb number. A title without one gets a sunburst poster.

## Project structure

```
i-watch-stuff/
├── index.html      the page
├── style.css       the look
├── app.js          draws the cover, posters, lists and filters
├── watching.js     every title and list
├── update.mjs      rebuilds watching.js from IMDb exports
├── update.bat      runs update.mjs on Windows
└── docs/           screenshots and the link preview image
```

## License

The code is [MIT](LICENSE) © 2027 [Umair Habib](https://github.com/Umair-Habibx123). Movie and show names and IMDb ratings aren't covered by it.

*This is a personal page and isn't connected to IMDb.*
