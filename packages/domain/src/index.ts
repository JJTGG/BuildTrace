export type LifecycleStatus =
  | "idea"
  | "active"
  | "paused"
  | "completed"
  | "abandoned";

export type ProjectType =
  | "product"
  | "prototype"
  | "learning"
  | "contribution"
  | "experiment"
  | "other";

export type ProjectRecordType =
  | "decision"
  | "milestone"
  | "lesson"
  | "blocker"
  | "handover"
  | "status_change"
  | "archive"
  | "restore"
  | "note";

export type ExperimentOutcome =
  | "succeeded"
  | "failed"
  | "inconclusive"
  | "not_evaluated";

export type ExperimentStatus = "draft" | "in_progress" | "completed";

export interface ProjectState {
  lifecycleStatus: LifecycleStatus;
  archivedAt: string | null;
}

export interface ProjectDraft {
  name: string;
  purpose: string;
  description?: string;
  projectType: ProjectType;
}

export interface Project extends ProjectState {
  id: string;
  ownerId: string;
  name: string;
  purpose: string;
  description: string | null;
  projectType: ProjectType;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface ProjectRecord {
  id: string;
  ownerId: string;
  projectId: string;
  recordType: ProjectRecordType;
  title: string;
  body: string;
  occurredAt: string;
  createdAt: string;
  sourceType: "manual" | "imported" | "integration" | "generated";
  sourceReference: string | null;
  supersedesRecordId: string | null;
  version: number;
}

export interface Experiment {
  id: string;
  ownerId: string;
  projectId: string | null;
  title: string;
  question: string;
  hypothesis: string | null;
  technologyOrApproach: string | null;
  environment: string | null;
  procedure: string | null;
  result: string | null;
  outcome: ExperimentOutcome;
  status: ExperimentStatus;
  conclusion: string | null;
  lesson: string | null;
  revisitDecision: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface ProjectSnapshot {
  id: string;
  ownerId: string;
  projectId: string;
  workingState: string;
  notWorking: string | null;
  currentFocus: string | null;
  knownLimitations: string | null;
  blockers: string | null;
  openQuestions: string | null;
  nextAction: string | null;
  createdAt: string;
  sourceRecordIds: string[];
}

export interface RepositoryReference {
  id: string;
  ownerId: string;
  provider: "github" | "gitlab" | "bitbucket" | "other";
  repositoryUrl: string;
  providerRepositoryId: string | null;
  displayName: string;
  visibility: "public" | "private" | "unknown";
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceReference {
  id: string;
  ownerId: string;
  evidenceType:
    | "repository"
    | "commit"
    | "pull_request"
    | "issue"
    | "document"
    | "url"
    | "attachment"
    | "other";
  uri: string;
  label: string;
  createdAt: string;
}

export interface ResumeBrief {
  id: string;
  ownerId: string;
  projectId: string;
  snapshotId: string | null;
  generatedAt: string;
  sourceCutoff: string;
  content: string;
  sourceRecordIds: string[];
  generatorVersion: string;
}

export type ValidationIssue = {
  field: string;
  code: "required" | "too_long" | "invalid_value" | "invalid_format";
  message: string;
};

export type ValidationResult<T> =
  | { valid: true; value: T }
  | { valid: false; issues: ValidationIssue[] };

const PROJECT_TYPES: readonly ProjectType[] = [
  "product",
  "prototype",
  "learning",
  "contribution",
  "experiment",
  "other",
];

export function validateProjectDraft(input: unknown): ValidationResult<ProjectDraft> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {
      valid: false,
      issues: [{
        field: "body",
        code: "invalid_value",
        message: "Request body must be an object.",
      }],
    };
  }

  const value = input as Record<string, unknown>;
  const issues: ValidationIssue[] = [];
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const purpose = typeof value.purpose === "string" ? value.purpose.trim() : "";
  const description =
    typeof value.description === "string" ? value.description.trim() : undefined;
  const projectType = value.projectType;

  if (!name) {
    issues.push({
      field: "name",
      code: "required",
      message: "Project name is required.",
    });
  } else if (name.length > 100) {
    issues.push({
      field: "name",
      code: "too_long",
      message: "Project name must be 100 characters or fewer.",
    });
  }

  if (!purpose) {
    issues.push({
      field: "purpose",
      code: "required",
      message: "Project purpose is required.",
    });
  } else if (purpose.length > 500) {
    issues.push({
      field: "purpose",
      code: "too_long",
      message: "Project purpose must be 500 characters or fewer.",
    });
  }

  if (description !== undefined && description.length > 5000) {
    issues.push({
      field: "description",
      code: "too_long",
      message: "Project description must be 5,000 characters or fewer.",
    });
  }

  if (
    typeof projectType !== "string" ||
    !PROJECT_TYPES.includes(projectType as ProjectType)
  ) {
    issues.push({
      field: "projectType",
      code: "invalid_value",
      message: "Project type is not supported.",
    });
  }

  if (issues.length > 0) {
    return { valid: false, issues };
  }

  return {
    valid: true,
    value: {
      name,
      purpose,
      ...(description === undefined ? {} : { description }),
      projectType: projectType as ProjectType,
    },
  };
}

export type LifecycleTransitionResult =
  | {
      allowed: true;
      previousStatus: LifecycleStatus;
      nextStatus: LifecycleStatus;
      requiresReopenConfirmation: boolean;
    }
  | {
      allowed: false;
      previousStatus: LifecycleStatus;
      nextStatus: LifecycleStatus;
      reason: "same_status" | "transition_not_allowed";
    };

const ALLOWED_TRANSITIONS: Readonly<
  Record<LifecycleStatus, readonly LifecycleStatus[]>
> = {
  idea: ["active", "abandoned"],
  active: ["paused", "completed", "abandoned"],
  paused: ["active", "completed", "abandoned"],
  completed: ["active"],
  abandoned: ["active"],
};

export function validateLifecycleTransition(
  previousStatus: LifecycleStatus,
  nextStatus: LifecycleStatus,
): LifecycleTransitionResult {
  if (previousStatus === nextStatus) {
    return {
      allowed: false,
      previousStatus,
      nextStatus,
      reason: "same_status",
    };
  }

  if (!ALLOWED_TRANSITIONS[previousStatus].includes(nextStatus)) {
    return {
      allowed: false,
      previousStatus,
      nextStatus,
      reason: "transition_not_allowed",
    };
  }

  return {
    allowed: true,
    previousStatus,
    nextStatus,
    requiresReopenConfirmation:
      previousStatus === "completed" || previousStatus === "abandoned",
  };
}

export function transitionProject(
  project: ProjectState,
  nextStatus: LifecycleStatus,
  options: { reopenConfirmed?: boolean } = {},
): ProjectState {
  const result = validateLifecycleTransition(
    project.lifecycleStatus,
    nextStatus,
  );

  if (!result.allowed) {
    throw new Error(
      result.reason === "same_status"
        ? "Project already has the requested lifecycle status."
        : `Lifecycle transition from ${result.previousStatus} to ${result.nextStatus} is not allowed.`,
    );
  }

  if (result.requiresReopenConfirmation && options.reopenConfirmed !== true) {
    throw new Error("Reopening a completed or abandoned project requires explicit confirmation.");
  }

  return {
    ...project,
    lifecycleStatus: nextStatus,
  };
}

export function archiveProject(
  project: ProjectState,
  archivedAt: string,
): ProjectState {
  if (project.archivedAt !== null) {
    throw new Error("Project is already archived.");
  }

  if (Number.isNaN(Date.parse(archivedAt))) {
    throw new Error("Archive timestamp must be a valid date.");
  }

  return {
    ...project,
    archivedAt,
  };
}

export function restoreProject(project: ProjectState): ProjectState {
  if (project.archivedAt === null) {
    throw new Error("Project is not archived.");
  }

  return {
    ...project,
    archivedAt: null,
  };
}
