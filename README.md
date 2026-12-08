# Pecking Order

Entry for [Reddit's Game of the Day Hackathon](https://redditgameofday2026.devpost.com/) (Devpost).
A bite-sized daily game built on **Devvit Web** using Interactive Posts.

## Goals (from the judging criteria)
- Delightful UX: fast onboarding, clear visual identity, fits the viewport
- Polish: close to publishable, compliant with Devvit Rules
- Reddit-y: community-minded (comments, flair, streaks), not Reddit-themed
- Daily content: fresh, fair, solvable challenge every day

## The game
Each day, rank five things from one end of a scale to the other (tallest to shortest, oldest to newest...).
You get 5 tries; every try tells you which slots are right. Finish to see the real values, your streak,
how the community did, and the item everyone got wrong on their first guess. A new post goes up every day at 00:00 UTC.

## Run it
```sh
npm install
npx devvit login
npx devvit upload          # create the app listing (keep it private, do not publish)
npx devvit playtest <your_test_subreddit>
```
Then use the subreddit menu "Post today's Pecking Order" to create a post.

## Submission checklist
- [ ] App listing link (developers.reddit.com)
- [ ] Demo post link (public post in your subreddit)
- [ ] Do NOT publish the app for review; keep it private
- [ ] (Optional) Developer satisfaction survey
