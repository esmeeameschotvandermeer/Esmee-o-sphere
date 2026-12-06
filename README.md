# Esmee-o-sphere

A small phone-friendly web app that gives an overview of all my apps and tracks whether I've done my daily actions for each.

- One card per app, each with its own list of daily actions to tick off
- Today's overall progress ring, a streak per app, and the last 7 days
- **Edit** (top right) to add, rename, recolour or delete apps and change their actions
- Export / import a backup file from edit mode
- **My apps**: launcher for the other apps hosted on this site

## Apps on this site

Each app lives in its own folder and can be installed on its own:

- `craftboard/`: Craftboard
- `klimaat-de-bilt/`: Klimaat De Bilt
- `paint-98/`: Paint 98

These were copied from `bameschot/esmee-agent-workspace`.

Everything is stored in the browser on your device (localStorage), so there's no account and nothing syncs between devices. Export a backup now and then.

## Install on your phone

Open the GitHub Pages link in Safari (iPhone) or Chrome (Android), then choose **Add to Home Screen**. It works offline once loaded.

## Run locally

It's plain HTML/CSS/JS with no build step:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
