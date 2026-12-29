---
title: "I Tried 15 of Bramus’ Scroll-Driven Animations in Kiem"
description: "Could scroll-driven animations feel as easy to use as View Transitions in Astro? I tried 15 of Bramus’ demos in Kiem and got stuck on a seventh card."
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

I took 15 of Bramus’ examples and combined them into [ten little experiments in Kiem](/demos/kiem-scroll/). Open **View source** on any of them and you'll find the Kiem template and the CSS I wrote for that particular demo. If Kiem generated any CSS, you can see that separately. Each one links back to the original.

Want to send someone just the stacking cards? [Here you go](/demos/kiem-scroll/stack/). Every demo has its own URL. Click **Edit in Playground**, change something and use **Copy link** to share your version, including the template, data and CSS.

I took some liberties. Bramus has a [3D shoe explorer](https://scroll-driven-animations.style/demos/3d-shoe-explorer/css/). I had six illustrations and a self-imposed JavaScript budget of zero bytes. So, naturally, [I made a box](/demos/kiem-scroll/objects/).

Let's start with the equivalent of the pink line on this page.

```html
<div data-scroll="progress" aria-hidden="true"></div>
```

That's it. In the demo it's green. It inherits the text colour.

Motion is an experiment on a local branch of Kiem. On that branch, `kiem add motion` enables `experimental.motion` in your config. If you install Kiem from npm today, you'll have to put up with writing your own progress bar for a little longer.

The playground examples use the compiled CSS directly so they work with the public version of Kiem. I also swapped the illustrations for CSS landscapes in the editor to keep the links a bit shorter.

## Which thing am I scrolling?

[Try scrolling inside the list of names](/demos/kiem-scroll/directory/). Keep an eye on a name just as it appears at the bottom. Stop halfway through. Now scroll the other way.

Here's the entire list in `Directory.kiem`.

```html
<ol tabindex="0" aria-label="Field team, scroll for more names">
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

The two shadows at the edges are a separate animation. They're a nice little hint that you can scroll further. They're also part of the design of my list, so I wrote those in `directory.css`.

## Can you tree-shake CSS?

I wanted to be able to answer a fairly simple question. If I use this thing twelve times, what am I sending to the browser?

So I added a way to ask Kiem.

```sh
kiem why /directory --motion --source
```

Here's part of the output for that page.

```text
/directory
  Motion CSS · 554 B · 1 of 9 presets · 0 B added JS
  /_kiem/motion-dd051fdf4268.css
  Rendered elements by source location.
  12 × data-scroll="fly-through" · Move a list item in at the bottom and out at the top with entry and exit keyframes.
    src/components/Directory.kiem:4:42
```

Keep reading and you get the actual CSS, including the `@supports` check, the reduced motion media query and the selector that leaves a focused row alone. If the browser doesn't support the animation, you still have a perfectly usable list of names. There's no JavaScript fallback.

For a static page, Kiem already knows which elements made it into the HTML. It can collect the presets they use and emit each one once. I tried rendering the same template with zero, one and a hundred `data-scroll="fade-up"` elements. The last two pages linked to the exact same 508-byte stylesheet. The empty one didn't get a Motion stylesheet at all.

I built each demo as a separate page and then put them all on one page. Here's what came out of that build.

| Page | CSS generated by Motion |
| --- | ---: |
| [Reading progress](/demos/kiem-scroll/opening/) | 701 B |
| [Image reveal](/demos/kiem-scroll/reveal/) | 550 B |
| [List of twelve people](/demos/kiem-scroll/directory/) | 554 B |
| [Six timeline entries and a final image](/demos/kiem-scroll/timeline/) | 973 B |
| Each of the other six demos | 0 B |
| All ten demos together | 2,712 B |

The combined page uses five presets on 21 elements. Those 2,712 bytes gzip down to 670 bytes. All eleven pages came out of Kiem with **0 bytes of client-side JavaScript**.

Now, before I get to write “I built all of this in 670 bytes of CSS” on the internet, the overview actually has **31,864 bytes of CSS** before compression. I wrote the other 29,152. There's also the HTML, the illustrations and all the source code you can expand.

The number I keep coming back to is zero. Six of the ten demos didn't use a single Motion preset.

## What happens if I add a seventh card?

Have a look at [the stacking cards](/demos/kiem-scroll/stack/). As you scroll, each print sticks to the top and gets a little smaller as the next one slides over it. [Bramus’ version](https://scroll-driven-animations.style/demos/stacking-cards/css/) is based on [an idea by CodyHouse](https://codyhouse.co/tutorials/how-stacking-cards).

Here's the loop, with the contents of the card left out.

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

Each print gets a sixth of the distance the list travels past the top of the scrollport. I also used `:nth-child()` to give the cards a row number, starting at zero.

If I add a seventh print to the array, Kiem happily renders a seventh card. My CSS gives it the same row number as the first one and still divides everything by six.

I just looped over the bloody things. Why am I counting them again?

You can try it yourself. Open [the stack](/demos/kiem-scroll/stack/), click **Edit in Playground** and duplicate the last print in the **Data** tab. Give it a new title so you can spot it.

My first instinct was to put `data-scroll="stack"` on the list and have Kiem figure it out.

Then again, CSS has [`sibling-index()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index) and [`sibling-count()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-count) as well. I'd like to try those on the list items next. There's a fun little detail there too. If I use them directly on the `figure` I'm animating, I get a very convincing count of one. Each figure is the only child of its own `li`.

And even if I get the count right, how much of the previous card should stick out? How small can the first one get? What happens when one of the captions takes up three lines on a phone?

## So what would I actually ship?

I'd happily use `data-scroll="progress"` on my next project. Same goes for `data-scroll="curtain"` on [the illustration of the heron](/demos/kiem-scroll/reveal/). I particularly like that I can put it on the image and leave the caption alone.

For the stack, I'd currently much rather have a component I can copy, open up and change. Same goes for [Cover Flow](/demos/kiem-scroll/flow/). The element that snaps into place and the one that rotates are two different elements. That's a pretty useful thing to learn when you're building your own version.

Which brings me back to Astro. The bit I want to steal from `transition:name` is how easy it is to point at the HTML and explain what's going to happen.

I think I'm there for the little pink line.

I'm still on the fence about the seventh card. Would you expect `data-scroll="stack"` to take care of that for you, or would you rather have the CSS?
