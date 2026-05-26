export type AssetClass = "equity" | "bond" | "fund" | "pe";

export interface Holding {
  ticker: string;
  weight: number;
  asset_class: AssetClass;
}

export interface ScreeningCriteria {
  exclude_fossil_fuels: boolean;
  min_climate_score: number | null;
  max_carbon_intensity: number | null;
  require_paris_aligned: boolean;
}

export interface HoldingResult {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
  weight: number;
  asset_class: string;
  climate_score: number;
  carbon_intensity: number;
  carbon_intensity_source: string;
  fossil_fuel_flag: boolean;
  paris_alignment: "aligned" | "transitioning" | "misaligned" | "unknown";
  excluded: boolean;
  exclusion_reason: string | null;
  market_cap: number | null;
  total_revenue_usd: number | null;
  country: string | null;
  climate_label: "Climate Leader" | "Improving" | "Needs Improvement" | "High Climate Risk";
  consumer_reason: string;
  alternatives: string[];
}

export interface BenchmarkRef {
  label: string;
  waci_tco2e_per_usd_million: number;
  fossil_fuel_weight_pct: number;
  source: string;
}

export interface PortfolioSummary {
  waci: number;
  avg_climate_score: number;
  fossil_fuel_weight: number;
  clean_energy_weight: number;
  paris_aligned_weight: number;
  total_holdings: number;
  excluded_holdings: number;
  unknown_ticker_count: number;
  unknown_ticker_weight: number;
  data_coverage_pct: number;
  benchmarks: BenchmarkRef[];
  sfdr_pai_1_ghg_intensity: number;
  sfdr_pai_4_fossil_fuel_pct: number;
  sfdr_pai_7_non_renewable_pct: number;
  portfolio_grade: "A" | "B" | "C" | "D" | "F";
  green_count: number;
  mixed_count: number;
  risk_count: number;
  implied_temperature_rise: number;
  itr_label: string;
  financed_emissions_per_1m_usd: number;
  financed_emissions_absolute_tco2e: number | null;
  pcaf_data_quality_score: number;
  equivalences: PortfolioEquivalences | null;
}

export interface TickerInfo {
  ticker: string;
  name: string;
  sector: string;
  industry: string;
}

export interface PortfolioEquivalences {
  cars_driven_year: number;
  transatlantic_flights: number;
  trees_needed_to_offset: number;
  us_households_equivalent: number;
}

export interface PortfolioScreenResponse {
  holdings: HoldingResult[];
  summary: PortfolioSummary;
  methodology_version: string;
  data_vintage: string;
}

export interface GreenBond {
  id: string;
  issuer: string;
  issuer_type: string;
  country: string;
  amount_usd_millions: number;
  currency: string;
  issue_date: string;
  maturity_date: string | null;
  coupon_pct: number | null;
  use_of_proceeds: string[];
  verified: boolean;
  verifier: string | null;
  framework: string | null;
  source: string;
}

export interface ISINLookupResult {
  isin: string;
  ticker: string | null;
  name: string | null;
  error: string | null;
}

export interface PortfolioMeta {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  last_screened_at: string | null;
  holding_count: number;
}

export interface PortfolioDetail extends PortfolioMeta {
  holdings: Holding[];
  criteria: ScreeningCriteria | null;
  last_results: PortfolioScreenResponse | null;
}
