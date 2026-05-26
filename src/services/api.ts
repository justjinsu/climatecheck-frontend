import axios from "axios";
import type {
  Holding,
  ScreeningCriteria,
  PortfolioScreenResponse,
  GreenBond,
  ISINLookupResult,
  PortfolioMeta,
  PortfolioDetail,
  TickerInfo,
} from "../types";

const api = axios.create({ baseURL: "http://localhost:8000" });

export async function screenPortfolio(
  holdings: Holding[],
  criteria: ScreeningCriteria,
  portfolioValueUsd?: number
): Promise<PortfolioScreenResponse> {
  const { data } = await api.post("/api/screen/equity", {
    holdings,
    criteria,
    portfolio_value_usd: portfolioValueUsd ?? null,
  });
  return data;
}

export async function searchTickers(q: string): Promise<TickerInfo[]> {
  const { data } = await api.get("/api/tickers/search", { params: { q } });
  return data;
}

export async function allTickers(): Promise<TickerInfo[]> {
  const { data } = await api.get("/api/tickers/all");
  return data;
}

export async function fetchBonds(params: {
  issuer_type?: string;
  country?: string;
  min_amount_usd?: number;
  use_of_proceeds?: string;
  verified_only?: boolean;
}): Promise<GreenBond[]> {
  const { data } = await api.get("/api/bonds/", { params });
  return data;
}

export async function lookupISINs(isins: string[]): Promise<ISINLookupResult[]> {
  const { data } = await api.post("/api/isin/lookup", { isins });
  return data;
}

// ── Portfolio CRUD ────────────────────────────────────────────────────────────

export async function savePortfolio(payload: {
  name: string;
  description?: string;
  holdings: Holding[];
  criteria?: ScreeningCriteria;
  results?: PortfolioScreenResponse;
}): Promise<PortfolioMeta> {
  const { data } = await api.post("/api/portfolios/", payload);
  return data;
}

export async function listPortfolios(): Promise<PortfolioMeta[]> {
  const { data } = await api.get("/api/portfolios/");
  return data;
}

export async function getPortfolio(id: string): Promise<PortfolioDetail> {
  const { data } = await api.get(`/api/portfolios/${id}`);
  return data;
}

export async function deletePortfolio(id: string): Promise<void> {
  await api.delete(`/api/portfolios/${id}`);
}

export async function updatePortfolioResults(
  id: string,
  results: PortfolioScreenResponse
): Promise<void> {
  await api.patch(`/api/portfolios/${id}/results`, results);
}

// ── Exports ───────────────────────────────────────────────────────────────────

export async function exportPDF(
  portfolioName: string,
  results: PortfolioScreenResponse
): Promise<Blob> {
  const { data } = await api.post(
    "/api/export/pdf",
    { portfolio_name: portfolioName, results },
    { responseType: "blob" }
  );
  return data;
}

export async function exportExcel(
  portfolioName: string,
  results: PortfolioScreenResponse
): Promise<Blob> {
  const { data } = await api.post(
    "/api/export/excel",
    { portfolio_name: portfolioName, results },
    { responseType: "blob" }
  );
  return data;
}
