import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

const execute = promisify(execFile);

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GH_TOKEN;
  if (!/^[\w.-]+\/[\w.-]+$/u.test(repository ?? "") || !token)
    throw new Error("Expected GITHUB_REPOSITORY and GH_TOKEN");

  const [packageJson, manifest, config] = await Promise.all([
    readFile("package.json", "utf8").then(JSON.parse),
    readFile(".release-please-manifest.json", "utf8").then(JSON.parse),
    readFile("release-please-config.json", "utf8").then(JSON.parse),
  ]);
  const version = manifest["."];
  const baseline = config["bootstrap-sha"];
  if (
    typeof packageJson.name !== "string" ||
    typeof version !== "string" ||
    !/^[a-f0-9]{40}$/u.test(baseline ?? "")
  )
    throw new Error("Release package version or bootstrap SHA is invalid");

  const baselinePackage = await execute(
    "git",
    ["show", `${baseline}:package.json`],
    { encoding: "utf8" },
  ).then(({ stdout }) => JSON.parse(stdout));
  if (version !== baselinePackage.version) {
    process.stdout.write(
      `Release baseline ${version} is already past its bootstrap version ${baselinePackage.version}.\n`,
    );
    return;
  }

  const tag = `${packageJson.name}-${version}`;
  const ref = `refs/tags/${tag}`;
  const env = { ...process.env, GH_TOKEN: token };
  const run = async (args) =>
    (await execute("gh", ["api", ...args], { env, encoding: "utf8" })).stdout;

  const existing = await run([`repos/${repository}/git/ref/tags/${tag}`])
    .then((stdout) => JSON.parse(stdout))
    .catch(async (error) => {
      if (!String(error.stderr ?? "").includes("HTTP 404")) throw error;
      const commit = await execute(
        "git",
        ["rev-parse", `${baseline}^{commit}`],
        {
          encoding: "utf8",
        },
      );
      if (commit.stdout.trim() !== baseline)
        throw new Error("The release bootstrap SHA is not a local commit");
      await execute("git", ["merge-base", "--is-ancestor", baseline, "HEAD"]);
      const created = await run([
        "--method",
        "POST",
        `repos/${repository}/git/refs`,
        "-f",
        `ref=${ref}`,
        "-f",
        `sha=${baseline}`,
      ]);
      return JSON.parse(created);
    });

  if (
    existing.ref !== ref ||
    existing.object?.type !== "commit" ||
    existing.object.sha !== baseline
  )
    throw new Error(`Release baseline tag ${tag} must point to ${baseline}`);
  process.stdout.write(`Release baseline ${tag} points to ${baseline}.\n`);
}

await main().catch((error) => {
  process.stderr.write(
    `Release baseline validation failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
