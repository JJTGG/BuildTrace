import assert from "node:assert/strict";
import test from "node:test";
import {
  archiveProject,
  restoreProject,
  transitionProject,
  validateLifecycleTransition,
} from "../dist/index.js";

test("lifecycle transitions follow the explicit transition graph", () => {
  assert.equal(validateLifecycleTransition("idea", "active").allowed, true);
  assert.equal(validateLifecycleTransition("active", "paused").allowed, true);
  assert.equal(validateLifecycleTransition("paused", "active").allowed, true);
  assert.equal(validateLifecycleTransition("active", "idea").allowed, false);
});

test("completed and abandoned projects require explicit reopening", () => {
  const completed = validateLifecycleTransition("completed", "active");
  const abandoned = validateLifecycleTransition("abandoned", "active");

  assert.equal(completed.allowed, true);
  assert.equal(completed.requiresReopenConfirmation, true);
  assert.equal(abandoned.allowed, true);
  assert.equal(abandoned.requiresReopenConfirmation, true);
});

test("same-status transitions are rejected", () => {
  const result = validateLifecycleTransition("active", "active");

  assert.equal(result.allowed, false);
  assert.equal(result.reason, "same_status");
});

test("archiving preserves lifecycle status", () => {
  const project = { lifecycleStatus: "completed", archivedAt: null };
  const archived = archiveProject(project, "2026-12-14T12:00:00.000Z");

  assert.equal(archived.lifecycleStatus, "completed");
  assert.equal(archived.archivedAt, "2026-12-14T12:00:00.000Z");
});

test("restoring preserves lifecycle status", () => {
  const project = {
    lifecycleStatus: "abandoned",
    archivedAt: "2026-12-14T12:00:00.000Z",
  };
  const restored = restoreProject(project);

  assert.equal(restored.lifecycleStatus, "abandoned");
  assert.equal(restored.archivedAt, null);
});

test("archive and restore reject invalid state changes", () => {
  assert.throws(
    () => archiveProject(
      { lifecycleStatus: "active", archivedAt: null },
      "not-a-date",
    ),
    /valid date/,
  );
  assert.throws(
    () => archiveProject(
      { lifecycleStatus: "active", archivedAt: "2026-12-14T12:00:00.000Z" },
      "2026-12-14T13:00:00.000Z",
    ),
    /already archived/,
  );
  assert.throws(
    () => restoreProject({ lifecycleStatus: "active", archivedAt: null }),
    /not archived/,
  );
});
