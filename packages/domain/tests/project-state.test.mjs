import assert from "node:assert/strict";
import test from "node:test";
import {
  archiveProject,
  restoreProject,
  transitionProject,
  validateLifecycleTransition,
  validateProjectDraft,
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

test("project draft validation trims accepted values", () => {
  const result = validateProjectDraft({
    name: "  BuildTrace  ",
    purpose: "  Preserve project context  ",
    description: "  First release  ",
    projectType: "product",
  });

  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.value.name, "BuildTrace");
    assert.equal(result.value.purpose, "Preserve project context");
    assert.equal(result.value.description, "First release");
  }
});

test("project draft validation rejects missing and oversized fields", () => {
  const result = validateProjectDraft({
    name: " ",
    purpose: "x".repeat(501),
    description: "x".repeat(5001),
    projectType: "invalid",
  });

  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.deepEqual(
      result.issues.map((issue) => issue.field),
      ["name", "purpose", "description", "projectType"],
    );
  }
});

test("project draft validation rejects non-object input", () => {
  const result = validateProjectDraft(null);

  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.equal(result.issues[0].field, "body");
  }
});

test("reopening completed or abandoned projects requires confirmation", () => {
  for (const lifecycleStatus of ["completed", "abandoned"]) {
    const project = { lifecycleStatus, archivedAt: null };
    const reopened = transitionProject(project, "active", {
      reopenConfirmed: true,
    });

    assert.throws(
      () => transitionProject(project, "active"),
      /requires explicit confirmation/,
    );
    assert.equal(reopened.lifecycleStatus, "active");
  }
});
