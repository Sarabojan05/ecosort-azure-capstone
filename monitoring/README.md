# EcoSort Monitoring, SRE and Log Analysis

## 1. Monitoring Stack

- Prometheus: collects and evaluates monitoring metrics.
- Node Exporter: exposes VM CPU and memory metrics.
- Blackbox Exporter: checks EcoSort website health.
- Grafana: displays operational monitoring dashboards.

## 2. Prometheus Targets

The following targets were verified UP:

- prometheus
- node
- blackbox-ecosort

## 3. Grafana Dashboard

Dashboard: EcoSort Operations Dashboard

Monitoring panels:
- Website Availability
- CPU Usage
- Available Memory
- Website Probe Duration

Dashboard refresh interval: 30 seconds.

## 4. Alert Rules

- EcoSortWebsiteDown: detects failed website health probes.
- EcoSortNodeExporterDown: detects Node Exporter unavailability.
- Evaluation interval: 15 seconds.
- Both rules were verified inactive during normal operation.

Alert firing and recovery have not been demonstrated through a controlled incident test.

## 5. Service Level Indicator (SLI)

SLI: Website availability.

Measurement: Percentage of successful Blackbox health probes.

Prometheus metric:
probe_success{job="blackbox-ecosort"}

Health endpoint:
http://127.0.0.1/health.json

Observed 24-hour availability: 100%.

Observed probe samples: 2,070.

## 6. Service Level Objective (SLO)

Proposed SLO: 99% website availability over a rolling 30-day period.

Allowed unavailability: 1%.

The observed 24-hour availability was 100%. This does not establish 30-day SLO compliance.

## 7. Error Budget

Based on the proposed 99% SLO:

- Total error budget: 1% unavailability.
- Observed 24-hour unavailability: 0%.
- Observed error budget consumption: 0%.
- Remaining observed error budget: 100%.

This calculation represents the observed 24-hour window, not a complete 30-day assessment.

## 8. Verified Infrastructure Metrics

- Website availability: probe_success = 1.
- Website probe duration: approximately 0.98 ms at the time checked.
- VM CPU: node_cpu_seconds_total.
- VM memory: node_memory_MemAvailable_bytes.

## 9. Nginx Access Log Analysis

Log file: /var/log/nginx/access.log

Observed HTTP response counts:

| HTTP status | Requests |
|---|---:|
| 200 | 2,112 |
| 400 | 2 |
| 404 | 279 |
| Unclassified | 7 |

The 404 analysis identified requests for paths including:

- /.env
- /www/.env
- /wp-config.php
- /wp-admin/.env
- /favicon.ico

These requests returned 404 responses. Sensitive-file exposure was not established by this analysis.

The 400 responses indicate bad requests and may require further investigation.

## 10. Nginx Error Log Analysis

Log file: /var/log/nginx/error.log

The inspected log contained two notice-level entries relating to Nginx reload signals.

No error-level entries were present in the inspected log.

## 11. Application Health

Endpoint: /health.json

Verified response:
- HTTP status: 200
- Application status: ok
- Service: ecosort

## 12. Security

- Monitoring services listen on localhost.
- Monitoring ports are not exposed publicly.
- Requests for sensitive-looking paths were rejected with HTTP 404.

## 13. Outstanding SRE Validation

The following items remain to be demonstrated:

- Controlled alert firing and resolution.
- Release annotations in Grafana.
- Long-term 30-day SLO compliance.
- A complete 30-day error-budget assessment.

No production outage or rollback test was performed.
