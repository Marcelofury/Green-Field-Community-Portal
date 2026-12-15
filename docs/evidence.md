# Deployment Evidence Index

## Links

- Repository: [Marcelofury/Green-Field-Community-Portal](https://github.com/Marcelofury/Green-Field-Community-Portal)
- Live application: [Greenfield Community Portal](http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com)

## GitHub Actions

| Evidence | Run | Result |
|---|---:|---|
| Successful automatic deployment from push to `main` (visible app change) | [49536029567](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49536029567) | Success; tests, fmt, OIDC auth, Terraform plan/apply, S3 sync, smoke test passed |
| CI run for the same push | [49536029654](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49536029654) | Success; 7 tests and Terraform validation passed |
| Controlled failing test on `controlled-failure-test` | [49535822444](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49535822444) | Expected failure at `node --test`; no deployment ran |
| Initial successful deployment | [49534904246](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49534904246) | Success; live endpoint and version smoke test passed |
| Earlier failed troubleshoot runs | [49530147332](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49530147332), [49533836206](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49533836206), [49534268802](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49534268802), [49534613667](https://github.com/Marcelofury/Green-Field-Community-Portal/actions/runs/49534613667) | Document OIDC, undeclared `random_id`, and S3 IAM permission fixes |

## Verified Results

- Local tests on `main`: `node --test tests/logic.test.js` — 7 tests, 7 passed, 0 failed.
- Local Terraform checks: `terraform fmt -check -recursive` and `terraform validate -no-color` — `Success! The configuration is valid.`
- Controlled failure details: branch `controlled-failure-test`, commit `adbd11a`, wrong expected email-validation value; CI log shows `true !== false`, 6 passed / 1 failed, exit code 1.
- Automatic deployment proof:
  - Commit `828ddaf` changed visible hero text from `Your community, connected` to `Your community, connected online`.
  - Push to `main` automatically started deployment run `49536029567`.
  - Live page returned HTTP 200 and contained `Your community, connected online`.
  - The live footer reported `Version: 828ddaf` when checked immediately after that deployment.

## AWS Evidence

The following should be captured as console screenshots before submission:

- AWS account/profile.
- S3 state bucket `greenfield-tfstate-marcelofury-2026` (private, versioned).
- Website bucket `greenfield-community-portal-3304ab46` with static website hosting enabled.
- Website bucket policy allowing public `s3:GetObject` only.
- IAM OIDC provider `arn:aws:iam::945072150155:oidc-provider/token.actions.githubusercontent.com`.
- IAM role `GreenfieldGitHubActionsRole` trust policy and attached policies.
