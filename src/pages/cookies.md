---
layout: ../layouts/Legal.astro
title: Cookies and storage
description: shell-dojo sets no cookies; it keeps your progress in this browser's localStorage.
lang: en
page: cookies
---

## Cookies

This site sets **no cookies**, and has no analytics, advertising or other third-party scripts.

## What is stored in your browser

One entry in `localStorage`, under the key `shell-dojo:progress`. It holds which challenges you solved (with the date) and how many hints you used in each, and nothing else: not your commands, not your files.

The dojo writes it and the front page only reads it, to show your belts. It never leaves your browser and is not shared between browsers or devices. "Export progress" saves a copy as a JSON file on your device. You can delete it any time by clearing this site's data in your browser; the dojo then forgets which challenges you solved. If your browser blocks storage, the dojo still works, but forgets your progress when you close the page.

The language of the page and a class set (`?set=`) are part of the URL and are not stored.

## The virtual machine

The emulated Linux computer lives in the page's memory. Its files are gone when you close or reload the page; nothing of it is stored in your browser.

## Third parties

No third-party scripts load on this site, and everything it uses is served by the site itself. Whoever hosts the site may keep standard access logs; see [Privacy](/privacy/).
