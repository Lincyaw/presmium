# Cloud hosting

The private `packages/cloud` app gives each user one complete Presmium Studio on JupyterHub. Read
`docs/cloud.md` and `packages/cloud/project-index.yaml` first.

- Never reimplement Studio, the workspace service or JupyterHub's jobs (sign-in, spawning, routing, idle
  culling). Author features come from the Studio image (`deploy/cloud/studio/`), whose `presmium_hub.py`
  runs `presmium studio` with `--public-url`, `--preview-url` and `--preview-port` behind
  jupyter-server-proxy (`studio/`, `preview/`, `cloud/` below `/user/<name>/`). A missing cloud feature is a
  bug in the image, `deploy/cloud/hub/` or those flags.
- The console (`presmium-cloud serve`) is a JupyterHub service. Hub user names are the OIDC `sub`.
  Documents live only in each user's volume; PostgreSQL holds accounts, tokens and shares. File work runs as
  the author's unprivileged user.
- Jupyter runtimes requested by documents (`metadata.execute.environments`, `auth: 'hub'`) spawn only on
  explicit Run or terminal open, never on compile or probe, as named servers with their own volumes and
  `PRESMIUM_RUNTIME_ONLY=1`. The Studio token manages only its owner's servers.
- First-preview latency: keep compilation, viewer build, bundling and loading apart.
  `PRESMIUM_VIEWER_SEED` is copied only on a matching fingerprint. Compress static assets, not streaming
  routes.
- Compose deployment uses `deploy/cloud/install.sh` (one command; domain, one IP address, sslip.io or loopback).
  A new setting in `compose.yaml` or `.env.example` needs its installer counterpart; check modes with `--dry-run`,
  shellcheck the script. Kubernetes uses `deploy/cloud/helm/presmium` (installation in `docs/cloud.md` §8.9).
  Both use the GHCR images from `.github/workflows/cloud-images.yml` and share the Hub configuration and Keycloak realm.
- Deploy only the authorized Compose project; preserve unrelated containers and volumes; never print `.env`,
  tokens or keys.
- Two layouts of the same Compose project: a host name per service (`Caddyfile`), or one address with the Hub at
  `/studio/`, Keycloak at `/auth/` and shares at `/p/` (`Caddyfile.path`, `--ip`). On one origin the shares stay
  isolated only through the console's `Content-Security-Policy: sandbox` without `allow-same-origin`; keep it, and
  build Hub and console URLs from `CLOUD_HUB_URL`'s path rather than assuming `/hub/` or `/user/` at the root.

Verify with a real loopback deployment (`bash deploy/cloud/install.sh --local --build --name <own name> --dir <scratch>`,
with a source tarball through `--source` for uncommitted work) and Chromium: register, open Studio and a document through the Hub,
share and copy with a second account, MCP through `/mcp` with an access token, stop and reopen with files
kept, 403 for another user on every `/user/<name>/` path, and the console in light/dark and wide/narrow.
For changes to the chart, also lint and render it with Helm, install in the authorized namespace, and verify sign-in,
Studio Pod startup through KubeSpawner, and reopening the same workspace after its Pod is stopped. Check that runtime
Pods receive their own PVCs and do not mount a Kubernetes service-account token.
