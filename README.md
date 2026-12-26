# Ansh Jain, data engineer

Source for my portfolio: **https://anshjain05.github.io/**

Plain HTML, CSS and JavaScript. No framework, no build step and no third-party requests.

## What's here

| Path | Purpose |
|---|---|
| `index.html` | All page content |
| `css/styles.css` | Layout, light and dark colours |
| `js/main.js` | Menu, theme switch, live pipeline, project filters and data flows |
| `js/data/engineeringStories.js` | Case study content, impact numbers and categories |
| `js/stories.js` | Draws the case study cards and detail drawer |
| `assets/` | Font, photo and dashboard images |
| `Ansh_Jain_Resume.pdf` | Resume behind the download buttons |

The pipeline in the header uses made-up rows but real checks: missing ID, duplicate in the batch, then a checksum comparison so only new or changed rows load. Visitors can send their own row.

## Add a case study

Copy one entry in `js/data/engineeringStories.js`, give it a new `id`, and edit the text. The card, filters, counts and detail view update by themselves. Each story has its own link: `/#story-<id>`.

## Run it locally

```
git clone https://github.com/Anshjain05/Anshjain05.github.io.git
cd Anshjain05.github.io
python -m http.server 8000
```

Open http://localhost:8000. Pushing to `main` publishes the site through GitHub Pages.

## Contact

[LinkedIn](https://www.linkedin.com/in/-ansh-jain) · anshjainsdw@gmail.com
