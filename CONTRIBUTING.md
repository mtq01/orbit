# Contributing to Orbit v2

> [!NOTE]
> This guide is still being finalized as a team. Lanes and tickets will be assigned at our kickoff meeting.

## ‼ What changed

- **All new work merges into `v2-rewrite`.** That's where v2 is being built.
- **`main` holds v1**, the version live on the Chrome Web Store. Only critical v1 fixes go there.
- **`staging` is retired.** Don't branch from it or open PRs into it.

## 🙋🏼‍♂️ Worked on v1? Clean up first

Your local copy still has old branches and files. Start fresh:

```bash
git switch main
git pull
git fetch --prune
git remote set-head origin --auto
git switch v2-rewrite
```

Delete your old local branches (keeps only `main` and `v2-rewrite`):

```bash
git for-each-ref --format='%(refname:short)' refs/heads/ | grep -vxE 'main|v2-rewrite' | xargs git branch -d
```

If Git refuses to delete a branch, it has work that isn't on `main`. Check it with
`git log main..branch-name --oneline`. If you don't need it, force-delete with
`git branch -D branch-name`.

Then remove leftover v1 files that Git ignores (like `node_modules` and `dist`):

```bash
git status --ignored
```

Delete anything listed under "Ignored files" (for example, `rm -rf node_modules dist`).

## 👶🏻 New here? Get set up

```bash
git clone https://github.com/mtq01/orbit.git
cd orbit
git switch v2-rewrite
```

## Install and load the extension

Requirements: Node.js 20.19 or later, and Google Chrome 116 or later.

```bash
npm install
npm run build
```

1. Go to `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `dist/` folder.

After every rebuild, reload the extension **and** the page you're testing.

## ✅ Get access

You need access to two things: the **repo** (to push branches and open PRs) and the
**project board** (to move cards).

1. Send your GitHub username to [Mike](https://github.com/mtq01) in our group chat
2. Accept the email invites. [GitHub notifications](https://github.com/notifications).
3. Check that you can open the [project board](https://github.com/users/mtq01/projects/6).

## 🐮 How we use the board (GitHub Projects - Kanban) 💭

Our [project board](https://github.com/users/mtq01/projects/6) tracks every slice from the
[rebuild plan](docs/REBUILD_PLAN.md). Each slice is a GitHub issue.

| Column | A card moves here when… | Limit |
| --- | --- | --- |
| **Backlog** | It's planned, but waiting on other slices or a team discussion | — |
| **Ready** | Everything it needs is merged, and we agree what "done" means | — |
| **In Progress** | Someone assigned it to themselves and created a branch | 5 |
| **In Review** | The PR is open, the author tested it in Chrome, and build and lint pass | 3 |
| **Done** | The PR is merged into `v2-rewrite` | — |

- If **In Review** is full, review someone's PR before starting anything new.
- Stuck? Leave the card where it is and add the `blocked` label. We'll sort it out at
  the weekly check-in.

## 🫵🏼 Build a slice

1. **Pick a card.** Choose one from **Ready**, assign yourself, and move it to
   **In Progress**.

2. **Create a branch** named with the issue number:

   ```bash
   git switch v2-rewrite
   git pull
   git switch -c feature/12-short-description
   ```

3. **Build it.** Commit small and often, then push:

   ```bash
   git push -u origin feature/12-short-description
   ```

4. **Test it.** Check it works in Chrome, and make sure `npm run build` and
   `npm run lint` pass.

5. **Open a pull request** into `v2-rewrite` (it should be selected automatically).
   - In the description, write `Closes #12` (use your issue number).
   - Move your card to **In Review**.

6. **Get it reviewed.** Be ready to explain your code. This is mandatory.

7. **Merge it.** GitHub closes the issue and moves the card to **Done** for you.
   Then clean up:

   ```bash
   git switch v2-rewrite
   git pull
   git branch -d feature/12-short-description
   ```

## Team rules

- Only **one open PR** at a time, under 400 changed lines.
- **Review someone else's PR** before starting new work.
- Use **lowercase branch names** with the issue number: `feature/12-...`, `fix/15-...`,
  `docs/...`, `chore/...`.
- Changes to `messages.ts`, `types.ts`, or `cleanup.ts` need a quick team check-in first.

## When a slice is done

- [ ] Works when loaded unpacked in Chrome
- [ ] `npm run build` and `npm run lint` pass
- [ ] Works with the keyboard alone, with visible focus, proper roles and labels, and readable contrast
- [ ] Anything drawn on the page is removed when you switch tabs or close the panel
- [ ] One person reviewed it
