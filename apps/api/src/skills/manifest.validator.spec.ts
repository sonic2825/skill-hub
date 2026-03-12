import { BadRequestException } from "@nestjs/common";
import { validateManifest } from "./manifest.validator";

describe("validateManifest", () => {
  it("accepts a valid manifest", () => {
    expect(
      validateManifest({
        name: "postgres-backup",
        version: "1.0.0",
        tags: ["database"],
      }),
    ).toMatchObject({ name: "postgres-backup", version: "1.0.0" });
  });

  it("rejects invalid semver", () => {
    expect(() => validateManifest({ name: "test", version: "latest" })).toThrow(BadRequestException);
  });
});
