# Pecking Order

Entry for [Reddit's Game of the Day Hackathon](https://redditgameofday2026.devpost.com/) (Devpost).
A bite-sized daily game built on **Devvit Web** using Interactive Posts.

## Goals (from the judging criteria)
- Delightful UX: fast onboarding, clear visual identity, fits the viewport
- Polish: close to publishable, compliant with Devvit Rules
- Reddit-y: community-minded (comments, flair, streaks), not Reddit-themed
- Daily content: fresh, fair, solvable challenge every day

## The game
**Pecking Order: can you beat Reddit's gut?** Each day, rank five things by a real fact (which came first, which is bigger...), picked so
that common intuition is wrong. Your *first* guess is your gut. Every player's gut guess is combined (Borda count) into the crowd's ranking,
and the crowd is scored against the truth too. After you finish you see **your gut vs the crowd's gut**, where the crowd put each item,
and the crowd's biggest blunder of the day, plus a comment prompt. You then keep guessing (5 tries total) to solve it.
Streaks: days solved, and days you beat the crowd. Crowd results appear once 5 players have guessed and freeze when the UTC day ends.
A new post goes up every day at 00:00 UTC.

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
