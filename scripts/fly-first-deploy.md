# First deploy to Fly.io

One-time setup, run on your own computer from the repository root. Afterwards, every push to `main` deploys by
itself (`.github/workflows/fly-deploy.yml`).

**Do steps 1–8 before merging the `fly-hosting` pull request.** Merging starts the first automatic deploy, and
points the mobile app at the Fly address.

## What it costs

Fly's [Free plan](https://docs.fly.io/about/free-plan) includes $5 of usage a month once a card is on file.
**If a month goes over $5, Fly bills that whole month from the first cent**, not just the extra.
Prices checked 2026-12-21 at [docs.fly.io/about/pricing](https://docs.fly.io/about/pricing):

| | 30-day month | 31-day month |
|---|---|---|
| `shared-cpu-1x`, 512 MB, Chicago (base $3.69 + 25% for the region) | $4.61 | $4.77 |
| 1 GB volume | $0.15 | $0.15 |
| Snapshots (first 10 GB), shared IPv4, IPv6, certificate, image builds | $0 | $0 |
| **Total before data transfer ($0.02/GB)** | **$4.76** | **$4.92** |

That leaves room for about 4 GB of traffic in a 31-day month. For more room, change `primary_region` to `iad`
(Virginia) **before creating the volume**: about $3.96 in a 31-day month. A volume can't change region later.

Without a card, new accounts get $1 of credit and Fly stops machines after 5 minutes.

## 1. Install and sign in

```bash
brew install flyctl
```

```bash
fly auth login
```

Add a card under **Billing** in the Fly dashboard.

## 2. Create the app (no deploy yet)

```bash
fly launch --no-deploy --copy-config --name nutrigoal --region ord --ha=false
```

Say **no** to a database, Redis or other extras. Then run `git diff fly.toml Dockerfile` and undo anything
launch rewrote. App names are shared by all Fly customers: if `nutrigoal` is taken, choose another and change it
in `fly.toml`, `APP_URL` (step 4) and `apiUrl` in `mobile/app.json`.

## 3. Create the volume (exactly one)

```bash
fly volumes create nutrigoal_data --region ord --size 1 --app nutrigoal
```

Fly warns that one volume means no failover. That's expected: SQLite needs a single machine, so answer yes.

## 4. Set secrets

`--stage` saves them without starting anything. Setting a secret this way can leave it in your shell history;
to avoid that, use the app's **Secrets** page in the Fly dashboard.

```bash
fly secrets set --stage --app nutrigoal SESSION_SECRET="$(openssl rand -hex 32)"
```

```bash
fly secrets set --stage --app nutrigoal APP_URL="https://nutrigoal.fly.dev" NUTRIGOAL_MANAGEMENT_EMAILS="first@example.com,second@example.com"
```

Then the ones you use:

| Secret | Needed for |
|---|---|
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Real checkout. Without them the site uses the demo checkout. |
| `ANTHROPIC_API_KEY` | Optional. Claude answers in the assistant and Guide; billed by Anthropic. |
| `GOOGLE_PLACES_API_KEY` | Optional. More local trainers. |
| `EPIC_CLIENT_ID`, `EPIC_FHIR_BASE`, `EPIC_SCOPES` | Optional. Epic MyChart import. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APPLE_*`, `SSO_*` | Optional. Those sign-in buttons. |

Copy every variable your Railway service has, except `PORT` and anything starting with `RAILWAY_`.
`NUTRIGOAL_DATA_DIR` is already in `fly.toml`. To keep people signed in after the move, set `SESSION_SECRET` to
Railway's value or, if Railway has none, to the contents of `/data/.session-secret` there.

## 5. Move the data (only if you have a Railway export)

Skip this to start with an empty site. These commands follow Fly's documentation but haven't been run against
your Railway service.

**Export.** Tell people first: anything saved on Railway after this copy is lost. Don't copy the live
`nutrigoal.db` on its own; recent changes may still be in `nutrigoal.db-wal`. In a shell on the Railway service:

```bash
node -e "new (require('better-sqlite3'))('/data/nutrigoal.db').backup('/data/export.db').then(() => console.log('ok'))"
```

Download `/data/export.db` and the `/data/uploads` folder, then stop the Railway service. Name them
`nutrigoal.db` and `uploads` in a folder **outside** this repository; they hold members' health information.

**Check the export.** Note the version number, and make sure the second line says `ok`:

```bash
sqlite3 nutrigoal.db "PRAGMA user_version; PRAGMA integrity_check;"
```

The version must not be higher than the latest `// vNN` in `src/lib/migrations.ts` on the branch you deploy.
Lower is fine: the app upgrades the database when it starts.

**Upload** through a temporary machine, because the app isn't running yet:

```bash
fly machine run node:22-bookworm-slim sleep 3600 --app nutrigoal --region ord --name upload --volume nutrigoal_data:/data
```

```bash
fly ssh sftp put nutrigoal.db /data/nutrigoal.db --app nutrigoal
```

```bash
fly ssh sftp put uploads /data/uploads --recursive --app nutrigoal
```

(`fly ssh sftp shell --app nutrigoal` does the same interactively, with `put`.)

**Check it arrived.** Open a shell with `fly ssh console --app nutrigoal` and run:

```bash
node -e "const d = new (require('node:sqlite').DatabaseSync)('/data/nutrigoal.db'); console.log(d.prepare('PRAGMA user_version').get(), d.prepare('PRAGMA integrity_check').get())"
```

`user_version` must match the export. Then find the temporary machine's ID with `fly machine list --app nutrigoal`
and remove it, which leaves the volume:

```bash
fly machine destroy <machine-id> --force --app nutrigoal
```

## 6. Deploy

```bash
fly deploy --ha=false
```

## 7. Check it

```bash
fly machine list --app nutrigoal
```

There must be exactly **one** machine. If there are two, run `fly scale count 1` before anyone uses the site.

```bash
curl -i https://nutrigoal.fly.dev/api/health
```

- [ ] `/api/health` returns 200 and `{"ok":true}`.
- [ ] Sign in, or sign up with an approved management address, and open **Ops**. A database backup is listed after
      about a minute. If you moved data, members, tickets and an uploaded report open.
- [ ] After `fly machine restart <id>`, you're still signed in and the data is still there.
- [ ] `fly scale show` says 512 MB, and memory on the Fly dashboard stays comfortably below it.

## 8. Let GitHub deploy

```bash
fly tokens create deploy --app nutrigoal --name github --expiry 8760h
```

Save the whole output as the repository secret `FLY_API_TOKEN` (GitHub → **Settings → Secrets and variables →
Actions**). It lasts a year.

## 9. Point other services at the new address

- [ ] **Stripe** → Developers → Webhooks: endpoint `https://nutrigoal.fly.dev/api/stripe/webhook` with the same
      events as the old one. Put its new signing secret in `STRIPE_WEBHOOK_SECRET`, then delete the old endpoint.
- [ ] **Epic** app registration: redirect URI `https://nutrigoal.fly.dev/api/integrations/epic/callback`.
- [ ] **Google, Apple, SSO** sign-in: `https://nutrigoal.fly.dev/auth/oauth/<google|apple|sso>/callback`.
- [ ] Anywhere the old address was shared: organization invite links, clinician referral links, QR codes.

## 10. Turn Railway off

Railway also deploys from `main`. Left on, it stays a second live site with its **own database**.

- [ ] Merge the pull request and confirm the **Fly deploy** workflow is green.
- [ ] Turn off Railway's automatic deploys and stop the service.
- [ ] Keep the Railway volume until you've trusted Fly for a couple of weeks, then delete it.

## Backups and restoring

**Two layers.** The app saves a copy of the database every day in `/data/backups` (newest 7 kept, download from
**Ops**). Those sit on the same volume as the database and don't include uploaded reports. Fly also snapshots the
whole volume daily and keeps each one 5 days. Download a copy from Ops now and then so one exists outside Fly.

**Restore a daily copy** (undo a mistake). Everything saved since that copy is undone. Copy it to
`/data/restore.db`, then restart; the app swaps it in before opening the database, and keeps the one it replaced
as `/data/replaced-<time>.db`:

```bash
fly ssh console --app nutrigoal -C "cp /data/backups/nutrigoal-YYYY-MM-DD.db /data/restore.db"
```

```bash
fly machine restart <machine-id> --app nutrigoal
```

Delete the `replaced-` file once you're happy; it takes up space on the volume. A copy you downloaded works the same
way: `fly ssh sftp put copy.db /data/restore.db --app nutrigoal`, then restart.

**Restore a volume snapshot** (lost or damaged volume, or missing uploads):

```bash
fly volumes list --app nutrigoal
```

```bash
fly volumes snapshots list <volume-id>
```

```bash
fly volumes create nutrigoal_data --snapshot-id <snapshot-id> --region ord --size 1 --app nutrigoal
```

A volume can't be swapped on an existing machine, so replace the machine. The site is down for a minute:

```bash
fly machine destroy <machine-id> --force --app nutrigoal
```

Then delete the **old** volume, so the new machine can only pick the restored one, and deploy:

```bash
fly volumes destroy <old-volume-id>
```

```bash
fly deploy --ha=false
```

Fly keeps a deleted volume's snapshots until they expire. Take a fresh one first (`fly volumes snapshots create
<old-volume-id>`) if the old volume may still hold anything you want.
