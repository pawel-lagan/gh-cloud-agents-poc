import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

import {
  buildReviewPrompt,
  githubPages,
  activeApprovalReviews,
  isApprovedReview,
  relayCommentBody,
  resolveSpecificationScope,
} from "./forward-review-to-copilot.mjs";

const catalog = JSON.stringify({
  repositories: {
    "cloud-agents-repo1-poc": {
      owner: "example",
      repo: "cloud-agents-repo1-poc",
      url: "https://github.com/example/cloud-agents-repo1-poc.git",
      responsibility: "Backend",
    },
    "cloud-agents-repo2-poc": {
      owner: "example",
      repo: "cloud-agents-repo2-poc",
      url: "https://github.com/example/cloud-agents-repo2-poc.git",
      responsibility: "Frontend",
    },
  },
});

test("APPROVED review state or an exact approved summary is the acceptance signal", () => {
  assert.equal(isApprovedReview("approved"), true);
  assert.equal(isApprovedReview(" APPROVED\n"), true);
  assert.equal(isApprovedReview({ state: "APPROVED", body: "Looks good" }), true);
  assert.equal(isApprovedReview({ state: "COMMENTED", body: " approved " }), true);
  assert.equal(isApprovedReview("approved with comments"), false);
  assert.equal(isApprovedReview("not approved"), false);
  assert.equal(isApprovedReview(""), false);
});

test("active review approvals accept either state or summary and honor rejections", () => {
  const reviews = [
    { id: 1, user: { login: "reviewer-a" }, state: "APPROVED", body: "LGTM", commit_id: "head", submitted_at: "2026-12-01T10:00:00Z" },
    { id: 2, user: { login: "reviewer-b" }, state: "COMMENTED", body: "approved", commit_id: "head", submitted_at: "2026-12-01T10:01:00Z" },
    { id: 3, user: { login: "reviewer-a" }, state: "COMMENTED", body: "Additional note", commit_id: "head", submitted_at: "2026-12-01T10:02:00Z" },
    { id: 4, user: { login: "reviewer-c" }, state: "APPROVED", body: "Old revision", commit_id: "old-head", submitted_at: "2026-12-01T10:03:00Z" },
    { id: 5, user: { login: "reviewer-b" }, state: "CHANGES_REQUESTED", body: "Please revise", commit_id: "head", submitted_at: "2026-12-01T10:04:00Z" },
  ];
  assert.deepEqual(activeApprovalReviews(reviews, "head").map((review) => review.id), [1]);
});

test("relay prompt is a normal Copilot PR comment with an idempotency marker", () => {
  const body = relayCommentBody(44, "Handle the submitted review");
  assert.match(body, /^@copilot\n/);
  assert.match(body, /<!-- cloud-agent-review-relay:review-44 -->/);
});

test("paginated GitHub API lists are aggregated", async () => {
  const requests = [];
  const fetcher = async (url) => {
    requests.push(String(url));
    if (requests.length === 1) {
      return new Response(JSON.stringify([{ id: "comment-1" }]), {
        status: 200,
        headers: { link: '<https://api.github.com/next?page=2>; rel="next"' },
      });
    }
    return new Response(JSON.stringify([{ id: "comment-2" }]), { status: 200 });
  };
  const items = await githubPages("https://api.github.com/first", "test-token", fetcher);
  assert.deepEqual(items, [{ id: "comment-1" }, { id: "comment-2" }]);
  assert.equal(requests.length, 2);
});

test("the ai-sdlc custom agent is defined at its canonical path", async () => {
  const worker = await readFile(new URL("../agents/ai-sdlc.agent.md", import.meta.url), "utf8");
  assert.match(worker, /^name: ai-sdlc$/m);
  assert.match(worker, /^description:/m);
});

test("the Cloud Agent orchestrator explicitly enables custom-agent delegation", async () => {
  const orchestrator = await readFile(new URL("../agents/multi-repo-ai-sdlc.agent.md", import.meta.url), "utf8");
  assert.match(orchestrator, /^agents: \["ai-sdlc"\]$/m);
  assert.match(orchestrator, /^tools: \["\*", "agent"\]$/m);
  assert.match(orchestrator, /use the enabled `agent` tool to invoke exactly one custom agent named `ai-sdlc`/);
});

test("the repository catalog resolves relative to the relay script", async () => {
  const catalog = JSON.parse(await readFile(new URL("../../spec/project-repositories.json", import.meta.url), "utf8"));
  assert.equal(catalog.repositories["cloud-agents-repo1-poc"].url, "https://github.com/Pawel-Lagan_ttpsc/cloud-agents-repo1-poc.git");
});

test("scope accepts all PR files outside workdir while reviewing only spec files", () => {
  const scope = resolveSpecificationScope(
    [
      { filename: "spec/0007-export/spec.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo2-poc/spec.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo2-poc/evidence.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo1-poc/spec.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo1-poc/plan.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo1-poc/tasks.md" },
      { filename: "spec/0007-export/task/cloud-agents-repo1-poc/evidence.md" },
      { filename: "README.md" },
      { filename: "src/example.ts" },
      { filename: "docs/implementation-notes.md" },
    ],
    catalog,
  );
  assert.deepEqual(scope, {
    change: "spec/0007-export",
    repositories: ["cloud-agents-repo1-poc", "cloud-agents-repo2-poc"],
    specificationFiles: [
      "spec/0007-export/spec.md",
      "spec/0007-export/task/cloud-agents-repo1-poc/spec.md",
      "spec/0007-export/task/cloud-agents-repo2-poc/spec.md",
    ],
  });
  assert.equal(resolveSpecificationScope([{ filename: "README.md" }], catalog), null);
  assert.deepEqual(
    resolveSpecificationScope(
      [{ filename: "spec/0007-export/spec.md" }, { filename: "README.md" }],
      catalog,
    ),
    {
      change: "spec/0007-export",
      repositories: [],
      specificationFiles: ["spec/0007-export/spec.md"],
    },
  );
  assert.throws(
    () => resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        { filename: "spec/0007-export/spec.md" },
      ],
      catalog,
    ),
    /exactly one parent/,
  );
  assert.throws(
    () => resolveSpecificationScope([{ filename: "spec/0007-export/spec.md", status: "removed" }], catalog),
    /removed or renamed artifact/,
  );
  assert.throws(
    () => resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        {
          filename: "docs/task-spec.md",
          previous_filename: "spec/0007-export/task/cloud-agents-repo1-poc/spec.md",
          status: "renamed",
        },
      ],
      catalog,
    ),
    /removed or renamed artifact/,
  );
  assert.throws(
    () => resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        { filename: "spec/0007-export/task/unknown-repo/spec.md" },
      ],
      catalog,
    ),
    /Unknown repository task/,
  );
  assert.deepEqual(
    resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        { filename: "spec/0007-export/task/cloud-agents-repo1-poc/evidence.md" },
      ],
      catalog,
    ),
    {
      change: "spec/0007-export",
      repositories: [],
      specificationFiles: ["spec/0007-export/spec.md"],
    },
  );
  assert.deepEqual(
    resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        { filename: "spec/0007-export/task/cloud-agents-repo1-poc/notes.md" },
      ],
      catalog,
    ),
    {
      change: "spec/0007-export",
      repositories: [],
      specificationFiles: ["spec/0007-export/spec.md"],
    },
  );
  assert.throws(
    () => resolveSpecificationScope(
      [
        { filename: "spec/0007-export/spec.md" },
        { filename: "workdir/cloud-agents-repo1-poc/src/app.ts" },
      ],
      catalog,
    ),
    /ignored workdir\//,
  );
});

test("prompt preserves summary plus inline file and line locations", () => {
  const prompt = buildReviewPrompt({
    pull: {
      number: 12,
      head: { sha: "reviewed-sha" },
    },
    review: {
      id: 44,
      body: "Please specify the error behavior.",
      state: "COMMENTED",
      commit_id: "reviewed-sha",
      submitted_at: "2026-12-01T10:00:00Z",
      user: { login: "reviewer" },
    },
    inlineComments: [
      {
        path: "spec/0007-export/task/cloud-agents-repo1-poc/spec.md",
        line: 42,
        side: "RIGHT",
        body: "Name the response code.",
        diff_hunk: "@@ -40,1 +42,1 @@",
        html_url: "https://example.test/review-comment/1",
      },
    ],
    scope: { change: "spec/0007-export", repositories: ["cloud-agents-repo1-poc"] },
  });
  assert.match(prompt, /SPECIFICATION FEEDBACK ONLY/);
  assert.match(prompt, /every selected repository task spec Draft with blank approval fields/);
  assert.match(prompt, /Please specify the error behavior/);
  assert.match(prompt, /spec\/0007-export\/task\/cloud-agents-repo1-poc\/spec\.md/);
  assert.match(prompt, /RIGHT:42/);
  assert.match(prompt, /Name the response code/);
});

test("approved body accepts spec while still forwarding inline comments", () => {
  const prompt = buildReviewPrompt({
    pull: { number: 12, head: { sha: "reviewed-sha" } },
    review: {
      id: 45,
      body: " APPROVED ",
      state: "COMMENTED",
      commit_id: "reviewed-sha",
      user: { login: "reviewer" },
    },
    inlineComments: [{ path: "spec/0007-export/spec.md", line: 3, body: "Clarify term." }],
    scope: { change: "spec/0007-export", repositories: ["cloud-agents-repo1-poc"] },
  });
  assert.match(prompt, /ACCEPT SPECIFICATION/);
  assert.match(prompt, /COMMENTED/);
  assert.match(prompt, /every selected task\/<repo-name>\/spec\.md to Status: Approved/);
  assert.match(prompt, /Only after all specs are Approved, use the enabled `agent` tool to invoke exactly one repository custom agent named `ai-sdlc`/);
  assert.match(prompt, /Do not stop after updating statuses or report delegation unavailable without attempting this invocation/);
  assert.match(prompt, /Clarify term/);
});

test("APPROVED review state accepts a non-approved summary", () => {
  const prompt = buildReviewPrompt({
    pull: { number: 12, head: { sha: "reviewed-sha" } },
    review: {
      id: 46,
      body: "Looks good to me.",
      state: "APPROVED",
      commit_id: "reviewed-sha",
      user: { login: "reviewer" },
    },
    inlineComments: [],
    scope: { change: "spec/0007-export", repositories: [] },
  });
  assert.match(prompt, /ACCEPT SPECIFICATION/);
  assert.match(prompt, /review state is APPROVED/);
});
