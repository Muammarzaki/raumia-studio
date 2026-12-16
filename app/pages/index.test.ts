import { expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import IndexPage from "./index.vue";

test("the home page provides a project starting point", async () => {
	const screen = await render(IndexPage);

	await expect
		.element(screen.getByRole("heading", { name: "Raumia Studio" }))
		.toBeVisible();
});
