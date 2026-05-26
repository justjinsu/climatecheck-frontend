import { useState } from "react";
import type { PortfolioScreenResponse } from "../types";
import { exportPDF, exportExcel } from "../services/api";

interface Props {
  portfolioName: string;
  results: PortfolioScreenResponse;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportButtons({ portfolioName, results }: Props) {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [xlsxLoading, setXlsxLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safeName = portfolioName.replace(/\s+/g, "_").slice(0, 40);

  async function handlePDF() {
    setPdfLoading(true);
    setError(null);
    try {
      const blob = await exportPDF(portfolioName, results);
      downloadBlob(blob, `${safeName}_climate_report.pdf`);
    } catch {
      setError("PDF export failed. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  }

  async function handleExcel() {
    setXlsxLoading(true);
    setError(null);
    try {
      const blob = await exportExcel(portfolioName, results);
      downloadBlob(blob, `${safeName}_climate_report.xlsx`);
    } catch {
      setError("Excel export failed. Please try again.");
    } finally {
      setXlsxLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={handlePDF}
          disabled={pdfLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition disabled:opacity-60"
          style={{ backgroundColor: "#991B1B" }}
          title="Download institutional PDF report"
        >
          {pdfLoading ? (
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          )}
          Export PDF
        </button>

        <button
          onClick={handleExcel}
          disabled={xlsxLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition disabled:opacity-60"
          style={{ backgroundColor: "#166534" }}
          title="Download Excel workbook"
        >
          {xlsxLoading ? (
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          )}
          Export Excel
        </button>
      </div>

      {error && (
        <p className="text-red-600 text-xs bg-red-50 border border-red-100 rounded px-2 py-1">
          {error}
        </p>
      )}
    </div>
  );
}
