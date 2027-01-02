# Samandari - Personal Portfolio

Static multi-page portfolio (GitHub-style layout) for **Jules Cesar Junior Ndayisenga**: overview, projects, resume, services, contact, and case-study / detail pages. **English and French** copy lives in `assets/js/i18n.js` and is applied site-wide.

## Features

- **Responsive layout** - Bootstrap 5 grid; projects page hides the profile sidebar on small viewports.
- **i18n** - Language toggle (`EN` / `FR`) with shared translation keys.
- **Overview** - First screen with a heartbeat line that becomes the curve of public commits (`assets/js/home-page.js`, data from `repo-activity.js`), typed role, `developer.json`, pinned projects, GitHub activity block (`assets/js/impact.js`) and testimonials; styles in `assets/css/modules/23-home-page.css`.
- **Projects** - GitHub-style repository list: search, type / language / sort menus, topics, stars and one-year commit curves (`assets/js/projects-list.js`, `assets/css/modules/21-projects-list.css`). The side column filters by status (`data-status` on each row) and language (`25-projects-side.css`). Stars and last push come live from GitHub; curves and saved star counts come from `assets/js/repo-activity.js`, rebuilt with `node tools/update-repo-activity.js`.
- **Resume** - Career drawn as a git history (care, software, AI branches) in `assets/css/modules/20-resume-page.css`; tabs filter the steps by type and redraw the branches between the steps left (`assets/js/resume-page.js`), CVs, certificates and diplomas open in the media viewer. The branches draw themselves on scroll (`30-resume-graph.css`).
- **Services** - Pick a service (`contact.html?service=ai|core|mobile` opens the form already prepared), see the real projects behind it, then skills, vision and essays (`services-page.js`, `05-services-page.css`, `27-services-picker.css`). The steps of a service are animated cubes (`29-services-flow.css`).
- **Header** - One row on every page except the clone; under 992px the pages, theme and language open as a full-screen menu (`28-site-header.css`, `main.js`).
- **Essays** - `portfolio/thinking/*.html`: both languages are in the page and `24-essay.css` shows the one of `<html lang>`; `assets/js/essay-page.js` sets the tab title.
- **AI clone** - `ai.html`, a chat with several conversations kept in the browser (`clone-store.js`), example conversations (`i18n-clone.js`), a "/" menu (`clone-commands.js`), side panel (`clone-sidebar.js`), answers drawn by `clone-render.js` and requests in `ai-chat.js`; styles in `15-ai-chat.css` and `16-ai-thread.css`.
- **Contact** - Formspree form with a service picker that prepares the subject and message (`assets/js/contact-services.js`), direct contact links and map.
- **Project pages** - `portfolio/**/details.html` and `case-study.html` share one repository-like layout (header, section tabs, README, sidebar) in `assets/css/modules/19-project-page.css`; `assets/js/project-page.js` highlights the current tab and `assets/js/kirundi-live.js` refreshes the Kirundi dataset figures.
- **Side columns** - `data-sticky-aside` keeps a side column on screen while the page scrolls (`assets/js/sticky-aside.js`).
- **Clone question field** - Floating field on every page except the clone (`clone-launcher.js`, `26-clone-launcher.css`): three questions per page (`clone_ask_*` keys in `i18n-pages.js`), then `ai-chat.js` asks the chosen one in a new conversation.
- **Footer** - One footer for every page except the clone, written by `assets/js/site-footer.js` (loaded before `main.js`); styles in `07-footer-utils.css`.
- **Motion** - `motion.js` draws the step cubes (`data-cube`, `31-step-cube.css`) and starts a drawing when it is seen (`data-reveal`, or `SamaMotion.revealOnce`): essay figures, Kirundi architecture, GitHub calendar and numbers, project curves, resume branches. Everything is complete and still with reduced motion.
- **404** - `404.html`, served by GitHub Pages for any wrong address: a monitor line that writes 404 then goes flat, the address asked for, and ways out (`33-not-found.css`, `not-found.js`). Its `<base>` keeps the links right at any depth.
- **Skeletons** - On a slow line the page shows its own shape instead of a splash screen: texts, icons, pictures, GitHub numbers and calendar keep their place until they arrive. `page-boot.js` (first script of every page, also sets the theme) puts the states on `<html>`, `32-skeleton.css` draws them, `applyI18n()` removes the text one. The `i18n*.js` files come first at the end of `<body>`, before every deferred script. A figure that cannot be read shows a dash.

## Tech stack

| Area | Notes |
|------|--------|
| HTML / CSS / JS | No build step; open files in a browser or any static host. |
| [Bootstrap 5](https://getbootstrap.com/) | Layout, utilities, components. |
| [AOS](https://michalsnik.github.io/aos/) | Scroll animations (`main.js` initializes after DOM ready). |
| [Typed.js](https://github.com/mattboldt/typed.js) | Hero typing on overview. |
| [Swiper](https://swiperjs.com/) | Image carousels on project pages. |
| [GLightbox](https://biati-digital.github.io/glightbox/) | Modal / external project views. |
| [Isotope](https://isotope.metafizzy.co/) | Only on select **portfolio** case-study / architecture pages, not the main `projects.html` grid. |

Optional third-party scripts may appear on individual pages (e.g. analytics or widgets).

## Run locally

```bash
# macOS
open index.html
```

Or serve the repo root with any static server (`npx serve .`, `python -m http.server`, etc.) if you prefer correct `file://`-sensitive behavior.

## Customize

- **Copy / translations** - `assets/js/i18n.js` (keys and `data-i18n` attributes in HTML); `i18n-pages.js` for the overview, projects, resume, services, contact, essay and project page labels; `i18n-clone.js` for the clone; `i18n-portfolio-details.js` and `i18n-kirundi.js` for project texts.
- **Projects list** - One `<article class="repo-row">` per project in `projects.html`; when you add one, also update `PROJECT_COUNT` in `assets/js/main.js` and run `node tools/update-repo-activity.js`.
- **GitHub impact block** - `assets/js/impact.js` and related markup on `index.html`.
- **Styles** - `assets/css/style.css` and its `modules/`.
- **Footer year** - Set in `main.js` from the current year; `.it_experience` elements get `currentYear - 2022`.

## Credits

UI evolved from an earlier resume-style base; current structure and GitHub-like chrome are custom to this repo.
