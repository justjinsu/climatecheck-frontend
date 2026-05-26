import { useState } from "react";
import type { Holding, ScreeningCriteria, PortfolioScreenResponse } from "../types";
import { savePortfolio } from "../services/api";

interface Props {
  holdings: Holding[];
  criteria: ScreeningCriteria;
  results: PortfolioScreenResponse | null;
  onClose: () => void;
  onSaved: (id: string, name: string) => void;
}

export default function SavePortfolioModal({
  holdings,
  criteria,
  results,
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!name.trim()) {
      setError("Portfolio name is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const meta = await savePortfolio({
        name: name.trim(),
        description: description.trim() || undefined,
        holdings,
        criteria,
        results: results ?? undefined,
      });
      onSaved(meta.id, meta.name);
    } catch {
      setError("Failed to save portfolio. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="bg-navy-900 rounded-t-xl px-6 py-4" style={{ backgroundColor: "#001F5B" }}>
          <h2 className="text-white font-semibold text-lg">Save Portfolio</h2>
          <p className="text-blue-200 text-sm mt-0.5">
            {holdings.length} holding{holdings.length !== 1 ? "s" : ""}
            {results ? " · screening results included" : ""}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Portfolio Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. European Equity Climate Screen Q2 2026"
              maxLength={120}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes about this screening..."
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="px-5 py-2 text-sm font-medium text-white rounded-lg transition disabled:opacity-50"
            style={{ backgroundColor: saving ? "#6B7280" : "#001F5B" }}
          >
            {saving ? "Saving..." : "Save Portfolio"}
          </button>
        </div>
      </div>
    </div>
  );
}
