# EcoSort
## Recycling Intake Register

EcoSort is a web-based recycling intake register for recording recyclable material batches and tracking sorting progress.

### Features
- Register recycling batches with unique batch IDs.
- Support Paper, Plastic, Metal and Glass.
- Validate batch IDs and intake weights.
- Prevent duplicate batch registration.
- Mark batches as processed.
- Filter batches by status.
- Display intake statistics and total weight.
- Save records using browser localStorage.

### Technology
- HTML5
- CSS3
- JavaScript
- Node.js built-in test runner
- Python HTTP server

### Run tests
node --test tests/logic.test.js

### Run locally
python3 -m http.server 8000 --bind 127.0.0.1 --directory site

Open http://127.0.0.1:8000 in your browser.

### Endpoints
- /health.json
- /version.json

### Project structure
- site/ - Application source files
- tests/ - Automated application tests
- terraform/ - Azure infrastructure as code
- ansible/ - VM configuration
- monitoring/ - Monitoring configuration
- scripts/ - Deployment and utility scripts
- .github/workflows/ - GitHub Actions workflows

### Azure Deployment and CI/CD
- Application hosted on an Azure Linux VM using Nginx.
- Terraform provisions Azure infrastructure.
- Ansible configures the VM and Nginx.
- GitHub Actions runs automated tests and deploys from main.
- GitHub Actions authenticates using Azure federated identity (OIDC).
- Release ZIP and SHA256 checksum are stored in private Azure Blob Storage.
- VM managed identity downloads and verifies release packages.

### Monitoring and Alerting
See [Monitoring Documentation](monitoring/README.md).

- Prometheus collects monitoring metrics.
- Node Exporter provides VM CPU and memory metrics.
- Blackbox Exporter checks website availability.
- Grafana displays the EcoSort Operations dashboard.
- EcoSortWebsiteDown detects website health-check failures.
- EcoSortNodeExporterDown detects Node Exporter unavailability.
- Monitoring services are restricted to localhost.

### Application Verification
- Health endpoint: /health.json
- Deployment version: /version.json
- Nginx configuration validated successfully.
- Application health endpoint returned status ok.
- Prometheus scrape targets verified UP.
