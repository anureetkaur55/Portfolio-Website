# Anureet Kaur, developer portfolio

Static site: HTML, CSS and vanilla JavaScript modules, with no build step. The hero uses a trimmed copy of [three.js](https://threejs.org) (MIT) in `assets/vendor/`; `assets/js/scene.js` is the scene.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000.

## Edit content

| What | Where |
| --- | --- |
| Projects and case studies | `projects/projects.json` |
| All other text | `index.html` |
| Colours, type, spacing | tokens at the top of `assets/css/site.css` |
| Contact address | `assets/js/config.js` |

Original photos and artwork are in `assets/images/`. Resized copies used by the site are in `assets/img/`.

## Contact form

Set `CONTACT_EMAIL` in `assets/js/config.js`. Messages then go through [FormSubmit](https://formsubmit.co). After deploying, send one test message and click the activation link that arrives by email.

## Fonts

Bricolage Grotesque and Instrument Sans (SIL Open Font License), self-hosted in `assets/fonts/`.
