const fs = require("fs");
const { PDFParse } = require("pdf-parse");

const MAX_EXTRACTED_TEXT_LENGTH = 15000;
const MIN_READABLE_TEXT_LENGTH = 40;

function createPdfError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Validates PDF magic bytes and extracts normalized readable text from a PDF file.
 * @param {string} filePath - Path to the uploaded PDF on disk.
 * @returns {Promise<string>} Cleaned, length-bounded text extracted from the PDF.
 */
async function extractTextFromPdf(filePath) {
  const buffer = await fs.promises.readFile(filePath);

  if (!buffer || buffer.length < 5) {
    throw createPdfError(400, "Uploaded PDF file is empty or corrupted.");
  }

  // Verify %PDF- magic header bytes to prevent MIME/extension spoofing
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    throw createPdfError(
      400,
      "Invalid PDF file format. Please upload a valid PDF document.",
    );
  }

  let parser = null;
  try {
    parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText({ first: 15 });
    const rawText = typeof parsed?.text === "string" ? parsed.text : "";

    const cleanedText = rawText
      .replace(/\u0000/g, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (cleanedText.length < MIN_READABLE_TEXT_LENGTH) {
      throw createPdfError(
        400,
        "Uploaded PDF does not contain readable text. Please upload a text-selectable PDF CV (not a scanned image).",
      );
    }

    return cleanedText.slice(0, MAX_EXTRACTED_TEXT_LENGTH);
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }
    throw createPdfError(
      400,
      "Unable to read text from the uploaded PDF. Ensure the PDF is not password-protected or corrupted.",
    );
  } finally {
    if (parser && typeof parser.destroy === "function") {
      try {
        await parser.destroy();
      } catch {
        // Ignore cleanup errors on malformed buffers
      }
    }
  }
}

module.exports = {
  extractTextFromPdf,
};
