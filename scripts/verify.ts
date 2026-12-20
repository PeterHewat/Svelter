#!/usr/bin/env bun
/* eslint-disable no-console -- CLI output */
/**
 * Full local verify gate with labeled steps and a clear failure summary.
 *
 * @example
 * bun run verify
 */
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const repoRoot = resolve(import.meta.dir, "..");

type VerifyStep = {
  label: string;
  command: string;
  args: string[];
  hint?: string;
  /** When true, capture output to detect failing workspace packages. */
  captureOutput?: boolean;
};

/** Ordered verify steps (format, check, tests, and all application builds). */
const VERIFY_STEPS: VerifyStep[] = [
  {
    label: "format",
    command: "bun",
    args: ["run", "format:fix"],
  },
  {
    label: "sync:svelte-kit",
    command: "bun",
    args: ["run", "sync:svelte-kit"],
  },
  {
    label: "codegen",
    command: "bun",
    args: ["run", "codegen"],
  },
  {
    label: "lint",
    command: "bun",
    args: ["run", "lint"],
    hint: "Fix with: bun lint --no-script --fix path/to/file.ts",
  },
  {
    label: "typecheck",
    command: "bun",
    args: ["run", "typecheck"],
    hint: "Re-run: bun run typecheck",
  },
  {
    label: "i18n key parity",
    command: "bun",
    args: ["scripts/assert-i18n-key-parity.ts"],
    hint: "Canonical keys: apps/web/src/lib/locales/en.ts",
  },
  {
    label: "docs links",
    command: "bun",
    args: ["scripts/assert-docs-links.ts"],
    hint: "Markdown links resolve relative to the file that contains them",
  },
  {
    label: "workspace tests",
    command: "bun",
    args: ["run", "--elide-lines=0", "--filter", "*", "test"],
    captureOutput: true,
  },
  {
    label: "scripts tests",
    command: "bun",
    args: ["run", "test:scripts"],
  },
  {
    label: "integration tests",
    command: "bun",
    args: ["run", "test:integration"],
    hint: "Re-run: bun run --elide-lines=0 --filter @repo/utils test:integration",
  },
  {
    label: "production builds and bundle budgets",
    command: "bun",
    args: ["run", "build:all"],
    hint: "Re-run: bun run build:all",
  },
];

type VerifyStepResult = {
  code: number;
  output: string;
};

/**
 * Runs one verify step; optionally captures output while streaming to the terminal.
 *
 * @param step - Command to run
 * @returns Exit code and combined stdout/stderr when captured
 */
function runVerifyStep(step: VerifyStep): VerifyStepResult {
  if (!step.captureOutput) {
    const result = spawnSync(step.command, step.args, {
      cwd: repoRoot,
      stdio: "inherit",
      shell: process.platform === "win32",
      env: process.env,
    });
    return { code: result.status ?? 1, output: "" };
  }

  const result = spawnSync(step.command, step.args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["inherit", "pipe", "pipe"],
    shell: process.platform === "win32",
    env: process.env,
    maxBuffer: 50 * 1024 * 1024,
  });
  const stdout = result.stdout ?? "";
  const stderr = result.stderr ?? "";
  if (stdout) {
    process.stdout.write(stdout);
  }
  if (stderr) {
    process.stderr.write(stderr);
  }
  return {
    code: result.status ?? 1,
    output: stdout + stderr,
  };
}

type WorkspaceTestFailure = {
  packageName: string;
  testLine?: string;
};

/**
 * Parses bun workspace test output for failed packages and their first
 * failing `bun test` case (`@repo/x test: (fail) suite > case [1.2ms]`).
 *
 * @param output - Combined stdout/stderr from `bun run --filter '*' test`
 */
function parseWorkspaceTestFailures(output: string): WorkspaceTestFailure[] {
  const failedPackages = [
    ...output.matchAll(/^(@repo\/\S+) test: Exited with code [1-9]\d*$/gm),
  ].map((match) => match[1]!);

  const firstFailByPackage = new Map<string, string>();
  for (const match of output.matchAll(
    /^(@repo\/\S+) test: \(fail\) (.+?)(?: \[[\d.]+m?s\])?$/gm,
  )) {
    if (!firstFailByPackage.has(match[1]!)) {
      firstFailByPackage.set(match[1]!, match[2]!);
    }
  }

  return failedPackages.map((packageName) => ({
    packageName,
    testLine: firstFailByPackage.get(packageName),
  }));
}

/**
 * Builds a copy-pasteable re-run command for a workspace package test failure.
 *
 * @param packageName - Workspace package (e.g. `@repo/convex`)
 */
function workspaceTestRerunCommand(packageName: string): string {
  return `bun run --elide-lines=0 --filter ${packageName} test`;
}

const total = VERIFY_STEPS.length;
let failedStep: VerifyStep | null = null;
let failedCode = 1;
let failedOutput = "";

for (let index = 0; index < VERIFY_STEPS.length; index += 1) {
  const step = VERIFY_STEPS[index]!;
  console.log(`\n▶ [${index + 1}/${total}] ${step.label}\n`);
  const { code, output } = runVerifyStep(step);
  if (code !== 0) {
    failedStep = step;
    failedCode = code;
    failedOutput = output;
    break;
  }
}

if (failedStep) {
  console.error("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.error(
    `✗ verify FAILED at step: ${failedStep.label} (exit ${failedCode})`,
  );

  if (failedStep.label === "workspace tests") {
    const failures = parseWorkspaceTestFailures(failedOutput);
    if (failures.length > 0) {
      for (const failure of failures) {
        console.error(`  package: ${failure.packageName}`);
        if (failure.testLine) {
          console.error(`  test: ${failure.testLine}`);
        }
        console.error(
          `  re-run: ${workspaceTestRerunCommand(failure.packageName)}`,
        );
      }
    } else {
      console.error(
        "  re-run: bun run --elide-lines=0 --filter @repo/convex test",
      );
      console.error(
        "  (swap @repo/convex for the package named in the log above)",
      );
    }
  } else if (failedStep.hint) {
    console.error(`  hint: ${failedStep.hint}`);
  }

  console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  process.exit(failedCode);
}

console.log("\n✓ verify passed\n");
