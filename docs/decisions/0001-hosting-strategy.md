# ADR 0001: Original BuildTrace Hosting Strategy

- **Status:** Superseded by ADR 0002 on 2026-12-08
- **Original decision date:** 2026-11-18
- **Scope:** Web application and Hono API hosting
- **Related documents:** [System Architecture](../architecture/SYSTEM_ARCHITECTURE.md), [Development Pipeline](../engineering/DEVELOPMENT_PIPELINE.md), [Delivery Plan](../project/DELIVERY_PLAN.md), [ADR 0002 — Vercel Initial Hosting](./0002-vercel-initial-hosting.md)

> This ADR preserves the original hosting decision for historical context. It is no longer the active hosting instruction. Refer to ADR 0002 for the current decision.

## Context

BuildTrace required a deployable web application and API. Its intended long-term infrastructure direction was self-managed through NEXVARIN, but NEXVARIN was still under development and had not demonstrated all the capabilities BuildTrace required for production hosting.

BuildTrace needed a temporary staging and preview environment without making that interim provider a permanent architectural dependency.

The application needed to remain portable so that changing the host would not require rewriting the web application, API, database model or synchronization protocol.

## Original decision

The original hosting direction was:

- **Render:** temporary staging and preview deployments.
- **NEXVARIN:** intended long-term production platform, after it passed the infrastructure acceptance criteria in this ADR.

The application and API were to be packaged as portable Node.js/Docker (OCI) services.

Database and object storage were to remain independently configurable and not coupled to the application host.

## Original production acceptance criteria

Production traffic and real user data were not to move to NEXVARIN until all of the following had been demonstrated end to end:

1. OCI/Docker container deployment and reproducible releases.
2. Reliable PostgreSQL connectivity and secure network access.
3. Durable object storage for user files and exports, with a documented migration path.
4. Secure environment-variable and secret injection, separated by environment.
5. Custom domains and managed TLS.
6. Health checks, process restarts and controlled deployment/rollback behaviour.
7. Application logs, operational metrics and actionable service-health visibility.
8. Automated database backups and a tested restore procedure.
9. An object-storage backup or versioning policy.
10. GitHub-based deployment automation with protected production approval.
11. Sufficient resource limits and operational capacity for the expected initial workload.

A checklist or design document alone was insufficient. The relevant capabilities had to work in an end-to-end acceptance test.

## Alternatives considered at the time

### Deploy to NEXVARIN immediately

Rejected because the platform was unfinished and its production capabilities had not yet been demonstrated.

### Use Render as the permanent production platform

Rejected as the intended long-term direction because NEXVARIN was the preferred infrastructure destination. Render was retained as a temporary staging/preview environment.

### Make the application depend on a host-specific framework or API

Rejected because it would make migration harder and increase the risk of tying application availability and user data to one deployment vendor.

## Consequences of the original decision

### Positive

- BuildTrace could validate deployments before NEXVARIN was production-ready.
- The application remained portable between the interim and intended production hosts.
- Database and object-storage decisions remained independently replaceable.
- Production cutover had explicit operational evidence requirements.
- NEXVARIN readiness was treated as an engineering acceptance question, not an assumption.

### Trade-offs

- The project would maintain environment separation and deployment configuration.
- Moving production later would require migration planning and data-integrity testing.
- Render could introduce temporary hosting costs or service limitations.
- NEXVARIN's completion timeline could affect the production launch schedule.

## Why this decision was superseded

On 2026-12-08, the hosting direction was changed to Vercel-first.

The revised direction selected Vercel as the initial hosting platform, with a donation-funded upgrade to Pro when usage, capacity or operational requirements justified it. NEXVARIN remained the intended later production infrastructure destination, subject to its independent acceptance gate.

The revised decision removed the need to maintain Render as a separate interim hosting provider.

See [ADR 0002 — Vercel Initial Hosting](./0002-vercel-initial-hosting.md).

## Historical migration requirements

The original decision required the following before production cutover to NEXVARIN:

- Verify the target NEXVARIN environment.
- Confirm database and object-storage migration procedures.
- Take and verify backups.
- Test data migration and application compatibility.
- Test DNS/TLS and deployment rollback.
- Perform smoke tests and synchronization checks.
- Obtain explicit maintainer approval before routing production traffic.
- Preserve a recovery path to the validated previous environment until cutover is accepted.

The underlying NEXVARIN production acceptance requirements remain relevant under ADR 0002.

## Historical revisit conditions

The original decision identified these conditions for review:

- NEXVARIN could not meet the production acceptance criteria.
- Operational capacity or funding was insufficient.
- A major portability or security issue was discovered.
- A materially better self-managed deployment path became available.

## Final historical record

The original decision selected Render for interim staging/previews and NEXVARIN for the intended production destination.

That decision was superseded on 2026-12-08. It must not be used as the current deployment instruction.