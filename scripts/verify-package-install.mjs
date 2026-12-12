import { rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ANDROID_ONLY = process.env.REA_ANDROID_ONLY === "1";

/**
 * Install the packed CLI globally with and without optional dependencies and
 * verify PTY degradation. Android package verification omits the removed
 * process-capture PTY surface but still exercises the installed binaries.
 */
export async function verifyPackageInstall({
  tarball,
  prefix,
  workspace,
  environment,
  commands,
}) {
  const windows = process.platform === "win32";
  const binDirectory = windows ? prefix : join(prefix, "bin");
  const packageRoot = (root) =>
    windows
      ? join(root, "node_modules/rea-agents")
      : join(root, "lib/node_modules/rea-agents");
  const commandPath = (name) =>
    join(binDirectory, windows ? `${name}.cmd` : name);
  await commands.execNpm(
    [
      "install",
      "--global",
      "--ignore-scripts",
      "--omit=dev",
      "--no-audit",
      "--no-fund",
      "--install-strategy=nested",
      "--prefix",
      prefix,
      tarball,
    ],
    { env: environment },
  );
  const cli = commandPath("rea");
  const packageRunnerCli = commandPath("rea-agents");
  if (
    !(await commands.run(packageRunnerCli, ["--help"], environment)).includes(
      "setup",
    )
  )
    throw new Error("packaged rea-agents alias did not expose setup");
  if (!ANDROID_ONLY && process.platform !== "win32") {
    const processCaptureCapabilityUrl = pathToFileURL(
      join(
        packageRoot(prefix),
        "dist/process/capture/ProcessCaptureCapability.js",
      ),
    ).href;
    const processCaptureCapability = JSON.parse(
      (
        await commands.exec(
          process.execPath,
          [
            "--input-type=module",
            "--eval",
            `const { probeProcessCaptureCapability } = await import(${JSON.stringify(processCaptureCapabilityUrl)}); process.stdout.write(JSON.stringify(await probeProcessCaptureCapability()));`,
          ],
          { env: environment },
        )
      ).stdout,
    );
    if (processCaptureCapability.available !== true)
      throw new Error(
        `packaged PTY backend failed without lifecycle scripts: ${JSON.stringify(processCaptureCapability)}`,
      );
    const noOptionalPrefix = join(workspace, "prefix-no-optional");
    await commands.execNpm(
      [
        "install",
        "--global",
        "--ignore-scripts",
        "--omit=optional",
        "--no-audit",
        "--no-fund",
        "--prefix",
        noOptionalPrefix,
        tarball,
      ],
      { env: environment },
    );
    const noOptionalCli = join(noOptionalPrefix, "bin", "rea");
    await rm(
      join(
        packageRoot(noOptionalPrefix),
        "node_modules/@lydell",
        `node-pty-${process.platform}-${process.arch}`,
      ),
      { recursive: true, force: true },
    );
    const noOptionalCapabilityUrl = pathToFileURL(
      join(
        packageRoot(noOptionalPrefix),
        "dist/process/capture/ProcessCaptureCapability.js",
      ),
    ).href;
    const noOptionalCapability = JSON.parse(
      (
        await commands.exec(
          process.execPath,
          [
            "--input-type=module",
            "--eval",
            `const { probeProcessCaptureCapability } = await import(${JSON.stringify(noOptionalCapabilityUrl)}); process.stdout.write(JSON.stringify(await probeProcessCaptureCapability()));`,
          ],
          { env: environment },
        )
      ).stdout,
    );
    if (
      !(await commands.run(noOptionalCli, ["--help"], environment)).includes(
        "setup",
      ) ||
      noOptionalCapability.available !== false
    )
      throw new Error(
        `packaged CLI did not degrade without the optional PTY binary: ${JSON.stringify(noOptionalCapability)}`,
      );
  }
  await verifyInstalledPackageCanRepack(
    commands,
    packageRoot(prefix),
    environment,
  );
  return { cli, packageRunnerCli };
}

const verifyInstalledPackageCanRepack = async (
  commands,
  installedPackageRoot,
  environment,
) => {
  const repackedTarball = (
    await commands.execNpm(["pack", "--silent"], {
      cwd: installedPackageRoot,
      env: environment,
    })
  ).stdout.trim();
  await rm(join(installedPackageRoot, repackedTarball), { force: true });
};
