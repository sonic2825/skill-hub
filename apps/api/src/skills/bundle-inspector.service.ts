import { BadRequestException, Injectable } from "@nestjs/common";
import JSZip from "jszip";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { validateManifest } from "./manifest.validator";

@Injectable()
export class BundleInspectorService {
  async inspect(buffer: Buffer) {
    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(buffer, { checkCRC32: true });
    } catch {
      throw new BadRequestException("Invalid zip bundle");
    }

    const files = Object.values(zip.files);
    const invalidEntry = files.find((entry) => this.isSuspiciousPath(entry.name) || entry.unixPermissions === 0o120000);
    if (invalidEntry) {
      throw new BadRequestException("Bundle contains unsafe archive paths");
    }

    const manifestFile = files.find((entry) => !entry.dir && entry.name === "manifest.json");
    const skillFile = files.find((entry) => !entry.dir && entry.name === "SKILL.md");

    if (!manifestFile || !skillFile) {
      throw new BadRequestException("Bundle must include manifest.json and SKILL.md at root");
    }

    const manifestRaw = await manifestFile.async("string");
    const skillMdRaw = await skillFile.async("string");

    let manifestJson: unknown;
    try {
      manifestJson = JSON.parse(manifestRaw);
    } catch {
      throw new BadRequestException("manifest.json must be valid JSON");
    }

    const manifest = validateManifest(manifestJson);
    const html = await marked.parse(skillMdRaw);
    const renderedHtml = sanitizeHtml(html);

    return {
      manifest,
      manifestJson,
      skillMdRaw,
      renderedHtml,
    };
  }

  private isSuspiciousPath(fileName: string) {
    return fileName.includes("..") || fileName.startsWith("/") || fileName.includes("\\");
  }
}
