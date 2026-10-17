# CodeHawks

The user's personal coding school: plain HTML, CSS, and JavaScript with no build step.
- README.md explains the app.
- docs/GUIDE.md walks through every screen.
- docs/ADDING-LESSONS.md covers writing lessons.

The user is learning to code. Explain things in plain words, step by step.

## Save every working change to GitHub (automatic)

The user does not want to run git commands. After you implement something they asked for:

1. Check that it works:
   - `node tools/check-lessons.js` passes.
   - `node --check` passes on every JavaScript file you changed.
   - You tried the change in the browser preview (the `codehawks` server in `.claude/launch.json`).
2. If it works, commit it right away on `main` with a short, plain message that says what changed and why. Then run `git push`. Don't ask first.
3. If it doesn't work yet, don't commit. Fix it first, or tell the user what's wrong.

Keep each commit to one change. Don't use branches or pull requests unless the user asks. Never commit passwords, tokens, or personal data.

GitHub: https://github.com/Tygaclaw/codehawks (private). The GitHub CLI is installed at `C:\Program Files\GitHub CLI\gh.exe` and signed in.
