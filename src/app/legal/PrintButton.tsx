"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="border border-black bg-white px-3 py-1.5 text-[13px] text-black hover:bg-[#f3f3f3]">
      Print or save as PDF
    </button>
  );
}
