---
title: "Belgium Is About to Lose 1.1.1.1"
description: "Cloudflare will withdraw its public DNS resolver 1.1.1.1 from Belgium on 2 January 2027 after a court order backed by €100,000 daily penalties. Here's why I support that decision and what to do before January."
pubDate: "2026-12-10T17:00:00+01:00"
author: Elian Van Cutsem
tags:
  - Cloudflare
  - DNS
  - Open Web
draft: false
---

On 2 January 2027, 1.1.1.1 stops working in Belgium.

Not because Cloudflare wants it to. Not because the service failed. Because a court in Brussels ordered Cloudflare, Google and Cisco to block access to allegedly infringing websites through their public DNS resolvers, and backed that order with a penalty of €100,000 per day.

Cloudflare has announced that it will withdraw 1.1.1.1 from Belgium instead. I fully support that decision. And I'm deeply disappointed by the judge's decision and what it means for my country.

This is a sad day for the free and open internet. I live in Belgium. I build on the internet here. Today it got a little smaller.

## What actually happened

The order comes from the French-speaking Commercial Court of Brussels, at the request of rightsholders DAZN and The 12th Player. The [revised order of 20 August 2026](https://bpp.economie.fgov.be/bpp-portal/sites/default/files/2026-09/1Dazn2.pdf) requires Cloudflare, Google and Cisco to block access from Belgium to specified domains on match days through their public DNS resolvers.

This didn't start this week. In March 2025, the court issued an _ex parte_ order, without Cloudflare's involvement, and only notified the company weeks later, in April. Cloudflare has challenged it for over a year with expert reports and evidence, and tried to talk to the rightsholders about suspending the penalties while the case is litigated. The fines were kept at bay for a while. Now they're set to start accruing in January, before the appeal can even be heard.

Cloudflare has appealed, but it doesn't expect to avoid at least a temporary removal of 1.1.1.1 from Belgium while it challenges the order.

To be precise: the court didn't order Cloudflare to shut down 1.1.1.1. But faced with penalties of €100,000 a day and what it considers an unworkable redesign of its resolver for country-specific content blocking, Cloudflare says withdrawing the service is its only viable option.

## Why refusing to block was the right call

A public DNS resolver is infrastructure. It translates a name like `elian.codes` into an IP address. It doesn't host content, it doesn't stream video and it doesn't decide what's legal. Asking it to block websites is like asking the phone book to censor phone numbers.

This is where I agree with Cloudflare. A DNS block can stop users of one particular resolver from reaching a domain, but it doesn't remove the infringing content. At the same time, blocking a domain can affect everything hosted there, including legitimate content. In my view, the cost of interfering at this layer is disproportionate to what it achieves.

The risk isn't abstract. Cloudflare reports receiving DNS queries from Belgian residential networks, but also from networks operated by hospitals, universities, financial institutions and public bodies. And it has no way to directly alert the individual users of a public resolver.

From 2 January, devices relying solely on 1.1.1.1 may be unable to resolve new domain names as cached answers expire. Websites and apps can then fail to load with no clear explanation of what changed. Imagine being a network administrator trying to diagnose that on the first weekend of the year.

Changing DNS settings is easy enough on most computers. It can be much harder on equipment with a hardcoded resolver, like some routers and smart home devices. After Quad9 withdrew from France, there were [reports of exactly this problem](https://www.techtimes.com/articles/331478/20261125/quad9-quits-france-after-court-penalty-hard-wired-routers-now-get-refusals-not-websites.htm).

The withdrawal also relies on IP geolocation, which is imperfect. Cloudflare warns that users near the Belgian border could be affected if their IP address is classified as Belgian. So the impact doesn't even stop at the border of the country where the order applies.

## This isn't an isolated case

Belgium isn't the first country to do this, and that's exactly the problem.

Quad9, the Swiss non-profit behind 9.9.9.9, [withdrew its service from France on 24 November 2026](https://quad9.net/news/blog/quad9-service-deactivation-in-france/) after a court upheld demands from sports rightsholder beIN. In its [October announcement](https://quad9.net/news/blog/au-revoir-france/), Quad9 described the €1,000 daily penalty and roughly 20 other pending blocking cases in France.

Cloudflare reports that courts in Germany, Portugal and France have reached different outcomes on demands involving DNS blocking. The Belgian case is one more example of how country-by-country obligations lead to a fragmented experience of the same global service.

That's what concerns me most: the same resolver can be available in one country and unavailable in the next, even when nothing about the websites people actually want to visit has changed. Every country that follows this path makes the internet a little more fragmented.

## What to do before 2 January

If you're in Belgium, check whether you're affected. Open [one.one.one.one/help](https://one.one.one.one/help) on the device and network you want to check, and look at "Connected to 1.1.1.1". If it says "Yes", your DNS queries currently go to 1.1.1.1, even if you never set that up yourself. Your router, company network or internet provider may be forwarding queries there.

If you're relying on the public resolver, change your DNS settings before 2 January. For most home users, switching back to the automatic DNS from your internet provider is the simplest option. Check your router and other devices too. If you're on a work network with a managed DNS configuration, talk to your IT administrator.

**Cloudflare itself isn't leaving Belgium.** This only concerns its public recursive DNS resolver, not Cloudflare's authoritative DNS hosting, CDN, Workers, Pages, D1 or R2. Websites and applications running on Cloudflare (like this one) don't need to move. Cloudflare also explicitly confirms that WARP and Zero Trust are unaffected.

And tell people. Cloudflare has already contacted the Centre for Cybersecurity Belgium (CCB) to help spread the word, because the best mitigation right now is simply that as many affected people as possible know this is coming. The organisations that will be hit hardest are the ones that won't know what the problem is on 2 January.

## Where I stand

Rightsholders have a legitimate interest in preventing piracy. DAZN pays for sports rights, and illegal streams undermine that. Nobody serious disputes that.

But the remedy matters. I'd rather see enforcement aimed at the operators distributing infringing content, their hosting infrastructure and their revenue, than at the availability of a public resolver.

There's an important distinction here, too. DNS filtering isn't inherently wrong: services like Quad9 offer security filtering to protect users from malicious domains. Choosing a resolver because of its security features is very different from forcing a public resolver to implement country-specific content restrictions. That distinction is worth protecting.

I'm disappointed that the penalties start before Cloudflare's appeal can even be heard. The people who risk losing access are ordinary internet users and organisations that rely on a working DNS resolver. They're not the ones responsible for the infringement.

So if you're a DAZN subscriber, please consider cancelling your subscription. If you share my concerns, tell DAZN why, respectfully. Rightsholders are entitled to defend their rights, and we're entitled to decide which companies we support with our money. I'd rather support broadcasters that go after piracy without driving public internet infrastructure out of my country.

I hope the appeal succeeds, and I hope policymakers and rightsholders reconsider this approach before another country follows. The internet works because its basic infrastructure is neutral, boring and the same everywhere. Every time a court treats it as a content filter, we lose a little of that. And on 2 January, Belgium loses 1.1.1.1 entirely.

## Sources

- [Cloudflare's announcement, 10 December 2026](https://blog.cloudflare.com/1111-withdrawal-from-belgium/)
- [French-speaking Commercial Court of Brussels, revised order of 20 August 2026](https://bpp.economie.fgov.be/bpp-portal/sites/default/files/2026-09/1Dazn2.pdf), published by FPS Economy
- [Quad9: Farewell, France (22 October 2026)](https://quad9.net/news/blog/au-revoir-france/) and [service deactivation in France (24 November 2026)](https://quad9.net/news/blog/quad9-service-deactivation-in-france/)
- [TechTimes: device disruption following Quad9's withdrawal](https://www.techtimes.com/articles/331478/20261125/quad9-quits-france-after-court-penalty-hard-wired-routers-now-get-refusals-not-websites.htm)
