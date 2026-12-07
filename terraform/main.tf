terraform {
  required_version = ">= 1.16.0"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 5.0"
    }
  }
}

provider "vercel" {
  team = var.vercel_team_id
}

variable "vercel_team_id" {
  type = string
}

variable "link_github" {
  type    = bool
  default = false
}

resource "vercel_project" "blood_pressure" {
  name         = "blood-pressure-react"
  framework    = "vite"
  node_version = "26.x"

  git_repository = var.link_github ? {
    type              = "github"
    repo              = "HardeepKaur21/blood-pressure-react"
    production_branch = "main"
  } : null

  vercel_authentication = {
    deployment_type = "standard_protection_new"
  }

  lifecycle {
    prevent_destroy = true

    ignore_changes = [
      auto_assign_custom_domains,
      build_machine_type,
      git_provider_options,
      git_repository,
      resource_config,
      serverless_function_region
    ]
  }
}




resource "vercel_project_environment_variable" "deployment_stage" {
  project_id = vercel_project.blood_pressure.id

  key       = "DEPLOYMENT_STAGE"
  value     = "qa"
  target    = ["preview"]
  sensitive = false
}

output "vercel_project_id" {
  value = vercel_project.blood_pressure.id
}
