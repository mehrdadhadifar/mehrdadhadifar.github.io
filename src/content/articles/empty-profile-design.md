---
title: "The design looked great, until the profile was empty"
description: "Our work was often late, and we kept redoing it. What changed when I brought developers into design conversations before any code was written."
publishedAt: 2026-12-08
topics: ["Leadership", "Product", "Collaboration"]
---

We were moving the profile section of our app into the bottom navigation, and the new design looked good. The screen was full and balanced, and everything had its place.

Then we thought about the people who would use it. Many of them hadn't filled in their profile. On their phones, the same screen would have a big blank space in it.

We noticed before writing any code, because we were looking at it together: the product and design team, me, and the developer who was going to build it.

## How we used to work

Before that, our process was simple. The design was finished, it became a ticket, and an Android developer built it.

The work was often late, and we kept redoing things. From the outside, it looked like a productivity problem: the team needed to go faster, or estimate better.

But a lot of that rework had nothing to do with speed. We were finding problems after the screen was built, when they cost the most to fix. The people who could have seen them earlier weren't asked until the decisions had been made.

## What I changed

I started bringing developers into the conversation before implementation began.

For the profile, that meant a small group: the product and UI/UX team, me, and one developer. I didn't invite the whole Android team. I invited the person who had built the existing profile and would be making the change.

I was also clear about our role. We were there to suggest, and the decision stayed with product and design.

## What we found together

Three suggestions came out of those conversations. Some were the developer's and some were mine.

**Design for the profile people really have.** The design assumed that everyone had enough information to fill the screen. The suggestion was to have two versions: a detailed one, and a smaller one for people who had shared less.

**Sort out the navigation first.** Moving the profile meant changing how people reached it from different parts of the app, and those parts lived in separate modules. On a design, that's an arrow between two screens. In the code, it was a problem to solve before we started.

**Use one page for viewing and editing.** The two were almost the same, so we could build a single page and switch between the two modes with a flag. That gave us one page to build and maintain instead of two.

All three were accepted.

It wasn't only the engineers who found things. As we talked, the product team sometimes spotted problems in their own design that they hadn't seen before.

None of this means the design was bad. A designer has to picture the screen at its best. A developer who has worked on it for a while knows what the data really looks like. You need both, and you need them at the same time.

## When we don't agree

It isn't always this easy. Sometimes the developers want one thing and the designers want another.

When that happens, I try to be the first to step in and suggest a solution that works for both sides. Sometimes that isn't enough, and the original design stays as it was.

You could say that we ended up back where we started, but I don't think we did. Now everyone knows why. The developer building the screen understands what it's for, and the designer knows what it will cost. **Developers don't need to win every discussion. They need to be heard, and to understand the decision.**

## Did it work?

I don't have a chart to show you. I do believe it saved us rework on this feature. We didn't have to build the screen, discover the empty profiles, and redesign it. And we didn't build two pages where one was enough.

## If you want to try it

- **Invite one developer, not the whole team.** Choose the person who knows that part of the code and will make the change.
- **Ask what the screen looks like with real data.** No photo, no bio, a very long name. It's a quick question, and it would have caught our problem.
- **Say who decides.** It's easier to suggest freely when everyone knows who has the final say.
- **Explain every "no".** People stop making suggestions when nobody tells them what happened to the last one.

I used to think we had a productivity problem. What we really had was an ownership gap. It's hard to feel responsible for something when the first time you're asked about it is the day you have to build it.
