---
title: Website Rebuild
summary: Rebuilt the company website in React and Next.js, restructured the front end into reusable components, and added redirects so old URLs kept working. In 2026 I added new pages as the product line changed.
kind: internship
organization: Packet Micro, Santa Clara
start: "2025-06"
end: "2025-09"
dateNote: with new pages added in summer 2026
tags:
  - React
  - Next.js
  - CSS
---

I rebuilt Packet Micro's company website from the ground up so it works well on phones, is easier for search engines to find, and is easier for the next developer to maintain, without breaking any of the old links.

<role-callout>
<h2>My Role</h2>
<p>I was the intern responsible for the rebuild. I wrote the new front end, reorganized it into reusable components, restyled the pages, and set up the routing and redirects for the old URLs.</p>
</role-callout>

## Problem

The old site was hard to use on a phone and was not set up well for search engines. Its code also repeated a lot of the same markup across pages, so even a small change meant editing many files.

## Approach

1. **Rebuild on React and Next.js.** Next.js gave each page its own route and made it straightforward to serve pages that search engines can read.
2. **Break the front end into components.** Repeated pieces like the header, footer and shared page sections became shared components, so a change happens in one place.
3. **Restructure the CSS.** I reorganized the styles around those components so the pages look consistent and adapt to small screens.
4. **Keep old links alive.** I added routing rules and redirects so every legacy URL, including ones bookmarked by customers or linked from other sites, still lands on the right page.

I used <i>AI-assisted development</i> with Cursor during the build, which sped up the repetitive parts. I still reviewed and tested everything it produced, since I was the one responsible for the site working.

<figure>
<picture>
<source type="image/webp" srcset="/images/packet-micro-desktop-800.webp 800w, /images/packet-micro-desktop-1200.webp 1200w" sizes="(max-width: 840px) 100vw, 800px">
<img src="/images/packet-micro-desktop-800.jpg" srcset="/images/packet-micro-desktop-800.jpg 800w, /images/packet-micro-desktop-1200.jpg 1200w" sizes="(max-width: 840px) 100vw, 800px" width="800" height="414" alt="The Packet Micro homepage on desktop: a navigation bar, a banner for DIY benchtop probe stations, and a row of customer logos">
</picture>
<figcaption>The rebuilt homepage at <a href="https://packetmicro.com">packetmicro.com</a> on a desktop screen.</figcaption>
</figure>

## Result

The new site shipped and is live at [packetmicro.com](https://packetmicro.com). It works on phones, is better optimized for search, and is built from components that are much easier to update. Old URLs *still* work, so nobody following an old link hits a dead page.

## Back in 2026

When I returned in summer 2026, I added new pages to the site to reflect changes in Packet Micro's products. Because the site was already built from shared components, new pages could reuse the same header, footer and layout instead of starting from scratch.

## What I learned

A redesign is also a migration. The part users never see, making sure the old URLs keep working, mattered as much as the new pages did.

## Tech used

- React
- Next.js
- CSS
- Cursor
