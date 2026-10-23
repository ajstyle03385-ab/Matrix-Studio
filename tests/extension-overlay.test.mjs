import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { isExtensionOnlyError, extensionOverlayFilter } from "../build/extension-overlay-filter.mjs";

const extensionFrame = "    at Y (chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js:1:761)";
test("recognizes the screenshot's extension-only rejection", () => {
  assert.equal(isExtensionOnlyError({ stack: `TypeError: Cannot read properties of undefined (reading 'M_ID')\n${extensionFrame}` }), true);
});
test("preserves application, mixed, empty, and unknown stacks", () => {
  for (const error of [
    undefined, { stack: "" }, { stack: "Error: chrome-extension://example" },
    { stack: "Error: M_ID\n    at calculate (http://127.0.0.1:5180/app/studio.tsx:10:2)" },
    { stack: `Error: mixed\n${extensionFrame}\n    at onClick (http://127.0.0.1:5180/app/studio.tsx:10:2)` },
    { stack: `Error: unknown\n${extensionFrame}\n    at <anonymous>` },
  ]) assert.equal(isExtensionOnlyError(error), false);
});
test("only changes the installed development overlay and keeps browser events intact", () => {
  const plugin = extensionOverlayFilter();
  const id = new URL("../node_modules/vinext/dist/client/dev-error-overlay.js", import.meta.url).pathname;
  const source = fs.readFileSync(new URL("../node_modules/vinext/dist/client/dev-error-overlay.js", import.meta.url), "utf8");
  const transformed = plugin.transform(source, id);
  assert.equal(plugin.apply, "serve");
  assert.ok(transformed.code.includes("isNavigationSignalError(reason) || isExtensionOnlyError(reason)"));
  assert.ok(transformed.code.includes("isNavigationSignalError(err) || isExtensionOnlyError(err)"));
  assert.equal(plugin.transform(source, "/app/studio.tsx"), undefined);
  assert.equal(plugin.transform("upstream changed", id), undefined);
  assert.ok(!transformed.code.includes("stopImmediatePropagation"));
});
