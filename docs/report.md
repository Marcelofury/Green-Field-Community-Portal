# Greenfield Community Portal — Technical Report

> **Course:** CNW 2203 Cloud Computing Project Examination (Sep–Dec 2026)  
> **Student:** Butera Marcel  |  **Student ID / Registration No.:** SEP24/BSE/4705CCR/F  |  **Date:** 15 Dec 2026  
> **Repository:** [github.com/Marcelofury/Green-Field-Community-Portal](https://github.com/Marcelofury/Green-Field-Community-Portal)  
> **Live application:** [greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com](http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com)

## Executive Summary

This project implements a cloud-hosted information portal for a small community organisation. The portal publishes announcements, lists reusable community resources, and provides a contact form with client-side validation. It is a static web application hosted on Amazon S3, provisioned with Terraform, and delivered through GitHub Actions. Authentication between GitHub and AWS uses OpenID Connect (OIDC), so the pipeline never stores permanent AWS access keys.

The main outcome is a repeatable deployment process. A push to the `main` branch runs automated tests, checks Terraform formatting and validity, assumes an AWS IAM role through OIDC, applies the infrastructure definition, injects the commit short SHA into the application, synchronises the site files to S3, and smoke-tests the live endpoint. A deliberate failing test on a separate branch was detected by CI and did not deploy. A later visible change on `main` was automatically deployed and verified live with a new footer version.

The implementation satisfies the functional requirements and demonstrates the examined cloud concepts: infrastructure as code, managed object storage for static hosting, CI/CD automation, least-privilege identity federation, testing, observability through build identifiers, and cost-aware service selection. The remaining known limitation is that the S3 website endpoint serves HTTP only; a production deployment would add Amazon CloudFront and an ACM certificate for HTTPS.

## 1. Project Background

A small organisation needs a single public place to publish community information. Before the project, information could be scattered across informal messages and shared documents, which makes it difficult for residents to find current announcements, useful resources, and a contact route. The organisation therefore requires a low-cost public website that can be updated by developers through a controlled source-code workflow rather than by manually copying files into a cloud console.

The cloud requirement is not simply to place HTML online. The examination requires evidence that infrastructure can be created and changed through code, that changes are tested before release, that deployment is automated, and that credentials are handled securely. This project addresses those requirements with four connected parts:

1. A responsive static front end that presents the information to users.
2. Terraform definitions for the S3 website infrastructure and its public access configuration.
3. GitHub Actions workflows for continuous integration and continuous deployment.
4. AWS IAM configuration that permits GitHub Actions to assume a role through OIDC.

The prototype deliberately uses a static application because the required features are content publication, filtering, searching, and a demonstration contact form. No server-side database or application runtime is necessary. This reduces cost, operational complexity, and the number of security controls that must be maintained.

## 2. Requirements

### 2.1 Functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| F1 | Display announcements | The home page contains an Announcements section populated from application data; users can filter all, news, events, and alerts. |
| F2 | Provide resources | The Resources section lists community resources and filters them by a case-insensitive keyword query. |
| F3 | Provide a contact channel | The contact form validates name, email, and message fields and shows an accessible success or error state. |
| F4 | Identify the deployed build | The page footer displays a version string derived from the deployed Git commit short SHA. |
| F5 | Work on common screen sizes | The responsive layout remains usable on mobile and desktop viewports. |

### 2.2 Non-functional requirements

| ID | Requirement | Approach |
|---|---|---|
| N1 | Public availability | Static objects are served by Amazon S3 static website hosting. |
| N2 | Repeatable infrastructure | Terraform declares buckets, ownership, public access, website configuration, and bucket policy. |
| N3 | Automated quality gates | Tests, formatting, and validation run in CI; deployment runs only after these checks pass on `main`. |
| N4 | Secure automation | GitHub Actions uses OIDC to obtain temporary AWS credentials; no access keys are stored in the repository. |
| N5 | Low cost | S3 static hosting, no always-on compute, no database, no load balancer. |
| N6 | Maintainability | Source is split into application files, tests, Terraform files, workflows, architecture notes, and documentation. |
| N7 | Verifiability | Successful and failed workflow runs, live URL, version marker, and deployment proof are recorded. |

The requirements were kept small enough to implement within the examination period while still exercising a complete cloud delivery pipeline. Where a production feature was omitted, such as server-side form submission, the limitation is documented rather than implied.

## 3. Architecture

### 3.1 Architecture overview

The full diagram is provided in `docs/architecture.svg`, with supporting notes in `docs/architecture.md`. The deployment flow is:

1. A developer commits and pushes source code to GitHub.
2. The CI workflow runs on every push and pull request. It executes tests, checks Terraform formatting, initialises Terraform without a backend, and validates the configuration.
3. When the push targets `main`, the deployment workflow also runs.
4. GitHub requests an OIDC token. AWS IAM validates the token issuer, audience, repository, and branch against the role trust policy.
5. The workflow assumes `GreenfieldGitHubActionsRole` and receives short-lived credentials.
6. Terraform initialises with the private S3 state backend, validates, plans, and applies the infrastructure.
7. Terraform outputs identify the website bucket and endpoint.
8. The deployment replaces the `__APP_VERSION__` placeholder in `index.html` with the Git commit short SHA.
9. `aws s3 sync app/ s3://<bucket> --delete` publishes the site.
10. A smoke test retrieves the live page and checks the title and version marker.

### 3.2 Component responsibilities

| Component | Responsibility | Reason for selection |
|---|---|---|
| GitHub repository | Source of truth for application, tests, Terraform, and workflows | Provides version control and event triggers for CI/CD. |
| GitHub Actions | Runs quality checks and deployment | Integrates directly with repository events and supports OIDC. |
| AWS IAM OIDC provider | Represents GitHub as a trusted identity provider | Avoids static access keys. |
| AWS IAM role | Grants only the permissions required by the deployment | Supports least privilege and short-lived credentials. |
| Terraform | Declares and applies AWS resources | Makes infrastructure repeatable and reviewable. |
| S3 state bucket | Stores Terraform state privately with versioning | Protects state and allows recovery of earlier state versions. |
| S3 website bucket | Stores and serves static site objects | Durable, low-cost object storage with native static website hosting. |
| End users | Access the public website over HTTP | No authentication is required for public information. |

### 3.3 Design decisions and alternatives

S3 static hosting was selected instead of EC2 because the application does not need a custom server runtime. EC2 would require operating-system patching, web-server configuration, capacity decisions, and a higher baseline cost. S3 has no servers to manage and scales with request volume. Its limitation is that it serves only static content, which is acceptable because filtering and search are implemented in the browser.

Terraform was used instead of console clicks because the examination requires infrastructure as code. A Terraform configuration can be reviewed in a pull request, reapplied consistently, and destroyed when no longer needed. Random suffix generation prevents bucket-name collisions while Terraform state preserves the generated suffix between runs.

OIDC was selected instead of storing AWS access keys as GitHub secrets. With OIDC, GitHub issues a short-lived token for a specific workflow run and AWS exchanges it for temporary credentials. If a workflow log or repository were compromised, there would be no long-lived AWS key to reuse. The trust policy further restricts access to the named repository and `main` branch.

A static form was used for the contact demonstration. It validates input and stores a local confirmation for the prototype. A production service would need a backend endpoint or managed form service, spam protection, and privacy handling; these are outside the examination scope.

## 4. Implementation

### 4.1 Web application

The application is plain HTML, CSS, and JavaScript with no build step. `app/index.html` provides semantic structure; `app/styles.css` supplies the responsive visual design; `app/app.js` connects interface events to functions in `app/logic.js`; and `app/logic.js` contains pure functions that can be tested directly by Node.js.

The page contains a navigation bar, a hero section, an announcements area with category buttons, a resources area with a live search box, a contact form, and a footer. The announcements and resources are rendered from JavaScript arrays so filtering logic can be separated from presentation. The contact form uses native labels, error text with `aria-live`, and keyboard-operable controls.

`app/logic.js` exposes these functions:

- `isValidEmail(value)` — rejects empty values, whitespace, and strings without a basic email shape.
- `validateContactForm(values)` — returns a validity flag and per-field error messages.
- `filterAnnouncements(items, category)` — returns all items or only the selected category.
- `filterResources(items, query)` — performs case-insensitive matching against title, description, and type.
- `formatVersion(value)` — replaces the placeholder with a real version or returns `dev-local`.

The version marker is implemented with the text `__APP_VERSION__` in the footer. During deployment, a shell step replaces that token with `${GITHUB_SHA::7}`. The live footer therefore reports the exact commit that was published. This provides a direct link between source control, the workflow run, and the browser content.

### 4.2 Infrastructure as code

Terraform files are organised by purpose:

- `terraform/versions.tf` declares Terraform and provider versions, default tags, the S3 backend, and the random suffix resource.
- `terraform/variables.tf` defines region, project name, bucket prefix, and repository variables.
- `terraform/main.tf` defines the website bucket, ownership controls, public access block, website configuration, and bucket policy.
- `terraform/outputs.tf` exposes the bucket name, website URL, website endpoint, and region.

The bucket name combines the project prefix and a random hexadecimal suffix. The suffix is stored in Terraform state, so later plans keep the same bucket rather than recreating it. Website configuration sets both the index and error documents to `index.html`, which makes navigation failures return the application shell.

The public access configuration is intentionally narrow. Blocking at the account and bucket level prevents accidental public ACLs, while the bucket policy grants only `s3:GetObject` on objects under `arn:aws:s3:::<bucket>/*`. No public write permission is granted. The Terraform state bucket remains private and versioned.

The remote backend bucket is supplied through the `TF_STATE_BUCKET` GitHub secret. During `terraform init`, the workflow passes a `-backend-config` value so state is stored outside the repository. Local state files are ignored by Git and must never be committed because they can contain resource metadata.

Standard Terraform commands used by the project are:

- `terraform fmt -recursive` — applies canonical formatting.
- `terraform init` — downloads providers and initialises the backend.
- `terraform validate` — checks whether the configuration is structurally valid.
- `terraform plan -out=tfplan` — compares desired and actual state without changing resources.
- `terraform apply tfplan` — applies the reviewed plan.
- `terraform destroy` — removes managed resources after the demonstration.

### 4.3 Continuous integration and deployment

The CI workflow is named `CI` and triggers on pushes to all branches and pull requests. Its job checks out the source, installs Node.js 20, runs `node --test tests/logic.test.js`, sets up Terraform, checks formatting, initialises without a remote backend, and validates the configuration. Any non-zero exit status fails the workflow.

The deployment workflow is named `Deploy to AWS` and triggers on pushes to `main`; it can also be started manually. It repeats the tests and Terraform checks before requesting AWS credentials. Its permissions are deliberately small: `contents: read` allows checkout and `id-token: write` allows GitHub to issue the OIDC token. There is no permission to modify repository contents from the workflow.

The OIDC authentication step uses `aws-actions/configure-aws-credentials@v4` with the role stored in the `AWS_ROLE_ARN` repository secret. The next step runs `aws sts get-caller-identity` so the log proves which IAM role was assumed. The AWS region is held in a repository variable with the value `us-east-1`.

After authentication, Terraform initialises against the remote backend, validates, plans, and applies. Workflow outputs from Terraform are written to `$GITHUB_OUTPUT`, allowing later steps to obtain the bucket name and website URL. The build version is injected into the application before `aws s3 sync` publishes the files. A final shell check retrieves the live page and asserts both the portal title and the commit short SHA.

Failure handling is intentionally simple and effective. CI failures stop before any AWS authentication or deployment step. Infrastructure plan or apply failures also stop the workflow before site synchronisation. A broken change therefore cannot overwrite the live site.

## 5. Testing and Verification

### 5.1 Automated application tests

Tests use the Node.js built-in test runner and require no external testing package. The current suite contains seven tests:

| Test | Purpose | Result |
|---|---|---|
| `isValidEmail accepts valid emails` | Checks accepted email formats | Pass |
| `isValidEmail rejects invalid emails` | Checks empty, malformed, and spaced values | Pass |
| `validateContactForm returns errors for missing/invalid fields` | Checks per-field error generation | Pass |
| `validateContactForm accepts a valid submission` | Checks a complete valid form | Pass |
| `filterAnnouncements returns all for "all" and filters by category` | Checks announcement filtering | Pass |
| `filterResources matches title, description, and type case-insensitively` | Checks resource search | Pass |
| `formatVersion handles placeholder and real versions` | Checks version rendering | Pass |

Local execution returned `tests 7`, `pass 7`, and `fail 0`. The same command in CI returned success for the automatic deployment proof commit.

### 5.2 Infrastructure checks

`terraform fmt -check -recursive` passed, confirming the configuration follows canonical formatting. `terraform validate -no-color` returned `Success! The configuration is valid.` In the deployment workflow, `terraform plan` and `terraform apply` also completed successfully. The workflow history contains earlier failed plans and applies; these were resolved during development and remain useful troubleshooting evidence.

### 5.3 Controlled failure test

A branch named `controlled-failure-test` was created from `main`. In `tests/logic.test.js`, the expected result for a valid email was deliberately changed from `true` to `false`. Local execution reported six passes and one failure, with `true !== false` as the assertion error.

The branch was pushed without being merged. CI run `49535822444` failed at the `node --test` step with exit code 1. Because the deployment workflow only runs for `main`, no AWS authentication, Terraform apply, or S3 synchronisation occurred. This demonstrates that the quality gate prevents a bad change from being published. The failing branch was not merged; `main` remained green.

### 5.4 Successful deployment and smoke test

Deployment run `49534904246` established the working infrastructure and live endpoint. Later deployment run `49535532697` confirmed that documentation-only changes also pass through the complete pipeline. Deployment run `49536029567` was triggered automatically by commit `828ddaf`.

That deployment completed all steps: tests, Terraform setup and checks, OIDC authentication, identity verification, Terraform initialisation, validation, plan, apply, output capture, version injection, S3 synchronisation, smoke test, and deployment summary. The smoke test verified the title and version on the live URL.

### 5.5 Automatic deployment proof

The visible hero text was changed from `Your community, connected` to `Your community, connected online` in commit `828ddaf`. The push to `main` automatically started deployment run `49536029567`. After the workflow completed, an HTTP request to the live page returned status 200 and contained the new text. The footer contained `Version: 828ddaf`, matching the source commit. This provides a complete chain from source change to workflow run to live-site result.

### 5.6 Manual checks

The responsive layout, navigation links, category filter, resource search, and contact-form behaviour were reviewed against the application structure and event handlers. Browser screenshots of the live page should be included in the final submission package. The exact evidence links and remaining screenshot list are recorded in `docs/evidence.md`.

## 6. Security

### 6.1 Identity federation

No AWS access keys are stored in GitHub. The IAM OIDC provider represents `token.actions.githubusercontent.com`, and the role trust policy restricts `sts:AssumeRoleWithWebIdentity` to repository `Marcelofury/Green-Field-Community-Portal` on `refs/heads/main`. Because some GitHub repositories use immutable owner and repository IDs in the subject claim, the trust policy accepts both the legacy string and the immutable form. The provider audience is `sts.amazonaws.com`, which is expected by the AWS credential action.

The workflow requests an OIDC token through `id-token: write`. AWS exchanges that token for temporary credentials at runtime. The `aws sts get-caller-identity` output in the deployment log confirms that the role was assumed successfully.

### 6.2 Least privilege and repository hygiene

The deployment role is limited to the actions needed for Terraform and S3 deployment. IAM policies include S3 object and bucket operations for the website and state buckets plus the bucket configuration reads required by the Terraform provider. Earlier deployment failures showed that actions such as `s3:GetBucketCORS` and `s3:GetAccelerateConfiguration` were required; they were added to the read policy and the deployment then succeeded.

The repository contains no AWS keys, no Terraform state, no `.tfvars` secret file, and no `.env` file. `.gitignore` excludes these files. Public access to the website bucket is limited to object reads; write permissions remain private to the deployment role.

### 6.3 Known limitations

The S3 website endpoint uses HTTP. Public information is not sensitive, but a production portal should use CloudFront with an ACM certificate to provide HTTPS. The demo contact form validates locally and stores the confirmation in browser storage; it does not deliver messages to the organisation. A production form would require an authenticated backend, spam controls, and a privacy notice. Terraform state is stored in S3 but does not use DynamoDB locking; this is acceptable for a single developer prototype but would be added for concurrent team use.

## 7. Cost and Operational Considerations

The primary cost is S3 storage and request volume for small static files, which is negligible for a low-traffic demonstration. GitHub Actions is used within the public-repository free allowance, and Terraform is open source. There is no EC2 instance, load balancer, database, NAT gateway, or always-on service. The state bucket is versioned, so a small amount of historical state is retained.

Operationally, the deployment process is self-documenting through workflow logs. The footer version identifies the published commit, and Terraform state records managed resources. A rollback can be performed by pushing or re-running a previous commit. The infrastructure can be removed with `terraform destroy`, but the remote state bucket and any manually created IAM resources are outside that configuration and must be removed separately if the project is retired.

Monitoring is basic. GitHub Actions provides build status and logs, while the smoke test provides an immediate deployment health check. A production service would add CloudWatch alarms, access logging, uptime monitoring, and alerting.

## 8. Challenges and Lessons Learned

The first OIDC deployment failed with `Not authorized to perform sts:AssumeRoleWithWebIdentity`. The cause was a mismatch between the repository secret and the IAM trust relationship. Setting the correct role ARN and including both legacy and immutable repository subject formats resolved the problem.

A Terraform validation failure occurred because `aws_s3_bucket` referenced `random_id.suffix`, but the random resource had not been declared in the root module. Declaring `resource "random_id" "suffix"` fixed the reference and allowed the plan to run. Later applies failed while reading S3 CORS and acceleration settings because the IAM role lacked specific read permissions. Adding those permissions completed the fix.

Another lesson was that public access must be configured deliberately. AWS account-level and bucket-level blocks were combined with a narrow bucket policy so the site is readable without exposing write operations. The project also demonstrated why Terraform state must be remote and private: it contains the random suffix and resource identifiers needed for stable future plans.

Finally, the automatic deployment proof showed the value of a visible version marker. Without the footer version, a content change alone would not prove that the live site came from a particular commit. Combining the changed text, workflow run, HTTP check, and footer SHA gives strong evidence of the release path.

## 9. Evaluation Against Requirements

| Requirement | Status | Evidence |
|---|---|---|
| F1 announcements and filtering | Met | Application section, `filterAnnouncements` test, live page |
| F2 resources and search | Met | Application section, `filterResources` test, live page |
| F3 contact validation | Met | Contact form, validation tests, live page |
| F4 build version | Met | Footer injected from commit SHA; verified value `828ddaf` during the automatic update proof |
| F5 responsive layout | Met | CSS responsive rules and browser review |
| N1 public availability | Met | Live S3 website endpoint returned HTTP 200 |
| N2 repeatable infrastructure | Met | Terraform files and successful plan/apply log |
| N3 automated quality gates | Met | CI workflow, passing runs, controlled failing run |
| N4 secure automation | Met | OIDC workflow configuration, IAM trust policy, identity log |
| N5 low cost | Met | Static S3 architecture with no compute |
| N6 maintainability | Met | Repository structure and documentation |
| N7 verifiability | Met | Evidence index, run links, live URL, version proof |

All stated requirements are met by the prototype. The documented production limitations do not prevent the examination demonstration but identify what would need to change before real organisational use.

## 10. Conclusion

The Greenfield Community Portal demonstrates a complete cloud deployment workflow using AWS, Terraform, GitHub, and GitHub Actions. A static application is hosted on S3 and provisioned through declarative infrastructure. CI enforces tests and Terraform checks, while CD uses OIDC for secure, short-lived AWS authentication. The successful live deployment, controlled failure, and automatic update proof show that the pipeline behaves as intended.

The project also highlights practical engineering lessons: IAM trust claims must match the repository identity, Terraform references and permissions must be complete, public access must be narrowly scoped, and state must be protected. The final portal is low-cost, reproducible, and suitable as a foundation for a real community information service once HTTPS and a production contact backend are added.

## References

- HashiCorp Terraform AWS Provider documentation: [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- AWS Amazon S3 Static Website Hosting: [S3 Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- AWS IAM OIDC identity providers: [IAM OIDC Providers](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html)
- GitHub Configuring OpenID Connect in Amazon Web Services: [GitHub OIDC for AWS](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services)
- GitHub `configure-aws-credentials` action: [configure-aws-credentials](https://github.com/aws-actions/configure-aws-credentials)
- Node.js built-in test runner: [Node.js test runner](https://nodejs.org/api/test.html)

## Appendix A — Evidence Index

Detailed links and results are maintained in `docs/evidence.md`.

| Item | Evidence |
|---|---|
| Repository | [GitHub repository](https://github.com/Marcelofury/Green-Field-Community-Portal) |
| Live URL | [Live application](http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com) |
| Successful automatic deployment proof | Run `49536029567` |
| CI pass for that push | Run `49536029654` |
| Controlled failure | Run `49535822444`, branch `controlled-failure-test`, commit `adbd11a` |
| Initial successful deployment | Run `49534904246` |
| Automatic update proof | Commit `828ddaf`, new hero text, verified footer `828ddaf` |

## Appendix B — Key Commands

```text
node --test tests/logic.test.js
terraform fmt -check -recursive
terraform validate -no-color
terraform plan -out=tfplan
terraform apply tfplan
aws sts get-caller-identity
aws s3 sync app/ s3://greenfield-community-portal-3304ab46 --delete
```

## Appendix C — Screenshots to Attach

- AWS account/profile page.
- S3 state bucket properties, including versioning.
- Website bucket static hosting configuration.
- Website bucket policy.
- IAM OIDC provider details.
- IAM role trust policy and attached policies.
- Green deployment workflow with smoke-test and summary sections.
- Failed controlled CI run showing the assertion error.
- Live portal before and after the visible text change, including footer versions.
