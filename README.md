# Greenfield Community Portal (CNW 2203 Cloud Computing Project)

A cloud-hosted community information portal built for the CNW 2203 project examination. The application is a static web site deployed to AWS S3 (static website hosting), provisioned with Terraform, and delivered through a GitHub Actions CI/CD pipeline using OIDC for secure AWS authentication.

## Live Application
- **Deployed URL:** http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com
- **Version marker:** the footer shows the deployed Git commit short SHA (injected at deploy time).

## Features
- Responsive homepage communicating the portal purpose
- Three functional sections: **Announcements** (filterable), **Resources** (searchable), and **Contact** (validated form with local confirmation)
- Build/version identifier in the footer for deployment verification
- Automated tests for core application logic
- Infrastructure as Code (Terraform) for reproducible provisioning
- CI workflow (test + terraform fmt/validate) and CD workflow (plan/apply/deploy to S3)

## Architecture (summary)
Developer -> GitHub Repository -> GitHub Actions (CI/CD) -> AWS (OIDC-assumed IAM role) -> Terraform provisions S3 static website -> App files synced to S3 -> Users access the public website endpoint.

See `docs/architecture.md` for the diagram and justification.

## Tech Stack
- **Frontend:** HTML5, CSS3, vanilla JavaScript
- **Tests:** Node.js built-in test runner (`node --test`)
- **IaC:** Terraform (AWS provider)
- **Cloud:** AWS S3 static website hosting, IAM (OIDC trust for GitHub Actions)
- **CI/CD:** GitHub Actions

## Repository Structure
```
.
├── app/                  # Web application (index.html, styles.css, app.js, logic.js)
├── tests/                # Automated tests (Node test runner)
├── terraform/            # Infrastructure as Code (S3 website, IAM policy docs, outputs)
├── .github/workflows/    # ci.yml (verify) and deploy.yml (provision + deploy)
├── docs/                 # Architecture, report draft, submission checklist
└── README.md
```

## Prerequisites
- Git, Node.js 20+, Terraform >= 1.6
- An AWS account
- A GitHub repository (push this project to it)

## Local Development & Testing
```bash
# run tests
node --test tests/logic.test.js

# serve locally (any static server; python shown)
python -m http.server 8000 --directory app
# then open http://localhost:8000
```

## Infrastructure (Terraform)
```bash
cd terraform
terraform fmt -recursive          # format
terraform init                    # initialize providers
terraform validate                # validate configuration
terraform plan -out=tfplan        # preview changes
terraform apply tfplan            # provision infrastructure
terraform output website_url      # get the deployed URL
```
To destroy: `terraform destroy`.

> **State:** `terraform.tfstate` is git-ignored and must never be committed. This project uses a private, versioned S3 bucket as the Terraform backend via `TF_STATE_BUCKET`.

## CI/CD Setup (GitHub Actions + AWS OIDC)
1. **Create an AWS IAM OIDC identity provider** for GitHub (if not already present):
   - Provider URL: `https://token.actions.githubusercontent.com`
   - Audience: `sts.amazonaws.com`
2. **Create an IAM role** trusted by that provider, restricted to your repo/branch, with permissions to manage the S3 bucket/website/policy used by this project (S3 + minimal IAM read as needed). Example trust policy (replace `OWNER/REPO` and account):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [{
       "Effect": "Allow",
       "Principal": {"Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"},
       "Action": "sts:AssumeRoleWithWebIdentity",
       "Condition": {
         "StringEquals": {"token.actions.githubusercontent.com:aud": "sts.amazonaws.com"},
         "StringLike": {"token.actions.githubusercontent.com:sub": "repo:OWNER/REPO:ref:refs/heads/main"}
       }
     }]
   }
   ```
3. **Add GitHub repository secrets/variables:**
   - Secret `AWS_ROLE_ARN`: the IAM role ARN to assume, for example `arn:aws:iam::<ACCOUNT_ID>:role/GreenfieldGitHubActionsRole`
   - Secret `TF_STATE_BUCKET`: private, versioned S3 bucket used for Terraform state
   - Variable `AWS_REGION`: `us-east-1`
4. Push to `main` — the deploy workflow runs tests, provisions infra via Terraform, injects the commit SHA as the version, syncs `app/` to S3, and smoke-tests the live URL.

The role trust policy should restrict `token.actions.githubusercontent.com:sub` to this repository and `main`. New repositories may use immutable subject claims containing owner/repository IDs; include both legacy and immutable subject formats for compatibility.

No permanent AWS access keys are stored in GitHub.

## Verifying a Deployment
1. Note the footer **Version** on the live site (matches the commit short SHA).
2. Make a visible change, push to `main`, wait for the Deploy workflow to succeed.
3. Refresh the site and confirm the Version changed and the content updated.

## Security Notes
- GitHub-to-AWS auth uses OIDC (short-lived credentials), not long-lived keys.
- S3 public access is limited to read-only website objects via bucket policy; state files and secrets are never committed.
- No secrets in source. See `docs/report.md` for details.

## License
Academic project submission (CNW 2203).
