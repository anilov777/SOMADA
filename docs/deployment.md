# Deploy and share the full application

The repository includes a [Render Blueprint](../render.yaml) for a Node.js web service. It runs the login, protected dashboards, and API routes together. GitHub remains the private source repository; Render hosts the website at an HTTPS address that you can share with anyone. Recipients do not need GitHub access or a local installation.

## First deployment

1. Sign in to the [Render Dashboard](https://dashboard.render.com/), using the GitHub account that owns `anilov777/SOMADA`.
2. Select **New > Blueprint**. Connect GitHub and grant Render access to this repository. The repository can stay private.
3. Select `anilov777/SOMADA`, branch `main`, and the root `render.yaml` file.
4. Enter a different strong password for each of the six `DEMO_*_PASSWORD` variables when prompted. Store the values in Render's private environment settings. The Blueprint deliberately contains no passwords; local `.env.local` is not uploaded.
5. Review the proposed service, `somada-laboratory`. The configuration selects the **Free** compute plan and Singapore region. Click **Deploy Blueprint**.
6. Wait for the service to become **Live**, then open the HTTPS URL shown on its overview page. Verify a sign-in using the matching account ID from the [README](../README.md).

The service builds with Node.js 24.21.0 using `npm ci --include=dev --no-audit --no-fund` followed by `npm run build`. It starts with `npm start -- --hostname 0.0.0.0`; Next.js reads Render's `PORT` environment variable. The public login page `/` is the health check. No static export or GitHub Pages setting is needed.

If you already deployed this Blueprint and later add a secret, set it manually on the service's **Environment** page. Render only prompts for `sync: false` values during initial Blueprint creation. Redeploy after updating passwords. An empty password disables its fixed login.

The app uses Render's automatically supplied `RENDER_EXTERNAL_URL` for mutation-origin checks, Secure cookies, and logout redirects behind the HTTPS proxy. If you use a custom domain or another host, set `APP_ORIGIN` to the exact public origin, such as `https://lab.example.edu`, without a path or query. This overrides the Render URL. Forwarded request headers cannot select an allowed origin.

## Share the website

Copy the service's actual HTTPS URL from Render and send it to your reviewer. An address might look like `https://somada-laboratory.onrender.com`; Render assigns the final address, so use the one shown in your dashboard.

Give each reviewer the account ID and password for the role they need. They open the URL in any supported browser and sign in. Your computer can be switched off after deployment. The GitHub repository and server environment settings stay private; browser assets and the public login page are accessible to visitors.

Pushes to `main` automatically rebuild and redeploy the service while retaining its URL. Each redeploy restarts the app and resets the current prototype's data and sessions.

## Prototype hosting limits

This deployment runs the existing classroom prototype. All records, managed accounts, and sessions live in one Node process and reset when that process restarts. Keep a single instance; extra instances would have separate data and sessions. A paid hosting plan alone does not add persistent storage to the application.

Render's Free web service sleeps after 15 minutes without inbound traffic, and waking it can take about a minute. Sleep, restarts, and redeploys reset this app's in-memory state. The Free plan also has usage limits. See [Render's Free service limits](https://render.com/docs/free).

Durable records and reliable sessions require a database and a persistent/shared session implementation before this is used for real laboratory operations. See [security and prototype limits](security.md).

Official setup references: [Next.js on Render](https://render.com/docs/deploy-nextjs-app), [Render Blueprints](https://render.com/docs/infrastructure-as-code), and [private environment variables](https://render.com/docs/configure-environment-variables).
