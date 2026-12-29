---
title: "Introducing Kiem, a Static-First HTML Framework"
description: "Meet Kiem, a static-first HTML framework that can tell you which component added JavaScript to a page. Here's why I built it and how to try it."
pubDate: "2026-12-29T01:00:00+01:00"
author: Elian Van Cutsem
tags:
  - Kiem
  - HTML
  - JavaScript
  - Web Development
draft: false
---

A little over a month ago, I wrote about [rebuilding my personal website with Astro](/blog/26-11-25-rewriting-my-website-astro-vite-plus-void). Again.

For those of you keeping track, this website is still running on Astro.

I did, however, start building my own web framework.

It's called [Kiem](https://kiem.build/). It's a static-first HTML framework that can tell you which component added JavaScript to a page.

Yes, I'm aware we already have a couple of web frameworks.

## Why on earth would I build a web framework?

One of the things I loved about working on the [Astro](https://astro.build/) core team was how much time we spent thinking about what actually ends up in the browser.

There's a question I keep coming back to, regardless of what I'm building with.

“Why is there JavaScript on **this** page?”

I can usually tell you exactly why a page I built last week needs JavaScript. Ask me about a page I built two years ago, with a layout someone else changed last Tuesday, and I'll have to go and have a look.

I'd quite like to be able to ask the framework.

With Kiem you can start with a single HTML file. Need some data? Put a JavaScript or TypeScript file next to it. Want to add some interactivity? Give a component a little bit of state. Need fresh data on every request? You can render that route on [Node or Cloudflare](https://kiem.build/docs/deployment/).

Let me show you what I mean.

## One template, two meetups

I help organise [devs.gent](https://devs.gent/), a meetup for web developers in Ghent. If you read [my last blog post](/blog/26-12-15-why-developer-meetups-still-matter), you'll know I have a bit of a soft spot for meetups.

So I built a tiny meetup website for this post. The programme is fictional. The badge works.

[Open the next meetup](/demos/kiem-meetup/events/next/) and type your name on the badge. Now go to the [previous edition](/demos/kiem-meetup/events/previous/). You can still open the programme. The badge is gone.

Both pages came out of the same file, `src/pages/events/[edition].kiem`. Here's the interesting bit.

```html
<main>
  <h1>{{ title }}</h1>
  <details>
    <summary>What's on the programme?</summary>
    <p>Two lightning talks, pizza and a lot of catching up.</p>
  </details>
  <Badge data-if="upcoming" />
</main>
```

If you've used Vue, I suspect you can already guess what `data-if` does. Kiem only renders the badge when `upcoming` is true. And if you're wondering where I imported `Badge`, I didn't. It's a file called `Badge.kiem` in `src/components`.

Next to the page, in `src/pages/events/[edition].page.ts`, I tell Kiem which pages to build and what to pass to each of them. I've left out the data for the navigation and the little box with the build results.

```ts
export function paths() {
  return [{ edition: 'next' }, { edition: 'previous' }]
}

export function load({ params }: { params: { edition: string } }) {
  const upcoming = params.edition === 'next'
  return {
    upcoming,
    title: upcoming ? 'Our next meetup' : 'Our last meetup',
  }
}
```

That's all the TypeScript I need for the two pages. It runs at build time.

Here's the entire badge component.

```html
<section data-state='{"name":"Elian"}'>
  <label>
    Name on your badge
    <input data-model="name" value="Elian">
  </label>
  <p>Hello, I'm <output data-value="name">Elian</output></p>
</section>
```

`data-state` gives this badge its own name. `data-model` keeps the input and that name in sync. `data-value` writes it to the output. Put two badges on the page and I can give each one a different name.

As for that very sophisticated accordion I built to show you the programme, that's just an HTML `<details>` element.

## Why is there JavaScript on this page?

This is my favourite command in Kiem so far.

```sh
npm run kiem -- why /events/next --js
```

Here's what I got with `0.0.1-alpha.6`.

```text
/events/next  ·  static

Direct JavaScript  2,451 B
  Source    Kiem runtime · /_kiem/client-769359f4c162.js
  Scope     Uncompressed bytes. Imports and scripts added at runtime are excluded.
  Features  data-value · data-model (text)
  Bindings  src/pages/events/[edition].kiem → src/components/Badge.kiem
```

The number is the size of the scripts referenced directly by this page, before compression. The last line tells me which file to open. That's the bit I usually spend the most time figuring out.

Now change `next` to `previous`.

```text
/events/previous  ·  static

Direct JavaScript  0 B
```

The reference to `Badge` is right there in the template for both pages. By the time Kiem decides which JavaScript to include, it knows that the badge didn't make it into the HTML for the previous edition.

Both pages are static. Only one of them needs JavaScript.

You can try that without installing anything. Open [the next meetup](/demos/kiem-meetup/events/next/), click **Edit in Playground** and change `"upcoming": true` to `"upcoming": false` in **Data**. Keep an eye on the JS count in the bottom right. I put the badge directly in the template for the playground, so you can see the whole thing in one file.

And if I'd like to keep the archive that way, I can put this in CI.

```sh
npm run kiem -- check /events/previous --static --max-js 0
```

I tried removing `data-if="upcoming"` and running that command again. The build was still static, but the check failed with `JS_BUDGET` and pointed me to `Badge.kiem`.

## Couldn't I do this in Astro?

Absolutely. I could build that badge with [a few lines of JavaScript in an Astro component](https://docs.astro.build/en/guides/client-side-scripts/). If I already had a Vue component for it, I could [use that as an island](https://docs.astro.build/en/concepts/islands/) as well.

I still really like that about Astro.

What I wanted to play around with in Kiem is how far I could get with a small set of things the compiler understands. It knows that `name` exists, that it's a string, that there's a text input writing to it and that there's an `output` reading from it.

That gives me a fairly nice error message when I inevitably type `nmae`. Here's an excerpt.

```text
error[UNKNOWN_STATE_KEY]  Unknown data-state key "nmae"
  → src/components/Badge.kiem:4:24  ·  route /events/next

  Help  Did you mean "name"?
```

There's a very real trade-off here. Local state in Kiem is a flat JSON object. You can't just throw arbitrary JavaScript into those attributes. For more involved behaviour, you can write a regular script. If most of my application already lived in Vue, I'd keep using Vue.

## The bit I care about most

Two people who've influenced how I'm designing Kiem have both spoken at devs.gent. In fact, we managed to get them on the same evening.

At [our March meetup](https://devs.gent/meetups/march-meetup-2026), Brecht De Ruyte ([@utilitybend](https://utilitybend.com/)) showed how much UI state you can work with in CSS. Bramus ([@bramus](https://www.bram.us/)) pushed View Transitions about as far as he could. Have a look at [his scroll-driven animation demos](https://scroll-driven-animations.style/) if you've got a few hours to spare.

I love coming out of a talk thinking, “Wait, I can already do that in the browser?”

Then there's the question of how to make that browser feature easy to use. One of my favourite examples is [how Astro handles View Transitions](https://docs.astro.build/en/guides/view-transitions/). With `<ClientRouter />` in my layout, I can put `transition:name="cover"` on a thumbnail and on the big cover image on the next page. I can explain how the two are related by pointing at the HTML.

Sometimes the nicest thing I can do in Kiem is leave well enough alone. Go back to [the previous meetup](/demos/kiem-meetup/events/previous/), open the programme and watch the background change. Here's all I added for that.

```css
details[open] {
  background: #e2f5cd;
}
```

The browser already keeps track of whether the programme is open. It even gives me an attribute I can style. Imagine if I'd made you write `data-state='{"open":false}'` for that.

There's a sentence in [Kiem's design principles](https://github.com/Kiemlabs/kiem/blob/main/docs/design-principles.md) that sums up where I'd like to take this.

> After six months with Kiem, a developer should be better at building websites, including the ones they build without Kiem.

Imagine I wrap a component in a link.

```html
<a href="/events/next/"><ViewMeetup /></a>
```

Looks fine. Now imagine someone changes `ViewMeetup.kiem` to render a button.

Kiem checks the HTML once those pieces come together.

```text
error[NESTED_CONTROL]  <button> cannot be inside <a>
```

In this case, I'd get rid of the button and style the link. It takes me to another page, so I want a link. That's also what I'd do in Astro, Laravel or a plain HTML file.

There's quite a bit of work left here. For example, that particular error currently points me to the generated HTML. I'd love for it to show me the line in each of the two files that caused it.

## Give it a go

Kiem is [open source](https://github.com/Kiemlabs/kiem) and very much in alpha. The first website I can point you to that's built with Kiem is [kiem.build](https://kiem.build/) itself.

There's a [playground](https://play.kiem.build/) if you just want to mess around with it. **Copy link** lets you send me exactly what you wrote, which is particularly handy if you manage to break something.

I also tried the same idea with CSS. [Take a walk through Ghent](https://play.kiem.build/#stack), scroll through the cards and switch **Settings → Motion** off. You still get the same list of places. Turn it back on and open **Motion CSS** to see how the cards stack. Motion is an experiment. It's off by default, and the link remembers I turned it on for this example.

I wrote a [whole post about the seventh card](/blog/26-12-29-scroll-driven-animations-in-kiem). Apparently I had a lot to say about it.

If you have Node.js 22.18 or newer, you can also start a project locally. The meetup examples work with the version on npm.

```sh
npm create kiem meetup
cd meetup
npm run dev
```

Pick **Minimal** and say yes when it asks to install dependencies. You can drop the first three snippets into the corresponding files, or [follow the meetup guide](https://kiem.build/guide/) to build a slightly more useful website.

Want to try [Motion](https://kiem.build/motion/) too? With Kiem `0.0.1-alpha.7` or later, run `npm run kiem -- add motion` in the project folder.

If you do give it a go, I'd love to know where you got stuck. Especially if you wrote something you were convinced was perfectly valid HTML and Kiem disagreed with you. [Please open an issue](https://github.com/Kiemlabs/kiem/issues).

Oh, and in case you were wondering about the little plant in the logo, [*kiem*](https://dictionary.cambridge.org/dictionary/dutch-english/kiem) is Dutch for the start of something that can grow.

I got to name a web framework in Dutch. I'm quite happy about that.
