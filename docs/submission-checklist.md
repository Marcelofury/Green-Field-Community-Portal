# Submission / Evidence Checklist (CNW 2203)

Use this checklist to collect what the exam asks for.

## Required submission items
- [ ] GitHub repository URL
- [ ] Deployed application URL (Terraform output `website_url` / S3 website endpoint)
- [ ] Technical report (8–12 pages, excl. references/appendices) — draft in `docs/report.md`
- [ ] Cloud architecture diagram + explanation — `docs/architecture.svg` / `docs/architecture.md`
- [ ] Evidence of Terraform `fmt`, `validate`, `plan`, and successful `apply` (screenshots/terminal output)
- [ ] Screenshots of AWS account profile and other evidence of AWS resources created (S3 bucket, website hosting config, bucket policy, IAM OIDC provider/role)
- [ ] Evidence of successful AND failed GitHub Actions executions
- [ ] Evidence of secure GitHub-to-AWS authentication using OIDC (workflow config + IAM trust policy + Actions log showing assumed role / `sts get-caller-identity`)
- [ ] Evidence that a source-code change was automatically deployed (before/after + commit + workflow run + footer version change)
- [ ] README explaining project, technologies, deployment process, reproduction steps

## How to capture the key evidence
1. **Terraform fmt/validate/plan/apply:** run locally (or show Actions logs) and screenshot the commands + outputs. Save `terraform plan` output.
2. **AWS resources:** console screenshots of S3 bucket (properties -> static website hosting), bucket policy, and the IAM identity provider + role trust policy. Mask account ID if desired.
3. **OIDC:** screenshot the `Configure AWS credentials via OIDC` step and the `aws sts get-caller-identity` output in Actions.
4. **Successful pipeline:** screenshot a green `Deploy to AWS` run with the smoke test + summary (URL/version).
5. **Failed pipeline (controlled):** create a branch, introduce a failing test (e.g. change an expected value in `tests/logic.test.js`) or break Terraform formatting, push/PR, screenshot the failed CI run showing the error. Then fix and show it passing. (Do NOT merge the broken change to main.)
6. **Auto-deploy proof:** note the live footer version (commit SHA), make a small visible change (e.g. edit a headline), push to `main`, show the successful deploy run, then screenshot the updated site with the new version.

## Notes
- Keep secrets out of screenshots (no tokens). OIDC means no AWS keys to leak.
- Do not commit `terraform.tfstate`.
