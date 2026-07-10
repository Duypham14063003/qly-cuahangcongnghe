import html2canvas from "html2canvas";
import jsPDF from "jspdf";

let colorResolutionContext: CanvasRenderingContext2D | null = null;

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
  const preparedElement = prepareElementForPdfCapture(element);

  const canvas = await html2canvas(preparedElement, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    windowWidth: Math.ceil(preparedElement.scrollWidth),
    windowHeight: Math.ceil(preparedElement.scrollHeight),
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
  preparedElement.remove();
}

function prepareElementForPdfCapture(source: HTMLElement) {
  const wrapper = document.createElement("div");
  wrapper.style.left = "-100000px";
  wrapper.style.position = "fixed";
  wrapper.style.top = "0";
  wrapper.style.width = `${Math.ceil(source.scrollWidth)}px`;
  wrapper.style.zIndex = "-1";

  const clone = source.cloneNode(true) as HTMLElement;
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  sanitizeTreeForPdf(source, clone);
  return clone;
}

function sanitizeTreeForPdf(source: HTMLElement, clone: HTMLElement) {
  const sourceChildren = Array.from(source.children) as HTMLElement[];
  const cloneChildren = Array.from(clone.children) as HTMLElement[];

  applySafeComputedStyles(source, clone);

  sourceChildren.forEach((sourceChild, index) => {
    const cloneChild = cloneChildren[index];
    if (cloneChild) {
      sanitizeTreeForPdf(sourceChild, cloneChild);
    }
  });
}

function applySafeComputedStyles(source: HTMLElement, clone: HTMLElement) {
  const computed = window.getComputedStyle(source);

  clone.style.backgroundColor = normalizeCssColor(computed.backgroundColor);
  clone.style.backgroundImage = "none";
  clone.style.borderTopColor = normalizeCssColor(computed.borderTopColor);
  clone.style.borderRightColor = normalizeCssColor(computed.borderRightColor);
  clone.style.borderBottomColor = normalizeCssColor(computed.borderBottomColor);
  clone.style.borderLeftColor = normalizeCssColor(computed.borderLeftColor);
  clone.style.borderImage = "none";
  clone.style.color = normalizeCssColor(computed.color);
  clone.style.outlineColor = normalizeCssColor(computed.outlineColor);
  clone.style.textDecorationColor = normalizeCssColor(computed.textDecorationColor);
  clone.style.caretColor = normalizeCssColor(computed.caretColor);
  clone.style.fill = normalizeCssColor(computed.fill);
  clone.style.stroke = normalizeCssColor(computed.stroke);

  clone.style.boxShadow = "none";
  clone.style.textShadow = "none";
  clone.style.filter = "none";
  clone.style.backdropFilter = "none";
}

function normalizeCssColor(value: string) {
  if (!value || value === "none" || value === "currentcolor") {
    return value;
  }

  const context = getColorResolutionContext();
  if (!context) {
    return value;
  }

  const fallback = context.fillStyle;
  context.fillStyle = "#000000";
  context.fillStyle = value;
  const resolved = context.fillStyle || "#000000";
  context.fillStyle = fallback;
  return resolved;
}

function getColorResolutionContext() {
  if (colorResolutionContext) {
    return colorResolutionContext;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  colorResolutionContext = canvas.getContext("2d");
  return colorResolutionContext;
}
