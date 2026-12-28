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
