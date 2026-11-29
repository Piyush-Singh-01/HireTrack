import React, { useMemo } from "react";
import { buildOfferLetterPreviewHtml } from "../../utils/offerLetterPreview";

/**
 * Renders a live, brand-neutral scaled A4 preview of any offer letter template
 * (or embedded PDF viewer when selectedTemplate === "custom_pdf").
 */
const OfferLetterPreviewFrame = ({
  data = {},
  scale = 0.14,
  className = "",
  title = "Offer Letter Preview",
}) => {
  const html = useMemo(() => buildOfferLetterPreviewHtml(data), [data]);

  if (data.selectedTemplate === "custom_pdf" && data.customPdf) {
    return (
      <iframe
        src={data.customPdf}
        title={title}
        className={`w-full h-full border-0 bg-white ${className}`}
      />
    );
  }

  const widthPx = Math.round(794 * scale);
  const heightPx = Math.round(1123 * scale);

  return (
    <div
      className={`relative overflow-hidden bg-white select-none ${className}`}
      style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
    >
      <iframe
        title={title}
        srcDoc={html}
        sandbox="allow-same-origin"
        className="border-0 pointer-events-none origin-top-left bg-white"
        style={{
          width: "794px",
          height: "1123px",
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
};

export default OfferLetterPreviewFrame;
