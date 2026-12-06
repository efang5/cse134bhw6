---
title: Wire Selection Model
summary: Built Cable Matcher, which scores how similar two cables are from their TDR curves using weights learned from an engineer's real pairing decisions, replacing hand-checking every pair.
kind: internship
organization: Packet Micro, Santa Clara
start: "2026-06"
end: "2026-09"
tags:
  - Python
  - FastAPI
  - SciPy
  - React
---

I built <b>Cable Matcher</b>, a tool that scores how similar any two cables are by comparing features pulled from their <abbr title="time-domain reflectometry">TDR</abbr> curves. It combines those features into one score using weights learned from an engineer's real pairing decisions, turning past judgment into something repeatable and automatic.

<small>Details here are kept general to protect Packet Micro's internal data.</small>

<role-callout>
<h2>My Role</h2>
<p>As an intern, I built Cable Matcher's Python backend, including the feature extraction and the weight learning, and its React review tool, where pairs of curves are compared and labeled. I also added a sorting feature to a Streamlit app that reuses the same peak and trough logic.</p>
</role-callout>

## Problem

Choosing the right wire for a probe was a *manual* engineering decision. It depended on an engineer's experience and took time on every job. It was time consuming to have an engineer check for every possible pairing in a set.

## Approach

1. **Pull features from each curve.** For every cable, I measure four points on its TDR curve: its main peak, the trough after it (when there is one), and the curve's height at two fixed offsets. Together these numbers describe its shape.
2. **Compare two cables feature by feature.** For any pair, each feature gives its own measure of how close the two cables are.
3. **Learn how much each feature matters.** Using pairs an engineer had already matched, I fit a weight for each feature so the combined score agrees with the engineer's decisions.
4. **Score every pairing.** The weighted features add up to one distance score, where lower means a closer match, so every possible pair in a set can be ranked automatically.

<svg width="770" height="200" viewBox="0 0 770 200" role="img" aria-labelledby="flow-title flow-desc">
<title id="flow-title">How Cable Matcher scores a pair of cables</title>
<desc id="flow-desc">Two TDR curves go through feature extraction. The features are combined using weights learned from an engineer's past pairings, producing one distance score, where lower means a closer match.</desc>
<rect x="10" y="20" width="160" height="60" rx="8" fill="none" stroke="black" stroke-width="2"/>
<text x="90" y="55" text-anchor="middle" font-family="sans-serif" font-size="15">Two TDR curves</text>
<line x1="170" y1="50" x2="196" y2="50" stroke="black" stroke-width="2"/>
<polygon points="196,43 210,50 196,57" fill="black"/>
<rect x="210" y="20" width="170" height="60" rx="8" fill="none" stroke="black" stroke-width="2"/>
<text x="295" y="46" text-anchor="middle" font-family="sans-serif" font-size="15">Extract features</text>
<text x="295" y="66" text-anchor="middle" font-family="sans-serif" font-size="12">peak, trough, 2 heights</text>
<line x1="380" y1="50" x2="406" y2="50" stroke="black" stroke-width="2"/>
<polygon points="406,43 420,50 406,57" fill="black"/>
<rect x="420" y="20" width="160" height="60" rx="8" fill="none" stroke="black" stroke-width="2"/>
<text x="500" y="55" text-anchor="middle" font-family="sans-serif" font-size="15">Weighted sum</text>
<line x1="580" y1="50" x2="606" y2="50" stroke="black" stroke-width="2"/>
<polygon points="606,43 620,50 606,57" fill="black"/>
<rect x="620" y="20" width="140" height="60" rx="8" fill="none" stroke="black" stroke-width="3"/>
<text x="690" y="46" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold">Distance score</text>
<text x="690" y="66" text-anchor="middle" font-family="sans-serif" font-size="12">lower = closer match</text>
<rect x="400" y="120" width="200" height="60" rx="8" fill="none" stroke="black" stroke-width="2"/>
<text x="500" y="146" text-anchor="middle" font-family="sans-serif" font-size="15">Learned weights</text>
<text x="500" y="166" text-anchor="middle" font-family="sans-serif" font-size="12">fit to an engineer's pairings</text>
<line x1="500" y1="120" x2="500" y2="94" stroke="black" stroke-width="2"/>
<polygon points="493,94 500,80 507,94" fill="black"/>
</svg>

The model is deliberately simple: a set of linear weights fit with SciPy's optimizer, *not* a neural network. That keeps it fast, easy to explain, and easy to check against what an engineer would have chosen.

Engineers review pairs in a React tool that overlays two cables' curves on one chart, and those labels feed back into the weights. Each trained version of the weights is saved, so a new version can be compared with older ones.

## Result

Instead of an engineer checking every possible pairing in a set by hand, Cable Matcher scores all of them automatically, so the engineer starts from a ranked list. Because the weights come from real decisions, the scores follow the same judgment every time.

## Tech used

- Backend: Python, FastAPI, Uvicorn, Pydantic, aiosqlite
- Modeling: SciPy (`optimize.minimize`, `signal.find_peaks`), NumPy, pandas, joblib, Matplotlib
- Review tool: React, Vite, Recharts
- Sorting add-on: Streamlit
