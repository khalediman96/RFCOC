export type Sector = "BA" | "AP";
export type Role =
  | "CASE_MANAGER"
  | "BA_SECTION_HEAD"
  | "BA_DIRECTOR"
  | "AP_SECTION_HEAD"
  | "AP_SUPERVISOR"
  | "CASE_MANAGER_HEAD";

export type Permission =
  | "RCOC.Create"
  | "RCOC.Read"
  | "RCOC.Decide.BA"
  | "RCOC.Reassign"
  | "RCOC.Decide.AP"
  | "RCOC.ForceRelease.AP";

export interface AuthUser {
  userId: string;
  personaId: string;
  name: string;
  email: string;
  sector: Sector;
  role: Role;
  permissions: Permission[];
  directSectionHeadId?: string | null;
}

export interface GatewayPersona {
  personaId: string;
  name: string;
  gatewayLabel: string;
  gatewayDescription: string;
  sector: Sector;
  role: Role;
  permissions: Permission[];
}