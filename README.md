# Stock Trading Server

Minimal Node.js server for authentication, OTP and stock operations.

## What this repo contains
- Server entry: `app.js`
- Controllers: `controllers/`
- Models: `models/`
- Routes: `routes/`
- Config: `config/` (do NOT commit secrets)

## Setup
1. Create a `.env` file in the project root with required variables. Example keys (do not paste secrets here):

- `PORT`
- `DB_URI`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- `JWT_SECRET`

2. Install dependencies:

```
npm install
```

3. Run the app:

```
npm start
```

Optional: seed sample stock data:

```
node scripts/seedStocks.js
```

## Prepare and push to GitHub (safe)

1. Ensure `.gitignore` is present (this repo includes one that ignores `.env` and keys).

2A. If you already created a GitHub repo, add it and push:

```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <REMOTE_URL>
git push -u origin main
```

2B. Or create & push using GitHub CLI (`gh`):

```
gh repo create <repo-name> --public --source=. --remote=origin --push
```

Notes:
- Double-check `.env` and any `config/` files for embedded secrets before pushing.
- If you want, provide the remote URL and I can run the `git` commands for you.
