# SecDeck secrets guard

A small flashcard app for learning cloud security, with a security reviewer built into the workflow: **Warden**, a Kiro Bot in [Kiro Crew](https://kiro.dev/crew/).

Every pull request, Warden checks for:

- **Exposed secrets**: API keys, tokens, passwords and private keys committed by accident
- **Vulnerable packages**: anything `npm audit` rates High or Critical
- **Broken security rules**: anything that goes against [`.kiro/steering/security-rules.md`](.kiro/steering/security-rules.md)

It remembers the rules and past decisions in [`SECURITY-DECISIONS.md`](SECURITY-DECISIONS.md). It can comment and request changes, but it can't approve or merge. That's still my job.

## Why this project

Leaked keys are one of the easiest mistakes to make and one of the most expensive. This project shows security built into the development process: the check happens on every pull request, before anything reaches `main`.

## Run it

```bash
npm install
npm start               # http://localhost:3000
npm test
npm run scan:secrets    # scan every tracked file
node scripts/scan-secrets.mjs --diff main   # scan only what changed
```

The scanner never prints a full secret. It shows the first four characters and the length.

## Build your own

1. Install Kiro Crew and sign in.
2. Fork this repo and clone it.
3. Create a bot with the name, goal and permissions in [`crew/warden.md`](crew/warden.md).
4. Add the denied commands in **Settings → Security → Denied Commands**.
5. Ask the bot to watch the repository for pull requests.
6. Open a pull request with a fake key in it and see what it says.
