import { readFile } from "node:fs/promises";

import { expect, it } from "vitest";
import { parse } from "yaml";
import { z } from "zod";

const workflowSchema = z.object({
  on: z.record(z.string(), z.unknown()),
  jobs: z.record(z.string(), z.unknown()),
});

async function readWorkflow() {
  return workflowSchema.parse(
    parse(
      await readFile(
        new URL("../../../.github/workflows/release.yml", import.meta.url),
        "utf8",
      ),
    ),
  );
}

it("updates release proposals manually or from main pushes and leaves tag creation for the merge gate", async () => {
  const workflow = await readWorkflow();
  expect(workflow.on.push).toEqual({ branches: ["main"] });
  expect(workflow.on.workflow_dispatch).toEqual({});
  expect(workflow.on.pull_request).toMatchObject({
    branches: ["main"],
    types: ["closed"],
  });

  const proposal = z
    .object({
      if: z.string(),
      permissions: z.record(z.string(), z.string()),
      steps: z.array(
        z.object({
          run: z.string().optional(),
          uses: z.string().optional(),
          with: z.record(z.string(), z.unknown()).optional(),
          env: z.record(z.string(), z.unknown()).optional(),
        }),
      ),
    })
    .parse(workflow.jobs["release-proposal"]);
  expect(proposal.if).toContain("github.event_name == 'push'");
  expect(proposal.if).toContain("github.event_name == 'workflow_dispatch'");
  expect(proposal.if).toContain("github.ref == 'refs/heads/main'");
  expect(proposal.if).toContain("chore(main): release ");
  expect(proposal.permissions).toEqual({
    contents: "write",
    "pull-requests": "write",
  });
  const baseline = proposal.steps.find((step) =>
    step.run?.includes("ensure-release-baseline.mjs"),
  );
  expect(baseline?.env?.GH_TOKEN).toBe(
    "${{ secrets.RELEASE_PLEASE_TOKEN || secrets.GITHUB_TOKEN }}",
  );
  const update = proposal.steps.find((step) =>
    step.run?.includes("scripts/release-proposal.mjs"),
  );
  expect(proposal.steps.indexOf(baseline!)).toBeLessThan(
    proposal.steps.indexOf(update!),
  );
  expect(update?.run).toContain("--target-branch main");
  expect(update?.env).toMatchObject({
    GH_TOKEN: "${{ secrets.RELEASE_PLEASE_TOKEN || secrets.GITHUB_TOKEN }}",
    SOURCE_SHA: "${{ github.sha }}",
  });
});

it("qualifies the exact merged release commit before creating a GitHub-only release", async () => {
  const workflow = await readWorkflow();
  const qualify = z
    .object({
      if: z.string(),
      uses: z.string(),
      with: z.record(z.string(), z.unknown()),
    })
    .parse(workflow.jobs["qualify-release"]);
  expect(qualify.if).toContain("github.event.pull_request.merged == true");
  expect(qualify.if).toContain(
    "github.event.pull_request.head.repo.full_name == github.repository",
  );
  expect(qualify.if).toContain("release-please--branches--main--");
  expect(qualify.uses).toBe("./.github/workflows/ci.yml");
  expect(qualify.with.source_sha).toBe(
    "${{ github.event.pull_request.merge_commit_sha }}",
  );

  const publish = z
    .object({
      needs: z.string(),
      if: z.string(),
      permissions: z.record(z.string(), z.string()),
      steps: z.array(
        z.object({
          name: z.string().optional(),
          uses: z.string().optional(),
          env: z.record(z.string(), z.unknown()).optional(),
        }),
      ),
    })
    .parse(workflow.jobs["publish-release"]);
  expect(publish.needs).toBe("qualify-release");
  expect(publish.if).toContain("needs.qualify-release.result == 'success'");
  expect(publish.permissions.contents).toBe("write");
  expect(publish.steps.map((step) => step.name)).toContain(
    "Bind release to the qualified merge",
  );
  const yaml = await readFile(
    new URL("../../../.github/workflows/release.yml", import.meta.url),
    "utf8",
  );
  expect(yaml).not.toMatch(/\bnpm publish\b|publish-mcp|MCP Registry/u);
  expect(yaml).toContain("$RELEASE_SHA");
  expect(yaml).toContain("$SOURCE_SHA");
});
