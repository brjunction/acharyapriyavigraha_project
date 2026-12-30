"use client";
import { uploadPicture } from "./upload-picture";
/** Word (.docx) → editor blocks, in the browser. Headings, bold, italics, lists, links and tables stay; pictures are uploaded and stay in their places. */
export async function docxToBlocks(f: File): Promise<any[]> {
  // @ts-expect-error browser build has no types
  const mammoth = (await import("mammoth/mammoth.browser.min.js")).default;
  const image = mammoth.images.imgElement(async (im: any) => {
    try { const bin = atob(await im.read("base64")); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return { src: (await uploadPicture(new File([u8], `${f.name.replace(/\.docx$/i, "")}.${(im.contentType || "image/png").split("/")[1]}`, { type: im.contentType || "image/png" }))).url }; }
    catch { return { src: "" }; }
  });
  let html: string;
  try { html = (await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, { convertImage: image, styleMap: ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => h3:fresh", "p[style-name='Quote'] => blockquote:fresh", "p[style-name='Intense Quote'] => blockquote:fresh", "u => u"] })).value; }
  catch { throw new Error("This file could not be read. Please save it in Word as .docx and try again."); }
  if (!html.trim()) throw new Error("The Word file looks empty.");
  const { BlockNoteEditor } = await import("@blocknote/core");
  // a picture inside a line of text gets a line of its own
  return BlockNoteEditor.create().tryParseHTMLToBlocks(html.replace(/<img[^>]*src=""[^>]*>/g, "").replace(/<p>\s*(<img[^>]*>)\s*<\/p>/g, "$1"));
}
/** Word, or plain text / Markdown. */
export async function fileToBlocks(f: File): Promise<any[]> {
  if (/\.docx$/i.test(f.name)) return docxToBlocks(f);
  if (/\.doc$/i.test(f.name)) throw new Error("This is an old Word file (.doc). Open it in Word, choose Save as, .docx, and bring that in.");
  if (!/\.(txt|md|markdown)$/i.test(f.name)) throw new Error("Please choose a Word (.docx), text or Markdown file.");
  const { BlockNoteEditor } = await import("@blocknote/core"); return BlockNoteEditor.create().tryParseMarkdownToBlocks(await f.text());
}
