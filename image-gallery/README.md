# CodeAlpha_ImageGallery

**Aperture** — A responsive, editorial image gallery with categories, tone filters, layout switching, and an interactive lightbox viewer, built with HTML, CSS, and JavaScript as part of the **CodeAlpha Frontend Development Internship**.

## Features
- **Responsive Layouts**: Switch between **Editorial Grid** (balanced bento spans on desktop), **Uniform Grid** (`4:3`), and **Masonry** layouts across mobile, tablet, and desktop.
- **Hover Effects & Smooth Transitions**: Image zoom on hover, gradient caption scrim reveal, staggered entrance animations, and smooth theme/filter transitions.
- **Interactive Lightbox Viewer**:
  - Previous / Next navigation buttons with wrap-around and adjacent image preloading
  - Thumbnail filmstrip synced with the active filtered set
  - Click-to-zoom with pointer panning
  - Auto-play slideshow with progress bar
  - Touch swipe support on mobile devices
  - Keyboard shortcuts (`←` / `→` navigate, `Space` slideshow, `Z` zoom, `F` save, `I` details, `Esc` close)
- **Category & Image Filters**: Filter by category (`All`, `Nature`, `Architecture`, `Urban`, `Saved`), live keyword search, and CSS tone filters (`Original`, `Noir B&W`, `Warm Film`, `Cool Slate`, `Matte Fade`, `High Contrast`).
- **Dark / Light Theme**, **Favorites** (persisted via `localStorage`), and session-local **Add** photo upload support.

## Tech Stack
- HTML5
- CSS3 (CSS Grid, Multi-column Masonry, Custom Properties, Filters)
- JavaScript (Vanilla)

## How to Run
Open `index.html` directly in any web browser — all images are stored locally inside `images/`.
