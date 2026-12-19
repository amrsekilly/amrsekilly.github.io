---
title: "Sending asynchronous requests after leaving a page"
description: "How to reliably send analytics or small payloads when a user leaves a page by combining the Page Visibility API with Navigator.sendBeacon()."
pubDate: 2021-11-28
heroImage: "/images/writing/sendbeacon-on-page-unload/sending-requests-unload.png"
tags: ["JavaScript", "Frontend", "Web APIs"]
legacySlug: "Sending-asynchronous-requests-after-leaving-a-page"
lang: "en"
---

## Introduction

Most of us have struggled in the past with sending asynchronous requests when a user decides to leave a page—whether you're sending analytics data or a small application-specific payload to the backend.

In this article, we'll go through these browser limitations and how to address them in order to send asynchronous requests reliably when the user leaves your page.

## How can we detect that a user has left our page?

There are a couple of APIs and events that the browser gives us to detect when a user leaves a page.

### The `pagehide`, `beforeunload`, and `unload` events

You can read more about them on [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/unload_event), and in this [Google Developers article](https://web.dev/articles/page-lifecycle-api#events).

The problem with relying solely on them is that they're unreliable and unpredictable. That's why it's always better to rely on the browser's [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

### The Browser's Visibility API

The Page Visibility API lets us detect whether a page is visible or hidden, which is a much better signal for when a user leaves.

Leaving a page doesn't just mean closing the tab. On mobile browsers, the Visibility API also detects when a user switches to a different app or closes the browser via the app switcher—cases where `unload` and `beforeunload` don't reliably fire.

> Nice—now that we know how to detect the user leaving the page, how do we send the request reliably?

## How to send data to the backend when a user leaves a page

When sending HTTP requests to our backend, we usually rely on `XMLHttpRequest` or `fetch`. When a browser unloads a page or moves a tab to the background, it often cancels pending asynchronous requests. I struggled with that **a lot** in the past.

## The `Navigator.sendBeacon()` Method

`navigator.sendBeacon()` lets you asynchronously transmit a small amount of data over HTTP without delaying page unload:

```javascript
navigator.sendBeacon(URL, data);
```

Where `URL` is the endpoint that receives the data, and `data` is the small payload you want to send. You can read more on [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon).

> **Note:** Based on my experience, for maximum reliability it's better to serialize any data you want to send as a string (e.g., `JSON.stringify(payload)`).

## The complete solution

Combining the [`visibilitychange` event](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) with `sendBeacon()` gives us:

```javascript
document.addEventListener('visibilitychange', function logData() {
  if (document.visibilityState === 'hidden') {
    navigator.sendBeacon('https://test-api.com/log-analytics', 'serializedData');
  }
});
```

Here we listen to `visibilitychange`, and when the page transitions to `hidden`, we queue the payload via `sendBeacon()`.

> Hope this saves you hours of debugging flaky unload requests! 🚀
