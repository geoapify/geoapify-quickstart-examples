/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

// Origins: populated places within 40 km of central Denver, Colorado.
const ORIGINS_AREA = "circle:-104.99,39.74,40000";
const ORIGIN_CATEGORIES = {
  cities: ["populated_place.city", "populated_place.town"],
  villages: ["populated_place.city", "populated_place.town", "populated_place.village", "populated_place.suburb"],
  neighbourhoods: [
    "populated_place.city", "populated_place.town", "populated_place.village", "populated_place.suburb",
    "populated_place.neighbourhood",
  ],
};
// With more origins than this, the dots get smaller and lose their labels.
const LABELLED_ORIGINS_MAX = 80;

// Colour scale for minutes: green close by, dark red at 30 minutes or more.
const COLOR_STOPS = [
  [0, [26, 152, 80]],
  [10, [145, 207, 96]],
  [15, [254, 224, 139]],
  [20, [252, 141, 89]],
  [25, [215, 48, 39]],
  [30, [127, 0, 0]],
];
const NO_ROUTE_COLOR = "#52606d";
// Dots waiting for their drive time.
const LOADING_COLOR = "#bcc5d0";

const state = {
  map: null,
  marker: null,
  origins: [],
  // Denver Union Station
  destination: { lon: -105.0003, lat: 39.7527 },
  requestId: 0,
  routeId: 0,
};

const originsSelect = document.querySelector("#origins-select");
const statsElement = document.querySelector("#stats");
const statusElement = document.querySelector("#status");

renderLegend();
initMap();

function initMap() {
  state.map = new maplibregl.Map({
    container: "map",
    style: `https://maps.geoapify.com/v1/styles/osm-bright-grey/style.json?apiKey=${apiKey}`,
    center: [-104.99, 39.74],
    zoom: 9.4,
  });
  state.map.addControl(new maplibregl.NavigationControl(), "top-right");

  state.map.on("load", () => {
    addLayers();

    state.marker = new maplibregl.Marker({ color: "#222222" })
      .setLngLat([state.destination.lon, state.destination.lat])
      .addTo(state.map);

    addOriginPopup();

    state.map.on("click", (event) => {
      // A click on an origin dot builds its route; a click anywhere else moves the destination.
      const clickedOrigins = state.map.queryRenderedFeatures(event.point, { layers: ["origin-circles"] });
      if (clickedOrigins.length > 0) {
        showRoute(clickedOrigins[0]);
        return;
      }

      state.destination = { lon: event.lngLat.lng, lat: event.lngLat.lat };
      state.marker.setLngLat(event.lngLat);
      showMatrix();
    });

    originsSelect.addEventListener("change", loadOrigins);

    loadOrigins();
  });
}

function addLayers() {
  state.map.addSource("origins", { type: "geojson", data: emptyCollection() });

  // The route of a clicked origin: a white casing under a dark line.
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
    paint: { "line-color": "#1f2933", "line-width": 4 },
  });

  state.map.addLayer({
    id: "origin-circles",
    type: "circle",
    source: "origins",
    paint: {
      "circle-radius": ["get", "radius"],
      "circle-color": ["get", "color"],
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 1.5,
    },
  });

  // The minutes inside each dot. The font comes from the Geoapify map style.
  state.map.addLayer({
    id: "origin-labels",
    type: "symbol",
    source: "origins",
    layout: {
      "text-field": ["get", "label"],
      "text-font": ["Noto Sans Bold"],
      "text-size": 11,
    },
    paint: { "text-color": ["get", "textColor"] },
  });
}

async function loadOrigins() {
  const requestId = ++state.requestId;
  clearRoute();
  statusElement.textContent = "Loading origins…";

  // Geoapify Places API: populated places in the area.
  // Docs: https://apidocs.geoapify.com/docs/places/
  const categories = ORIGIN_CATEGORIES[originsSelect.value].join(",");
  const url = `https://api.geoapify.com/v2/places?categories=${categories}&filter=${ORIGINS_AREA}&limit=500&apiKey=${apiKey}`;
  const response = await fetch(url);

  if (requestId !== state.requestId) {
    return;
  }
  if (!response.ok) {
    statusElement.textContent = `Places API error: ${response.status}`;
    return;
  }

  const places = await response.json();
  state.origins = places.features.map((feature) => ({
    name: feature.properties.name || "Unnamed place",
    lon: feature.geometry.coordinates[0],
    lat: feature.geometry.coordinates[1],
  }));

  const bounds = new maplibregl.LngLatBounds();
  state.origins.forEach((origin) => bounds.extend([origin.lon, origin.lat]));
  state.map.fitBounds(bounds, { padding: 30, duration: 0 });

  showMatrix();
}

// ----- Route Matrix API: every origin to one destination -----

async function showMatrix() {
  const requestId = ++state.requestId;
  clearRoute();
  setOrigins([]);
  statusElement.textContent = `Calculating drive times for ${state.origins.length} origins…`;

  // One Route Matrix API request: N sources × 1 target (up to 1,000 pairs).
  // Coordinates are [longitude, latitude].
  // Docs: https://apidocs.geoapify.com/docs/route-matrix/
  const body = {
    mode: "drive",
    sources: state.origins.map((origin) => ({ location: [origin.lon, origin.lat] })),
    targets: [{ location: [state.destination.lon, state.destination.lat] }],
  };

  const response = await fetch(`https://api.geoapify.com/v1/routematrix?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  // A newer click or setting has started another request: drop this answer.
  if (requestId !== state.requestId) {
    return;
  }
  if (!response.ok) {
    statusElement.textContent = `Route Matrix API error: ${response.status}`;
    return;
  }

  const result = await response.json();

  // One row per source, one cell per target. With a single target,
  // the drive time of origin i is sources_to_targets[i][0].
  // time is in seconds, distance in meters; both are null when there is no route.
  const cells = result.sources_to_targets.map((row) => row[0]);

  setOrigins(cells);
  renderMatrixStats(cells);
  statusElement.textContent = "Hover a dot for its time, click it for the route. Click the map to move the destination.";
}

function renderMatrixStats(cells) {
  const minutes = cells
    .filter((cell) => cell.time !== null)
    .map((cell) => Math.round(cell.time / 60))
    .sort((a, b) => a - b);
  const noRoute = cells.length - minutes.length;

  const rows = [
    ["Origins", `${cells.length}`],
    ["Fastest", minutes.length ? `${minutes[0]} min` : "–"],
    ["Median", minutes.length ? `${minutes[Math.floor((minutes.length - 1) / 2)]} min` : "–"],
    ["Slowest", minutes.length ? `${minutes[minutes.length - 1]} min` : "–"],
    ["Within 15 min", `${minutes.filter((value) => value < 15).length}`],
  ];
  if (noRoute > 0) {
    rows.push(["No route", `${noRoute}`]);
  }
  renderStats(rows);
}

// ----- Map helpers -----

// cells: matrix cells for every origin, [] while the drive times load.
function setOrigins(cells) {
  const labelled = state.origins.length <= LABELLED_ORIGINS_MAX;
  const loading = Array.isArray(cells) && cells.length === 0;

  const features = state.origins.map((origin, index) => {
    const cell = cells && cells[index];
    const hasRoute = Boolean(cell) && cell.time !== null;
    const minutes = hasRoute ? Math.round(cell.time / 60) : null;

    let color = NO_ROUTE_COLOR;
    let label = labelled ? "–" : "";
    if (loading) {
      color = LOADING_COLOR;
      label = labelled ? "…" : "";
    } else if (hasRoute) {
      color = colorForMinutes(minutes);
      label = labelled ? String(minutes) : "";
    }

    return {
      type: "Feature",
      geometry: { type: "Point", coordinates: [origin.lon, origin.lat] },
      properties: {
        name: origin.name,
        status: loading ? "loading" : hasRoute ? "route" : "none",
        minutes,
        distance: hasRoute ? cell.distance : null,
        color,
        label,
        radius: labelled ? 12 : 6,
        textColor: hasRoute && minutes >= 10 && minutes < 20 ? "#1f2933" : "#ffffff",
      },
    };
  });

  state.map.getSource("origins").setData({ type: "FeatureCollection", features });
}

// ----- Routing API: the route of a clicked origin -----

async function showRoute(originFeature) {
  const routeId = ++state.routeId;
  const [lon, lat] = originFeature.geometry.coordinates;
  const { name } = originFeature.properties;
  statusElement.textContent = `Building the route from ${name}…`;

  // Routing API: waypoints are lat,lon pairs separated by "|".
  // Docs: https://apidocs.geoapify.com/docs/routing/
  const waypoints = `${lat},${lon}|${state.destination.lat},${state.destination.lon}`;
  const response = await fetch(`https://api.geoapify.com/v1/routing?waypoints=${waypoints}&mode=drive&apiKey=${apiKey}`);

  if (routeId !== state.routeId) {
    return;
  }
  if (!response.ok) {
    statusElement.textContent = `Routing API error: ${response.status}`;
    return;
  }

  const route = await response.json();
  state.map.getSource("route").setData(route);

  // time is in seconds, distance in meters.
  const { time, distance } = route.features[0].properties;
  statusElement.textContent =
    `Route from ${name}: ${Math.round(time / 60)} min, ${(distance / 1000).toFixed(1)} km. Click another dot, or the map to move the destination.`;
}

function clearRoute() {
  state.routeId++;
  state.map.getSource("route").setData(emptyCollection());
}

function addOriginPopup() {
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });

  state.map.on("mouseenter", "origin-circles", (event) => {
    const { name, status, minutes, distance } = event.features[0].properties;
    let text = "<br>No route to the destination";
    if (status === "route") {
      text = `<br>${minutes} min · ${(distance / 1000).toFixed(1)} km by road. Click for the route.`;
    } else if (status === "loading") {
      text = "<br>Calculating…";
    }

    state.map.getCanvas().style.cursor = "pointer";
    popup
      .setLngLat(event.features[0].geometry.coordinates)
      .setHTML(`<strong>${escapeHtml(name)}</strong>${text}`)
      .addTo(state.map);
  });

  state.map.on("mouseleave", "origin-circles", () => {
    state.map.getCanvas().style.cursor = "";
    popup.remove();
  });
}

function colorForMinutes(minutes) {
  const value = Math.min(minutes, 30);
  for (let i = 1; i < COLOR_STOPS.length; i++) {
    const [toMinutes, toColor] = COLOR_STOPS[i];
    const [fromMinutes, fromColor] = COLOR_STOPS[i - 1];
    if (value <= toMinutes) {
      const t = (value - fromMinutes) / (toMinutes - fromMinutes);
      const rgb = fromColor.map((channel, c) => Math.round(channel + (toColor[c] - channel) * t));
      return `rgb(${rgb.join(",")})`;
    }
  }
  return `rgb(${COLOR_STOPS[COLOR_STOPS.length - 1][1].join(",")})`;
}

function renderLegend() {
  const stops = COLOR_STOPS.map(([minutes, rgb]) => `rgb(${rgb.join(",")}) ${(minutes / 30) * 100}%`);
  document.querySelector("#legend-bar").style.background = `linear-gradient(to right, ${stops.join(", ")})`;
  document.querySelector(".legend-no-route .swatch").style.background = NO_ROUTE_COLOR;
}

function renderStats(rows) {
  statsElement.innerHTML = rows.map(([name, value]) => `<dt>${name}</dt><dd>${value}</dd>`).join("");
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
