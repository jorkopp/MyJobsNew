// Gets the text out of PDF, Word and text files.
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

async function readResume(buffer, contentType) {
  if (contentType === "application/pdf") {
    const { extractText } = await import("unpdf");
    const { text } = await extractText(new Uint8Array(buffer), { mergePages: true });
    return text.trim();
  }
  if (contentType === DOCX) {
    const { value } = await require("mammoth").extractRawText({ buffer });
    return value.replace(/\n{3,}/g, "\n\n").trim();
  }
  return buffer.toString("utf8").trim();
}

module.exports = { readResume, DOCX };
