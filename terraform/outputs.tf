output "bucket_name" {
  description = "Name of the S3 bucket hosting the website."
  value       = aws_s3_bucket.site.bucket
}

output "website_endpoint" {
  description = "S3 static website endpoint (use as the deployed application URL)."
  value       = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}

output "website_url" {
  description = "Deployed application URL."
  value       = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}

output "aws_region" {
  description = "AWS region where resources are deployed."
  value       = var.aws_region
}
