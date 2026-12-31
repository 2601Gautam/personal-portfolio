# Gautam's portfolio

Use Node 24. No npm dependencies. Run npm test before publishing.

## GitHub and Vercel

Import the entire repository at https://vercel.com/new. Select Other and leave the root at the repository root. Keep the build command empty. vercel.json selects public as the static output and api/[action].js serves the backend. Do not deploy just public or use GitHub Pages.

Create a dedicated Redis database at https://console.upstash.com and keep eviction off. Choose a region close to the Vercel functions. In the Redis REST tab copy the URL and read/write token. Set these four Vercel environment variables for Production only before deploying.

- ADMIN_PASSWORD is a unique password of 12 to 200 characters.
- UPSTASH_REDIS_REST_URL is the HTTPS endpoint.
- UPSTASH_REDIS_REST_TOKEN is the read/write token.
- GROQ_API_KEY is a fresh server key from https://console.groq.com/keys for openai/gpt-oss-120b.

Never commit secrets. Use separate credentials and storage for previews. Redeploy after changing variables. Set provider usage limits before sharing. The guide sends questions, previous exchanges and portfolio facts to Groq.

## Verify

Open /api/session and check configured is true. Visit /admin and sign in with ADMIN_PASSWORD. Publish a small edit, open / in a private window, and verify the change. Ask the guide about RepoMind. Sign out. The site uses public/content.json until the first publish. During a storage outage it displays that bundled snapshot. Keep regular JSON exports. Replacing the admin password invalidates sessions after redeployment.

## Local edition

Run npm start and open http://127.0.0.1:4187/admin to create a separate local password. Use a different PORT if 4187 is busy. Set GROQ_API_KEY in the local environment for chat. Local data stays in .local. Transfer changes via Export draft in the old admin and Import JSON then Publish on the new deployment. Only enter public information in editor fields, including hidden sections. Review the resume before sharing.

The cloud tests simulate external providers and never use your credentials.
