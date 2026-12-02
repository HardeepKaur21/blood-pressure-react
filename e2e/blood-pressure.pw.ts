import { test, expect } from "@playwright/test";

for (const hasOldCookie of [false, true]) {
  test(`QA displays the chart ${hasOldCookie ? "with a stale stable cookie" : "with no assignment cookie"}`, async ({
    page,
    baseURL,
  }) => {
    if (hasOldCookie) {
      if (!baseURL) throw new Error("Set the Playwright base URL");
      await page.context().addCookies([
        { name: "canary_group", value: "stable", url: baseURL },
      ]);
    }

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-canary-group"]).toBeUndefined();
    await page.getByLabel("Systolic").fill("110");
    await page.getByLabel("Diastolic").fill("70");
    await page.getByRole("button", { name: "Submit" }).click();

    const chart = page.getByRole("img", { name: "Blood pressure classification chart" });
    await expect(chart).toBeVisible();
    await expect.poll(() => chart.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.getByRole("img", { name: "Reading 110 over 70" })).toBeVisible();
  });
}

test("User can calculate ideal blood pressure", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Systolic").fill("110");
  await page.getByLabel("Diastolic").fill("70");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Ideal Blood Pressure")).toBeVisible();
});

test("User can calculate high blood pressure", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Systolic").fill("145");
  await page.getByLabel("Diastolic").fill("75");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("High Blood Pressure")).toBeVisible();
});

test("User can calculate low blood pressure", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Systolic").fill("80");
  await page.getByLabel("Diastolic").fill("40");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Low Blood Pressure")).toBeVisible();
});

test("User can input invalid inputs", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Systolic").fill("200");
  await page.getByLabel("Diastolic").fill("80");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Invalid Input")).toBeVisible();
});

test("User can correct invalid inputs", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Systolic").fill("200");
  await page.getByLabel("Diastolic").fill("80");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Invalid Input")).toBeVisible();

  await page.getByLabel("Systolic").fill("110");
  await page.getByLabel("Diastolic").fill("70");

  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Ideal Blood Pressure")).toBeVisible();
});
