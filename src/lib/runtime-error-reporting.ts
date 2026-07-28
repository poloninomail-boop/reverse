type RuntimeErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

export function reportRuntimeError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const message =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);

  // eslint-disable-next-line no-console
  console.error("[runtime-error]", {
    message,
    stack: error instanceof Error ? error.stack : undefined,
    filename: window.location.pathname,
    context,
    options: {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error",
    } satisfies RuntimeErrorOptions,
  });
}
