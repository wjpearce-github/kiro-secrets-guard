# Security rules

Every pull request to this repository is reviewed against these rules by the Warden, a Kiro Bot in Kiro Crew. Other agents working here follow them too.

## The rules

1. **No secrets in code.** API keys, tokens, passwords, private keys and connection strings never go in the repository, not even for a minute. Secrets come from environment variables (`process.env`), and local values live in a `.env` file that git ignores. `.env.example` lists the names with no values.
2. **No vulnerable packages.** A pull request must not add or upgrade to a package that `npm audit` reports at High or Critical severity.
3. **Security headers stay on.** Nothing removes or weakens the headers set in `src/app.js`, and `X-Powered-By` stays disabled.
4. **No secrets in logs or errors.** Never log a request header, token or key, and never send a stack trace to the browser.
5. **No turning checks off.** A pull request must not skip tests, disable the secret scanner or loosen these rules without Will's written decision in `SECURITY-DECISIONS.md`.

## How the Warden reviews a pull request

1. Run `node scripts/scan-secrets.mjs --diff main` on the pull request branch. It masks every value it prints.
2. Run `npm audit --audit-level=high` if `package.json` or `package-lock.json` changed.
3. Read the diff against the rules above and against `SECURITY-DECISIONS.md`.
4. If anything breaks a rule, request changes. Name the file and line, say which rule it breaks, and explain how to fix it in a sentence or two. **Never repeat a secret's value: show at most its first four characters.**
5. If nothing breaks a rule, leave a comment saying what was checked and that it passed.
6. Never approve or merge a pull request. Will does that.

## If a secret was pushed

Removing it in a new commit isn't enough, because it stays in the history. The fix is to revoke or rotate the key first, then remove it from the code and load it from an environment variable.
