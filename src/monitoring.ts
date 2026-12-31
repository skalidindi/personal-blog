// Keep diagnostics out of normal page loads. Let the SDK handle later errors.
let loading = false;
export function reportError(error: unknown) {
  if (
    !import.meta.env.PROD ||
    typeof window === "undefined" ||
    location.hostname !== "www.santoshk.me" ||
    loading
  )
    return;
  loading = true;
  void import("./sentry")
    .then(({ capture }) => capture(error))
    .catch(() => {
      loading = false;
    });
}
export function monitorErrors() {
  const onError = (event: ErrorEvent) =>
    reportError(event.error ?? new Error(event.message));
  const onRejection = (event: PromiseRejectionEvent) =>
    reportError(event.reason);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
