---
title: "I Tried 15 of Bramus’ Scroll-Driven Animations in Kiem"
description: "Could scroll-driven animations feel as easy to use as View Transitions in Astro? I tried 15 of Bramus’ demos in Kiem. Adding a seventh card changed how I built the whole thing."
pubDate: "2026-12-29T11:10:00+01:00"
author: Elian Van Cutsem
tags:
  - CSS
  - Kiem
  - Astro
  - Web Development
draft: false
---

If you're reading this on my website, scroll down a bit.

See that little pink line at the top of the page?

Scroll back up.

There you go. That's the first demo. I didn't even have to change anything on my website to write this blog post.

Well, assuming your browser supports scroll-driven animations and you haven't enabled reduced motion. Otherwise, I've just asked you to scroll up and down for absolutely no reason.

This website is [built with Astro](/blog/26-11-25-rewriting-my-website-astro-vite-plus-void). Here's the bit of CSS in [my blog template](https://github.com/ElianCodes/ElianCodes-frontend/blob/022e501ba0d525fa3a4ad04a3dca2d99cfb4a7e9/src/pages/blog/%5Bslug%5D.astro) that makes the line move.

```css
.progress__bar {
  animation: read-progress linear both;
  animation-timeline: scroll(root);
}

@keyframes read-progress {
  to {
    transform: scaleX(1);
  }
}
```

The bar starts at `scaleX(0)`. Halfway down the page, you're halfway through the animation. You can leave this tab open for the next three hours and the bar will be exactly where you left it.

## What does this have to do with Kiem?

I recently [introduced Kiem](/blog/26-12-29-introducing-kiem), the static-first HTML framework I've been working on. And one of the first things I wondered about was whether I wanted to add support for View Transitions.

I loved what we did with [View Transitions in Astro](https://docs.astro.build/en/guides/view-transitions/). One of my favourite bits is that I can put `transition:name="cover"` on the cover of a blog post in a list and on the cover of the article itself.

I can point at two lines of HTML and explain to someone how the little thumbnail becomes the big cover image when you click through to the post.

So I parked View Transitions for a bit. What else can the browser already do that I'd use a lot more often if it were that easy to write?

Scroll-driven animations seemed like a pretty good candidate.

And if you're going to play around with scroll-driven animations, you might as well open [Bramus Van Damme’s collection of demos](https://scroll-driven-animations.style/).

Which, as it turns out, is a terrible idea if you only planned on adding a progress bar.

## I ended up with ten demos

I took 15 of Bramus’ examples and combined them into [ten little experiments in Kiem](/demos/kiem-scroll/). Open **View source** on any of them and you'll find the Kiem template and the CSS I wrote. If, like me, you'd immediately want to know what that one attribute does, open **How Kiem does it**. Each demo links back to the original.

Want to send someone just the stacking cards? [Here you go](/demos/kiem-scroll/stack/). Every demo has its own URL. **Edit in Playground** opens a smaller version you can change. I swapped the illustrations for CSS landscapes in the editor to keep the links a bit shorter.

I took some liberties. Bramus has a [3D shoe explorer](https://scroll-driven-animations.style/demos/3d-shoe-explorer/css/). I had six illustrations and a self-imposed JavaScript budget of zero bytes. So, naturally, [I made a box](/demos/kiem-scroll/objects/).

Let's start with the equivalent of the pink line on this page.

```html
<div data-scroll="progress" aria-hidden="true"></div>
```

That's it. In the demo it's green. It inherits the text colour.

I called the experiment Motion. It's off by default in the [playground](https://play.kiem.build/). The links in these demos turn it on for you. Open **Settings** next to the CSS tab, switch **Motion** off and scroll again. Your template, data and CSS are all still there. Turn it back on and you'll get a separate **Motion CSS** tab with the rules Kiem generated. **Copy link** remembers that setting too.

When I wrote this, the version on npm was `0.0.1-alpha.6`. It didn't include Motion, so I used [the experimental compiler in the repo](https://github.com/Kiemlabs/kiem/blob/main/docs/rfcs/native-motion.md) with `experimental.motion` enabled.

**Update** — Motion is on npm as of `0.0.1-alpha.7`. Run `npm run kiem -- add motion` in your Kiem project to turn it on. If you're still on alpha.6, [upgrade first](https://kiem.build/docs/cli/#motion).

## Which thing am I scrolling?

[Try scrolling inside the list of names](/demos/kiem-scroll/directory/). Keep an eye on a name just as it appears at the bottom. Stop halfway through. Now scroll the other way.

Here's the entire list in `Directory.kiem`.

```html
<ol data-scroll="shadows" tabindex="0" aria-label="Field team, scroll for more names">
  <li data-each="member of props.team" data-scroll="fly-through">
    <span aria-hidden="true">{{ member.initials }}</span>
    <div>{{ member.name }}<small>{{ member.role }}</small></div>
    <i>{{ member.place }}</i>
  </li>
</ol>
```

I gave the list a maximum height and `overflow-y: auto`. That makes it possible to scroll the list independently of the page.

The pink line on this blog cares about how far you've scrolled the document. Each name cares about where it is inside that list. In CSS, that's the difference between `scroll(root)` and `view()`.

Here's my favourite part of the CSS Kiem generates for those rows. I've shortened the selector and left out the feature checks.

```css
li[data-scroll="fly-through"] {
  animation: kiem-scroll-fly-through auto linear;
  animation-timeline: view();
}

@keyframes kiem-scroll-fly-through {
  entry 0% { opacity: .5; translate: 0 55%; }
  entry 100%, exit 0% { opacity: 1; translate: 0 0; }
  exit 100% { opacity: .5; translate: 0 -55%; }
}
```

I really like that middle line. By the time the whole name is visible, it's exactly where it belongs. It stays there until it starts leaving the list. I have absolutely no idea how many pixels you scrolled in between. I don't need to know either.

Now look at the shadow at the top. It only appears once you've scrolled a little way down the list. That one cares about how far you've scrolled the list itself. That's why `data-scroll="shadows"` goes on the `ol`, while `data-scroll="fly-through"` goes on each `li`.

Try deleting just the attribute on the `ol`. The shadows disappear. The names still fly in and out.

## Can you tree-shake CSS?

I wanted to be able to answer a fairly simple question. If I use this thing twelve times, what am I sending to the browser?

So I added a way to ask Kiem.

```sh
kiem why /directory --motion --source
```

Here's part of the output for that page.

```text
/directory
  Motion CSS · 1650 B · 2 of 19 presets · 0 B added JS
  /_kiem/motion-82dba81fd5f5.css
  Rendered elements by source location.
  1 × data-scroll="shadows" · Fade shadows at the edges of a vertical scroller to show where more content is available.
    src/components/Directory.kiem:3:7
  12 × data-scroll="fly-through" · Move a list item in at the bottom and out at the top with entry and exit keyframes.
    src/components/Directory.kiem:4:42
```

Keep reading and you get the actual CSS, including the `@supports` check, the reduced motion media query and the selector that leaves a focused row alone. If the browser doesn't support the animation, you still have a perfectly usable list of names. There's no JavaScript fallback.

For a static page, Kiem already knows which elements made it into the HTML. It can collect the presets they use and emit each one once. I tried rendering the same template with zero, one and a hundred `data-scroll="fade-up"` elements. The last two pages linked to the exact same 508-byte stylesheet. The empty one didn't get a Motion stylesheet at all.

When I first put all ten demos together, Kiem generated 2,712 bytes of CSS. I was quite happy with that number.

Then I noticed I'd written 29,152 bytes of CSS myself.

Fair enough, somebody has to pick a font. But six of the ten demos didn't use a single Motion preset. I'd written the animations for those by hand. Which is a fairly silly way to demonstrate how easy it is to write scroll-driven animations in your new framework.

## What happens if I add a seventh card?

Have a look at [the stacking cards](/demos/kiem-scroll/stack/). As you scroll, each print sticks to the top and gets a little smaller as the next one slides over it. [Bramus’ version](https://scroll-driven-animations.style/demos/stacking-cards/css/) is based on [an idea by CodyHouse](https://codyhouse.co/tutorials/how-stacking-cards).

Here's the loop I started with, with the contents of the card left out.

```html
<ol class="study-stack" aria-label="Print collection">
  <li data-each="print of props.prints">
    <!-- The figure, its caption and the image -->
  </li>
</ol>
```

And then, a little further down in my CSS, I did this.

```css
.study-stack figure {
  animation-timeline: --stack;
  animation-range: exit-crossing calc(var(--row) * 100% / 6)
                  exit-crossing calc((var(--row) + 1) * 100% / 6);
}
```

See that `6`? Twice?

Each print got a sixth of the distance the list travelled past the top of the scrollport. I also used `:nth-child()` to give the cards a row number, starting at zero.

When I added a seventh print to the array, Kiem happily rendered a seventh card. My CSS gave it the same row number as the first one and still divided everything by six.

I just looped over the bloody things. Why am I counting them again?

So I went back and changed the opening tag.

```diff
-<ol class="study-stack" aria-label="Print collection">
+<ol data-scroll="stack" class="study-stack" aria-label="Print collection">
```

I ended up using two CSS functions, [`sibling-index()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index) and [`sibling-count()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-count). I got a very convincing count of one the first time I tried them. Each `figure` is the only child of its `li`.

Put the animation on the `li` itself and the browser can tell you both which card you're looking at and how many cards there are. Here's the range Kiem generates.

```css
animation-range: exit-crossing calc((sibling-index() - 1) * 100% / sibling-count())
                 exit-crossing calc(sibling-index() * 100% / sibling-count());
```

I'm quite happy to have that in a tab I can close.

[Open the stack](/demos/kiem-scroll/stack/), click **Edit in Playground** and duplicate the last print in **Data**. Give it a new title so you can spot it. Six cards or seven, the stylesheet is exactly the same 1,298 bytes. Remove `data-scroll="stack"` and you get seven ordinary cards and 0 bytes of Motion CSS.

Browsers without those sibling functions get the ordinary list too. If you tab into a link inside a card, the stack unfolds so you can see what you've focused.

## The last 34 lines

I went through the other demos and counted the lines in the animation blocks I'd written, including the feature checks and the reduced motion media queries. I started with 280. I got down to 34.

Twenty-four of them were in [the header](/demos/kiem-scroll/opening/). The other ten were for six little dots on [a timeline](/demos/kiem-scroll/timeline/).

The interesting question for the header was which bit should stay on screen. I'd quite like people to still be able to use the navigation once the pretty picture disappears.

```html
<header data-scroll="fold">
  <nav><a href="/">Home</a></nav>
  <h1>Field notes</h1>
</header>
```

The first child is the navigation. As the header shrinks, the space it gives up moves below it. The article underneath stays put. In the demo my navigation is 60 pixels tall, so I set `--kiem-fold-height: 60px` on the header.

For the timeline, I gave the dot its own element.

```html
<li>
  <span class="milestone" data-scroll="milestone" aria-hidden="true"></span>
  <div data-scroll="fade-up">First light</div>
</li>
```

I still get to decide what colour the dot is, how big it is and whether I want it to be round. I can also remove the animation from the text without touching the dot.

That took care of the last ten lines.

## Did I actually ship less CSS?

I built each study as a separate page and then put all ten on one page. These are the sizes of the uncompressed stylesheets Kiem generated for Motion.

| Study | Motion CSS |
| --- | ---: |
| [Reading progress and folding header](/demos/kiem-scroll/opening/) | 2,148 B |
| [Image reveal](/demos/kiem-scroll/reveal/) | 550 B |
| [Contact list and shadows](/demos/kiem-scroll/directory/) | 1,650 B |
| [Parallax carousel](/demos/kiem-scroll/carousel/) | 2,710 B |
| [Cover Flow](/demos/kiem-scroll/flow/) | 2,072 B |
| [Stacking cards](/demos/kiem-scroll/stack/) | 1,298 B |
| [Horizontal section](/demos/kiem-scroll/strip/) | 1,781 B |
| [Reverse columns](/demos/kiem-scroll/columns/) | 945 B |
| [Rotating boxes](/demos/kiem-scroll/objects/) | 578 B |
| [Timeline](/demos/kiem-scroll/timeline/) | 1,570 B |
| [All ten together](/demos/kiem-scroll/) | 15,104 B |

The combined page uses 15 of the 19 presets on 46 elements. I still wrote 19,512 bytes of CSS for the design and layout. That brings the total from 31,864 to **34,616 bytes**. I wrote 280 fewer lines of animation CSS and managed to ship 2,752 bytes more CSS. Lovely.

I also gzipped each CSS file in the Kiem build separately and added up the sizes. That went from 11,894 to 11,032 bytes. Your actual transfer will depend on compression and caching. The HTML, illustrations and expandable code examples have their own cost. All eleven pages came out of Kiem with **0 bytes of client-side JavaScript**.

Which brings me back to Astro. The bit I loved about `transition:name` was how easy it was to point at two elements and explain what was going to happen.

I can point at the list and explain why the cards stack. I can show you the CSS if you're curious. And if you're in Ghent, you can [add a seventh stop to my walk](https://play.kiem.build/#stack).

I'd go for Portus Ganda.
