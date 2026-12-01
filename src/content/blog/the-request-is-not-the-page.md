---
title: The request is not the page
description: Server timings only cover the part you control. A client-side waterfall shows the rest.
pubDate: 2026-12-01
category: Performance
tags: [performance, observability, web]
draft: false
---

A dashboard felt slow. The server reported a p95 of 120 ms. The browser reported a p95 of 1.4 s. Both numbers were correct.

The difference is scope. Server timing measures the handler. The person waiting measures the connection, the TLS handshake, the queue, the transfer, and every byte of JavaScript that has to arrive before the first useful paint.

<figure>
  <img
    src="/images/request-waterfall.svg"
    alt="Bar chart of a 1.42 second dashboard load: DNS 40 ms, connect 90 ms, TLS 140 ms, server think 750 ms, download 400 ms."
    width="700"
    height="680"
    loading="lazy"
  />
  <figcaption>Cold load of one dashboard. The server controls the orange segment; the client waits through all five.</figcaption>
</figure>

## The five segments

On a cold connection, a request is a sequence: DNS lookup, TCP connect, TLS handshake, server think time, and download. Only one of those belongs to your application code, and it is often not the largest.

A 120 ms handler behind a new TLS handshake is not a 120 ms page. A 120 ms handler followed by 600 ms of blocking JavaScript is not a 120 ms page either. The waterfall makes that visible in a way that a server-side percentile cannot.

## Measure from the edge

The Resource Timing API gives you the real breakdown without adding a vendor:

```js
const [nav] = performance.getEntriesByType('navigation');

console.table({
  dns: nav.domainLookupEnd - nav.domainLookupStart,
  connect: nav.connectEnd - nav.connectStart,
  tls: nav.secureConnectionStart > 0
    ? nav.connectEnd - nav.secureConnectionStart
    : 0,
  ttfb: nav.responseStart - nav.requestStart,
  download: nav.responseEnd - nav.responseStart,
});
```

`secureConnectionStart` is zero when the connection is reused, which is useful information on its own: a page that establishes a new connection for every request is paying for it every time.

The units are milliseconds, the numbers are per navigation, and the data is already in every browser.

## What to fix first

- **Connection reuse.** One TLS handshake can cost more than the handler. Keep-alive and preconnect are cheap fixes with outsized effects.
- **Render-blocking assets.** A 50 ms HTML response followed by 600 ms of blocking JavaScript is a 650 ms page. The waterfall shows the real critical path.
- **Server-Timing.** Send the handler duration in a `Server-Timing` header so the client waterfall and your server spans line up on the same clock.

## The uncomfortable part

Most "slow endpoints" are slow pages. The handler is healthy; the page around it is not. Optimizing the orange segment when the delay is in the blue or green one makes the dashboard look better without making the product faster.

Measure from the edge first. Optimize the part the measurement implicates, not the part that is easiest to instrument.
