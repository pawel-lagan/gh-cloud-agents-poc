import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

import {
  buildReleaseReadyComment,
  hasReleaseReadyEvidence,
  normalizeApprovalMetadata,
  parseProjectCatalog,
  parseSpecStatus,
  releaseMarker,
} from "./reconcile-release-ready.mjs";

test("project catalog resolves relative to the release poller", async () => {
  const catalogText = await readFile(new URL("../../spec/kb/project-repositories.md", import.meta.url), "utf8");
  const projects = parseProjectCatalog(catalogText);
  assert.deepEqual(projects.get("cloud-agents-repo1-poc"), {
    owner: "Pawel-Lagan_ttpsc",
    repo: "cloud-agents-repo1-poc",
  });
});

test("status-only transitions preserve the reviewed specification comparison", () => {
  const reviewed = [
    "Status: Draft",
    "Approved by:",
    "Approval date:",
    "Approved revision/commit:",
    "Release-ready evidence:",
    "Acceptance criterion AC-001 remains unchanged.",
  ].join("\n");
  const current = [
    "Status: Release-ready",
    "Approved by: reviewer",
    "Approval date: 2026-12-01",
    "Approved revision/commit: target PR #45 at target-head-sha",
    "Release-ready evidence: target PR https://github.test/project/pull/45",
    "Acceptance criterion AC-001 remains unchanged.",
  ].join("\n");
  assert.equal(normalizeApprovalMetadata(reviewed), normalizeApprovalMetadata(current));
  assert.equal(parseSpecStatus(current), "Release-ready");
  assert.equal(hasReleaseReadyEvidence(current), true);
  assert.equal(hasReleaseReadyEvidence("Status: Release-ready\nRelease-ready evidence:"), false);
});

test("release-ready follow-up carries accepted target review evidence and marker", () => {
  const parent = { number: 12, html_url: "https://github.test/owner/repo/pull/12" };
  const target = {
    repository: "cloud-agents-repo1-poc",
    number: 45,
    url: "https://github.test/owner/project/pull/45",
    head_sha: "target-head-sha",
    reviewer: "reviewer",
    review_id: 8,
    review_state_informational_only: "COMMENTED",
    review_summary: "approved",
    inline_comments: [{ file: "src/main", location: "RIGHT:12", body: "Looks good." }],
  };
  const comment = buildReleaseReadyComment({
    parent,
    change: "spec/0012-change",
    repositories: ["cloud-agents-repo1-poc", "cloud-agents-repo2-poc"],
    taskStatuses: [{ repository: "cloud-agents-repo2-poc", state: "pending" }],
    approvedTargets: [target],
    pendingRepositories: [{ repository: "cloud-agents-repo2-poc", reason: "waiting for review" }],
  });
  assert.match(comment, /^@copilot/);
  assert.match(comment, /Status: Release-ready/);
  assert.match(comment, /cloud-agents-repo1-poc/);
  assert.match(comment, /src\/main/);
  assert.match(comment, /cloud-agents-repo2-poc/);
  assert.match(comment, /<!-- release-ready-relay:parent-12:target-cloud-agents-repo1-poc:pr-45:head-target-head-sha:review-8 -->/);
  assert.equal(releaseMarker(12, target, "ready"), "<!-- release-ready-relay:parent-12:target-cloud-agents-repo1-poc:pr-45:head-target-head-sha:review-8 -->");
});

test("release-ready invalidation asks the orchestrator to clear stale status", () => {
  const invalidated = {
    repository: "cloud-agents-repo1-poc",
    number: 45,
    url: "https://github.test/owner/project/pull/45",
    head_sha: "new-head-sha",
    latest_review_id: 13,
  };
  const comment = buildReleaseReadyComment({
    parent: { number: 12, html_url: "https://github.test/owner/repo/pull/12" },
    change: "spec/0012-change",
    repositories: ["cloud-agents-repo1-poc"],
    approvedTargets: [],
    invalidatedTargets: [invalidated],
    pendingRepositories: [{ repository: "cloud-agents-repo1-poc", reason: "new head is not approved" }],
  });
  assert.match(comment, /set its task spec back to `Status: Approved`/);
  assert.match(comment, /<!-- release-ready-relay:parent-12:target-cloud-agents-repo1-poc:pr-45:head-new-head-sha:pending-13 -->/);
});
