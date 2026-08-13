import {formatFileSizeDisplay} from "./utils";

describe("formatFileSizeDisplay", () => {
  it("returns KB for values under 1024", () => {
    expect(formatFileSizeDisplay(0)).toBe("0 KB");
    expect(formatFileSizeDisplay(1)).toBe("1 KB");
    expect(formatFileSizeDisplay(512)).toBe("512 KB");
    expect(formatFileSizeDisplay(1023)).toBe("1023 KB");
  });

  it("returns MB for values 1024 and above", () => {
    expect(formatFileSizeDisplay(1024)).toBe("1 MB");
    expect(formatFileSizeDisplay(1536)).toBe("1.5 MB");
    expect(formatFileSizeDisplay(2048)).toBe("2 MB");
    expect(formatFileSizeDisplay(10240)).toBe("10 MB");
  });
});
