import { expect, test } from "@playwright/test";

test("opens the dashboard and tools", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /打开工具/ })).toBeVisible();

  await page.getByRole("link", { name: /打开工具/ }).click();
  await expect(page.getByText("JSON 格式化")).toBeVisible();
});

test("blocks admin API without login", async ({ request }) => {
  const response = await request.get("/api/admin/me");
  expect(response.status()).toBe(401);
});
