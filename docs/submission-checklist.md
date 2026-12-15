# Submission / Evidence Checklist (CNW 2203)

Use this checklist to collect what the exam asks for.

## Required submission items
- [x] GitHub repository URL — https://github.com/Marcelofury/Green-Field-Community-Portal
- [x] Deployed application URL — http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com
- [x] Technical report — completed in `docs/report.md`, exported to `docs/report.pdf`, and supplied as editable `docs/report.docx` with screenshot slots
- [x] Cloud architecture diagram + explanation — `docs/architecture.svg` / `docs/architecture.md`
- [x] Evidence of Terraform `fmt`, `validate`, `plan`, and successful `apply` — `docs/evidence.md` and Actions run [49536029567](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49536029567)
- [ ] Screenshots of AWS account profile and other evidence of AWS resources created (S3 bucket, website hosting config, bucket policy, IAM OIDC provider/role) — list in `docs/evidence.md`
- [x] Evidence of successful AND failed GitHub Actions executions — `docs/evidence.md`
- [x] Evidence of secure GitHub-to-AWS authentication using OIDC — workflow config, IAM role/provider setup, and `sts get-caller-identity` step in run [49536029567](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49536029567)
- [x] Evidence that a source-code change was automatically deployed — commit `828ddaf`, run [49536029567](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49536029567), verified footer `828ddaf`
- [x] README explaining project, technologies, deployment process, reproduction steps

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
