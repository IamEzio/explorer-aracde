import { describe, it, expect, beforeEach } from "vitest";
import { openResume, closeResume, isResumeOpen } from "../src/ui/resume-modal";

describe("resume modal", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    closeResume();
  });

  it("starts closed", () => {
    expect(isResumeOpen()).toBe(false);
  });

  it("openResume creates a dialog in the DOM", () => {
    openResume();
    expect(isResumeOpen()).toBe(true);
    expect(document.querySelector('[role="dialog"][aria-label="Resume"]')).toBeTruthy();
  });

  it("renders the resume name", () => {
    openResume();
    const text = document.body.textContent ?? "";
    expect(text).toContain("Anshuman");
  });

  it("renders a Download PDF link", () => {
    openResume();
    const link = document.querySelector('a[download]') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    expect(link.href).toContain("resume.pdf");
  });

  it("closeResume removes the dialog", () => {
    openResume();
    closeResume();
    expect(isResumeOpen()).toBe(false);
    expect(document.querySelector('[role="dialog"][aria-label="Resume"]')).toBeNull();
  });

  it("Escape closes the modal", () => {
    openResume();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(isResumeOpen()).toBe(false);
  });
});
