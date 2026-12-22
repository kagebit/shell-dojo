---
layout: ../layouts/Legal.astro
title: Privacy
description: shell-dojo runs a Linux virtual machine in your browser with no network, and keeps your progress in this browser only.
lang: en
page: privacy
---

**Controller & privacy contact:** kagebit · `privacy@kagebit.qzz.io` (for security reports, use [GitHub Security Advisories](https://github.com/kagebit/shell-dojo/security/advisories/new)).

## Everything runs in your browser

shell-dojo emulates a small Linux computer **inside your browser**, with v86. The commands you type, the files you create and the answers to the challenges stay inside that emulated computer, in the page's memory. Nothing you type is sent to a server.

## The virtual machine has no network

The emulated computer has **no network connection**: the emulator is started without any network backend, and the Linux image has no network configured. Commands inside it cannot reach the internet, your local network or this website. The page talks to the virtual machine only through two emulated serial ports (the terminal and a control channel for the challenges), both inside your browser.

## What the page downloads

The front page and the teacher page download no emulator. A class link only carries challenge numbers in its address (`?set=1,4`), which the host sees like any other requested address. When the dojo starts, the page downloads the emulator, the BIOS and the Linux image (about 11.5 MB in all) **from this same site**; the security policy the host sends with the pages allows no other origin. On a narrow screen (under 900 px wide) it shows "Best on desktop" and downloads none of them unless you press "Start anyway".

## Your progress stays in this browser

Your progress (which challenges you solved and when, and how many hints you used in each) is saved in this browser's `localStorage`, under the key `shell-dojo:progress`. The front page reads it to show your belts, without writing anything. It is never sent anywhere, there is no account, and another browser or device does not see it. "Export progress" saves a copy as a JSON file on your device. To delete it, clear this site's data in your browser. See [Cookies and storage](/cookies/).

## What the site does not do

No cookies, no analytics, no tracking, no third-party scripts. The fonts are served by the site itself.

## Hosting

This static site is hosted on **Cloudflare Pages** (Cloudflare, Inc.). Cloudflare processes standard connection metadata (IP address, requested files, user agent and TLS metadata) to deliver the site, mitigate DDoS/automated scraping and apply edge security headers under Cloudflare's privacy policy. Those logs can show that a visitor downloaded the Linux image, never what was typed in it.

- **Anti-scraping filter:** the host runs a small filter that reads the browser identifier to refuse known AI crawlers and some automated tools, and may refuse for a while an address that sends too many requests. The filter itself keeps no record of you.

## Scope

This page covers the shell-dojo website. The other kagebit projects have their own policies.
