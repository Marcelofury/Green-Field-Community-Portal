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
Tighten the Resource ARNs to your bucket once created if desired. For a student project this scoped set is reasonable.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3BucketManagement",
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
      "Sid": "S3ObjectManagement",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::greenfield-community-portal-*/*"
    }
  ]
}
```

## 3) GitHub repo settings
- Secret: `AWS_ROLE_ARN` = `arn:aws:iam::123456789012:role/<your-role>`
- Variable (optional): `AWS_REGION` = `us-east-1`

## 4) How to show OIDC evidence
- Screenshot IAM OIDC provider (`token.actions.githubusercontent.com`).
- Screenshot role trust policy (the JSON above).
- Screenshot deploy workflow step "Configure AWS credentials via OIDC" (success) and "Verify AWS identity" showing the assumed role ARN.
