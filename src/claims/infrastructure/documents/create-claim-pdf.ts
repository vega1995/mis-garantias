export async function createClaimPdf(
  date: string,
  fields: readonly (readonly [string, string])[],
  receipt?: { fileName: string; fileUri: string },
) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib/cjs/index.js');
  const document = await PDFDocument.create();
  const page = document.addPage([595, 842]);
  const font = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const supported = new Set(font.getCharacterSet());
  const clean = (text: string) => Array.from(text, (c) => supported.has(c.codePointAt(0) ?? 0) ? c : ' ').join('');
  page.drawText('Solicitud de garantía', { x: 48, y: 778, size: 23, font: bold });
  page.drawText(clean(date), { x: 460, y: 780, size: 11, font });
  page.drawLine({ start: { x: 48, y: 762 }, end: { x: 547, y: 762 }, thickness: 1.5 });
  let y = 735;
  for (const [label, value] of fields) {
    page.drawText(clean(label), { x: 48, y, size: 11, font: bold, color: rgb(0.36, 0.34, 0.31) });
    page.drawText(clean(value), { x: 165, y, size: 11, font, maxWidth: 382, lineHeight: 14 });
    y -= Math.max(25, Math.ceil(font.widthOfTextAtSize(clean(value), 11) / 370) * 14 + 6);
  }
  if (receipt) {
    page.drawText(clean(`Anexo: ${receipt.fileName}`), { x: 48, y: y - 8, size: 11, font });
    const uri = receipt.fileUri;
    if (/^data:image\/(png|jpeg);base64,/.test(uri)) {
      const picture = uri.startsWith('data:image/png') ? await document.embedPng(uri) : await document.embedJpg(uri);
      const image = picture.scaleToFit(380, Math.max(40, y - 82));
      page.drawImage(picture, { x: 48, y: y - 24 - image.height, ...image });
    }
  }
  return document.save();
}
