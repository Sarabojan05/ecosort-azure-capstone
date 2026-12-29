data "azurerm_resource_group" "ecosort" {
  name = var.resource_group_name
}

resource "azurerm_virtual_network" "ecosort" {
  name                = "ecosort-vnet"
  address_space       = ["10.20.0.0/16"]
  location            = data.azurerm_resource_group.ecosort.location
  resource_group_name = data.azurerm_resource_group.ecosort.name
  tags                = var.tags
}

resource "azurerm_subnet" "ecosort" {
  name                 = "ecosort-subnet"
  resource_group_name  = data.azurerm_resource_group.ecosort.name
  virtual_network_name = azurerm_virtual_network.ecosort.name
  address_prefixes     = ["10.20.1.0/24"]
}

resource "azurerm_network_security_group" "ecosort" {
  name                = "ecosort-nsg"
  location            = data.azurerm_resource_group.ecosort.location
  resource_group_name = data.azurerm_resource_group.ecosort.name
  tags                = var.tags

  security_rule {
    name                       = "Allow-SSH-Approved-IP"
    priority                   = 100
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "22"
    source_address_prefix      = var.ssh_allowed_cidr
    destination_address_prefix = "*"
  }

  security_rule {
    name                       = "Allow-HTTP"
    priority                   = 110
    direction                  = "Inbound"
    access                     = "Allow"
    protocol                   = "Tcp"
    source_port_range          = "*"
    destination_port_range     = "80"
    source_address_prefix      = "Internet"
    destination_address_prefix = "*"
  }
}

resource "azurerm_public_ip" "ecosort" {
  name                = "ecosort-public-ip"
  location            = data.azurerm_resource_group.ecosort.location
  resource_group_name = data.azurerm_resource_group.ecosort.name
  allocation_method   = "Static"
  sku                 = "Standard"
  tags                = var.tags
}

resource "azurerm_network_interface" "ecosort" {
  name                = "ecosort-nic"
  location            = data.azurerm_resource_group.ecosort.location
  resource_group_name = data.azurerm_resource_group.ecosort.name
  tags                = var.tags

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.ecosort.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.ecosort.id
  }
}

resource "azurerm_network_interface_security_group_association" "ecosort" {
  network_interface_id      = azurerm_network_interface.ecosort.id
  network_security_group_id = azurerm_network_security_group.ecosort.id
}

resource "azurerm_linux_virtual_machine" "ecosort" {
  name                = var.vm_name
  resource_group_name = data.azurerm_resource_group.ecosort.name
  location            = data.azurerm_resource_group.ecosort.location
  size                = var.vm_size

  identity {
    type = "UserAssigned"
    identity_ids = [
      "/subscriptions/44d80e79-9051-4a78-b819-ed7e1db15997/resourceGroups/RG-Birlasoft21/providers/Microsoft.ManagedIdentity/userAssignedIdentities/sarabojan-ecosort-github-actions"
    ]
  }
  admin_username = var.admin_username
  network_interface_ids = [
    azurerm_network_interface.ecosort.id
  ]

  disable_password_authentication = true

  admin_ssh_key {
    username   = var.admin_username
    public_key = file(var.ssh_public_key_path)
  }

  os_disk {
    name                 = "ecosort-os-disk"
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "0001-com-ubuntu-server-jammy"
    sku       = "22_04-lts-gen2"
    version   = "latest"
  }

  boot_diagnostics {}

  tags = var.tags
}
