output "resource_group_name" {
  value = data.azurerm_resource_group.ecosort.name
}

output "virtual_machine_id" {
  value = azurerm_linux_virtual_machine.ecosort.id
}

output "virtual_machine_name" {
  value = azurerm_linux_virtual_machine.ecosort.name
}

output "public_ip_address" {
  value = azurerm_public_ip.ecosort.ip_address
}

output "virtual_network_id" {
  value = azurerm_virtual_network.ecosort.id
}

output "subnet_id" {
  value = azurerm_subnet.ecosort.id
}

output "network_security_group_id" {
  value = azurerm_network_security_group.ecosort.id
}
