/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

// The slider is logarithmic: tolerance from 0.00001° to 0.05°.
const MIN_TOLERANCE_LOG = -5;
const MAX_TOLERANCE_LOG = Math.log10(0.05);
const DEFAULT_TOLERANCE = 0.005;
const METERS_PER_DEGREE_LAT = 111320;

const state = {
  map: null,
  city: null, // { name, geometry }
  simplified: null,
  cityRequestId: 0,
  simplifyRequestId: 0,
  debounceTimer: null,
};

const citySelect = document.querySelector("#city-select");
const toleranceRange = document.querySelector("#tolerance-range");
const toleranceInput = document.querySelector("#tolerance-input");
const toleranceMeters = document.querySelector("#tolerance-meters");
const highQualityCheckbox = document.querySelector("#high-quality");
const showOriginalCheckbox = document.querySelector("#show-original");
const showVerticesCheckbox = document.querySelector("#show-vertices");
const statsElement = document.querySelector("#stats");
const requestBodyElement = document.querySelector("#request-body");
const statusElement = document.querySelector("#status");

initControls();
initMap();

function initControls() {
  setTolerance(DEFAULT_TOLERANCE);

  toleranceRange.addEventListener("input", () => {
    setTolerance(rangeToTolerance(Number(toleranceRange.value)), { keepRange: true });
    simplifyLater();
  });
  toleranceInput.addEventListener("change", () => {
    const tolerance = Number(toleranceInput.value);
    if (!(tolerance > 0)) {
      setTolerance(DEFAULT_TOLERANCE);
    } else {
      setTolerance(tolerance);
    }
    simplifyBoundary();
  });
  highQualityCheckbox.addEventListener("change", simplifyBoundary);
  showOriginalCheckbox.addEventListener("change", updateLayerVisibility);
  showVerticesCheckbox.addEventListener("change", updateLayerVisibility);
  citySelect.addEventListener("change", () => {
    const [lon, lat] = citySelect.value.split(",").map(Number);
    loadCity(lon, lat);
  });
}

function initMap() {
  const [lon, lat] = citySelect.value.split(",").map(Number);
  state.map = new maplibregl.Map({
    container: "map",
    style: `https://maps.geoapify.com/v1/styles/positron/style.json?apiKey=${apiKey}`,
    center: [lon, lat],
    zoom: 9,
  });
  state.map.addControl(new maplibregl.NavigationControl(), "top-right");

  state.map.on("load", () => {
    state.map.addSource("original", { type: "geojson", data: emptyCollection() });
    state.map.addSource("simplified", { type: "geojson", data: emptyCollection() });
    state.map.addSource("simplified-vertices", { type: "geojson", data: emptyCollection() });

    state.map.addLayer({
      id: "simplified-fill",
      type: "fill",
      source: "simplified",
      paint: { "fill-color": "#0b7285", "fill-opacity": 0.25 },
    });
    state.map.addLayer({
      id: "original-outline",
      type: "line",
      source: "original",
      paint: { "line-color": "#e03131", "line-width": 1.5, "line-dasharray": [2, 1.5] },
    });
    state.map.addLayer({
      id: "simplified-outline",
      type: "line",
      source: "simplified",
      paint: { "line-color": "#0b7285", "line-width": 2.5 },
    });
    state.map.addLayer({
      id: "simplified-vertices",
      type: "circle",
      source: "simplified-vertices",
      paint: {
        "circle-radius": 3,
        "circle-color": "#ffffff",
        "circle-stroke-color": "#0b7285",
        "circle-stroke-width": 1.5,
      },
    });

    // Click anywhere to load the city at that point.
    state.map.on("click", (event) => loadCity(event.lngLat.lng, event.lngLat.lat));

    loadCity(lon, lat);
  });
}

// 1. Find the city at a point, 2. get its boundary from the Place Details API.
async function loadCity(lon, lat) {
  const requestId = ++state.cityRequestId;
  statusElement.textContent = "Loading the city boundary…";

  const reverseParams = new URLSearchParams({ lat, lon, type: "city", format: "geojson", apiKey });
  const reverseResult = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${reverseParams}`).then((r) => r.json());
  // Away from any city (open sea, for example) the nearest result can be a state or a country: skip those.
  const place = reverseResult.features?.[0]?.properties;
  if (requestId !== state.cityRequestId) return; // a newer city replaced this one
  if (!place?.city) {
    statusElement.textContent = "No city found here. Click inside a city.";
    return;
  }

  const detailsParams = new URLSearchParams({ id: place.place_id, apiKey });
  const details = await fetch(`https://api.geoapify.com/v2/place-details?${detailsParams}`).then((r) => r.json());
  if (requestId !== state.cityRequestId) return;

  const boundary = details.features?.find((feature) => feature.properties.feature_type === "details");
  if (!boundary || !["Polygon", "MultiPolygon"].includes(boundary.geometry.type)) {
    statusElement.textContent = "This place has no boundary polygon. Try another city.";
    return;
  }

  state.city = { name: boundary.properties.name, geometry: boundary.geometry };
  state.map.getSource("original").setData(state.city.geometry);
  fitToGeometry(state.city.geometry);
  simplifyBoundary();
}

// Send the boundary to the Geometry Operations API "simplify" operation.
async function simplifyBoundary() {
  if (!state.city) return;
  const requestId = ++state.simplifyRequestId;

  const body = {
    operation: "simplify",
    geometry: state.city.geometry,
    params: {
      tolerance: Number(toleranceInput.value), // in the input's units: degrees for lon/lat
      highQuality: highQualityCheckbox.checked,
    },
  };
  renderRequestBody(body);
  statusElement.textContent = `Simplifying ${state.city.name}…`;

  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (requestId !== state.simplifyRequestId) return; // a newer setting replaced this one

  if (!response.ok || result.type !== "geojson") {
    statusElement.textContent = `The simplify request failed (${response.status}).`;
    return;
  }

  // The result is a GeoJSON Feature (or a bare geometry): take the geometry.
  state.simplified = result.data.geometry || result.data;
  state.map.getSource("simplified").setData(state.simplified);
  state.map.getSource("simplified-vertices").setData(verticesAsPoints(state.simplified));
  updateLayerVisibility();
  renderStats();
  statusElement.textContent = `${state.city.name}: move the tolerance or click the map to load another city.`;
}

function simplifyLater() {
  clearTimeout(state.debounceTimer);
  state.debounceTimer = setTimeout(simplifyBoundary, 250);
}

function setTolerance(tolerance, { keepRange = false } = {}) {
  toleranceInput.value = tolerance;
  if (!keepRange) toleranceRange.value = toleranceToRange(tolerance);

  // Degrees of latitude are about 111 km everywhere; degrees of longitude shrink toward the poles.
  const northSouth = tolerance * METERS_PER_DEGREE_LAT;
  toleranceMeters.textContent = `≈ ${formatDistance(northSouth)} north–south`;
}

function rangeToTolerance(value) {
  const log = MIN_TOLERANCE_LOG + (value / 100) * (MAX_TOLERANCE_LOG - MIN_TOLERANCE_LOG);
  return Number(Math.pow(10, log).toPrecision(2));
}

function toleranceToRange(tolerance) {
  const log = Math.log10(tolerance);
  const value = ((log - MIN_TOLERANCE_LOG) / (MAX_TOLERANCE_LOG - MIN_TOLERANCE_LOG)) * 100;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function updateLayerVisibility() {
  const visibility = (checkbox) => (checkbox.checked ? "visible" : "none");
  state.map.setLayoutProperty("original-outline", "visibility", visibility(showOriginalCheckbox));
  state.map.setLayoutProperty("simplified-vertices", "visibility", visibility(showVerticesCheckbox));
}

function renderStats() {
  const originalCount = countVertices(state.city.geometry);
  const simplifiedCount = countVertices(state.simplified);
  const originalSize = JSON.stringify(state.city.geometry).length;
  const simplifiedSize = JSON.stringify(state.simplified).length;
  const reduction = Math.round((1 - simplifiedCount / originalCount) * 100);

  const rows = [
    ["Vertices before", originalCount.toLocaleString("en-US")],
    ["Vertices after", simplifiedCount.toLocaleString("en-US")],
    ["Removed", `${reduction}%`],
    ["GeoJSON size", `${formatBytes(originalSize)} → ${formatBytes(simplifiedSize)}`],
  ];
  statsElement.innerHTML = rows.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("");
}

// Show the request with the geometry shortened, so the parameters are easy to read.
function renderRequestBody(body) {
  const json = JSON.stringify({ ...body, geometry: "GEOMETRY" }, null, 2);
  const shortGeometry = `{ "type": "${body.geometry.type}", "coordinates": [ …${countVertices(body.geometry)} vertices… ] }`;
  requestBodyElement.textContent = json.replace('"GEOMETRY"', shortGeometry);
}

// Every position of every ring, including the closing position.
function countVertices(geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.reduce((sum, rings) => sum + rings.reduce((ringSum, ring) => ringSum + ring.length, 0), 0);
}

function verticesAsPoints(geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const positions = polygons.flat(2);
  return {
    type: "FeatureCollection",
    features: positions.map((position) => ({
      type: "Feature",
      properties: {},
      geometry: { type: "Point", coordinates: position },
    })),
  };
}

function fitToGeometry(geometry) {
  const bounds = new maplibregl.LngLatBounds();
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  polygons.flat(2).forEach((position) => bounds.extend(position));
  state.map.fitBounds(bounds, { padding: 40, duration: 500 });
}

function formatDistance(meters) {
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

function formatBytes(bytes) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}
