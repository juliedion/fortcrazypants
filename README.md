# Fort Crazypants

Online store for fortcrazypants.com: a single self-contained page (`index.html`) with categories, product grid, left-side filter menu, product quick view and cart.

## Deploying

Every push to `main` runs `.github/workflows/deploy-bluehost.yml`, which uploads the site to Bluehost over FTPS. It needs these repository secrets (Settings > Secrets and variables > Actions):

- `FTP_SERVER`: e.g. `ftp.fortcrazypants.com`
- `FTP_USERNAME`
- `FTP_PASSWORD`
- `FTP_SERVER_DIR` (optional): defaults to `./public_html/`

Until `FTP_SERVER` is set, the workflow skips the upload.

The previous Shopify theme and Next.js files are in this repo's history before the "Replace site" commit.
