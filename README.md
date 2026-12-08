# Pecking Order

**Can you beat Reddit's gut?** A daily game for Reddit, built on Devvit Web for Reddit's Game of the Day Hackathon.

## How it works
Every day there's one puzzle: rank five things by a real fact (which came first, which is bigger, which is hotter...).
The puzzles are picked so your instinct is often wrong. Did you know woolly mammoths were still alive when the Great Pyramid was built?

- **Your first guess is your gut.** It goes up against the crowd's.
- Every player's first guess is combined into one **crowd ranking** (Borda count), which is scored against the truth too.
- When you finish you see **your gut vs the crowd's gut**, where the crowd put each item, and the crowd's **biggest blunder** of the day.
- Then keep guessing (5 tries in total) until you solve it.
- **Post your result** to the thread as a spoiler-tagged comment and argue about the blunder.
- Two streaks: days solved, and days you beat the crowd.
- A new puzzle is posted automatically every day at 00:00 UTC. Results freeze when the day ends.
- Until 5 players have guessed, the game says the crowd is still forming rather than faking a verdict.

Tap the hen, and mute the sound with the button at the top right.

## Built with
Devvit Web, React, TypeScript, Vite, Hono, Devvit Redis, Web Audio API.

## Development
```sh
npm install
npx devvit login
npx devvit upload                      # keep it private; do not publish
npx devvit playtest <your_subreddit>
npm run preview                        # local preview with a fake backend
```
Use the subreddit menu item "Post today's Pecking Order" to create a post.
