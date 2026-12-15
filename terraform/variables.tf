variable "project_name" {
  description = "Short name used for tagging and resource naming."
  type        = string
  default     = "greenfield-portal"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.project_name))
    error_message = "project_name must contain only lowercase letters, numbers, and hyphens."
  }
}

variable "environment" {
  description = "Deployment environment name."
  type        = string
  default     = "prod"
}

variable "aws_region" {
  description = "AWS region for all resources."
  type        = string
  default     = "us-east-1"
}

variable "bucket_name_prefix" {
  description = "Prefix for the globally-unique S3 bucket name."
  type        = string
  default     = "greenfield-community-portal"
}

variable "github_repository" {
  description = "GitHub repository in OWNER/REPO format allowed to deploy via OIDC (optional)."
  type        = string
  default     = ""
}
