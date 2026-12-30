import { describe, expect, it } from "vitest";
import { recordText } from "./record-text";

describe("recordText", () => {
  it("reads a seed designation", () => {
    expect(
      recordText("Seed designation — 2060 OÜ seated as Information Technology — EMEA (1/3)"),
    ).toEqual({
      title: "2060 OÜ takes a seat",
      detail:
        "Information Technology, EMEA. Designated by the steward, 1 of at most 3 such seats.",
    });
  });

  it("reads an accepted ballot and its seating", () => {
    expect(
      recordText("Admission ballot result — Example Org accepted (8/12, threshold 8)"),
    ).toEqual({
      title: "Example Org is accepted",
      detail: "8 of 12 members voted in favour. 8 needed.",
    });
    expect(recordText("Example Org seated — Energy — APAC")).toEqual({
      title: "Example Org takes a seat",
      detail: "Energy, APAC.",
    });
  });

  it("keeps a refused candidate anonymous", () => {
    expect(
      recordText(
        "Admission ballot closed — Energy — APAC: candidate not admitted (3/12 accept, threshold 8)",
      ),
    ).toEqual({
      title: "Candidate not admitted",
      detail: "Energy, APAC. 3 of 12 members voted in favour. 8 needed.",
    });
  });

  it("leaves other entries readable", () => {
    expect(recordText("Example Org departed — term not renewed (Energy — APAC)")).toEqual({
      title: "Example Org departed, term not renewed (Energy, APAC)",
    });
    expect(recordText("Example Org reinstated (Observer)")).toEqual({
      title: "Example Org reinstated (Observer)",
    });
  });
});
