# small-mnist

A small MNIST web demo (single static `index.html`), served by a tiny Node server (`server.js`).

## Deployment

| Item | Value |
|---|---|
| Live URL | https://smnist.cloud.run |
| Default URL | https://smnist-19095510683.us-west1.run.app |
| Platform | Google Cloud Run (Starter Tier, `max-instances=1`) |
| GCP project | `esoteric-granite-z3zd3` |
| Region | `us-west1` |
| Service | `smnist` |
| Runtime | Node.js 22 base image, source deploy with `--no-build` (no Dockerfile) |

Manual deploy:

```bash
gcloud alpha run deploy smnist --project=esoteric-granite-z3zd3 --region=us-west1 \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --allow-unauthenticated --max=1 --no-cpu-boost --quiet
```

## Auto-deploy (GitHub Actions)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) redeploys the service on every push to `main`.
It authenticates keylessly with Workload Identity Federation. Required **repository variables**
(Settings → Secrets and variables → Actions → Variables):

- `GCP_WIF_PROVIDER` – e.g. `projects/19095510683/locations/global/workloadIdentityPools/github/providers/github`
- `GCP_SERVICE_ACCOUNT` – e.g. `gh-deployer@esoteric-granite-z3zd3.iam.gserviceaccount.com`

The service account needs `roles/run.admin` and `roles/iam.serviceAccountUser`, and the pool must allow
this repo (`attribute.repository == "Vincentqyw/small-mnist"`).

> Status: the Starter Tier project does not have the IAM API enabled, so this one-time setup is pending
> (requires upgrading the project). Until then, deploy manually with the command above.
