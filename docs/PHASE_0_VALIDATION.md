# Phase 0 — Product and Technical Validation

**Purpose:** prove the assumptions that could cause expensive rework before full implementation begins.

**Status:** In progress. Workspace compatibility, production builds and Android/iOS Simulator runtime smoke tests have passed. Two reconstruction exercises and one repo-less experiment reconstruction have been recorded, but the explicit Paused/Abandoned case and end-to-end in-product workflow remain open. Authentication, offline synchronization, data-layer, deployment and licensing validation remain outstanding.

Phase 0 is the first six development days in the current 70–90 day delivery window. The working estimate is 80 development days. If 80 days proves insufficient, the schedule may extend toward 90; validation, data integrity, security and native-platform support must not be weakened to preserve the shorter estimate.

## 1. Product workflow validation

- [x] Reconstruct the history of an active project using its README, repository history, issues and personal notes (BuildTrace).
- [x] Reconstruct a project with an explicitly recorded paused state (Inalpha Quant Framework, historical cutoff 6 November 2026).
- [x] Reconstruct an experiment that has no associated repository (EXP-ID-001 / B-001; reconstructed from the available research record, not a repository).
- [ ] Test whether the Project Vault, Timeline, Experiment Log and Resume Brief capture enough context to continue work.
- [ ] Identify unnecessary fields or capture friction.
- [ ] Confirm that BuildTrace remains a project-memory tool, not a general task manager.

**Reconstruction results recorded in Phase 0 (14 December 2026)**

- **BuildTrace — active-project reconstruction:** completed. Repository history and project documentation were reconstructed. The exercise identified the need to distinguish lifecycle status, development stage and archive state; to retain dated evidence and its expiry; and to avoid interpreting commit gaps as proof of inactivity.
- **Meayu — incomplete/unknown lifecycle reconstruction:** repository and implementation history were reconstructed. The checked-in code demonstrated a partial creator workflow, while the README described a broader intended MVP. Current lifecycle state and current production health were not established. Meayu therefore does not satisfy the paused/abandoned-project test.
- **Inalpha Quant Framework — paused-state reconstruction:** the user explicitly stated on 6 November 2026, “I never abandoned it. I just paused activities on it due to insufficient info.” The pause concerned insufficient evidence and a sufficiently defined accounting contract for search-level trial accounting (including search history, candidate proposals, evaluation attempts, evidence and statistical eligibility). The latest recorded state at that cutoff included an agreed contract direction, but final examples/tests/PR were incomplete and issue #225 remained open. This is a valid historical Paused case. Later Testing Ground architecture work exists, but it must not be silently treated as proof that the original Inalpha collaboration resumed or that its current lifecycle status is known.
- **EXP-ID-001 / B-001 — repo-less experiment reconstruction:** completed as a record reconstruction from the available research history. The identity-verification result remains inconclusive; behavioural observations are not proof of identity. This was not a fresh execution or independent replication.
- **Paused-state test:** historical reconstruction completed using Inalpha's explicit user-stated pause and its recorded blocker. Current Inalpha lifecycle status remains unverified. An explicitly Abandoned project has not been tested; this is not required to validate the separate Abandoned lifecycle value, but should be covered before treating the lifecycle vocabulary as fully user-tested. Do not classify projects from inactivity alone.
- **End-to-end user workflow test:** still open. Reconstruction exercises do not prove that a user can capture, retrieve and resume context through a functioning BuildTrace application.

**Evidence to retain:** sample project histories, workflow findings, unresolved product questions and any changes required to the V1 scope.

## 2. Workspace and framework compatibility

- [x] Verify a workspace containing separate web, native and API applications.
- [x] Verify the selected package manager and supported runtime versions at the time of the spike.
- [ ] Prove shared TypeScript domain rules and contracts can be consumed by all intended applications.
- [x] Confirm platform-specific dependencies do not break web or native bundling.
- [x] Verify clean dependency installation and production builds from a fresh checkout.
- [ ] Verify web, native and API development commands from a clean checkout.

**Current candidates:** Next.js/React for web, Expo/React Native for native, Hono for the API and pnpm workspaces. These remain candidates until the remaining compatibility and integration requirements are validated.

### Verified workspace configuration

The successful validation used:

| Component | Verified version |
| --- | --- |
| Node.js | 26.13.1 |
| pnpm | 12.22.0 |
| Expo SDK | 58.0.26 |
| React Native | 0.88.2 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Xcode | 26.6 |
| JDK | 17 |
| Android compile platform | API 37 |
| Android emulator | API 36 |

### Recorded validation evidence

**Dependency update**

Commit: `355da4eb4ab4c42ac0016e2ef143d210e9c216e5`

React Native was upgraded from `0.88.0` to `0.88.2`. The pnpm lockfile was regenerated using pnpm 12.22.0 and passed a frozen-lockfile installation.

**Workspace and native validation**

Workflow run: [Workspace Validation — Run #29](https://github.com/JJTGG/BuildTrace/actions/runs/48448444340)

Validated operations:

- Fresh repository checkout.
- Frozen dependency installation.
- Workspace typechecking.
- API production build.
- Web production build.
- Android and iOS JavaScript bundle generation.
- Clean Expo native project generation.
- Standalone Android Release APK compilation.
- Standalone iOS Simulator Release compilation.

**Android runtime result**

The Release APK was installed on an Android API 36 emulator.

The application launched successfully, remained running and exposed the expected BuildTrace title and compatibility description in the UI hierarchy.

**iOS runtime result**

The Release application was installed and launched in an iOS Simulator using Xcode 26.6.

The application remained registered with the Simulator, and screenshot text recognition confirmed that the expected BuildTrace title and compatibility description were visible.

The previous missing `RCTStatusBarAppearance` launch failure was not reproduced.

**Known non-blocking warnings**

The successful native builds reported a React Native C++ `ErrorUtils.h` deprecation warning and an Expo Modules Core Swift visibility warning. Neither prevented compilation or runtime execution. Retain them for future dependency and native-build reviews.

### Remaining workspace questions

The current spike proves that the separate applications can be installed, typechecked and built. It does not yet prove that shared domain contracts are actually consumed consistently by web, native and API applications.

That integration requirement remains open.

The current native interface is a compatibility shell. Successful runtime verification does not establish that navigation, persistence, authentication or synchronization work.

## 3. Authentication and session handling

- [ ] Test sign-in and sign-out on web.
- [ ] Test sign-in and sign-out on Android.
- [ ] Test sign-in and sign-out on iOS.
- [ ] Verify session restoration after browser/app restart.
- [ ] Verify secure native session storage.
- [ ] Verify the API's cookie or bearer-token behaviour for the selected topology.
- [ ] Test expiry and revocation.
- [ ] Verify ownership checks are enforced by the API rather than trusted from client-supplied identifiers.

**Current candidate:** Better Auth. It is not approved until web and native flows have been demonstrated.

**Evidence to retain:** a small authentication proof of concept, test results for each platform and a decision record.

## 4. Local persistence and offline synchronization spike

- [ ] Persist a text record in browser storage.
- [ ] Persist a text record in native SQLite.
- [ ] Verify records survive browser/app restarts.
- [ ] Queue a mutation while offline.
- [ ] Reconnect and submit the queued operation.
- [ ] Retry the same operation and verify that it does not create a duplicate.
- [ ] Simulate interrupted requests and application restarts.
- [ ] Simulate two clients editing the same mutable record and verify that a conflict is visible.
- [ ] Confirm that local edits are not silently discarded.
- [ ] Verify that a synchronization cursor advances only after local changes are successfully applied.

**Acceptance principle:** synchronization must be loss-aware, idempotent and explicit about conflicts. Do not substitute blind last-write-wins behaviour for the agreed conflict requirements.

**Evidence to retain:** test scenarios, operation/cursor examples, observed failures and a documented decision on any required protocol changes.

## 5. Data layer

- [ ] Connect the API to a PostgreSQL test database.
- [ ] Verify the candidate ORM can generate and apply migrations from a clean database.
- [ ] Verify ownership constraints and transaction behaviour.
- [ ] Verify local SQLite persistence independently from server PostgreSQL.
- [ ] Document connection pooling, migration and environment-separation requirements.

**Current candidates:** PostgreSQL and Drizzle ORM; Neon is a proposed hosted database provider, not a final hosting requirement.

**Evidence to retain:** initial schema spike, migration output and isolation tests.

## 6. Native build and device testing

- [x] Produce an Android standalone Release test build.
- [ ] Install and exercise the build on a physical Android device.
- [x] Verify the available iOS Simulator build, installation and launch path.
- [ ] Verify native navigation, persistence and authentication are not dependent on a WebView.
- [x] Confirm the GitHub Actions cloud build workflow can be triggered and completed successfully.
- [ ] Document any store account, signing or physical-device access blocker.

### Native validation evidence

The successful GitHub Actions run independently built and tested Android and iOS.

Android:
- Release APK successfully generated.
- APK installed on API 36 emulator.
- Application launched successfully.
- Expected interface text verified.

iOS:
- Release Simulator application successfully generated.
- Application installed and launched.
- Application remained running.
- Screenshot verification confirmed the expected interface.

These results establish the current CI and simulator testing paths. They do not establish physical-device compatibility, store readiness or complete native application functionality.

**Evidence links:**
- [Workspace Validation — Run #29](https://github.com/JJTGG/BuildTrace/actions/runs/48448444340)
- Android runtime diagnostics: artifact `16354684149`.
- iOS native build logs: artifact `16357081399`.
- iOS Simulator diagnostics: artifact `16357289620`.

The diagnostic artifacts have one-day retention. The workflow run remains the primary validation reference.

## 7. Deployment and infrastructure

Vercel is the initial hosting platform for BuildTrace. The project is intended to begin on the Hobby plan, subject to applicable terms and usage limits. Voluntary donations may fund an upgrade to Pro when usage, capacity or operational requirements justify it.

### Deployment validation

- [ ] Prove the web and API can be deployed using the selected Vercel-compatible runtime and deployment configuration.
- [ ] Verify API runtime compatibility, including request duration, background processing requirements and any limitations affecting planned workloads.
- [ ] Verify database connection pooling and connection limits under the intended deployment model.
- [ ] Keep database and object storage configuration independent of the application host wherever feasible.
- [ ] Document environment variables, secret handling, health checks and migration order.
- [ ] Verify preview, staging and production environments are separated and do not unintentionally share real user data.
- [ ] Confirm the application can be built and deployed reproducibly from a clean checkout.
- [ ] Document deployment limits and any Vercel-specific dependencies that could affect portability.

### Hosting sustainability and cost controls

- [ ] Document the applicable hosting plan limits and the usage signals that could require an upgrade.
- [ ] Establish usage monitoring and spending alerts or limits where available.
- [ ] Define when donation-funded capacity upgrades should be approved.
- [ ] Maintain transparent records of donations and infrastructure expenditure.
- [ ] Ensure hosting expenditure does not introduce subscriptions, paid feature tiers or donor-exclusive advantages.
- [ ] Preserve a practical migration path to another host if costs, limits or operational requirements make it necessary.

Donations are intended to sustain the free hosted service and project infrastructure, including hosting, database and storage costs, backups, security, maintenance, development infrastructure and capacity expansion. Upgrade decisions should be proactive and based on actual requirements rather than waiting for a service interruption.

### NEXVARIN production transition

NEXVARIN remains the intended long-term production infrastructure platform. It is not currently treated as production-ready.

- [ ] Record the infrastructure requirements BuildTrace needs from NEXVARIN.
- [ ] Verify deployment, networking, persistence, backups, monitoring and recovery capabilities independently.
- [ ] Test migration and rollback procedures before any production cutover.
- [ ] Define operational acceptance criteria and retain evidence for each requirement.
- [ ] Confirm that the application and its data can be migrated without depending on Vercel-specific behaviour.

Production migration to NEXVARIN is gated on a separate infrastructure acceptance check. Until that check passes, Vercel remains the initial hosting direction.

**Evidence to retain:** reproducible deployment results, runtime compatibility findings, environment configuration, usage/cost controls, portability findings and an explicit list of any unproven NEXVARIN requirements.

## 8. Licensing and dependency review

- [ ] Review the proposed GNU AGPL-3.0-or-later license.
- [ ] Review direct and transitive dependency licenses.
- [ ] Review native app distribution and bundled asset implications.
- [ ] Review third-party service terms and any optional integrations.
- [ ] Confirm that all core workflows can operate without paid APIs.
- [ ] Prepare license, third-party notices and contribution terms before accepting substantive code contributions.

**Important:** do not add a LICENSE file or present the proposed license as finalized until this review is complete.

## Phase 0 exit gate

Phase 0 is complete only when:

- [ ] The capture-to-resume workflow has been validated against realistic project histories.
- [ ] The separate web/native/API workspace builds successfully.
- [ ] Authentication has been demonstrated on web and native platforms, or the stack has been revised.
- [ ] Local persistence and the basic offline synchronization spike pass the agreed data-integrity tests.
- [ ] Android and iOS build/test paths are understood.
- [ ] Database and migration assumptions have been tested.
- [ ] Hosting, deployment, sustainability and portability requirements are documented and validated.
- [ ] NEXVARIN's production readiness remains subject to its separate infrastructure acceptance check.
- [ ] Licensing and dependency risks have been reviewed.
- [ ] All material blockers have an explicit resolution or a revised plan.

If a critical assumption fails, revise the architecture or schedule before proceeding. Do not hide a blocker by weakening the acceptance criteria.

## Phase 0 is not

Phase 0 is not the full implementation of the sync engine, the complete authentication system, the entire database schema, the finished native apps or a production launch. It is the evidence-gathering stage that determines which implementation choices are safe to commit to.