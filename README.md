# Johtehfresh Trading Site

Trading web app with Deriv OAuth, bot builder, analysis tools, and live market data integration.

## Local run

1. Install: `npm i`
2. Copy env template: `cp .env.example .env`
3. Set required variables (at least `VITE_DERIV_APP_ID`)
4. Start: `npm run dev`

## Netlify deploy

1. Push repo to GitHub.
2. In Netlify, create a new site from the repo.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables from `.env.example` in Netlify UI.

`netlify.toml` is included with SPA redirect support.
