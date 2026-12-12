# hello-vercel

A minimal Hello World website. The entire page is in `index.html`, including its
styles. There are no dependencies to install and no build command to run.

## View and edit the page

Open `index.html` in your browser. To change the greeting, edit the text inside
`<h1>` in that file, save it, and refresh your browser.

## Publish with Vercel

The existing Vercel project is named `hello-vercel`. Its production deployment
inspected on December 12, 2026 was imported from `st3fan/hello-vercel`, branch
`main`, at the initial commit. Vercel lists this address for the project:

https://hello-vercel-two-alpha.vercel.app

That address returned HTTP 404 when checked on December 12, 2026. The existing
deployment's Ready status does not mean this new page has been published.

The new page must be committed and pushed to GitHub before Vercel can publish it.
With automatic Git deployments enabled, pushing to the production branch starts
a deployment. In Vercel, open the `hello-vercel` project and check **Deployments**
for the new commit and a **Ready** result.

If a push does not start a deployment, check **Settings → Git** for the connected
repository and production branch. The previous deployment confirms the import
source, but does not by itself confirm the current automatic deployment settings.

For this plain HTML site, the expected build settings are:

- Framework Preset: **Other**
- Root Directory: the repository root
- Build Command: no override
- Output Directory: no override (serve the repository root)

These are the expected settings for this site, not settings changed by this work.
No environment variables, API keys, or database are needed.

Vercel currently reports sign-in protection for deployments other than custom
domains. If the address asks you to sign in, use the Vercel account that owns the
project. Making the site public is a separate access decision in **Settings →
Deployment Protection**.
