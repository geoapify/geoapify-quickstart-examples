/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

const state = {
  map: null,
  city: null, // { name, geometry, pivot, area }
  requestId: 0, // the latest city request
  transformId: 0, // the latest slider change
  timer: null,
};

const citySelect = document.querySelector("#city-select");
const angleRange = document.querySelector("#angle-range");
const angleInput = document.querySelector("#angle-input");
const scaleRange = document.querySelector("#scale-range");
const scaleInput = document.querySelector("#scale-input");
const distanceRange = document.querySelector("#distance-range");
const distanceInput = document.querySelector("#distance-input");
const directionRange = document.querySelector("#direction-range");
const directionInput = document.querySelector("#direction-input");
const resetButton = document.querySelector("#reset");
const pivotElement = document.querySelector("#pivot");
const areaOriginalElement = document.querySelector("#area-original");
const areaTransformedElement = document.querySelector("#area-transformed");
const statusElement = document.querySelector("#status");

initControls();
initMap();

function initControls() {
  // Each slider has a number input next to it; both stay in sync.
  linkInputs(angleRange, angleInput);
  linkInputs(scaleRange, scaleInput);
  linkInputs(distanceRange, distanceInput);
  linkInputs(directionRange, directionInput);

  resetButton.addEventListener("click", () => {
    setValue(angleRange, angleInput, 0);
    setValue(scaleRange, scaleInput, 1);
    setValue(distanceRange, distanceInput, 0);
    setValue(directionRange, directionInput, 0);
    scheduleTransform();
  });
  citySelect.addEventListener("change", () => {
    const [lon, lat] = citySelect.value.split(",").map(Number);
    loadCity(lon, lat);
  });
}

function linkInputs(range, input) {
  range.addEventListener("input", () => {
    input.value = range.value;
    scheduleTransform();
  });
  input.addEventListener("change", () => {
    const value = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value) || 0));
    setValue(range, input, value);
    scheduleTransform();
  });
}

function setValue(range, input, value) {
  range.value = value;
  input.value = value;
}

function initMap() {
  const [lon, lat] = citySelect.value.split(",").map(Number);
  state.map = new maplibregl.Map({
    container: "map",
    style: `https://maps.geoapify.com/v1/styles/positron/style.json?apiKey=${apiKey}`,
    center: [lon, lat],
    zoom: 10,
  });
  state.map.addControl(new maplibregl.NavigationControl(), "top-right");

  state.map.on("load", () => {
    state.map.addSource("original", { type: "geojson", data: emptyCollection() });
    state.map.addSource("transformed", { type: "geojson", data: emptyCollection() });
    state.map.addSource("pivot", { type: "geojson", data: emptyCollection() });

    state.map.addLayer({
      id: "original-outline",
      type: "line",
      source: "original",
      paint: { "line-color": "#52606d", "line-width": 1.5, "line-dasharray": [3, 2] },
    });
    state.map.addLayer({
      id: "transformed-fill",
      type: "fill",
      source: "transformed",
      paint: { "fill-color": "#7048e8", "fill-opacity": 0.2 },
    });
    state.map.addLayer({
      id: "transformed-outline",
      type: "line",
      source: "transformed",
      paint: { "line-color": "#7048e8", "line-width": 2 },
    });
    state.map.addLayer({
      id: "pivot",
      type: "circle",
      source: "pivot",
      paint: {
        "circle-radius": 6,
        "circle-color": "#e03131",
        "circle-stroke-color": "#ffffff",
        "circle-stroke-width": 2,
      },
    });

    // Click anywhere to load the city at that point.
    state.map.on("click", (event) => loadCity(event.lngLat.lng, event.lngLat.lat));

    loadCity(lon, lat);
  });
}

// 1. Find the city at a point, 2. get its boundary, 3. get its center of mass and area.
async function loadCity(lon, lat) {
  const requestId = ++state.requestId;
  statusElement.textContent = "Loading the city boundary…";

  const reverseParams = new URLSearchParams({ lat, lon, type: "city", format: "geojson", apiKey });
  const reverseResult = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${reverseParams}`).then((r) => r.json());
  // Away from any city (open sea, for example) the nearest result can be a state or a country: skip those.
  const place = reverseResult.features?.[0]?.properties;
  if (requestId !== state.requestId) return; // a newer city replaced this one
  if (!place?.city) {
    statusElement.textContent = "No city found here. Click inside a city.";
    return;
  }

  const detailsParams = new URLSearchParams({ id: place.place_id, apiKey });
  const details = await fetch(`https://api.geoapify.com/v2/place-details?${detailsParams}`).then((r) => r.json());
  if (requestId !== state.requestId) return;

  const boundary = details.features?.find((feature) => feature.properties.feature_type === "details");
  if (!boundary || !["Polygon", "MultiPolygon"].includes(boundary.geometry.type)) {
    statusElement.textContent = "This place has no boundary polygon. Try another city.";
    return;
  }

  const geometry = boundary.geometry;
  const [centerResult, areaResult] = await Promise.all([
    geometryOperation({ operation: "centerOfMass", geometry }),
    geometryOperation({ operation: "area", polygon: geometry }),
  ]);
  if (requestId !== state.requestId) return;

  state.city = {
    name: boundary.properties.name,
    geometry,
    pivot: (centerResult.data.geometry || centerResult.data).coordinates, // [lon, lat]
    area: areaResult.data, // square meters
  };

  state.map.getSource("original").setData(geometry);
  state.map.getSource("pivot").setData({ type: "Point", coordinates: state.city.pivot });
  pivotElement.textContent = `${state.city.pivot[1].toFixed(4)}, ${state.city.pivot[0].toFixed(4)}`;
  areaOriginalElement.textContent = formatArea(state.city.area);
  fitToGeometries([geometry], true);

  await transform();
}

// Wait until the slider stops for a moment, so dragging doesn't send a request for every step.
function scheduleTransform() {
  clearTimeout(state.timer);
  state.timer = setTimeout(transform, 200);
}

// Rotate, then scale, both around the center of mass; then move; then measure the new area.
async function transform() {
  if (!state.city) return;
  const transformId = ++state.transformId;
  const city = state.city;
  const angle = Number(angleRange.value);
  const factor = Number(scaleRange.value);
  const distance = Number(distanceRange.value);
  const direction = Number(directionRange.value);
  statusElement.textContent = `Transforming ${city.name}…`;

  const rotated = await geometryOperation({
    operation: "transformRotate",
    geometry: city.geometry,
    angle,
    params: { pivot: city.pivot },
  });
  const scaled = await geometryOperation({
    operation: "transformScale",
    geometry: rotated.data.geometry || rotated.data,
    factor,
    params: { origin: city.pivot },
  });
  let result = scaled.data.geometry || scaled.data;

  // Move only when there is a distance: no request for 0 km.
  if (distance > 0) {
    const moved = await geometryOperation({
      operation: "transformTranslate",
      geometry: result,
      distance,
      direction, // degrees, 0 = north
      params: { units: "kilometers" },
    });
    result = moved.data.geometry || moved.data;
  }

  const areaResult = await geometryOperation({ operation: "area", polygon: result });
  if (transformId !== state.transformId || city !== state.city) return; // a newer change replaced this one

  state.map.getSource("transformed").setData(result);
  const ratio = areaResult.data / city.area;
  areaTransformedElement.textContent = `${formatArea(areaResult.data)} (×${ratio.toFixed(2)})`;
  fitToGeometries([city.geometry, result], false);
  statusElement.textContent = `${city.name}. Click the map for another city.`;
}

async function geometryOperation(body) {
  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json(); // { type: "geojson" | "number", data }
}

function formatArea(squareMeters) {
  return `${(squareMeters / 1e6).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km²`;
}

// Fit the map to the outlines. When "always" is false, move only if an outline leaves the view.
function fitToGeometries(geometries, always) {
  const bounds = new maplibregl.LngLatBounds();
  geometries.forEach((geometry) => polygonPositions(geometry).forEach((position) => bounds.extend(position)));
  const view = state.map.getBounds();
  if (!always && view.contains(bounds.getSouthWest()) && view.contains(bounds.getNorthEast())) return;
  state.map.fitBounds(bounds, { padding: 50, duration: 400 });
}

function polygonPositions(geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.flat(2);
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}
