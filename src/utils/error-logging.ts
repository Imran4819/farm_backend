type ErrorLike = {
  name?: unknown;
  code?: unknown;
  status?: unknown;
  statusCode?: unknown;
  message?: unknown;
};

export function getErrorLogFields(
  error: unknown,
  sensitiveValues: unknown[] = []
): { error_name: string; error_code?: string; error_message: string } {
  const detail = error && typeof error === "object" ? (error as ErrorLike) : undefined;
  let message =
    typeof detail?.message === "string"
      ? detail.message
      : typeof error === "string"
        ? error
        : "Unknown error";

  const valuesToRedact = sensitiveValues
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .sort((left, right) => right.length - left.length);

  for (const value of valuesToRedact) {
    message = message.split(value).join("[REDACTED]");
  }

  message = message
    .replace(/(Bearer\s+)[^\s]+/gi, "$1[REDACTED]")
    .replace(/(private[_ -]?key\s*[:=]\s*)[^\s,]+/gi, "$1[REDACTED]")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 500);

  const code = detail?.code ?? detail?.statusCode ?? detail?.status;
  return {
    error_name: typeof detail?.name === "string" ? detail.name : "Error",
    ...(code === undefined || code === null ? {} : { error_code: String(code).slice(0, 100) }),
    error_message: message || "Unknown error",
  };
}
