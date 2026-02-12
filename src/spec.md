# Specification

## Summary
**Goal:** Convert the app into an Only Up-style vertical climbing platformer where the score is the maximum height reached.

**Planned changes:**
- Update `frontend/src/components/GamePanel.tsx` to implement a vertical scrolling platformer: spawn a starting platform, generate platforms upward, add left/right movement, jumping, gravity, and platform collision/landing.
- Implement camera upward follow and game-over when the player falls below a death line; track and display current height and max height in a HUD (in meters or equivalent units).
- On game over, submit the run’s max height (as an integer) via the existing `submitScore` flow only when authenticated with Internet Identity; show an English message when login is required and surface submission errors without crashing.
- Update user-facing branding/copy in `frontend/src/App.tsx`, `frontend/src/components/HomePanel.tsx`, and `frontend/index.html` to describe an Only Up-style climbing game, in English.
- Use Only Up-themed generated assets (player, platform, background, logo) from `frontend/public/assets/generated` in the game canvas and app shell, with graceful non-image fallbacks if loading fails.

**User-visible outcome:** Users can play an Only Up-style vertical climbing game with upward-scrolling camera, see their current/max height, and (when logged in) have their best height submitted on game over; the UI and branding match the Only Up theme and use the provided art assets.
