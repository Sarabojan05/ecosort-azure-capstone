variable "subscription_id" {
  description = "Azure subscription ID"
  type        = string
}

variable "resource_group_name" {
  description = "Trainer-assigned resource group"
  type        = string
  default     = "RG-Birlasoft21"
}

variable "location" {
  description = "Azure deployment region"
  type        = string
  default     = "centralindia"
}

variable "vm_name" {
  description = "EcoSort virtual machine name"
  type        = string
  default     = "ecosort-vm"
}

variable "vm_size" {
  description = "VM size approved by the trainer"
  type        = string
}

variable "admin_username" {
  description = "Linux administrator username"
  type        = string
  default     = "ecosortadmin"
}

variable "ssh_public_key_path" {
  description = "Path to the administrator SSH public key"
  type        = string
}

variable "ssh_allowed_cidr" {
  description = "Approved public IP CIDR allowed to connect over SSH"
  type        = string
}

variable "tags" {
  description = "Resource tags"
  type        = map(string)
  default = {
    project     = "EcoSort"
    environment = "capstone"
    managed_by  = "Terraform"
  }
}
