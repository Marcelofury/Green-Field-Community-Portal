# Greenfield Community Portal — Technical Report

> **Course:** CNW 2203 Cloud Computing Project Examination (Sep–Dec 2026)  
> **Student:** Butera Marcel  |  **Student ID / Registration No.:** SEP24/BSE/4705CCR/F  |  **Date:** 15 Dec 2026  
> **Repository:** [github.com/Marcelofury/Green-Field-Community-Portal](https://github.com/Marcelofury/Green-Field-Community-Portal)  
> **Live application:** [greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com](http://greenfield-community-portal-3304ab46.s3-website-us-east-1.amazonaws.com)

## Executive Summary

I implemented a cloud-hosted information portal for a small community organisation. I built the portal to publish announcements, list reusable community resources, and provide a contact form with client-side validation. I hosted the static web application on Amazon S3, provisioned its infrastructure with Terraform, and delivered it through GitHub Actions. I used OpenID Connect (OIDC) for authentication between GitHub and AWS, so my pipeline never stores permanent AWS access keys.

My main outcome was a repeatable deployment process. I configured every push to `main` to run automated tests, check Terraform formatting and validity, assume an AWS IAM role through OIDC, apply the infrastructure definition, inject the commit short SHA into the application, synchronise the site files to S3, and smoke-test the live endpoint. I introduced a deliberate failing test on a separate branch and confirmed that CI detected it before deployment. I then made a visible change on `main` and verified that it was automatically deployed with a new footer version.

I met the functional requirements and demonstrated the examined cloud concepts: infrastructure as code, managed object storage for static hosting, CI/CD automation, least-privilege identity federation, testing, observability through build identifiers, and cost-aware service selection. I recognise one known limitation: the S3 website endpoint serves HTTP only. For production, I would add Amazon CloudFront and an ACM certificate for HTTPS.

## 1. Project Background

A small organisation needs a single public place to publish community information. I considered that, before this project, information could be scattered across informal messages and shared documents, making it difficult for residents to find current announcements, useful resources, and a contact route. I therefore designed a low-cost public website that can be updated through a controlled source-code workflow rather than by manually copying files into a cloud console.

I treated the cloud requirement as more than placing HTML online. The examination required me to prove that infrastructure can be created and changed through code, that changes are tested before release, that deployment is automated, and that credentials are handled securely. I addressed those requirements with four connected parts:

1. I built a responsive static front end that presents the information to users.
2. I wrote Terraform definitions for the S3 website infrastructure and its public access configuration.
3. I configured GitHub Actions workflows for continuous integration and continuous deployment.
4. I created the AWS IAM configuration that permits GitHub Actions to assume a role through OIDC.

I deliberately chose a static application because the required features were content publication, filtering, searching, and a demonstration contact form. I decided that no server-side database or application runtime was necessary. This reduced cost, operational complexity, and the number of security controls I had to maintain.

## 2. Requirements

### 2.1 Functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| F1 | Display announcements | I included a home-page Announcements section populated from application data, with filters for all, news, events, and alerts. |
| F2 | Provide resources | I included a Resources section that lists community resources and filters them by a case-insensitive keyword query. |
| F3 | Provide a contact channel | I built a contact form that validates name, email, and message fields and shows an accessible success or error state. |
| F4 | Identify the deployed build | I added a page footer that displays a version string derived from the deployed Git commit short SHA. |
| F5 | Work on common screen sizes | I made the responsive layout usable on mobile and desktop viewports. |

### 2.2 Non-functional requirements

| ID | Requirement | Approach |
|---|---|---|
| N1 | Public availability | I served static objects through Amazon S3 static website hosting. |
| N2 | Repeatable infrastructure | I declared buckets, ownership, public access, website configuration, and bucket policy in Terraform. |
| N3 | Automated quality gates | I ran tests, formatting, and validation in CI and allowed deployment only after those checks passed on `main`. |
| N4 | Secure automation | I configured GitHub Actions to use OIDC for temporary AWS credentials and stored no access keys in the repository. |
| N5 | Low cost | I selected S3 static hosting with no always-on compute, database, or load balancer. |
| N6 | Maintainability | I split the source into application files, tests, Terraform files, workflows, architecture notes, and documentation. |
| N7 | Verifiability | I recorded successful and failed workflow runs, the live URL, the version marker, and deployment proof. |

I kept the requirements small enough to implement within the examination period while still exercising a complete cloud delivery pipeline. Where I omitted a production feature, such as server-side form submission, I documented the limitation rather than implying that the feature existed.

## 3. Architecture

### 3.1 Architecture overview

I produced the full diagram in `docs/architecture.svg` and the supporting notes in `docs/architecture.md`. I designed the deployment flow as follows:

1. I commit and push source code to GitHub.
2. I configured the CI workflow to run on every push and pull request. It executes tests, checks Terraform formatting, initialises Terraform without a backend, and validates the configuration.
3. I configured the deployment workflow to run when my push targets `main`.
4. GitHub requests an OIDC token, and AWS IAM validates the token issuer, audience, repository, and branch against the role trust policy that I configured.
5. The workflow assumes `GreenfieldGitHubActionsRole` and receives short-lived credentials.
6. Terraform initialises with the private S3 state backend, validates, plans, and applies the infrastructure that I defined.
7. Terraform outputs identify the website bucket and endpoint.
8. My deployment step replaces the `__APP_VERSION__` placeholder in `index.html` with the Git commit short SHA.
9. I publish the site with `aws s3 sync app/ s3://<bucket> --delete`.
10. My smoke test retrieves the live page and checks the title and version marker.

### 3.2 Component responsibilities

| Component | Responsibility | Reason for selection |
|---|---|---|
| GitHub repository | Source of truth for application, tests, Terraform, and workflows | I used it for version control and CI/CD event triggers. |
| GitHub Actions | Runs quality checks and deployment | I selected it because it integrates with repository events and supports OIDC. |
| AWS IAM OIDC provider | Represents GitHub as a trusted identity provider | I used it to avoid static access keys. |
| AWS IAM role | Grants only the permissions required by the deployment | I scoped it to support least privilege and short-lived credentials. |
| Terraform | Declares and applies AWS resources | I used it to make infrastructure repeatable and reviewable. |
| S3 state bucket | Stores Terraform state privately with versioning | I used it to protect state and recover earlier state versions. |
| S3 website bucket | Stores and serves static site objects | I selected durable, low-cost object storage with native static website hosting. |
| End users | Access the public website over HTTP | I required no authentication because the information is public. |

### 3.3 Design decisions and alternatives

I selected S3 static hosting instead of EC2 because the application does not need a custom server runtime. EC2 would have required me to patch an operating system, configure a web server, make capacity decisions, and accept a higher baseline cost. S3 has no servers for me to manage and scales with request volume. I accepted its limitation of serving only static content because I implemented filtering and search in the browser.

I used Terraform instead of console clicks because the examination required infrastructure as code. I could review a Terraform configuration in a pull request, reapply it consistently, and destroy it when no longer needed. I generated a random suffix to prevent bucket-name collisions and used Terraform state to preserve the generated suffix between runs.

I selected OIDC instead of storing AWS access keys as GitHub secrets. With OIDC, GitHub issues a short-lived token for a specific workflow run, and AWS exchanges it for temporary credentials. I recognised that a compromised workflow log or repository would not expose a long-lived AWS key to reuse. I also restricted the trust policy to the named repository and `main` branch.

I used a static form for the contact demonstration. I validated input and stored a local confirmation for the prototype. I noted that a production service would need a backend endpoint or managed form service, spam protection, and privacy handling; these are outside the examination scope.

## 4. Implementation

### 4.1 Web application

I built the application with plain HTML, CSS, and JavaScript and no build step. I used `app/index.html` for semantic structure, `app/styles.css` for the responsive visual design, `app/app.js` to connect interface events to functions in `app/logic.js`, and `app/logic.js` for pure functions that I could test directly with Node.js.

I included a navigation bar, a hero section, an announcements area with category buttons, a resources area with a live search box, a contact form, and a footer. I rendered announcements and resources from JavaScript arrays so that I could separate filtering logic from presentation. I used native labels, error text with `aria-live`, and keyboard-operable controls in the contact form.

I exposed these functions from `app/logic.js`:

- `isValidEmail(value)` — I implemented it to reject empty values, whitespace, and strings without a basic email shape.
- `validateContactForm(values)` — I implemented it to return a validity flag and per-field error messages.
- `filterAnnouncements(items, category)` — I implemented it to return all items or only the selected category.
- `filterResources(items, query)` — I implemented case-insensitive matching against title, description, and type.
- `formatVersion(value)` — I implemented it to replace the placeholder with a real version or return `dev-local`.

I implemented the version marker with the text `__APP_VERSION__` in the footer. During deployment, my shell step replaces that token with `${GITHUB_SHA::7}`. The live footer therefore reports the exact commit that I published. This gave me a direct link between source control, the workflow run, and the browser content.

### 4.2 Infrastructure as code

I organised the Terraform files by purpose:

- I used `terraform/versions.tf` for Terraform and provider versions, default tags, the S3 backend, and the random suffix resource.
- I used `terraform/variables.tf` for region, project name, bucket prefix, and repository variables.
- I used `terraform/main.tf` for the website bucket, ownership controls, public access block, website configuration, and bucket policy.
- I used `terraform/outputs.tf` for the bucket name, website URL, website endpoint, and region.

I formed the bucket name from the project prefix and a random hexadecimal suffix. I stored the suffix in Terraform state so that later plans keep the same bucket rather than recreating it. I set both the index and error documents to `index.html`, which makes navigation failures return the application shell.

I configured public access narrowly. I blocked access at the account and bucket level to prevent accidental public ACLs, while my bucket policy grants only `s3:GetObject` on objects under `arn:aws:s3:::<bucket>/*`. I granted no public write permission. I kept the Terraform state bucket private and versioned.

I supplied the remote backend bucket through the `TF_STATE_BUCKET` GitHub secret. During `terraform init`, my workflow passes a `-backend-config` value so that state is stored outside the repository. I ignored local state files in Git because they can contain resource metadata, and I never committed them.

I used these standard Terraform commands:

- `terraform fmt -recursive` — I used it to apply canonical formatting.
- `terraform init` — I used it to download providers and initialise the backend.
- `terraform validate` — I used it to check whether the configuration is structurally valid.
- `terraform plan -out=tfplan` — I used it to compare desired and actual state without changing resources.
- `terraform apply tfplan` — I used it to apply the reviewed plan.
- `terraform destroy` — I used it to remove managed resources after the demonstration.

### 4.3 Continuous integration and deployment

I named the CI workflow `CI` and configured it to trigger on pushes to all branches and pull requests. Its job checks out the source, installs Node.js 20, runs `node --test tests/logic.test.js`, sets up Terraform, checks formatting, initialises without a remote backend, and validates the configuration. I made any non-zero exit status fail the workflow.

I named the deployment workflow `Deploy to AWS` and configured it to trigger on pushes to `main`; I also allowed manual starts. I made it repeat the tests and Terraform checks before requesting AWS credentials. I kept its permissions small: `contents: read` allows checkout and `id-token: write` allows GitHub to issue the OIDC token. I did not grant the workflow permission to modify repository contents.

I configured the OIDC authentication step with `aws-actions/configure-aws-credentials@v4` and the role stored in the `AWS_ROLE_ARN` repository secret. I added `aws sts get-caller-identity` so that the log proves which IAM role was assumed. I stored the AWS region in a repository variable with the value `us-east-1`.

After authentication, I made Terraform initialise against the remote backend, validate, plan, and apply. I wrote Terraform outputs to `$GITHUB_OUTPUT` so that later steps could obtain the bucket name and website URL. I injected the build version into the application before `aws s3 sync` published the files. I added a final shell check that retrieves the live page and asserts both the portal title and the commit short SHA.

I kept failure handling simple and effective. I configured CI failures to stop before any AWS authentication or deployment step. I also configured plan or apply failures to stop the workflow before site synchronisation. In this way, I prevented a broken change from overwriting the live site.

## 5. Testing and Verification

### 5.1 Automated application tests

I wrote tests with the Node.js built-in test runner and required no external testing package. My current suite contains seven tests:

| Test | Purpose | Result |
|---|---|---|
| `isValidEmail accepts valid emails` | I checked accepted email formats | Pass |
| `isValidEmail rejects invalid emails` | I checked empty, malformed, and spaced values | Pass |
| `validateContactForm returns errors for missing/invalid fields` | I checked per-field error generation | Pass |
| `validateContactForm accepts a valid submission` | I checked a complete valid form | Pass |
| `filterAnnouncements returns all for "all" and filters by category` | I checked announcement filtering | Pass |
| `filterResources matches title, description, and type case-insensitively` | I checked resource search | Pass |
| `formatVersion handles placeholder and real versions` | I checked version rendering | Pass |

I ran the suite locally and received `tests 7`, `pass 7`, and `fail 0`. I also ran the same command in CI, where it passed for the automatic deployment proof commit.

### 5.2 Infrastructure checks

I ran `terraform fmt -check -recursive`, which passed and confirmed that the configuration follows canonical formatting. I ran `terraform validate -no-color`, which returned `Success! The configuration is valid.` In my deployment workflow, `terraform plan` and `terraform apply` also completed successfully. I resolved the earlier failed plans and applies during development and kept them as troubleshooting evidence.

### 5.3 Controlled failure test

I created a branch named `controlled-failure-test` from `main`. In `tests/logic.test.js`, I deliberately changed the expected result for a valid email from `true` to `false`. I ran the suite locally and reported six passes and one failure, with `true !== false` as the assertion error.

I pushed the branch without merging it. CI run `49535822444` failed at the `node --test` step with exit code 1. Because I had configured the deployment workflow to run only for `main`, no AWS authentication, Terraform apply, or S3 synchronisation occurred. This demonstrated that my quality gate prevented a bad change from being published. I did not merge the failing branch, and I kept `main` green.

### 5.4 Successful deployment and smoke test

I established the working infrastructure and live endpoint in deployment run `49534904246`. I used run `49535532697` to confirm that documentation-only changes also pass through the complete pipeline. Commit `828ddaf` automatically triggered deployment run `49536029567`.

I completed every step in that deployment: tests, Terraform setup and checks, OIDC authentication, identity verification, Terraform initialisation, validation, plan, apply, output capture, version injection, S3 synchronisation, smoke test, and deployment summary. My smoke test verified the title and version on the live URL.

### 5.5 Automatic deployment proof

I changed the visible hero text from `Your community, connected` to `Your community, connected online` in commit `828ddaf`. My push to `main` automatically started deployment run `49536029567`. After the workflow completed, I sent an HTTP request to the live page, which returned status 200 and contained the new text. I checked the footer and found `Version: 828ddaf`, matching my source commit. This gave me a complete chain from source change to workflow run to live-site result.

### 5.6 Manual checks

I reviewed the responsive layout, navigation links, category filter, resource search, and contact-form behaviour against the application structure and event handlers. I identified browser screenshots of the live page for inclusion in the final submission package. I recorded the exact evidence links and remaining screenshot list in `docs/evidence.md`.

## 6. Security

### 6.1 Identity federation

I stored no AWS access keys in GitHub. I created the IAM OIDC provider for `token.actions.githubusercontent.com`, and I wrote the role trust policy to restrict `sts:AssumeRoleWithWebIdentity` to repository `Marcelofury/Green-Field-Community-Portal` on `refs/heads/main`. Because some GitHub repositories use immutable owner and repository IDs in the subject claim, I included both the legacy string and the immutable form in the trust policy. I set the provider audience to `sts.amazonaws.com`, which the AWS credential action expects.

I configured the workflow to request an OIDC token through `id-token: write`. AWS exchanges that token for temporary credentials at runtime. I used the `aws sts get-caller-identity` output in the deployment log to confirm that the role was assumed successfully.

### 6.2 Least privilege and repository hygiene

I limited the deployment role to the actions needed for Terraform and S3 deployment. I attached IAM policies for S3 object and bucket operations on the website and state buckets, plus the bucket configuration reads required by the Terraform provider. My earlier deployment failures showed that actions such as `s3:GetBucketCORS` and `s3:GetAccelerateConfiguration` were required; I added them to the read policy, and the deployment then succeeded.

I kept AWS keys, Terraform state, `.tfvars` secret files, and `.env` files out of the repository. I used `.gitignore` to exclude these files. I limited public access to the website bucket to object reads and kept write permissions private to the deployment role.

### 6.3 Known limitations

The S3 website endpoint uses HTTP. I judged the public information to be non-sensitive, but for production I would use CloudFront with an ACM certificate to provide HTTPS. My demo contact form validates locally and stores the confirmation in browser storage; it does not deliver messages to the organisation. For a production form, I would add an authenticated backend, spam controls, and a privacy notice. I stored Terraform state in S3 without DynamoDB locking, which is acceptable for my single-person prototype but is something I would add for concurrent team use.

## 7. Cost and Operational Considerations

I chose S3 storage and request volume for small static files as the primary cost, which I judged negligible for a low-traffic demonstration. I used GitHub Actions within the public-repository free allowance, and I used the open-source Terraform CLI. I avoided an EC2 instance, load balancer, database, NAT gateway, and always-on service. I enabled versioning on the state bucket, so a small amount of historical state is retained.

I made the deployment process self-documenting through workflow logs. I used the footer version to identify the published commit and Terraform state to record managed resources. I could roll back by pushing or re-running a previous commit. I could remove the infrastructure with `terraform destroy`, but I would need to remove the remote state bucket and any manually created IAM resources separately if I retired the project.

I kept monitoring basic. I used GitHub Actions for build status and logs, and I used the smoke test for an immediate deployment health check. For a production service, I would add CloudWatch alarms, access logging, uptime monitoring, and alerting.

## 8. Challenges and Lessons Learned

My first OIDC deployment failed with `Not authorized to perform sts:AssumeRoleWithWebIdentity`. I diagnosed the cause as a mismatch between the repository secret and the IAM trust relationship. I set the correct role ARN and included both legacy and immutable repository subject formats, which resolved the problem.

I encountered a Terraform validation failure because `aws_s3_bucket` referenced `random_id.suffix`, but I had not declared the random resource in the root module. I declared `resource "random_id" "suffix"`, which fixed the reference and allowed the plan to run. Later applies failed while reading S3 CORS and acceleration settings because the IAM role lacked specific read permissions. I added those permissions and completed the fix.

I learned that public access must be configured deliberately. I combined AWS account-level and bucket-level blocks with a narrow bucket policy so that the site is readable without exposing write operations. I also learned why Terraform state must be remote and private: it contains the random suffix and resource identifiers that I need for stable future plans.

Finally, my automatic deployment proof showed the value of a visible version marker. I recognised that a content change alone would not prove that the live site came from a particular commit. I combined the changed text, workflow run, HTTP check, and footer SHA to produce strong evidence of the release path.

## 9. Evaluation Against Requirements

| Requirement | Status | Evidence |
|---|---|---|
| F1 announcements and filtering | Met | I implemented the application section and `filterAnnouncements` test, and I verified the live page. |
| F2 resources and search | Met | I implemented the application section and `filterResources` test, and I verified the live page. |
| F3 contact validation | Met | I implemented the contact form and validation tests, and I verified the live page. |
| F4 build version | Met | I injected the footer from the commit SHA and verified `828ddaf` during the automatic update proof. |
| F5 responsive layout | Met | I implemented CSS responsive rules and reviewed the layout in the browser. |
| N1 public availability | Met | I verified that the live S3 website endpoint returned HTTP 200. |
| N2 repeatable infrastructure | Met | I wrote Terraform files and verified a successful plan/apply log. |
| N3 automated quality gates | Met | I created the CI workflow, a passing run, and a controlled failing run. |
| N4 secure automation | Met | I configured the OIDC workflow, IAM trust policy, and identity log. |
| N5 low cost | Met | I selected a static S3 architecture with no compute. |
| N6 maintainability | Met | I organised the repository structure and documentation. |
| N7 verifiability | Met | I recorded the evidence index, run links, live URL, and version proof. |

I met all the stated requirements in the prototype. I documented the production limitations because they do not prevent the examination demonstration, but they identify what I would change before real organisational use.

## 10. Conclusion

I delivered the Greenfield Community Portal as a complete cloud deployment workflow using AWS, Terraform, GitHub, and GitHub Actions. I hosted a static application on S3 and provisioned it through declarative infrastructure. I used CI to enforce tests and Terraform checks, and I used CD with OIDC for secure, short-lived AWS authentication. My successful live deployment, controlled failure, and automatic update proof show that the pipeline behaves as intended.

I also demonstrated practical engineering lessons: IAM trust claims must match the repository identity, Terraform references and permissions must be complete, public access must be narrowly scoped, and state must be protected. I delivered a low-cost, reproducible portal that is suitable as a foundation for a real community information service once I add HTTPS and a production contact backend.

## References

- HashiCorp Terraform AWS Provider documentation: [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- AWS Amazon S3 Static Website Hosting: [S3 Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- AWS IAM OIDC identity providers: [IAM OIDC Providers](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html)
- GitHub Configuring OpenID Connect in Amazon Web Services: [GitHub OIDC for AWS](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services)
- GitHub `configure-aws-credentials` action: [configure-aws-credentials](https://github.com/aws-actions/configure-aws-credentials)
- Node.js built-in test runner: [Node.js test runner](https://nodejs.org/api/test.html)

## Appendix A — Evidence Index

I maintained detailed links and results in `docs/evidence.md`.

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
