import { execSync } from "node:child_process";

import { expect, test } from "@playwright/test";

import { loginFromAuthorizedComputer } from "./auth-helpers";

test("vender 2 boletos, cancelar 1: mensaje y comprobante", async ({ page }) => {
  test.slow();
  execSync("npx tsx scripts/dev-e2e-boarding.ts", { encoding: "utf8" });
  await page.goto("/login");
  await loginFromAuthorizedComputer(page, "admin.val@pasolanchas.test");
  await expect(page).toHaveURL(/\/admin/);
  await page.goto("/admin/taquilla");
  await page.getByLabel(/Cantidad/).selectOption("2");
  await page.getByRole("button", { name: "Confirmar venta en efectivo" }).click();
  await expect(page.getByLabel("Lugares ocupados")).toHaveText("2/5");
  const motivo = page.getByRole("textbox", { name: "Motivo obligatorio" });
  await motivo.last().fill("Error de captura");
  await page.getByRole("button", { name: "Cancelar abordaje" }).last().click();
  await expect(page.getByText("Abordaje cancelado y devolución registrada.")).toBeVisible();
  await expect(page.getByText("(Cancelado)")).toHaveCount(1);
  await expect(page.getByLabel("Lugares ocupados")).toHaveText("1/5");
});
