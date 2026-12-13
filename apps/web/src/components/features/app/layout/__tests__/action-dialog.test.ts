import { createElement, lazy } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vite-plus/test";
import { ActionDialog } from "../action-dialog";

it("renders an accessible trigger without requesting the form", () => {
  const load = vi.fn(async () => ({ default: () => null }));
  const Form = lazy(load);
  const props = {
    trigger: createElement("button", null, "Open"),
    children: () => createElement(Form),
  };
  const html = renderToStaticMarkup(createElement(ActionDialog, props));
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).toContain('aria-expanded="false"');
  expect(load).not.toHaveBeenCalled();
});
