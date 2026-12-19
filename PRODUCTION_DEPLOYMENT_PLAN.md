# PrepAI zero-budget production deployment plan

**Target.** Launch PrepAI for an initial group of invited users on a Linux server. Use one HTTPS hostname, tagged releases, a tested backup and restore process, and named owners for deployment and incidents. Expand access only after the team verifies capacity and can operate within the free limits. The launch assumes a single server and best-effort availability.

**Budget.** $0 in new spend. Use existing infrastructure or ongoing free allowances. Keep pay-as-you-go, trial-credit dependencies, paid add-ons, and billing upgrades disabled. If a required service cannot be provisioned within those limits, pause the production cutover.

## 1. Server and service choices

| Component | Plan | $0 condition |
| --- | --- | --- |
| Linux server | Use an existing team-controlled Linux machine or VM with reliable public ingress. If none is available, evaluate one Oracle Cloud Infrastructure (OCI) Always Free VM in the tenancy's home region. | Existing hardware qualifies if keeping it online adds no spend on hardware, electricity, or connectivity. OCI requires payment-card verification, can have regional capacity shortages, and may reclaim idle instances. Proceed with OCI only if card verification is acceptable and the instance, boot disk, and public IP fit the current Always Free allowance. [Oracle FAQ](https://www.oracle.com/cloud/free/faq/) · [Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) |
| Web server and TLS | Caddy serves the Vite build, proxies API requests to Express, and obtains and renews HTTPS certificates automatically. Run both processes as separate systemd services. | Use the same VM and existing disk. [Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https) |
| DNS | Use a subdomain of a domain the team already controls, or register a free `dedyn.io` hostname with deSEC. | An owned domain must already be funded. Confirm availability of the provider hostname and team access to its DNS records. [deSEC domain management](https://desec.readthedocs.io/en/latest/dns/domains.html) |
| PostgreSQL | Use the existing Neon deployment if it is team-controlled and has free-tier headroom. Keep production and non-production credentials and databases separate. | Neon currently lists 100 compute-unit hours/month, 1 GB storage, and 5 GB egress per project on Free. Check the actual project limits before launch. [Neon pricing](https://neon.com/pricing) |
| AI | Keep Groq on Free and confirm both configured models are available to the production project. | Set an application-wide request and token budget below the account's actual free limits. [Groq rate limits](https://console.groq.com/docs/rate-limits) · [Groq billing](https://console.groq.com/docs/billing-faqs) |
| Password reset | Use an existing team SMTP relay or Brevo Free with a verified sender. | Brevo currently lists 300 sends per day. Verify real reset delivery from the target VM before enabling public email/password signup. [Brevo pricing](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans) · [Brevo SMTP](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP) |

If the existing server is behind carrier-grade NAT, use a named Cloudflare Tunnel only when the team can use an existing domain on Cloudflare. That path requires a separate proxy trust configuration. With neither usable ingress nor an eligible VM, keep the release in staging. Render's Free web services can remain a preview environment if needed. [Cloudflare Tunnel setup](https://developers.cloudflare.com/tunnel/get-started/) · [Render Free limits](https://render.com/docs/free)

## 2. Naming, DNS, and traffic

| Item | Proposed name or value |
| --- | --- |
| Product | PrepAI |
| Canonical production hostname | `prepai.<existing-domain>` or `prepai-app.dedyn.io` if available |
| Staging hostname | `staging.prepai.<existing-domain>` or `staging.prepai-app.dedyn.io` when needed. Keep staging access restricted and use local staging until a separate public endpoint is needed. |
| Server and service | `prepai-prod-01` and `prepai-api.service` |
| Release | Git tag `vX.Y.Z` with the exact commit SHA recorded |
| DNS | `A` to the server's public IPv4. Publish an `AAAA` record only after IPv6 works end to end. For a changing address, use an authenticated updater and check resolution after address changes. |

Use one canonical origin for the UI and API. At launch, publish DNS with a short TTL if the provider permits it and verify the IP and certificate from a network external to the server. For an existing company domain, add the app record at the current DNS provider. If moving the whole zone to Cloudflare, inventory existing records before changing nameservers. [deSEC dynamic DNS setup](https://desec.readthedocs.io/en/latest/dyndns/configure.html) · [Cloudflare full DNS setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)

```text
Browser -> https://<production-host> -> Caddy
  /                       -> Frontend/dist (SPA fallback for client routes)
  /api, /api/*            -> Express on 127.0.0.1:8000
  /uploads, /uploads/*    -> Express on 127.0.0.1:8000
  /ping, /ready           -> Express on 127.0.0.1:8000 (/ready to be added)
Express -> Neon PostgreSQL, Groq, SMTP
```

For direct ingress, expose TCP 80 and 443. Restrict SSH to administrators using keys and keep Node and PostgreSQL off the public interface. Apply matching cloud and host firewall rules where applicable. Run with an unprivileged service user. Caddy must pass the original path and public host to Express, including for OAuth callbacks and uploaded image URLs. Keep API and upload requests outside the SPA fallback and bypass any shared cache for authenticated responses. [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

## 3. Production configuration

| Setting | Production value |
| --- | --- |
| `VITE_API_URL` | Unset at build time so requests use the public origin. Check CI and Vite production environment files for overrides. |
| `NODE_ENV`, `PORT` | `production`, `8000`. Update the backend listener to bind explicitly to `127.0.0.1` for the same-host proxy topology. |
| `BETTER_AUTH_URL`, `CLIENT_URL` | Both `https://<production-host>`. Keep `BETTER_AUTH_SECRET` stable between releases, separate from staging, and protected in the production secret store. |
| `TRUST_PROXY_HOPS` | `1` when Caddy is the sole proxy and Express is reachable only locally. Reassess for any added CDN or tunnel and verify scheme and client IP handling. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL` | Use production Neon settings with TLS. Update the shared connection config to verify Neon certificates for both Sequelize and Better Auth's PostgreSQL pool. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Separate production Web OAuth client when Google login is enabled. Register the exact redirect URI `https://<production-host>/api/auth/callback/google`. Check whether Google accepts and can verify the chosen hostname for the required branding. |
| `SMTP_URL`, `AUTH_EMAIL_FROM`, `GROQ_API_KEY` | Keep in a restricted systemd environment file or existing team secret store. Test encrypted SMTP submission from the target host and store credentials outside the repo and frontend build. |
| `SERVER_URL` | Unset so the legacy self-ping is skipped. |

Verify Google sign-in with a production test account and complete any required verification. If the selected hostname cannot be approved, gate Google sign-in in the UI and backend and use verified email/password recovery for the pilot. Check existing accounts for Google-only users before switching hosts. If they would lose access, keep their current sign-in path available until they have a tested transition. [Google OAuth redirect requirements](https://developers.google.com/identity/protocols/oauth2/web-server) · [Google OAuth branding and domains](https://support.google.com/cloud/answer/15549049) · [Google domain verification](https://support.google.com/cloud/answer/13804266)

## 4. Changes before launch

- **Database.** Replace startup `sequelize.sync({ alter: true })` in [Backend/config/database.js](Backend/config/database.js) with reviewed, versioned migrations for production. Run schema and account migrations once as a release step and verify the legacy migration in [Backend/config/prepareAuth.mjs](Backend/config/prepareAuth.mjs) on a restored copy. Keep runtime credentials scoped to required application operations.
- **Uploads.** The profile upload route currently accepts unauthenticated uploads and writes inside `Backend/uploads`. Move uploads to a persistent directory such as `/var/lib/prepai/uploads`, configure both Multer and the static handler to use it, require login, move avatar selection after signup, and add type validation, size and rate limits, and disk quotas. Use default avatars for the pilot if this work is deferred and disable uploads in both the API and UI. Inventory existing avatar files and references before cutover.
- **Auth and recovery.** Exercise signup, password reset, session revocation, sign-out, and protected routes from the real public origin. Confirm HTTPS session cookies and verify reset links arrive with the canonical hostname. Document the re-login experience when moving from the legacy hostname. If reset email is unavailable, keep email signup closed until recovery works.
- **AI and abuse controls.** The repo uses `qwen/qwen3.8-27b` and `openai/gpt-oss-120b`. Confirm account/model limits and cover every Groq caller with a shared quota, including AI grading in `Backend/controllers/testController.js`. Use separate per-user and account-wide limits, bounded retries, and a clear quota-exhausted response. Keep saved study material and existing results accessible during AI quota exhaustion.
- **Health and logs.** Keep `/ping` for liveness. Add `/ready` with a bounded database query and a generic response so an unhealthy database blocks release promotion. Capture process and HTTP errors in systemd/Caddy logs with retention limits. Exclude credentials, cookies, OAuth codes, reset tokens, and user content from logs.

## 5. Release and cutover checklist

1. **Assign ownership.** Name a release owner, an infrastructure/DNS owner, and a backup operator. Use team-controlled accounts with MFA, recovery access, and least-privilege deploy credentials. Confirm the server, hostname, database headroom, account quotas, and off-host backup location.
2. **Prepare the host.** Install a supported Node.js LTS release compatible with Vite's Node 22.12+ requirement, Caddy, and PostgreSQL client tools. Use `/srv/prepai/releases/<SHA>` for immutable releases and `/srv/prepai/current` for the active release. Keep secrets, persistent uploads, and backup staging outside the release directories.
3. **Build and review.** Merge the reviewed release candidate and tag its SHA. Run `npm ci`, `npm run lint`, and `npm run build` in `Frontend`. Run `npm ci` in `Backend` and exercise startup and API smoke tests against staging PostgreSQL. The backend currently has a placeholder `npm test` script, so use a documented integration smoke check as the launch gate. Use standard GitHub-hosted CI within free allowances or a local build machine. [GitHub Actions billing and usage](https://docs.github.com/en/actions/concepts/billing-and-usage)
4. **Rehearse the data move.** Decide whether the current public demo holds production records. Rehearse an encrypted PostgreSQL dump and restore into a separate database, including auth and app tables. Copy any needed avatar files and verify that references resolve at the new origin. Compare record counts and test sign-in and saved progress. [PostgreSQL dump and restore](https://www.postgresql.org/docs/current/backup-dump.html)
5. **Cut over.** Put the old deployment into maintenance or read-only mode before the final snapshot if it has live writes. Reuse the existing Neon production database with one active writer, or restore the final snapshot into the new database and validate it before opening traffic. Apply reviewed migrations, switch the active release, restart Express, validate Caddy, and reload its configuration. Keep the prior release and its routing details available.
6. **Run external smoke checks.** Confirm DNS, HTTP-to-HTTPS redirect, matching TLS certificate, `/ping`, and `/ready`. Refresh a deep UI route and verify an unknown API path returns an API error. Exercise each enabled sign-in method, reset email, session persistence, AI generation, saved sessions, test submission and scoring, analytics, and upload persistence after a restart when uploads are enabled. Verify data survives redeployment.
7. **Open the pilot.** Invite a small cohort whose expected activity fits the measured VM and provider quotas. Record release SHA, time, smoke-check results, rollback target, and a support contact. Publish the canonical link after those checks pass.

## 6. Operations and rollback

- **Monitor.** Use an external HTTPS probe within a free allowance, or owner-run checks during the pilot, for `/ping` and `/ready`. Watch HTTP 5xx, database errors, CPU, memory, disk, provider quotas, and the age of the last backup. Send alerts to a team-owned channel. Review quotas before adding users. At 80% of a free limit, pause new invites and reduce optional workload. At the hard cap, degrade or temporarily disable the affected feature.
- **Back up and restore.** Schedule a nightly encrypted PostgreSQL dump and include persistent uploads if enabled. Keep seven daily copies on existing team-controlled storage outside the VM, if capacity permits. Test restore before launch and monthly thereafter. Initial recovery targets are up to 24 hours of data loss and restoration within one working day, subject to recovery-host availability.
- **Roll back app code.** On failed smoke checks or sustained errors, return `current` to the last known-good SHA, restart the service, and rerun checks. Do this only if the database schema is compatible. App and schema changes should remain backward-compatible for at least the previous release where practical.
- **Recover data or server.** For an incompatible migration or write corruption, stop writes, preserve the affected database, and prefer a fix-forward migration if it preserves new records. If restoring is required, restore to a separate database, validate it, reconcile writes made since the backup, and switch after operator review. For a lost VM, rebuild on an eligible host, restore uploads and secrets, and update DNS. Keep one deployment accepting writes throughout recovery.
- **Expand only when ready.** Move beyond the pilot after a restore drill and representative traffic show enough free-tier headroom and the team accepts the recovery targets. If new requirements include a paid custom domain, guaranteed uptime, or capacity beyond free limits, keep the pilot at its supported size until there is a funded path.
