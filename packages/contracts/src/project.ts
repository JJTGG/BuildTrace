import type { Project, ProjectDraft } from "@buildtrace/domain";

export type CreateProjectRequest = ProjectDraft;
export type ProjectResponse = Omit<Project, "ownerId">;

export interface ProjectListResponse {
  items: ProjectResponse[];
  nextCursor: string | null;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: unknown;
  };
}
