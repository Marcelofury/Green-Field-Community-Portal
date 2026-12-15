# Cloud Architecture

## Diagram
![Architecture diagram](architecture.svg)

(Also open `docs/architecture.svg` in a browser for full resolution.)

## Components and Flow
1. **Developer** writes the web app, tests, and Terraform, then pushes to GitHub.
2. **GitHub Repository** stores `app/`, `tests/`, `terraform/`, and `.github/workflows/`.
3. **GitHub Actions (CI)** runs on pushes/PRs: checks out code, runs Node tests, runs `terraform fmt -check` and `terraform validate`.
4. **GitHub Actions (CD)** runs on `main`: runs tests, authenticates to AWS via **OIDC** (no long-lived keys), runs `terraform init/validate/plan/apply` to provision the S3 static website, injects the commit SHA as the app version, syncs `app/` to S3, and smoke-tests the live URL.
5. **AWS IAM** provides an OIDC identity provider and an IAM role trusted for the specific GitHub repo/branch, issuing short-lived credentials.
6. **Terraform** (IaC) declaratively provisions/manages the S3 bucket, website configuration, public-access settings, and bucket policy.
7. **Amazon S3 static website hosting** serves the portal publicly over HTTP.
8. **End users** access the deployed application URL from a browser.

## AWS Services / Tools Used (and justification)
- **Amazon S3 (static website hosting):** hosts the static frontend reliably with high durability and virtually no server management. Fits the portal's content-publishing use case and keeps cost near-zero for low traffic.
- **AWS IAM + OIDC federation:** enables GitHub Actions to assume a role with short-lived credentials, removing permanent AWS access keys (least-privilege, safer).
- **Terraform:** defines infrastructure declaratively, making provisioning repeatable, reviewable, and version-controlled (core IaC requirement). `fmt/init/validate/plan/apply` give safe, auditable changes.
- **GitHub Actions:** native CI/CD integrated with the repo; automates test/validate/deploy on every change, reducing manual errors.
- **GitHub:** version control, collaboration, and audit trail for code and infra.

## Security & Cost Notes
- No hard-coded secrets; OIDC for AWS auth; S3 bucket policy grants only public `s3:GetObject` for site objects.
- S3 static hosting is low-cost (storage + requests). No always-on compute. `force_destroy` is set only to ease teardown for this academic project (noted as a production trade-off).
