/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

// An example pair per country, filled in when the country changes.
const EXAMPLES = {
  us: ["10001", "19107"], // New York → Philadelphia
  in: ["110001", "122001"], // New Delhi → Gurgaon
  gb: ["SW1A 1AA", "M1 1AE"], // London → Manchester
  de: ["10115", "20095"], // Berlin → Hamburg
};

const state = { map: null, markers: [], requestId: 0 };

const form = document.querySelector("#distance-form");
const countrySelect = document.querySelector("#country-select");
const fromInput = document.querySelector("#from-input");
const toInput = document.querySelector("#to-input");
const statsElement = document.querySelector("#stats");
const statusElement = document.querySelector("#status");

fillExample();
initMap();

function initMap() {
  state.map = new maplibregl.Map({
    container: "map",
    style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${apiKey}`,
    center: [-74.6, 40.35],
    zoom: 7,
  });
  state.map.addControl(new maplibregl.NavigationControl(), "top-right");

  state.map.on("load", () => {
    state.map.addSource("straight-line", { type: "geojson", data: emptyCollection() });
    state.map.addSource("route", { type: "geojson", data: emptyCollection() });

    state.map.addLayer({
      id: "route-casing",
      type: "line",
      source: "route",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: { "line-color": "#ffffff", "line-width": 8 },
    });
    state.map.addLayer({
      id: "route-line",
      type: "line",
      source: "route",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: { "line-color": "#4263eb", "line-width": 5 },
    });
    state.map.addLayer({
      id: "straight-line",
      type: "line",
      source: "straight-line",
      paint: { "line-color": "#1f2933", "line-width": 2, "line-dasharray": [3, 2] },
    });

    countrySelect.addEventListener("change", () => {
      fillExample();
      showDistance();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showDistance();
    });

    showDistance();
  });
}

function fillExample() {
  [fromInput.value, toInput.value] = EXAMPLES[countrySelect.value];
}

async function showDistance() {
  const requestId = ++state.requestId;
  const country = countrySelect.value;
  statsElement.innerHTML = "";
  statusElement.textContent = "Looking up the postal codes…";

  // 1. Postal code → point, both at once
  const [from, to] = await Promise.all([
    geocodePostcode(fromInput.value.trim(), country),
    geocodePostcode(toInput.value.trim(), country),
  ]);
  if (requestId !== state.requestId) return; // a newer request replaced this one

  const missing = [[fromInput.value, from], [toInput.value, to]].filter(([, place]) => !place).map(([code]) => code);
  if (missing.length) {
    clearMap();
    statusElement.textContent = `Postal code not found: ${missing.join(", ")}. Check the code and the country.`;
    return;
  }

  showPoints(from, to);
  const straightLine = haversineDistance(from, to);
  statusElement.textContent = "Calculating the driving route…";

  // 2. Point → point by car
  const route = await getRoute(from, to);
  if (requestId !== state.requestId) return;

  const routeFeature = route.features && route.features[0];
  if (!routeFeature) {
    state.map.getSource("route").setData(emptyCollection());
    renderStats(straightLine, null);
    statusElement.textContent = "No driving route between these postal codes.";
    return;
  }

  state.map.getSource("route").setData(routeFeature);
  renderStats(straightLine, routeFeature.properties);
  statusElement.textContent = "Change a postal code or the country to compare another pair.";
}

async function geocodePostcode(postcode, country) {
  const params = new URLSearchParams({
    postcode, // structured input: the postal code alone
    type: "postcode", // return the postal code itself, not an address in it
    filter: `countrycode:${country}`,
    limit: 1,
    format: "json",
    apiKey,
  });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/search?${params}`);
  const data = await response.json();
  return data.results && data.results[0];
}

async function getRoute(from, to) {
  const params = new URLSearchParams({
    waypoints: `${from.lat},${from.lon}|${to.lat},${to.lon}`, // lat,lon pairs
    mode: "drive",
    apiKey,
  });
  const response = await fetch(`https://api.geoapify.com/v1/routing?${params}`);
  return response.json();
}

// Great-circle ("as the crow flies") distance in meters
function haversineDistance(a, b) {
  const R = 6371008.8; // mean Earth radius, m
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function showPoints(from, to) {
  state.markers.forEach((marker) => marker.remove());
  state.markers = [
    [from, "#2f9e44"],
    [to, "#e03131"],
  ].map(([place, color]) =>
    new maplibregl.Marker({ color })
      .setLngLat([place.lon, place.lat])
      .setPopup(new maplibregl.Popup({ offset: 30 }).setText(place.formatted))
      .addTo(state.map)
  );

  state.map.getSource("straight-line").setData({
    type: "Feature",
    geometry: { type: "LineString", coordinates: [[from.lon, from.lat], [to.lon, to.lat]] },
    properties: {},
  });
  state.map.getSource("route").setData(emptyCollection());

  const bounds = new maplibregl.LngLatBounds([from.lon, from.lat], [from.lon, from.lat]).extend([to.lon, to.lat]);
  state.map.fitBounds(bounds, { padding: 80, duration: 500 });
}

function renderStats(straightLine, route) {
  const rows = [["Straight line", formatDistance(straightLine)]];
  if (route) {
    rows.push(["Driving distance", formatDistance(route.distance)]); // meters
    rows.push(["Driving time", formatTime(route.time)]); // seconds
    rows.push(["Road / straight line", `× ${(route.distance / straightLine).toFixed(2)}`]);
  }
  statsElement.innerHTML = rows.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("");
}

function formatDistance(meters) {
  const km = meters / 1000;
  const mi = meters / 1609.344;
  return `${km.toFixed(1)} km · ${mi.toFixed(1)} mi`;
}

function formatTime(seconds) {
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function clearMap() {
  state.markers.forEach((marker) => marker.remove());
  state.markers = [];
  state.map.getSource("straight-line").setData(emptyCollection());
  state.map.getSource("route").setData(emptyCollection());
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}
