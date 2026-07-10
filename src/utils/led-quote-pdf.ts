import html2canvas from "html2canvas";
import jsPDF from "jspdf";

function sanitizeFilenamePart(value: string) {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function exportLedQuoteElementToPdf({
  element,
  filename,
}: {
  element: HTMLElement;
  filename: string;
}) {
  const canvas = await html2canvas(element, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    windowWidth: Math.ceil(element.scrollWidth),
    windowHeight: Math.ceil(element.scrollHeight),
  });

  const imageData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    compress: true,
    format: "a4",
    orientation: "portrait",
    unit: "mm",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imageWidth = pageWidth;
  const imageHeight = (canvas.height * imageWidth) / canvas.width;

  let remainingHeight = imageHeight;
  let offsetY = 0;

  pdf.addImage(imageData, "PNG", 0, offsetY, imageWidth, imageHeight);
  remainingHeight -= pageHeight;

  while (remainingHeight > 0) {
    offsetY -= pageHeight;
    pdf.addPage();
    pdf.addImage(imageData, "PNG", 0, offsetY, imageWidth, imageHeight);
    remainingHeight -= pageHeight;
  }

  const safeFilename = sanitizeFilenamePart(filename) || "led-quote";
  pdf.save(`${safeFilename}.pdf`);
}
