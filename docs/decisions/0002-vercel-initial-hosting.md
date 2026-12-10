# ADR 0002: Vercel Initial Hosting Strategy

- **Status:** Accepted, subject to deployment validation and the NEXVARIN production acceptance gate
- **Decision date:** 2026-12-08
- **Scope:** Initial hosting of the BuildTrace web application and API, preview deployments, hosted-service operations and eventual production migration
- **Supersedes:** [ADR 0001 — Original BuildTrace Hosting Strategy](./0001-hosting-strategy.md)
- **Related documents:** [System Architecture](../architecture/SYSTEM_ARCHITECTURE.md), [Development Pipeline](../engineering/DEVELOPMENT_PIPELINE.md), [Delivery Plan](../project/DELIVERY_PLAN.md), [Open Source and Funding Policy](../policies/OPEN_SOURCE_FUNDING.md)

## 1. Context

BuildTrace needs an initial hosting platform while its long-term infrastructure platform, NEXVARIN, is being completed and independently validated.

The project has committed to a free-to-use, open-source product supported by voluntary donations. Hosting decisions must support that model without introducing subscriptions, paid feature tiers, advertisements or donor-exclusive privileges.

The application must remain portable. Its database, object storage, domain model, synchronization protocol and core business rules must not become permanently dependent on the initial hosting provider.

The previous decision selected Render for temporary staging and previews while retaining NEXVARIN as the intended production destination. On 2026-12-08, the project changed its initial hosting direction to Vercel.

## 2. Decision

Adopt the following hosting direction:

- **Vercel:** initial hosting platform for BuildTrace. Begin on the Hobby plan, subject to the plan's applicable terms, usage limits and runtime constraints.
- **Vercel Pro:** upgrade when actual usage, capacity, operational requirements or plan limitations justify it. Voluntary donations may fund the upgrade. Monitor costs and capacity rather than assuming an upgrade is automatically required.
- **NEXVARIN:** intended long-term production infrastructure destination, conditional on passing its separate production acceptance criteria.
- **Render:** not part of the current hosting plan. Do not maintain a separate Render staging or preview environment for BuildTrace unless a future ADR establishes a specific need.

Vercel preview deployments may be used for pull-request and pre-production review. The initial hosted service remains on Vercel until a separately approved and tested migration to NEXVARIN.

## 3. Deployment and runtime validation

Selecting Vercel does not prove that every planned workload is compatible with its runtime model.

Before treating the initial deployment architecture as validated, demonstrate:

1. The Next.js web application builds and deploys using the intended Vercel configuration.
2. The Hono API can run using a supported Vercel-compatible runtime and adapter.
3. Authentication callbacks, session handling and protected routes work in the deployed environment.
4. API request duration, body limits, streaming requirements and background-work needs are compatible with the chosen runtime.
5. PostgreSQL connectivity, pooling and connection limits work under the deployed execution model.
6. Environment variables and secrets are separated between preview and production environments.
7. Migrations can be applied safely and predictably.
8. Health checks, error reporting and operational diagnostics are sufficient to identify deployment failures.
9. The application can be redeployed or rolled back without corrupting canonical data.
10. The deployment does not depend on a paid third-party API for core project workflows.

If a workload cannot safely run within the selected Vercel runtime, document the limitation and evaluate a portable alternative. Do not silently reintroduce another hosting provider or introduce a host-specific dependency without a new decision.

## 4. Funding and capacity

Start on Vercel Hobby while the project remains within its applicable terms and usage limits.

Monitor:

- Build and deployment usage.
- Function/runtime usage and limits.
- Bandwidth and data transfer.
- Database and object-storage expenditure, which are separately configurable.
- Operational capacity and service reliability.
- Funding available for ongoing hosting and maintenance.

Upgrade to Vercel Pro when actual project requirements justify it and the necessary funding is available. Voluntary donations may support the upgrade and related infrastructure expenditure.

A plan upgrade must not introduce user subscriptions, paid features or donor privileges. The product remains free to use.

If available funding cannot support the required hosted capacity, communicate the limitation honestly and preserve export and self-hosting paths. Do not promise unlimited hosted usage without sustainable capacity.

## 5. NEXVARIN production acceptance gate

NEXVARIN remains the intended long-term production infrastructure platform. It is not treated as production-ready merely because it can start the application.

Production traffic and real user data must not move to NEXVARIN until all of the following have been demonstrated end to end:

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

A checklist or design document alone is insufficient. The relevant capabilities must work in an end-to-end acceptance test.

If NEXVARIN fails an acceptance requirement, keep the initial hosted service on Vercel and address the gap. Do not force a production cutover to satisfy a target date.

## 6. Portability and self-hosting

- Keep domain and business logic independent of Vercel-specific APIs where practical.
- Keep the Hono API behind provider-neutral application boundaries.
- Keep PostgreSQL and object storage independently configurable.
- Preserve a portable OCI/Docker deployment path for NEXVARIN and self-hosted installations.
- Keep environment configuration and secrets replaceable.
- Avoid relying on Vercel-only background execution or storage semantics for canonical data.
- Document export, backup, migration and recovery procedures.

The initial hosting provider must remain replaceable without rewriting core product behaviour or trapping user data.

## 7. Alternatives considered

### Retain Render for staging and Vercel for the initial hosted service

Rejected because it introduces a second hosting provider and additional deployment, environment, monitoring and operational work without a demonstrated requirement.

Vercel preview deployments provide the initial preview path. A separate provider can be reconsidered only if a concrete technical or operational need emerges.

### Move directly to NEXVARIN

Rejected for the initial stage because NEXVARIN has not yet demonstrated all required production capabilities. The acceptance gate remains mandatory.

### Use Vercel as a permanent, irreversible dependency

Rejected because the application must remain portable and self-hostable. Vercel is the initial hosting platform, not a permanent architectural constraint.

### Use Render as the permanent production platform

Not selected. The current initial hosting direction is Vercel, and the intended long-term production destination remains NEXVARIN after acceptance.

## 8. Consequences

### Positive

- One initial hosting provider reduces deployment and operational duplication.
- Vercel provides the initial preview and hosting path.
- The project can begin within the applicable Hobby plan limits.
- Donations can support capacity upgrades when justified.
- NEXVARIN remains a deliberate, evidence-gated infrastructure transition.
- The application remains portable and self-hostable.

### Trade-offs

- Vercel runtime and plan limitations must be validated against the API and background-work requirements.
- A future migration to NEXVARIN requires tested data, storage, DNS and deployment procedures.
- Donation-funded hosting requires transparent cost controls and honest service-capacity communication.
- Provider-specific build and deployment configuration must be isolated from core business logic.

## 9. Migration and cutover requirements

Before migrating production from Vercel to NEXVARIN:

- Complete and record every NEXVARIN acceptance test.
- Confirm database and object-storage migration procedures.
- Take and verify backups.
- Test data migration and application compatibility.
- Test DNS/TLS and deployment rollback.
- Perform smoke tests and synchronization checks.
- Confirm that preview, staging and production environments remain separated.
- Obtain explicit maintainer approval before routing production traffic.
- Preserve a recovery path to the validated Vercel environment until cutover is accepted.

Do not move production data simply because NEXVARIN becomes technically capable of starting the application.

## 10. Revisit conditions

Revisit this decision if:

- Vercel cannot support a required workload within acceptable operational or financial constraints.
- The Hobby-to-Pro path is no longer sustainable.
- NEXVARIN cannot meet its production acceptance criteria.
- A major portability, data-residency or security issue is discovered.
- A materially better provider or self-managed deployment path becomes available.

Any change must be documented in a superseding ADR rather than silently changing the hosting arrangement.

## 11. Final decision

Vercel is the initial hosting platform for BuildTrace. Begin on Hobby within its applicable terms and limits. Upgrade to Pro when actual operational needs justify it and voluntary funding supports it.

NEXVARIN remains the intended long-term production infrastructure destination, conditional on demonstrated production readiness.

Render is not required by the current hosting plan.