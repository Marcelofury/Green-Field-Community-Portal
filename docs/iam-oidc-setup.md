# IAM / OIDC reference (for report & setup)

## 1) GitHub OIDC trust policy (IAM Role -> Trust relationships)
Replace `123456789012` and `OWNER/REPO`. Restricts to `main` branch.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:OWNER/REPO:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

## 2) Minimum-ish permissions policy for this project (attach to the role)
Covers the Terraform state bucket **and** the site bucket (prefix `greenfield-community-portal-*`). Replace `<STATE_BUCKET_NAME>` with your state bucket name.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StateBucket",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetBucketVersioning",
        "s3:PutBucketVersioning",
        "s3:GetBucketPublicAccessBlock",
        "s3:PutBucketPublicAccessBlock",
        "s3:GetBucketLocation"
      ],
      "Resource": "arn:aws:s3:::<STATE_BUCKET_NAME>"
    },
    {
      "Sid": "StateObjects",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<STATE_BUCKET_NAME>/*"
    },
    {
      "Sid": "SiteS3BucketManagement",
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:DeleteBucket",
        "s3:ListBucket",
        "s3:GetBucketLocation",
        "s3:GetBucketPolicy",
        "s3:PutBucketPolicy",
        "s3:DeleteBucketPolicy",
        "s3:GetBucketWebsite",
        "s3:PutBucketWebsite",
        "s3:DeleteBucketWebsite",
        "s3:GetBucketAcl",
        "s3:PutBucketAcl",
        "s3:GetBucketPublicAccessBlock",
        "s3:PutBucketPublicAccessBlock",
        "s3:GetBucketOwnershipControls",
        "s3:PutBucketOwnershipControls",
        "s3:GetBucketTagging",
        "s3:PutBucketTagging",
        "s3:ListBucketVersions"
      ],
      "Resource": "arn:aws:s3:::greenfield-community-portal-*"
    },
    {
      "Sid": "SiteS3Objects",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::greenfield-community-portal-*/*"
    }
  ]
}
```

## 3) GitHub repo settings
- Secret: `AWS_ROLE_ARN` = `arn:aws:iam::123456789012:role/<your-role>`
- Secret: `TF_STATE_BUCKET` = your globally-unique state bucket name (e.g. `greenfield-tfstate-yourname-1234`)
- Variable (optional): `AWS_REGION` = `us-east-1`

## 4) One-time bootstrap (creates the Terraform state bucket)
After secrets are set, run the **"Bootstrap Terraform State Backend"** workflow in GitHub Actions (Actions tab -> select it -> Run workflow) and enter the same bucket name you put in `TF_STATE_BUCKET`. This creates a versioned, private S3 bucket for Terraform state. (You can also create it manually in AWS console; ensure versioning on & public access blocked.)

## 4) How to show OIDC evidence
- Screenshot IAM OIDC provider (`token.actions.githubusercontent.com`).
- Screenshot role trust policy (the JSON above).
- Screenshot deploy workflow step "Configure AWS credentials via OIDC" (success) and "Verify AWS identity" showing the assumed role ARN.
