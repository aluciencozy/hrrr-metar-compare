export const FORECAST_MODELS = [
  { id: "best_match", label: "Best Match", provider: "Open-Meteo", scope: "Automatic local model selection" },
  { id: "ecmwf_ifs", label: "IFS HRES 9 km", provider: "ECMWF", scope: "Global" },
  { id: "ecmwf_ifs025", label: "IFS 0.25°", provider: "ECMWF", scope: "Global" },
  { id: "ecmwf_aifs025_single", label: "AIFS 0.25° Single", provider: "ECMWF", scope: "Global AI model" },
  { id: "cma_grapes_global", label: "GRAPES Global", provider: "CMA", scope: "Global" },
  { id: "bom_access_global", label: "ACCESS Global", provider: "BOM", scope: "Global" },
  { id: "ncep_gfs_seamless", label: "GFS Seamless", provider: "NOAA/NCEP", scope: "Global" },
  { id: "ncep_gfs_global", label: "GFS Global", provider: "NOAA/NCEP", scope: "Global 0.11°/0.25°" },
  { id: "ncep_hrrr_conus", label: "HRRR", provider: "NOAA/NCEP", scope: "U.S. CONUS" },
  { id: "ncep_nbm_conus", label: "NBM", provider: "NOAA/NCEP", scope: "U.S. CONUS" },
  { id: "ncep_nam_conus", label: "NAM", provider: "NOAA/NCEP", scope: "U.S. CONUS" },
  { id: "ncep_gfs_graphcast025", label: "GFS GraphCast", provider: "NOAA/NCEP", scope: "Global AI model" },
  { id: "ncep_aigfs025", label: "AIGFS 0.25°", provider: "NOAA/NCEP", scope: "Global AI model" },
  { id: "ncep_hgefs025_ensemble_mean", label: "HGEFS Ensemble Mean", provider: "NOAA/NCEP", scope: "Global" },
  { id: "jma_seamless", label: "JMA Seamless", provider: "JMA", scope: "Global/Japan" },
  { id: "jma_msm", label: "MSM", provider: "JMA", scope: "Japan" },
  { id: "jma_gsm", label: "GSM", provider: "JMA", scope: "Global" },
  { id: "kma_seamless", label: "KMA Seamless", provider: "KMA", scope: "Global/Korea" },
  { id: "kma_ldps", label: "LDPS", provider: "KMA", scope: "Korea" },
  { id: "kma_gdps", label: "GDPS", provider: "KMA", scope: "Global" },
  { id: "dwd_icon_seamless", label: "ICON Seamless", provider: "DWD", scope: "Global/Europe/Germany" },
  { id: "dwd_icon_global", label: "ICON Global", provider: "DWD", scope: "Global" },
  { id: "dwd_icon_eu", label: "ICON EU", provider: "DWD", scope: "Europe" },
  { id: "dwd_icon_d2", label: "ICON D2", provider: "DWD", scope: "Central Europe" },
  { id: "cmc_gem_seamless", label: "GEM Seamless", provider: "ECCC", scope: "Global/Canada" },
  { id: "cmc_gem_gdps", label: "GEM Global", provider: "ECCC", scope: "Global" },
  { id: "cmc_gem_rdps", label: "GEM Regional", provider: "ECCC", scope: "North America" },
  { id: "cmc_gem_hrdps", label: "GEM HRDPS Continental", provider: "ECCC", scope: "Canada/CONUS" },
  { id: "cmc_gem_hrdps_west", label: "GEM HRDPS West", provider: "ECCC", scope: "Western Canada" },
  { id: "meteofrance_seamless", label: "Météo-France Seamless", provider: "Météo-France", scope: "Global/Europe/France" },
  { id: "meteofrance_arpege_world", label: "ARPEGE World", provider: "Météo-France", scope: "Global" },
  { id: "meteofrance_arpege_europe", label: "ARPEGE Europe", provider: "Météo-France", scope: "Europe" },
  { id: "meteofrance_arome_france", label: "AROME France", provider: "Météo-France", scope: "France" },
  { id: "meteofrance_arome_france_hd", label: "AROME France HD", provider: "Météo-France", scope: "France" },
  { id: "italia_meteo_arpae_icon_2i", label: "ARPAE ICON 2I", provider: "ItaliaMeteo", scope: "Italy" },
  { id: "metno_seamless", label: "Nordic Seamless", provider: "MET Norway", scope: "Nordic region with ECMWF" },
  { id: "metno_nordic", label: "Nordic", provider: "MET Norway", scope: "Nordic region" },
  { id: "knmi_seamless", label: "KNMI Seamless", provider: "KNMI", scope: "Europe with ECMWF" },
  { id: "knmi_harmonie_arome_europe", label: "HARMONIE AROME Europe", provider: "KNMI", scope: "Europe" },
  { id: "knmi_harmonie_arome_netherlands", label: "HARMONIE AROME Netherlands", provider: "KNMI", scope: "Netherlands" },
  { id: "dmi_seamless", label: "DMI Seamless", provider: "DMI", scope: "Europe with ECMWF" },
  { id: "dmi_harmonie_arome_europe", label: "HARMONIE AROME Europe", provider: "DMI", scope: "Europe" },
  { id: "ukmo_seamless", label: "UK Met Office Seamless", provider: "UKMO", scope: "Global/United Kingdom" },
  { id: "ukmo_global_deterministic_10km", label: "Global 10 km", provider: "UKMO", scope: "Global" },
  { id: "ukmo_uk_deterministic_2km", label: "UK 2 km", provider: "UKMO", scope: "United Kingdom" },
  { id: "meteoswiss_icon_seamless", label: "ICON Seamless", provider: "MeteoSwiss", scope: "Switzerland" },
  { id: "meteoswiss_icon_ch1", label: "ICON CH1", provider: "MeteoSwiss", scope: "Switzerland" },
  { id: "meteoswiss_icon_ch2", label: "ICON CH2", provider: "MeteoSwiss", scope: "Switzerland" },
  { id: "geosphere_seamless", label: "GeoSphere Seamless", provider: "GeoSphere", scope: "Austria with ECMWF" },
  { id: "geosphere_arome_austria", label: "AROME Austria", provider: "GeoSphere", scope: "Austria" },
] as const;

export type ForecastModelId = (typeof FORECAST_MODELS)[number]["id"];

export const FORECAST_MODEL_IDS = FORECAST_MODELS.map((model) => model.id);

export function isForecastModelId(value: string): value is ForecastModelId {
  return FORECAST_MODEL_IDS.some((model) => model === value);
}

export function modelLabel(model: ForecastModelId) {
  const match = FORECAST_MODELS.find((candidate) => candidate.id === model);
  return match ? `${match.provider} ${match.label}` : model;
}

export const US_RECOMMENDED_MODELS: ForecastModelId[] = [
  "ncep_hrrr_conus",
  "ncep_gfs_global",
  "ncep_nam_conus",
  "ecmwf_ifs",
];

export const GLOBAL_RECOMMENDED_MODELS: ForecastModelId[] = [
  "ecmwf_ifs",
  "ncep_gfs_global",
  "dwd_icon_global",
  "cmc_gem_gdps",
];

export function recommendedModels(stationId: string): ForecastModelId[] {
  return /^K[A-Z]{3}$/.test(stationId.trim().toUpperCase())
    ? US_RECOMMENDED_MODELS
    : GLOBAL_RECOMMENDED_MODELS;
}
