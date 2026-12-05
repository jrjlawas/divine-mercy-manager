const PSGC_BASE_URL = "https://cdn.jsdelivr.net/gh/Tenasia/ph-psgc@2026-Q2/psgc";

export interface PSGCOption {
  code: string;
  name: string;
}

export interface PSGCCity extends PSGCOption {
  type: "city" | "municipality";
  barangays: [string, string][];
}

interface PSGCRegion {
  code: string;
  name: string;
  provinces: PSGCOption[];
  independent: (PSGCOption & { type: string })[];
}

interface PSGCIndex {
  regions: PSGCRegion[];
}

interface PSGCArea {
  code: string;
  name: string;
  kind: "province" | "independent_city";
  cities: PSGCCity[];
}

export interface PSGCProvince extends PSGCOption {
  regionName: string;
  kind: "province" | "independent_city";
}

async function fetchPSGC<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Unable to load PSGC data: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// Get all provinces and independent cities
export async function getProvinces(): Promise<PSGCProvince[]> {
  const data = await fetchPSGC<PSGCIndex>(`${PSGC_BASE_URL}/index.json`);

  const provinces: PSGCProvince[] = [];

  data.regions.forEach((region) => {
    region.provinces.forEach((province) => {
      provinces.push({
        ...province,
        regionName: region.name,
        kind: "province",
      });
    });

    // Include independent cities as standalone areas
    region.independent.forEach((city) => {
      provinces.push({
        code: city.code,
        name: city.name,
        regionName: region.name,
        kind: "independent_city",
      });
    });
  });

  return provinces.sort((a, b) => a.name.localeCompare(b.name));
}

// Get cities and municipalities of a province/area
export async function getCities(areaCode: string): Promise<PSGCCity[]> {
  const data = await fetchPSGC<PSGCArea>(`${PSGC_BASE_URL}/areas/${areaCode}.json`);

  return data.cities;
}

// Get barangays of a city/municipality
export async function getBarangays(areaCode: string, cityCode: string): Promise<PSGCOption[]> {
  const cities = await getCities(areaCode);

  const selectedCity = cities.find((city) => city.code === cityCode);

  if (!selectedCity) {
    return [];
  }

  return selectedCity.barangays.map(([code, name]) => ({
    code,
    name,
  }));
}
