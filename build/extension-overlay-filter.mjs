// Browser extensions can reject promises in the page's world. Keep those errors
// in DevTools, but do not turn extension-only stacks into application overlays.
// Unknown stacks and mixed application/extension stacks remain visible.
export function isExtensionOnlyError(error) {
  if (!error || typeof error.stack !== "string") return false;
  const frames = error.stack.split("\n").slice(1).map(line => line.trim()).filter(Boolean);
  return frames.length > 0 && frames.every(frame =>
    /^at (?:.*? \()?chrome-extension:\/\/[a-p]{32}\/[^()\s]+:\d+:\d+\)?$/.test(frame),
  );
}

export function extensionOverlayFilter() {
  return {
    name: "density-matrix:extension-overlay-filter",
    apply: "serve",
    enforce: "pre",
    transform(code, id) {
      if (!id.replace(/\\/g, "/").split("?")[0].endsWith("/vinext/dist/client/dev-error-overlay.js")) return;
      const errorGuard = "if (isNavigationSignalError(err)) return;";
      const rejectionGuard = "if (isNavigationSignalError(reason)) return;";
      // Fail open when an upstream release changes the listener implementation.
      if (!code.includes(errorGuard) || !code.includes(rejectionGuard)) return;
      return {
        code: `${isExtensionOnlyError.toString()}\n${code
          .replace(errorGuard, "if (isNavigationSignalError(err) || isExtensionOnlyError(err)) return;")
          .replace(rejectionGuard, "if (isNavigationSignalError(reason) || isExtensionOnlyError(reason)) return;")}`,
        map: null,
      };
    },
  };
}
