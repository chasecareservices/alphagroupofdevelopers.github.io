import type { TeamMember } from "@/types/site";
import joined from "./teamJoined.json";

/**
 * Team members who added themselves through the /join link. The join service
 * (join-api/) writes them to teamJoined.json; publishing from the admin panel
 * moves them into initialSiteData.ts and takes them out of that file.
 */
export const joinedTeam: TeamMember[] = (joined as TeamMember[]).filter(
  (m) => m && typeof m.id === "string" && typeof m.name === "string"
);

/** Adds joined members that the given team list doesn't already have. */
export function withJoinedTeam(team: TeamMember[]): TeamMember[] {
  const ids = new Set(team.map((m) => m.id));
  return [...team, ...joinedTeam.filter((m) => !ids.has(m.id))];
}
