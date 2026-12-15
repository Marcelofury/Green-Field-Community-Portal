# Greenfield Community Portal — Technical Report

> **Course:** CNW 2203 Cloud Computing Project Examination (Sep–Dec 2026)  
> **Student:** [Your Name]  |  **ID:** [Your ID]  |  **Date:** 15 Dec 2026  
> **Repo:** https://github.com/Marcelofury/Green-Field-Community-Portal  
> **Live URL:** http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com

## 1. Project Background
A small organisation needs an online portal to publish information, announcements, and resources. The organisation requires cloud hosting and a deployment process that minimises manual intervention, reduces deployment errors, and delivers updates consistently. This project implements a working prototype: a static community portal hosted on AWS S3, provisioned with Terraform, and deployed automatically via GitHub Actions.

## 2. Requirements
### 2.1 Functional requirements
1. **Publish announcements:** the system shall display announcements (news/events/alerts) that users can filter by category.
2. **Provide resources:** the system shall list community resources and allow keyword search.
3. **Contact channel:** the system shall provide a contact form that validates input and confirms submission.
4. **Deployment verification:** the system shall display a build/version identifier so a deployed update can be verified.

### 2.2 Non-functional requirements
5. **Availability & accessibility:** the portal shall be publicly reachable over HTTP from AWS, responsive across mobile/desktop.
6. **Automation & repeatability:** infrastructure shall be defined as code (Terraform) and deployments automated via CI/CD on merge to main.
7. **Security:** AWS access from CI shall use short-lived OIDC credentials (no permanent keys); no secrets committed to source.
8. **Testability:** core logic shall have automated tests executed in CI; failures block deployment.
9. **Cost-efficiency:** use low-cost, serverless/static hosting appropriate for a low-traffic information portal.
10. **Maintainability:** clear repository structure, documentation, and tagged resources.

## 3. Architecture
See `docs/architecture.svg` / `docs/architecture.md`. Flow: Developer pushes to GitHub -> GitHub Actions CI (tests + terraform fmt/validate). On merge to `main`, CD assumes an AWS IAM role via OIDC, runs Terraform to provision S3 static website hosting, injects the commit SHA version, syncs `app/` to S3, and smoke-tests the live endpoint. End users access the S3 website URL.

**Service justification:** S3 static hosting (durable, no servers, low cost) suits a static information portal; Terraform provides declarative, reviewable IaC; GitHub Actions gives integrated CI/CD; IAM OIDC removes long-lived credentials, aligning with least privilege.

## 4. Implementation
### 4.1 Web application
- **Stack:** HTML5, CSS3, vanilla JS (no build step, fast and portable).
- **Sections/features:** (1) Home/hero with purpose and live stats; (2) Announcements with category filter; (3) Resources with live search; (4) Contact form with client-side validation and local confirmation (stores to `localStorage` for demo). Responsive layout and accessible semantics (labels, aria-live errors, keyboard-operable controls).
- **Version identifier:** `__APP_VERSION__` placeholder in `index.html` footer, replaced at deploy with the commit short SHA; displayed as `dev-local` when run locally. This proves which build is live.

### 4.2 Infrastructure as Code (Terraform)
- **Files:** `versions.tf` (required providers/versions, AWS provider + default tags), `variables.tf` (region, project, bucket prefix, repo), `main.tf` (random suffix, S3 bucket, website configuration, public access block/policy), `outputs.tf` (bucket_name, website_url).
- **Key resources:** `aws_s3_bucket`, `aws_s3_bucket_website_configuration` (index/error = index.html for SPA-like nav), `aws_s3_bucket_public_access_block`, `aws_s3_bucket_ownership_controls`, `aws_s3_bucket_policy` granting public `s3:GetObject`.
- **Commands (purpose):**
  - `terraform fmt -recursive` — formats code to canonical style.
  - `terraform init` — downloads providers/modules and initializes the working directory/backend.
  - `terraform validate` — checks configuration is syntactically/structurally valid.
  - `terraform plan -out=tfplan` — previews changes against real state without modifying resources.
  - `terraform apply tfplan` — applies the approved plan to create/update infrastructure.
- **State management:** Terraform state maps config to real resources and stores sensitive values. The local `terraform.tfstate`/backup are **git-ignored** and must never be pushed to a public repo. This deployment uses a private, versioned S3 bucket as the Terraform remote backend; the bucket name is supplied by the `TF_STATE_BUCKET` GitHub secret and passed through `terraform init -backend-config=...` in the deploy workflow.

### 4.3 CI/CD (GitHub Actions)
- **CI (`ci.yml`, pushes/PRs):** checkout -> Node 20 -> `node --test` -> setup Terraform -> `terraform fmt -check` -> `terraform init -backend=false` -> `terraform validate`. Fails on test/format/validation errors.
- **CD (`deploy.yml`, push to `main`):** same checks + `aws-actions/configure-aws-credentials@v4` with `role-to-assume` (OIDC, `id-token: write`) -> `aws sts get-caller-identity` -> terraform init/validate/plan/apply -> capture outputs -> inject commit SHA into `index.html` -> `aws s3 sync app/ s3://bucket --delete` -> curl smoke test verifies content and version -> job summary with URL/version.
- **Failure handling:** a failing test or invalid Terraform causes the job to exit non-zero, blocking deploy; the broken change is not synced to S3. Evidence: see failed-run screenshot (intentional failing test on a branch) vs successful run.

## 5. Testing and Verification
- **Automated tests:** `tests/logic.test.js` (Node built-in runner) covers email validation, form validation, announcement filtering, resource search, and version formatting. All pass locally and in CI.
- **Deployment verification:** smoke test curls the live endpoint and asserts the portal title and commit SHA are present.
- **Controlled failure test:** a deliberately failing assertion was introduced on a non-main branch, causing the CI workflow to fail at `node --test`. The failure was detected before deployment because the deploy workflow only runs on `main`. The result is recorded in `docs/evidence.md`.
- **Manual checks:** responsive layout, nav/filter/search/form behaviour verified in browser.

## 6. Security
- **OIDC, no static keys:** GitHub Actions requests a short-lived JWT; AWS IAM role trusts the repo's OIDC provider/subject and returns temporary credentials. No `AWS_ACCESS_KEY_ID` secrets stored.
- **Least privilege:** role scoped to required S3/Terraform actions for this project (and constrained to repo/branch in trust policy).
- **No secrets in repo:** `.gitignore` excludes state, tfvars, `.env`. State treated as sensitive.
- **Public access scope:** only `s3:GetObject` on site objects is public; no write access.

## 7. Cost Considerations
- S3 static hosting: pennies/month for small storage and low request volume (free-tier eligible). No EC2/ALB/RDS costs.
- GitHub Actions: free tier for public/small usage. Terraform: open-source CLI.
- Teardown: `terraform destroy` removes billable resources after demonstration.

## 8. Challenges and Lessons Learned
- S3 website endpoints are HTTP (not HTTPS); production would front with CloudFront + ACM for TLS (trade-off noted).
- OIDC trust policy must match the repository subject claim. GitHub repositories using immutable subject claims include owner/repository IDs; the final trust policy accepts both legacy and immutable subjects for this repository.
- AWS IAM permissions for the S3 provider must include bucket configuration read actions such as `s3:GetBucketCORS` and `s3:GetAccelerateConfiguration`; these were added after Terraform apply/plan exposed AccessDenied errors.
- Terraform state must be protected; a private, versioned S3 remote backend was configured.
- Keeping the app static simplified deployment and reduced attack surface.

## 9. Conclusion
The project delivers a working, cloud-hosted community portal meeting the functional and non-functional requirements. Infrastructure is reproducible via Terraform, and GitHub Actions provides automated verification and deployment using secure OIDC authentication. The result demonstrates practical IaC and CI/CD principles suitable for a small organisation's public information site.

## References
- HashiCorp Terraform AWS Provider docs. https://registry.terraform.io/providers/hashicorp/aws/latest/docs
- AWS S3 Static Website Hosting. https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html
- GitHub Actions OIDC for AWS. https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services
- aws-actions/configure-aws-credentials. https://github.com/aws-actions/configure-aws-credentials
