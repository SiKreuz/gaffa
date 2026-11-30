import { isUploadPath } from "#lib/user/permissions.js";

const mutatingMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const preflightFreeTypes = new Set([
  "application/x-www-form-urlencoded",
  "multipart/form-data",
  "text/plain",
  "text/ping",
]);

const tokenEndpoints = new Set(["/oauth/token", "/oauth/revoke"]);

function skipsPreflight(contentType: string | null): boolean {
  if (contentType === null || contentType === "") {
    return true;
  }
  const [type = ""] = contentType.split(";");
  return preflightFreeTypes.has(type.trim().toLowerCase());
}

export function isCrossSiteForm(request: Request, path: string, selfOrigin: string): boolean {
  return (
    mutatingMethods.has(request.method) &&
    skipsPreflight(request.headers.get("content-type")) &&
    request.headers.get("origin") !== selfOrigin &&
    !tokenEndpoints.has(path) &&
    !isUploadPath(path)
  );
}
