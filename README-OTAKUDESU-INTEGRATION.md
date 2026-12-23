# NekoSteam + Otakudesu API

This build uses the exact Netlify Drop site archive supplied by the user and adds a Netlify Function proxy:
`/.netlify/functions/otaku?action=home|search|anime|episode`.

## Important deployment note
Netlify Drop is suitable for static files, but a folder/ZIP drag-and-drop deployment does not build and publish Netlify Functions. To activate the API, deploy this folder with Netlify CLI or connect the folder's Git repository to Netlify.

### Netlify CLI
1. Extract this ZIP on a computer.
2. Install Node.js, then run `npm install`.
3. Install Netlify CLI: `npm install -g netlify-cli`.
4. Run `netlify login`, then `netlify link` and select the existing `nekoosteamm` site.
5. Run `netlify deploy --prod`.
   If asked for publish directory, use `.` (the folder containing the HTML files).
   Netlify reads `netlify.toml` and builds `netlify/functions/otaku.js`.

Alternative: push the extracted folder to GitHub and connect that repository to the existing Netlify project. Set the base directory to the project root and publish directory to `.`.

## API actions
- `/.netlify/functions/otaku?action=home`
- `/.netlify/functions/otaku?action=search&q=Naruto`
- `/.netlify/functions/otaku?action=anime&slug=anime-slug`
- `/.netlify/functions/otaku?action=episode&slug=episode-slug`

The detail page searches Otakudesu by anime title and replaces its sample episode buttons with the actual episode list. The watch page requests the selected episode stream URL.

Availability depends on Otakudesu being reachable and its HTML structure remaining compatible. Some third-party stream hosts may block embedding or become unavailable. This integration does not bypass access restrictions.
