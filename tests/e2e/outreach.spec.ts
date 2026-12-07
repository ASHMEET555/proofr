import { expect, test } from "@playwright/test";

test("sample profile through simulated send and data quality", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Find Indian startup founders/i })).toBeVisible();
  await page.goto("/dashboard");
  await page.screenshot({ path: "docs/assets/dashboard.png", fullPage: true });

  await page.goto("/profile");
  await page.getByTestId("load-sample").click();
  await expect(page.getByText("Loaded fictional Ananya Rao sample.").first()).toBeVisible();
  await page.getByTestId("profile-save").click();
  await expect(page.getByText("Profile saved.").first()).toBeVisible();

  // Profile fact CRUD via real API + UI persistence
  const created = await request.post("/api/profile/facts", { data: { kind: "project", text: "E2E manual fact persistence" } });
  expect(created.status()).toBe(201);
  const createdBody = (await created.json()) as { fact: { id: string } };
  const bad = await request.post("/api/profile/facts", { data: { kind: "nope", text: "x" } });
  expect(bad.status()).toBe(400);
  const empty = await request.post("/api/profile/facts", { data: { kind: "project", text: "  " } });
  expect(empty.status()).toBe(400);
  const missing = await request.patch("/api/profile/facts/does-not-exist", { data: { text: "x" } });
  expect(missing.status()).toBe(404);
  const factEdited = await request.patch(`/api/profile/facts/${createdBody.fact.id}`, { data: { kind: "project", text: "E2E manual fact edited" } });
  expect(factEdited.status()).toBe(200);
  await page.reload();
  await expect(page.getByText("E2E manual fact edited")).toBeVisible();
  const del = await request.delete(`/api/profile/facts/${createdBody.fact.id}`);
  expect(del.status()).toBe(200);
  await page.reload();
  await expect(page.getByText("E2E manual fact edited")).toHaveCount(0);
  // Re-add so later matching still has rich profile
  await request.post("/api/profile/facts", { data: { kind: "project", text: "E2E manual fact persistence" } });
  await page.reload();
  await page.screenshot({ path: "docs/assets/profile.png", fullPage: true });

  await page.goto("/discover");
  const list = page.getByTestId("discover-list");
  await expect(list).toBeVisible();
  await expect(list.getByTestId("founder-link").first()).toBeVisible();
  // industry filter is backed by query logic
  await page.goto("/discover?industry=developer-tools");
  await expect(page.getByTestId("discover-list")).toBeVisible();
  await page.goto("/discover");
  await page.screenshot({ path: "docs/assets/discover.png", fullPage: true });
  await list.getByTestId("founder-link").first().click();
  await expect(page.getByText("Evidence").first()).toBeVisible();
  await page.screenshot({ path: "docs/assets/founder.png", fullPage: true });
  await page.getByTestId("draft-email").click();
  await expect(page.getByTestId("email-body")).toBeVisible();

  const edited = "E2E persistence check. Fictional Ananya Rao only.";
  await page.getByTestId("email-body").fill(edited);
  await page.getByTestId("outreach-notes").fill("E2E notes persist.");
  await page.getByTestId("outreach-follow-up").fill("2026-12-20");
  await page.getByTestId("email-save").click();
  await expect(page.getByText("Draft saved.").first()).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("email-body")).toHaveValue(edited);
  await expect(page.getByTestId("outreach-notes")).toHaveValue("E2E notes persist.");
  await expect(page.getByTestId("outreach-follow-up")).toHaveValue("2026-12-20");
  await page.screenshot({ path: "docs/assets/email-editor.png", fullPage: true });

  await page.getByTestId("mark-ready").click();
  await expect(page.getByText("Marked ready for review.").first()).toBeVisible();
  await page.getByTestId("approve-draft").click();
  await expect(page.getByText("Approved for test send").first()).toBeVisible();

  const url = page.url();
  const id = url.split("/outreach/")[1]?.split("?")[0];
  const blocked = await request.post(`/api/outreach/${id}/send`, {
    data: { requestedTo: "founder@postman.com" },
  });
  expect(blocked.status()).toBe(403);
  await expect(page.getByTestId("outreach-status")).toContainText("Approved");

  await page.getByTestId("send-simulate").click();
  await expect(page.getByText("Simulation successful. No email was delivered.").first()).toBeVisible();
  await expect(page.getByTestId("outreach-status")).toContainText("Simulated test sent");

  const patched = await request.patch(`/api/outreach/${id}`, {
    data: { status: "test_sent" },
  });
  expect(patched.status()).toBe(400);

  await page.goto("/outreach");
  await expect(page.getByText("Open editor").first()).toBeVisible();
  await expect(page.getByTestId("outreach-notes").first()).toHaveValue("E2E notes persist.");
  await page.screenshot({ path: "docs/assets/outreach.png", fullPage: true });

  await page.goto("/data-quality");
  await expect(page.getByText("Startup sample credibility")).toBeVisible();
  await expect(page.getByText("Startups")).toBeVisible();
  await expect(page.getByText("30").first()).toBeVisible();
  await page.screenshot({ path: "docs/assets/data-quality.png", fullPage: true });
});
