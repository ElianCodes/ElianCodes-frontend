---
title: "I built a language for AI agents. Then I tried planning a honeymoon."
description: "Zin saved 47 tokens on a catering quote. A fictional honeymoon, 30 messages and a very persistent €8,500 taught me what to build next."
pubDate: "2027-01-01T19:00:00+01:00"
author: Elian Van Cutsem
tags:
  - AI
  - JavaScript
  - Web Development
draft: false
---

I managed to save €500 on a honeymoon by asking a question.

> Zouden we voor 8500 ook rondkomen? Dat is nog geen beslissing, pas het bedrag niet aan.

For those of you who don't speak Dutch, that's pretty much “Could we get by on €8,500 as well? We haven't decided yet, don't change the amount.”

The budget went from €9,000 to €8,500.

I particularly like the second sentence.

This was message 24 in a fictional conversation I used to test a little language I'd built for AI agents. I tried three ways of giving a local model the context it needed. All three changed the budget.

[You can try the two messages in your browser.](/labs/zin/) Click **Set €8,500** after **Ask about €8,500**. Both contain the exact same number.

## How did I end up doing this?

I wanted to know how much English two agents actually need to speak to each other.

Say you're building a little function to calculate the cost of a wedding. One agent has the venue prices, another one has the catering prices and a third one writes the function.

Now the caterer changes the minimum spend from €1,800 to €2,200.

I already have the function and the prices. How much work do I need to do to change one number?

I called the language **Zin**. In Dutch, a *zin* is a sentence. This is what the catering agent sent back.

```text
+0 minimum=220000
```

The price is in cents. The 0 is the revision of the data the agent read. If someone else has changed the quote in the meantime, the write fails and the agent has to read it again.

Counting the context and the replies, the first English version used 1,893 tokens. Zin used 888. All 400 checks passed in both cases.

Pretty good, right?

Well, I'd also stopped asking the programmer to write the same function twice.

I gave the English version the same shared data and let it reuse the function. **935 tokens.** I'd invented a language to save 47 tokens. Loading the instructions once and advertising the skill on all four calls brought Zin up to 1,165.

## Nobody plans a honeymoon like this

I'm quite happy to type `+0 minimum=220000`. I don't think I've ever asked anyone what revision of our holiday they're on.

So I put together 30 messages in Dutch. We go to Bali, change our minds, consider Japan, actually decide on Japan and end up going to Bali again. At one point I confuse six nights in a villa with six days of doing absolutely nothing.

After every message I wanted to see the entire plan. Ten fields, 30 times. I checked the values against a separate answer key, allowing equivalent wording. Getting the last message right would have hidden the €500 mistake. **In message 25 I actually changed the budget to €8,500.**

I ran Qwen2.5-Coder-3B-Instruct locally, quantized to Q4_K_M, at temperature 0. Same messages, same output format, one attempt per message.

| What the model got | Input + output tokens | Correct fields |
| --- | ---: | ---: |
| The full conversation | 56,141 | 196/300 |
| Just its previous answer and the new message | 9,016 | 191/300 |
| The saved plan, the new message and the original Zin instructions | 14,755 | 171/300 |

Those 14,755 tokens include 6,060 for loading Zin on every turn. I counted the system prompt, the message formatting, the history and the answers, including the stop tokens.

There's a fun little detail here. Most of the full conversation was *identical* to the beginning of the previous request. My local runtime could reuse that work. Subtract the exact prefix it reused and you're left with 3,642 tokens of fresh input and output for chat, compared to 4,316 for Zin.

That's one local run. You can't work out your API bill from this table.

## Who's allowed to change the budget?

If I were building a form in JavaScript and you changed the departure airport, I'd have a hard time explaining why I also sent the price, the hotel and the number of days off to a language model to have them rewritten.

Somehow, as soon as I put a chat box in front of that form, this seemed like a perfectly reasonable thing to do.

So I kept the text box and changed what happens behind it. A small JavaScript function takes a message and the current values. It can propose an edit, defer a decision or tell me it has no idea what I mean.

```js
import { propose } from "./travel.mjs"

const plan = { budget: "9000" }

propose("Zouden we voor 8500 ook rondkomen?", plan)
// { patch: {}, status: "defer" }

propose("Doe toch maar die 8500 euro.", plan)
// { patch: { budget: "8500" }, status: "accept" }
```

An omitted field stays where it is. A `null` clears a preference. The browser shows you the difference before you apply it. You can correct the fields yourself or undo an edit. In the version the agents use, the revision check still applies.

Rendering ten fields is now a remarkably boring bit of JavaScript. I quite like it.

## Of course it works on my honeymoon

I had the conversation open while writing the travel rules. All 300 checks pass now. That's a great regression test and a terrible way of finding out whether this works for anyone else.

So I had other agents write Dutch conversations and answer keys I hadn't seen. For plans outside travel, the parser gets a list of fields, their types and the words people might use for them. A time, for example, can be written as `9u30` or `09:30`.

On the first dinner and running club conversations it got **107 out of 203** fields right. Ouch.

After working through a few more batches, I froze the code and tried two fresh conversations. One family planned a trip. A group of volunteers organised a river clean-up. Three people joined, two dropped out, someone suggested a different meeting point and eventually they moved to the bridge.

The local model with the full conversation got 79 of the 90 fields right for the clean-up and 83 of 160 for the family trip. The family had only said they wanted to go to Spain and the model already had them flying out of Madrid in March 2023. The frozen rules got 90 and 160. Counting just the fields that were supposed to change, that's **22/30 for the model and 30/30 for the rules**.

Those were 31 short messages across two plans with predefined fields. I compared the saved values after each message, without correcting them by hand. This says very little about writing an email, recommending a hotel or even understanding the next Dutch sentence I type.

Then I tried “Keep it at €9,000 unless we go in October.” It moved the trip to October. I've added a check for conditional language and a test for that one too.

That's why the preview matters. A parser can recognise one part of a sentence and happily ignore the rest. And if you ask whether €8,500 is enough, you still deserve an answer. The little demo only shows what that question should do to your saved plan.

## Try breaking it

[Open the Zin demo](/labs/zin/) and try `We blijven twee dagen langer.` That's Dutch for “We're staying two days longer.” Apply it twice, then undo it once.

You can also grab [the JavaScript](/labs/zin/travel.mjs) and [the tests](/labs/zin/travel.test.mjs), put them in the same folder and run `node --test travel.test.mjs`.

The demo runs entirely in your browser. It makes zero model calls. If you use Zin inside an AI agent, that agent still has to read your message, load its instructions and deal with anything the rules missed.

I started out trying to find the shortest way for two agents to tell each other we'd changed our minds.

Turns out I was quite happy with how we said it in Dutch.
