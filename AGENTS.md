# Lamma Laab — project guidance

- Treat this repository as the source of truth for the Egyptian Arabic multiplayer and solo game platform. Preserve existing player accounts, room links, game rules, and compatibility with both Worker and Pages deployments.
- For any UI change, read `.agents/skills/ui-ux-pro-max/SKILL.md` and its relevant accessibility/RTL guidance. Use the bundled offline design search when Python is available. Prefer clear user journeys over decorative complexity.
- New users must immediately understand the three paths: play solo, create a room, or join a friend's room. Explain the controls and next action in Egyptian Arabic; label any account requirement before the action.
- Design mobile-first and RTL-first. Check contrast, visible keyboard focus, touch targets, responsive overflow, reduced motion, empty/loading/error/success states, and readable Arabic. Use distinct game artwork and labels; never rely on color or icons alone.
- Mark new player-facing games and features «جديد» where players can find them. Remove the label when it no longer describes a recent addition.
- Keep actionable errors close to the relevant action, preserve user input on failure, and avoid exposing internal server details.
- Route sheet dismissals through one handler. Test backdrop taps, dragging from inside, Escape, browser Back, and focus returning to the opener. Validate Worker responses before replacing room state.
- Use free-tier services only. Keep server-only secrets out of the repository and static frontend. Keep D1 authoritative until its data is safely migrated, verified, and the Supabase cutover is explicitly ready.
- Before publishing, run `npm run test:local`, check relevant browser flows when available, and verify deployment results. Do not claim a feature or deployment is tested unless it actually passed.
- For each requested app update, own the release end to end. Implement and test it, publish it on `main` after checking the remote branch, verify GitHub Pages deployment and its live checks, and test the changed path on the public site. If a release is blocked, report the exact failing or waiting step and which site still serves the previous revision.
- Retain durable lessons in this file when specific to Lamma Laab; capture reusable, independently useful procedures in project or personal skills without duplicating rules or storing credentials.

The UI/UX Pro Max skill is vendored from Next Level Builder under its included MIT license; upstream snapshot `6bebbb93e759b849b259e86804f1b281aacd3ddc`.
