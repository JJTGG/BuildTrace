
# Development Environment and CI/CD Pipeline

> **Status:** Proposed engineering workflow for Phase 0.
> **Source control:** GitHub.
> **Applications:** Next.js web, Expo/React Native native Android and iOS, Hono API.
> **Constraint:** The workflow must not require a local macOS/Xcode environment to produce iOS release builds.

## 1. Goals

The development pipeline should provide:

- One authoritative source repository.
- Reproducible dependency installation and builds.
- Automated checks on every pull request.
- Cloud-native Android/iOS compilation.
- Separate development, preview and production environments.
- Protected production secrets and explicit release approval.
- Auditable release artifacts and database migrations.
- A workflow that works from a browser-based/GitHub-first environment.
- An initial Vercel hosting and preview path, with a portable deployment path for NEXVARIN and self-hosting.

## 2. Proposed repository layout

```text
BuildTrace/
├── apps/
│   ├── web/                   # Next.js web client
│   ├── mobile/                # Expo native Android/iOS client
│   └── api/                   # Hono API
├── packages/
│   ├── domain/                # Core entities and business rules
│   ├── contracts/             # Shared validation schemas
│   ├── api-client/            # Typed API client
│   ├── sync/                  # Sync protocol and shared helpers
│   ├── design-tokens/         # Shared visual foundations
│   └── config/                # Shared TypeScript/lint config
├── docs/
│   ├── product/
│   ├── design/
│   ├── architecture/
│   ├── engineering/
│   ├── project/
│   ├── policies/
│   └── decisions/
├── .github/
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── .eas/                      # Expo workflow configuration, if adopted
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── LICENSE                    # Add after licensing review
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── SECURITY.md
```

This is a target layout. Create packages only when they have a clear boundary and real consumer; avoid empty abstractions.

## 3. Branch and contribution model

Use short-lived branches and pull requests.

- `master` is the protected integration/default branch.
- Feature branches: `feat/<short-description>`.
- Fix branches: `fix/<short-description>`.
- Documentation branches: `docs/<short-description>`.
- Release tags use a consistent version convention such as `v0.1.0`.

Rules:

- Do not push unfinished work directly to `master`.
- Keep pull requests focused and reviewable.
- Require automated checks to pass before merge.
- Keep migration changes in the same pull request as the code that requires them.
- Never commit secrets, production data or signing credentials.
- Use draft pull requests for work that needs early review but is not merge-ready.

The maintainer may be the only initial reviewer. Branch protection should still require checks, even when one-person approval rules are not practical.

## 4. Local and cloud development

Developers may use a local editor and CLI where available, but the project must not assume every contributor has a Mac or local Xcode.

Required developer capabilities:

- GitHub repository and pull-request access.
- Supported Node.js LTS version pinned during Phase 0.
- pnpm version pinned via package metadata/Corepack.
- Environment variables documented in `.env.example`.
- A development database or isolated cloud database branch.
- Expo development builds for native-device testing.
- Clear commands for setup, web, API, mobile, tests and migrations.

### Cloud-first support

- GitHub Actions runs source checks and tests.
- Expo Build produces native Android and iOS binaries in the cloud.
- Internal distribution builds let testers install preview applications.
- iOS compilation does not require the developer to own or operate a Mac.
- Physical iOS testing still requires access to a real iPhone or an external tester.

## 5. Environment separation

| Environment | Purpose | Data | Access |
| --- | --- | --- | --- |
| Local/development | Individual feature work | Disposable or synthetic | Developer |
| CI/test | Automated tests | Ephemeral test database | Workflow only |
| Preview | Review integrated changes and candidate deployments | Synthetic/test accounts | Maintainers and invited testers |
| Production | Official hosted service | Real user data | Restricted maintainers and services |

The initial hosted preview and production environments use Vercel. Preview deployments must remain isolated from production data and credentials.

The initial official hosted web/API environment is deployed to Vercel. Begin on the Hobby plan while the deployment remains within applicable terms, capabilities and usage limits. Any later Pro upgrade must be justified by actual capacity or operational requirements and supported by available voluntary donation funding.

NEXVARIN is the intended long-term production destination, but production migration is conditional on its independent infrastructure acceptance gate. Until that gate passes, Vercel remains the initial hosting platform.

Never copy production user data into development, preview or CI. Each environment has independent database credentials, authentication secrets, storage configuration and allowed callback URLs.

## 6. Pull-request checks

Every pull request should run the checks applicable to the changed packages:

1. **Install:** Frozen lockfile install; fail if package manifests and lockfile disagree.
2. **Formatting:** Verify formatting without silently rewriting the pull request.
3. **Lint:** Static checks for web, mobile and API.
4. **Type checking:** Strict TypeScript checks across changed packages and dependants.
5. **Unit tests:** Domain rules, validation, state transitions and synchronization helpers.
6. **API integration tests:** Authentication, authorization, database transactions and error contracts.
7. **Migration tests:** Apply migrations to a fresh temporary PostgreSQL database and test expected schema state.
8. **Web build:** Production build of the Next.js app.
9. **Mobile validation:** Expo configuration and supported platform bundle/export checks.
10. **Security checks:** Dependency vulnerability alerts/scanning, secret scanning and static analysis appropriate to the repository.
11. **License checks:** Ensure new dependencies and bundled assets do not introduce known license incompatibilities with the proposed AGPL distribution.
12. **Preview deployment checks:** Where the change affects the hosted web/API application, verify the corresponding Vercel Preview deployment before merge.

Tests must not depend on production secrets. Pull requests from untrusted forks must never receive privileged deployment credentials.

Native simulator builds should be selected according to the affected code and required validation rather than being the automatic cost of every documentation-only change.

## 7. Native build profiles

Use separate native build profiles in the Expo project.

| Profile | Purpose | Distribution |
| --- | --- | --- |
| Development | Native development client with debugging support | Developer/test devices |
| Preview | Candidate builds for feature review and QA | Internal distribution |
| Production | Signed store-ready binary | Google Play and Apple App Store |

The build profile must pin app identifiers, runtime compatibility, environment selection and signing configuration. Final Android package name and iOS bundle identifier must be selected before first public/distributable builds.

Expo Build provides hosted compilation and distribution workflows for Android and iOS. The CLI still uses the `eas` command family.

See [Expo Build documentation](https://docs.expo.dev/build/).

## 8. Proposed CI/CD division of responsibility

### GitHub Actions — repository quality and general CI

Use GitHub Actions for:

- Pull-request checks.
- Unit and integration tests.
- PostgreSQL migration checks.
- Web production build validation.
- API validation and deployment automation where appropriate.
- Dependency/security scanning.
- Release metadata and changelog validation.
- Protected deployment orchestration and post-deployment checks.

### Expo Build — native compilation and distribution

Use Expo Build for:

- Android native development builds.
- iOS native development builds.
- Internal preview builds.
- Production-signed binaries.
- Optional store submission workflow after explicit release approval.

Expo Build integrates with GitHub and general CI systems. A GitHub Actions workflow can trigger cloud builds using the Expo CLI, or the GitHub integration/Expo Workflows can trigger builds from repository events. Select one trigger path during Phase 0 to avoid duplicate builds.

See:

- [Trigger builds from CI](https://docs.expo.dev/build/building-on-ci/)
- [Expo Workflows](https://docs.expo.dev/eas/workflows/introduction/)
- [Expo's GitHub build integration](https://docs.expo.dev/build/building-from-github/)

### Web and API deployment

**Initial hosting platform: Vercel.**

Use Vercel for the initial hosted web/API environment and preview deployments.

- Start on the Vercel Hobby plan while the project remains within its applicable terms, capabilities and usage limits.
- Validate the Next.js deployment, API routing, supported runtime behaviour, environment configuration and application requirements during Phase 0.
- Use Preview deployments to review changes before they are promoted to the official hosted environment.
- Keep Preview and Production environment variables, database credentials and storage configuration separate.
- Consider Vercel Pro only when actual capacity, runtime or operational requirements justify it and voluntary donation funding can support the upgrade.
- Do not make Vercel-specific APIs a requirement for core product behaviour.

The initial Vercel deployment is not the final infrastructure commitment. Keep the application, API, database access and object-storage integration portable.

### Portable deployment path

Maintain a reproducible OCI/Docker deployment path for NEXVARIN and self-hosting.

The portable path must account for:

- The Next.js web application and its server-side runtime requirements.
- The Hono API service and its runtime configuration.
- Environment-specific secrets and configuration.
- PostgreSQL connectivity and schema migrations.
- Durable object storage for attachments and exports.
- Health checks, logs, restart behaviour and deployment rollback.
- Reproducible builds and documented release procedures.

NEXVARIN is the intended long-term production destination. It must independently pass the production-hosting acceptance checklist before the official production environment is migrated from Vercel.

The acceptance gate must demonstrate:

- Reliable OCI/Docker deployment.
- Secure PostgreSQL connectivity.
- Durable object storage and a documented migration path.
- Secure secret injection and environment separation.
- Custom domains and managed TLS.
- Health checks, process restarts and controlled deployment/rollback behaviour.
- Application logs, operational metrics and actionable service-health visibility.
- Automated database backups and a tested restore procedure.
- Protected deployment automation and explicit production approval.
- Sufficient resource limits and capacity for the expected workload.

Do not force a production migration if any required capability remains unproven. Continue using the currently validated hosting platform until the acceptance requirements are met.

See [Next.js deployment documentation](https://nextjs.org/docs/app/getting-started/deploying) and [ADR 0002 — Vercel Initial Hosting](../decisions/0002-vercel-initial-hosting.md).

## 9. Suggested trigger policy

| Event | Actions |
| --- | --- |
| Pull request opened/updated | Run applicable quality checks, tests, migration validation and web/API build; create or update a Vercel Preview deployment for relevant changes |
| PR labelled `native-preview` | Build internal Android/iOS preview as needed |
| Merge to `master` | Re-run required checks; deploy the approved initial hosted web/API release to Vercel Production |
| Manual preview validation | Build/share native preview and run the required cross-platform smoke tests; verify the relevant Vercel Preview deployment |
| Version tag | Prepare production artifacts and release notes |
| Protected production approval | Deploy to Vercel Production while it is the official hosting platform; after an independently accepted migration, deploy to NEXVARIN instead; run safe production migrations and publish/submit mobile binaries |
| Security alert | Triage and patch workflow; no automatic unreviewed production deployment |

Native builds should not automatically run for every trivial documentation or backend-only change. Use path filters or explicit labels to control build cost while still testing native changes that can affect the app.

A Vercel Preview deployment is not a production release. Production deployment must use the protected release process and the correct production environment.

## 10. Secrets and workflow security

- Store `EXPO_TOKEN`, GitHub deployment credentials, database URLs and signing-related secrets in protected GitHub environments or the relevant provider's secret manager.
- Configure Vercel environment variables separately for Preview and Production.
- Keep `.env` files out of Git; commit `.env.example` with names and descriptions only.
- Use separate credentials for development, preview and production.
- Apply least-privilege permissions to workflow tokens and third-party GitHub Actions.
- Pin high-trust GitHub Actions to reviewed versions/commit SHAs when practical.
- Require approval for production environment deployments.
- Do not expose secrets to fork pull requests.
- Rotate credentials if exposed and document an incident response process.
- Do not log tokens, authorization headers, private project content or raw repository credentials.
- Do not reuse Vercel credentials, database credentials or storage credentials across unrelated environments.

GitHub environments support branch restrictions, required reviewers/protection rules and environment-scoped secrets.

See [GitHub deployment environments](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments).

## 11. Database migration and deployment order

For each release:

1. Review migration SQL and test it against a clean database.
2. Back up the relevant database according to the environment's backup policy.
3. Apply backward-compatible migrations before deploying code that depends on them.
4. Deploy API/web code to the current target environment.
5. Run smoke tests.
6. Monitor errors and synchronization behaviour.
7. Prefer forward-fix migrations; destructive schema changes require an explicit migration plan and verified backup.

The current production target is Vercel with its separately configured PostgreSQL and object-storage services. After a future approved migration, NEXVARIN becomes the production application-hosting target.

Never run unreviewed schema-changing operations directly against production from a developer workstation.

A hosting migration must not be treated as permission to migrate or modify the database and object storage without a separate reviewed data-migration and recovery plan.

## 12. Observability and operations

V1 operations should record:

- API error rate and latency.
- Authentication failures without sensitive payloads.
- Sync push/pull success and failure counts.
- Outbox age and retry counts where safely measurable.
- Conflict rates and unresolved conflicts.
- Database availability and connection saturation.
- Background job failures if jobs are later introduced.
- Deployment version and release identifier.

Use structured logs and correlation IDs. Do not log private project content or secrets. Select monitoring providers only after cost, privacy, self-hosting and retention requirements are reviewed.

Monitoring must cover the actual deployment environment. Vercel deployment visibility does not replace database, object-storage, API and application-level operational monitoring.

## 13. Release process

1. Merge reviewed changes into `master` after required checks pass.
2. Verify the corresponding Vercel Preview deployment and required acceptance checks.
3. Run end-to-end journeys across web, Android and iOS.
4. Build internal native preview artifacts.
5. Verify migration status, backup state and release notes.
6. Create a version tag and release candidate.
7. Obtain explicit maintainer approval for production.
8. Deploy the web/API release to Vercel Production while Vercel is the official hosting platform. Apply safe migrations and run production smoke tests.
9. After NEXVARIN independently passes its production acceptance gate and a migration plan is approved, move the official production web/API environment to NEXVARIN. Do not make this cutover merely because the application builds successfully as a container.
10. Submit the signed Android/iOS binaries through the selected store workflows.
11. Publish source release notes and known limitations.
12. Monitor rollout and keep a forward-fix/rollback plan.

Store review/approval time is external and is not part of the development-day estimate.

## 14. Cost and free-software constraints

The development pipeline must not create a paid-user tier or product entitlement.

- Cloud builds and CI usage may have provider quotas or costs; set account alerts and a monthly spending ceiling.
- Start the initial Vercel deployment on Hobby while it remains within applicable terms, capabilities and usage limits.
- Evaluate a Vercel Pro upgrade only when actual capacity or operational requirements justify it and available voluntary donation funding can support it.
- Prefer build-on-demand for native previews rather than compiling every PR.
- Make self-hosted release/build alternatives documented where practical.
- Do not expose paid cloud services as required end-user features.
- Donations support project maintenance and official infrastructure; they do not buy privileged CI access or application features.
- Preserve a portable deployment path so the project is not locked into a single hosting provider.

The official hosted application is intended to be free and donation-supported. Do not launch it with an unlimited service promise that the available infrastructure cannot sustain.

## 15. Phase 0 setup checklist

- [ ] Confirm the BuildTrace GitHub repository and ownership.
- [ ] Confirm `master` as the default integration branch.
- [ ] Confirm branch protection and pull-request checks.
- [ ] Confirm the account that owns the Expo project.
- [ ] Connect the repository to Expo Build or choose GitHub Actions-triggered cloud builds.
- [ ] Prove Android development and preview builds.
- [ ] Prove iOS development and preview builds.
- [ ] Confirm physical Android and iOS test access.
- [ ] Pin Node.js and pnpm versions after the compatibility spike.
- [ ] Add isolated development, preview and production environments.
- [ ] Add protected secrets and least-privilege workflow permissions.
- [ ] Test PostgreSQL migrations in CI.
- [ ] Verify a Next.js web build and Vercel Preview deployment.
- [ ] Validate the initial hosted web/API deployment on Vercel, including runtime behaviour, environment separation and applicable usage constraints.
- [ ] Verify one native preview build can be installed by a tester.
- [ ] Build and validate the portable OCI/Docker deployment path for NEXVARIN and self-hosting.
- [ ] Document the NEXVARIN production acceptance gate and migration requirements.
- [ ] Test recovery for a failed deployment or broken database migration.

This specification describes the pipeline to implement after Phase 0 validates the choices. It does not mean the proposed workflow or every listed service is already configured.

## 16. Hosting decision references

- [ADR 0002 — Vercel Initial Hosting](../decisions/0002-vercel-initial-hosting.md): accepted initial hosting direction.
- [ADR 0001 — Hosting Strategy](../decisions/0001-hosting-strategy.md): historical decision, superseded by ADR 0002.
- [Technology Stack and System Architecture](../architecture/SYSTEM_ARCHITECTURE.md): hosting architecture and NEXVARIN production acceptance requirements.
