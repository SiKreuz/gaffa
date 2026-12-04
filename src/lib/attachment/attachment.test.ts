import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import {
  baseName,
  crewMaySee,
  fileProblem,
  fileTile,
  fileTypeLabel,
  guessAttachmentKind,
  kindTone,
  maxFileNameLength,
  maxFileSize,
  mimeTypeOf,
  opensInline,
} from "./attachment";

describe("guessAttachmentKind", () => {
  test.for([
    ["Vertrag_Kulturfabrik.pdf", "contract"],
    ["booking-AGREEMENT.pdf", "contract"],
    ["Contract signed.docx", "contract"],
    ["Rider 2026.pdf", "rider"],
    ["tech-sheet.pdf", "rider"],
    ["Stage Plot.png", "stagePlot"],
    ["stageplot_v3.jpg", "stagePlot"],
    ["Bühne.heic", "stagePlot"],
    ["buehne.pdf", "stagePlot"],
    ["Rechnung 42.pdf", "invoice"],
    ["invoice.xlsx", "invoice"],
    ["Beleg Sprit.jpg", "invoice"],
    ["quittung.png", "invoice"],
    ["receipt.pdf", "invoice"],
    ["Rider-Vertrag.pdf", "contract"],
    ["Flyer.png", "other"],
  ] as const)("guesses %s as %s", ([name, kind]) => {
    expect(guessAttachmentKind(name)).toBe(kind);
  });
});

describe("fileProblem", () => {
  test.for([
    ["Vertrag.pdf", "application/pdf"],
    ["Plot.PNG", "image/png"],
    ["Foto.jpeg", "image/jpeg"],
    ["Foto.heic", ""],
    ["Liste.xlsx", "application/octet-stream"],
    ["Notizen.txt", "text/plain"],
    ["Rider.odt", "application/vnd.oasis.opendocument.text"],
  ] as const)("accepts %s sent as %o", ([name, type]) => {
    expect(fileProblem({ name, type, size: 1 })).toBeUndefined();
  });

  test.for([
    ["Plot.svg", "image/svg+xml"],
    ["page.html", "text/html"],
    ["Rider.pdf.html", "application/pdf"],
    ["Vertrag.pdf", "text/html"],
    ["Makefile", "text/plain"],
    ["press.zip", "application/zip"],
  ] as const)("rejects %s sent as %o", ([name, type]) => {
    expect(fileProblem({ name, type, size: 1 })).toBe("fileTypeNotAllowed");
  });

  test.for([
    ["Pressekit.zip", "application/zip"],
    ["Pressekit.ZIP", "application/x-zip-compressed"],
    ["Pressekit.zip", ""],
  ] as const)("accepts %s sent as %o where zip files are allowed", ([name, type]) => {
    expect(fileProblem({ name, type, size: 1 }, { allowZip: true })).toBeUndefined();
  });

  test("accepts a file of exactly 25 MB", () => {
    expect(fileProblem({ name: "Rider.pdf", type: "", size: maxFileSize })).toBeUndefined();
  });

  test("rejects a file over 25 MB", () => {
    const size = maxFileSize + faker.number.int({ min: 1, max: 1000 });

    expect(fileProblem({ name: "Rider.pdf", type: "", size })).toBe("fileTooLarge");
  });

  test("rejects a file name over 200 characters", () => {
    const name = `${"ä".repeat(maxFileNameLength - 3)}.pdf`;

    expect(fileProblem({ name, type: "", size: 1 })).toBe("fileNameTooLong");
    expect(fileProblem({ name: name.slice(1), type: "", size: 1 })).toBeUndefined();
  });

  test("rejects an empty file", () => {
    expect(fileProblem({ name: "Rider.pdf", type: "", size: 0 })).toBe("fileRequired");
  });

  test("asks for a file when the form posts an empty file part", () => {
    const problem = fileProblem({ name: "", type: "application/octet-stream", size: 0 });

    expect(problem).toBe("fileRequired");
  });
});

describe("baseName", () => {
  test.for([
    ["Pressekit 2026.zip", "Pressekit 2026"],
    ["rider.v2.pdf", "rider.v2"],
    ["README", "README"],
    [".env", ".env"],
  ] as const)("names %s %s", ([name, base]) => {
    expect(baseName(name)).toBe(base);
  });
});

describe("mimeTypeOf", () => {
  test.for([
    ["Vertrag.PDF", "application/pdf"],
    ["Foto.jpg", "image/jpeg"],
    ["Foto.JPEG", "image/jpeg"],
    ["Plan.heic", "image/heic"],
    ["Notizen.txt", "text/plain"],
    ["Pressekit.zip", "application/zip"],
  ] as const)("serves %s as %s", ([name, type]) => {
    expect(mimeTypeOf(name)).toBe(type);
  });
});

describe("file tiles", () => {
  test.for([
    ["Vertrag.pdf", "PDF", "pdf"],
    ["Flyer.JPEG", "JPG", "image"],
    ["Plot.heic", "HEIC", "image"],
    ["Liste.xlsx", "XLSX", "document"],
    ["README", "", "document"],
  ] as const)("shows %s as %o on a %s tile", ([name, label, tile]) => {
    expect([fileTypeLabel(name), fileTile(name)]).toStrictEqual([label, tile]);
  });
});

describe("kindTone", () => {
  test.for([
    ["contract", "accent"],
    ["rider", "success"],
    ["stagePlot", "success"],
    ["invoice", "warning"],
    ["other", "neutral"],
  ] as const)("colours %s as %s", ([kind, tone]) => {
    expect(kindTone(kind)).toBe(tone);
  });
});

describe("opensInline", () => {
  test.for([
    ["application/pdf", true],
    ["image/png", true],
    ["image/jpeg", true],
    ["image/heic", false],
    ["image/svg+xml", false],
    ["text/html", false],
    ["text/plain", false],
    ["application/msword", false],
  ] as const)("opens %s inline: %s", ([mimeType, inline]) => {
    expect(opensInline(mimeType)).toBe(inline);
  });
});

describe("crewMaySee", () => {
  test.for([
    ["rider", true],
    ["stagePlot", true],
    ["other", true],
    ["contract", false],
    ["invoice", false],
  ] as const)("shows a %s to the crew: %s", ([kind, expected]) => {
    expect(crewMaySee({ kind })).toBe(expected);
  });
});
