export function accountUrl(issuer: string): string | null {
  return issuer === "" ? null : `${issuer.replace(/\/+$/u, "")}/settings/account`;
}

export function refreshPictureSearch(returnTo: string): string {
  return `?/login&redirectTo=${encodeURIComponent(returnTo)}`;
}
