export type LifecycleStatus =
  | "idea"
  | "active"
  | "paused"
  | "completed"
  | "abandoned";

export interface ProjectState {
  lifecycleStatus: LifecycleStatus;
  archivedAt: string | null;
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
