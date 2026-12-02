/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

// The Isoline API takes up to 10 ranges per request, so 30 one-minute bands need 3 requests.
const RANGE_GROUPS = [
  [1, 10],
  [11, 20],
  [21, 30],
];

// Colour scale for minutes: green close by, dark red at 30 minutes.
const COLOR_STOPS = [
  [0, [26, 152, 80]],
  [10, [145, 207, 96]],
  [15, [254, 224, 139]],
  [20, [252, 141, 89]],
  [25, [215, 48, 39]],
  [30, [127, 0, 0]],
];

const state = {
  map: null,
  marker: null,
  // Denver Union Station, Colorado
  center: { lon: -105.0003, lat: 39.7527 },
  requestId: 0,
};

const statsElement = document.querySelector("#stats");
const statusElement = document.querySelector("#status");

renderLegend();
initMap();

function initMap() {
  state.map = new maplibregl.Map({
    container: "map",
    style: `https://maps.geoapify.com/v1/styles/osm-bright-grey/style.json?apiKey=${apiKey}`,
    center: [state.center.lon, state.center.lat],
    zoom: 9.2,
  });
  state.map.addControl(new maplibregl.NavigationControl(), "top-right");

  state.map.on("load", () => {
    state.map.addSource("isolines", { type: "geojson", data: emptyCollection() });

    // The bands go under the roads and labels of the map style, so the streets stay readable.
    const firstRoadLayer = state.map.getStyle().layers.find((layer) => layer["source-layer"] === "transportation");
    state.map.addLayer({
      id: "isoline-bands",
      type: "fill",
      source: "isolines",
      paint: { "fill-color": ["get", "color"], "fill-opacity": 0.8 },
    }, firstRoadLayer && firstRoadLayer.id);

    state.marker = new maplibregl.Marker({ color: "#222222" })
      .setLngLat([state.center.lon, state.center.lat])
      .addTo(state.map);

    addBandPopup();

    state.map.on("click", (event) => {
      state.center = { lon: event.lngLat.lng, lat: event.lngLat.lat };
      state.marker.setLngLat(event.lngLat);
      showIsolines();
    });

    showIsolines();
  });
}

async function showIsolines() {
  const requestId = ++state.requestId;
  state.map.getSource("isolines").setData(emptyCollection());
  statsElement.innerHTML = "";
  statusElement.textContent = "Calculating 30 one-minute isolines (3 requests)…";

  // Isoline API: type=time with the ranges in seconds, up to 10 ranges per request.
  // An isoline shows how far you get FROM the point in the given time.
  // Docs: https://apidocs.geoapify.com/docs/isolines/
  const { lon, lat } = state.center;
  const responses = await Promise.all(RANGE_GROUPS.map(([from, to]) => {
    const ranges = [];
    for (let minute = from; minute <= to; minute++) {
      ranges.push(minute * 60);
    }
    return fetchIsoline(
      `https://api.geoapify.com/v1/isoline?lat=${lat}&lon=${lon}&type=time&mode=drive&range=${ranges.join(",")}&apiKey=${apiKey}`
    );
  }));

  // A newer click has started other requests: drop these answers.
  if (requestId !== state.requestId) {
    return;
  }
  const failed = responses.find((response) => response.error);
  if (failed) {
    statusElement.textContent = `Isoline API error: ${failed.error}`;
    return;
  }

  // Each response is a FeatureCollection with one feature per range (properties.range, in seconds).
  // Largest band first, so every smaller band is drawn on top of it.
  const features = responses
    .flatMap((collection) => collection.features)
    .sort((a, b) => b.properties.range - a.properties.range)
    .map((feature) => ({
      ...feature,
      properties: { minutes: feature.properties.range / 60, color: colorForMinutes(feature.properties.range / 60) },
    }));

  state.map.getSource("isolines").setData({ type: "FeatureCollection", features });
  statsElement.innerHTML = [
    ["Bands", "30 × 1 min"],
    ["Requests", "3 (10 ranges each)"],
  ].map(([name, value]) => `<dt>${name}</dt><dd>${value}</dd>`).join("");
  statusElement.textContent = "Hover the map to see the minutes. Click it to move the starting point.";
}

async function fetchIsoline(url) {
  let response = await fetch(url);

  // 202: the calculation takes longer. Fetch the result by its id a bit later.
  while (response.status === 202) {
    const pending = await response.json();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    response = await fetch(`https://api.geoapify.com/v1/isoline?id=${pending.properties.id}&apiKey=${apiKey}`);
  }

  if (!response.ok) {
    return { error: response.status };
  }
  return response.json();
}

function addBandPopup() {
  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 10 });

  // The bands overlap: the smallest one under the cursor is the drive time to that spot.
  state.map.on("mousemove", "isoline-bands", (event) => {
    const minutes = Math.min(...event.features.map((feature) => feature.properties.minutes));
    popup.setLngLat(event.lngLat).setHTML(`Within <strong>${minutes} min</strong> by car`).addTo(state.map);
  });

  state.map.on("mouseleave", "isoline-bands", () => {
    popup.remove();
  });
}

function colorForMinutes(minutes) {
  for (let i = 1; i < COLOR_STOPS.length; i++) {
    const [toMinutes, toColor] = COLOR_STOPS[i];
    const [fromMinutes, fromColor] = COLOR_STOPS[i - 1];
    if (minutes <= toMinutes) {
      const t = (minutes - fromMinutes) / (toMinutes - fromMinutes);
      const rgb = fromColor.map((channel, c) => Math.round(channel + (toColor[c] - channel) * t));
      return `rgb(${rgb.join(",")})`;
    }
  }
  return `rgb(${COLOR_STOPS[COLOR_STOPS.length - 1][1].join(",")})`;
}

function renderLegend() {
  const stops = COLOR_STOPS.map(([minutes, rgb]) => `rgb(${rgb.join(",")}) ${(minutes / 30) * 100}%`);
  document.querySelector("#legend-bar").style.background = `linear-gradient(to right, ${stops.join(", ")})`;
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}
