# EcoSort Monitoring and Alerting

## Monitoring Stack
- Prometheus: collects and evaluates monitoring metrics.
- Node Exporter: exposes VM CPU and memory metrics.
- Blackbox Exporter: checks EcoSort website health.
- Grafana: displays monitoring dashboards.

## Prometheus Targets
- prometheus: UP
- node: UP
- blackbox-ecosort: UP

## Alert Rules
- EcoSortWebsiteDown: detects failed website health probes.
- EcoSortNodeExporterDown: detects Node Exporter unavailability.
- Evaluation interval: 15 seconds.
- Both rules were verified in the Normal state.

## Verified Metrics
- Website availability: probe_success = 1.
- Website probe duration: approximately 0.98 ms at the time checked.
- VM CPU metrics: node_cpu_seconds_total.
- VM memory metrics: node_memory_MemAvailable_bytes.

## Application Health
- Endpoint: /health.json
- Verified response: status ok, service ecosort.

## Security
Monitoring services listen on localhost. Their ports are not exposed publicly.
