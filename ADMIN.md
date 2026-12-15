# Exelcius admin

Open `/admin` and sign in with `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the project’s ignored `.env` file.

## Set up a deployment

Use Node.js 22 or later and a persistent MongoDB deployment. Set the following server-only variables using `.env` for local development or the hosting platform’s environment settings for production.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Authenticated MongoDB connection string |
| `MONGODB_DB` | Database name, defaulting to `exelcius_automation` |
| `ADMIN_USERNAME` | Admin username |
| `ADMIN_PASSWORD` | Strong admin password, at least 12 characters |
| `ADMIN_SESSION_SECRET` | Random signing secret, at least 32 characters |

`npm run dev` starts the local application. `npm run build` and `npm start` run the production build. Serve the production admin over HTTPS.

The existing site content is available in the admin immediately. MongoDB stores editorial changes, new content, inquiries, applications, sessions, and uploaded files. Keep that database and its backups when redeploying the application. Existing URL slugs are read-only in the editor. Archiving hides a page or post from public listings while retaining it for later publication.

## Import the legacy inbox

Run `npm run admin:import` from the Next.js project root to copy inquiries, career applications, available résumés, and blog categories from `../Previous/jaikvikc_exelcius.sql` into the configured database. The importer uses the legacy files in place. Re-running it leaves existing imported records and notes intact.

To use another backup, run `npm run admin:import -- "path/to/Previous" "path/to/dump.sql"`. Run it only against the intended database. Résumés are stored privately and require an admin session to download.
