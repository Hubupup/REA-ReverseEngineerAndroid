import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { basename, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Public route baseline for the Android-only documentation surface. This
// fixture is independent of the navigation/rewrite implementation.
const routes = `
adb-device-analysis android-analysis android-boot-image android-cross-language-libraries
android-dtbo android-system-images api-contracts apk-signature apktool-resource-analysis
binary-diagnostics binary-hardening ci-analysis cli client-configuration client-verification
devicetree elf-dependencies elf-notes flutter-analysis fork-maintenance frida-instrumentation
ghidra-mips ghidra-provider ghidra-riscv ida-provider installation jeb-analysis kernel-modules
maven-gradle-metadata mcp-catalog-evaluation mcp-contracts mcp-prompts native-function-matching
native-investigation packet-captures pcap-analysis process-capture raw-binary
reconstruction-coverage reconstruction-obligation-ledgers reconstruction-readiness
recorded-crashes releasing roadmap signal-recordings sqlite-databases testing tool-design
unityfs windows-ghidra-p0
design/limits-and-recovery development/documentation
guides/firmware/android-ota-payload guides/firmware/android-sparse-image
guides/firmware/android-vbmeta guides/native/dwarf-units guides/native/elf-debug-link
guides/native/elf-unwind-ranges guides/native/kernel-build-config guides/native/recorded-crashes
reference/directory-identity reference/rea-limit-inventory reference/supported-targets
reference/target-failures
`
  .trim()
  .split(/\s+/u);
assert.equal(routes.length, 64);
assert.equal(new Set(routes).size, routes.length);

const documentation = resolve(
  fileURLToPath(new URL("../docs/", import.meta.url)),
);
const output = resolve(documentation, ".vitepress/dist");
const origin = "https://documentation.invalid";
const checked = new Set();
let internalTargets = 0;
let sourceLinks = 0;
// Legacy public routes remain an independent baseline; all generated pages also
// participate so newly authored guides cannot escape checks.
for (const route of routes) {
  const html = await readFile(resolve(output, route + ".html"), "utf8");
  const edit = physicalEditSource(html, route);
  assert.equal(basename(edit), basename(route) + ".md");
}
const htmlPages = [];
const directories = [output];
while (directories.length > 0) {
  const directory = directories.pop();
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) directories.push(path);
    else if (entry.isFile() && entry.name.endsWith(".html"))
      htmlPages.push(path);
  }
}
htmlPages.sort();
const READ_CONCURRENCY = 32;
/** @type {Map<string, string>} */
const htmlByPath = new Map();
let nextPageIndex = 0;
await Promise.all(
  Array.from(
    { length: Math.min(READ_CONCURRENCY, htmlPages.length) },
    async () => {
      while (nextPageIndex < htmlPages.length) {
        const page = htmlPages[nextPageIndex++];
        htmlByPath.set(page, await readFile(page, "utf8"));
      }
    },
  ),
);
for (const page of htmlPages) {
  const route = page
    .slice(output.length + 1)
    .split(sep)
    .join("/");
  const html = htmlByPath.get(page);
  assert.ok(html !== undefined, route + ": missing cached HTML page");
  // The configured home layout and generated 404 render no edit action.
  // Their outgoing links still participate in the same all-page scan.
  if (route !== "404.html" && route !== "index.html") {
    const source = physicalEditSource(html, route);
    assert.ok(
      (await stat(source)).isFile(),
      route + ": edit link source is missing",
    );
    sourceLinks++;
  }
  for (const match of html.matchAll(
    /<(?:a|img)\b[^>]*\b(?:href|src)="([^"]+)"/gu,
  )) {
    const destination = match[1].replaceAll("&amp;", "&");
    const url = new URL(destination, origin + "/rea/" + route);
    if (url.origin !== origin) continue;
    assert.ok(
      url.pathname.startsWith("/rea/"),
      route + ": local link escaped site base " + destination,
    );
    const key = url.pathname + url.hash;
    if (checked.has(key)) continue;
    checked.add(key);
    let target = decodeURIComponent(url.pathname.slice("/rea/".length));
    if (!target || target.endsWith("/")) target += "index.html";
    else if (!basename(target).includes(".")) target += ".html";
    const physical = resolve(output, target);
    assert.ok(
      physical.startsWith(output + sep),
      destination + ": published path escaped site output",
    );
    const cachedTargetHtml = htmlByPath.get(physical);
    if (cachedTargetHtml === undefined) {
      assert.ok(
        (await stat(physical)).isFile(),
        route + ": broken rendered target " + destination,
      );
    }
    if (url.hash && target.endsWith(".html")) {
      const fragment = decodeURIComponent(url.hash.slice(1));
      const targetHtml = cachedTargetHtml ?? (await readFile(physical, "utf8"));
      assert.ok(
        targetHtml.includes('id="' + fragment + '"'),
        route + ": missing rendered anchor " + destination,
      );
    }
    internalTargets++;
  }
}
function physicalEditSource(html, route) {
  const edit = html.match(
    /href="https:\/\/github\.com\/morluto\/rea\/edit\/main\/docs\/([^"]+)"/u,
  );
  assert.ok(edit, route + ": missing physical-source edit link");
  const source = resolve(documentation, decodeURIComponent(edit[1]));
  assert.ok(
    source.startsWith(documentation + sep),
    route + ": source escaped documentation root",
  );
  return source;
}
console.log(
  JSON.stringify({
    ok: true,
    published_routes: routes.length,
    html_pages: htmlPages.length,
    physical_edit_links: sourceLinks,
    distinct_internal_targets_and_anchors: internalTargets,
    scope:
      "actual generated HTML, local guide routes/edit sources/images and anchors; external network links are not fetched",
  }),
);
