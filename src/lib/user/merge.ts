import type { User } from "./user.types";

export function mergeTargets(users: readonly User[]): User[] {
  return users.filter((user) => user.hasAccount && !user.deleted);
}

export function becomesCrew(account: User): boolean {
  return account.roles.length === 1 && account.roles[0] === "viewer";
}
