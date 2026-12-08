/* Demo API key for quickstart only.
   Register for your own free API key at https://myprojects.geoapify.com/.
   Benefits: usage analytics, project-level limits, and reliable access for production use.
   This demo key can be blocked or restricted at any time. */
const apiKey = "5402608de7c44a2d95121c407ad2110b";

// The four Geometry Operations API center operations, with a color and a letter for the map marker.
// The mean and the median are often only meters apart, so each badge sits on its own side of the exact point.
const METHODS = [
  { operation: "center", label: "Bounding box center", letter: "B", color: "#f08c00", anchor: "top" },
  { operation: "centerMean", label: "Mean of the vertices", letter: "A", color: "#7048e8", anchor: "right" },
  { operation: "centerMedian", label: "Median of the vertices", letter: "M", color: "#1c7ed6", anchor: "left" },
  { operation: "centerOfMass", label: "Center of mass", letter: "C", color: "#e03131", anchor: "bottom" },
];

const state = {
  map: null,
  city: null, // { name, geometry }
  centers: {}, // operation → { coordinates, inside }
  markers: {}, // operation → maplibregl.Marker
  visible: { center: true, centerMean: true, centerMedian: true, centerOfMass: true },
  requestId: 0,
};

const citySelect = document.querySelector("#city-select");
const centersList = document.querySelector("#centers");
const showBboxCheckbox = document.querySelector("#show-bbox");
const showVerticesCheckbox = document.querySelector("#show-vertices");
const summaryElement = document.querySelector("#summary");
const statusElement = document.querySelector("#status");

initControls();
initMap();

function initControls() {
  centersList.innerHTML = METHODS.map(
    (method) => `
      <li>
        <label class="checkbox center-row">
          <input type="checkbox" data-operation="${method.operation}" checked />
          <span class="badge" style="background:${method.color}">${method.letter}</span>
          <span class="center-text">
            <span>${method.label} <code>${method.operation}</code></span>
            <span class="center-result" id="result-${method.operation}">…</span>
          </span>
        </label>
      </li>`
  ).join("");

  centersList.querySelectorAll("input").forEach((input) =>
    input.addEventListener("change", () => {
      state.visible[input.dataset.operation] = input.checked;
      renderMarkers();
    })
  );
  showBboxCheckbox.addEventListener("change", updateLayerVisibility);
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
    state.map.addSource("city", { type: "geojson", data: emptyCollection() });
    state.map.addSource("bbox", { type: "geojson", data: emptyCollection() });
    state.map.addSource("vertices", { type: "geojson", data: emptyCollection() });
    state.map.addSource("center-points", { type: "geojson", data: emptyCollection() });

    state.map.addLayer({
      id: "city-fill",
      type: "fill",
      source: "city",
      paint: { "fill-color": "#0b7285", "fill-opacity": 0.18 },
    });
    state.map.addLayer({
      id: "city-outline",
      type: "line",
      source: "city",
      paint: { "line-color": "#0b7285", "line-width": 2 },
    });
    state.map.addLayer({
      id: "bbox-outline",
      type: "line",
      source: "bbox",
      paint: { "line-color": "#f08c00", "line-width": 1.5, "line-dasharray": [3, 2] },
    });
    state.map.addLayer({
      id: "vertices",
      type: "circle",
      source: "vertices",
      paint: { "circle-radius": 2, "circle-color": "#0b7285" },
    });
    // The exact center points; the lettered badges next to them are HTML markers.
    state.map.addLayer({
      id: "center-points",
      type: "circle",
      source: "center-points",
      paint: {
        "circle-radius": 4.5,
        "circle-color": ["get", "color"],
        "circle-stroke-color": "#ffffff",
        "circle-stroke-width": 1.5,
      },
    });
    updateLayerVisibility();

    // Click anywhere to load the city at that point.
    state.map.on("click", (event) => loadCity(event.lngLat.lng, event.lngLat.lat));

    loadCity(lon, lat);
  });
}

// 1. Find the city at a point, 2. get its boundary, 3. calculate the four centers.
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

  state.city = { name: boundary.properties.name, geometry: boundary.geometry };
  state.map.getSource("city").setData(state.city.geometry);
  state.map.getSource("bbox").setData(bboxPolygon(state.city.geometry));
  state.map.getSource("vertices").setData(verticesAsPoints(state.city.geometry));
  fitToGeometry(state.city.geometry);

  statusElement.textContent = `Calculating the centers of ${state.city.name}…`;
  const centers = await getCenters(state.city.geometry);
  if (requestId !== state.requestId) return;

  state.centers = centers;
  renderMarkers();
  renderResults();
  statusElement.textContent = `${state.city.name}: click the map to load another city.`;
}

// One request per center operation, then one pointsWithinPolygon request for all four points.
async function getCenters(geometry) {
  const points = await Promise.all(
    METHODS.map(async ({ operation }) => {
      const result = await geometryOperation({ operation, geometry });
      return (result.data.geometry || result.data).coordinates; // a GeoJSON Feature with a Point
    })
  );

  const insideResult = await geometryOperation({
    operation: "pointsWithinPolygon",
    points: points.map((coordinates) => ({ type: "Point", coordinates })),
    polygon: geometry,
  });
  // The response lists only the points that are inside.
  const insideKeys = new Set(insideResult.data.features.map((feature) => feature.geometry.coordinates.join(",")));

  return Object.fromEntries(
    METHODS.map(({ operation }, i) => [
      operation,
      { coordinates: points[i], inside: insideKeys.has(points[i].join(",")) },
    ])
  );
}

async function geometryOperation(body) {
  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

function renderMarkers() {
  Object.values(state.markers).forEach((marker) => marker.remove());
  state.markers = {};
  const shown = METHODS.filter((method) => state.centers[method.operation] && state.visible[method.operation]);
  state.map.getSource("center-points").setData({
    type: "FeatureCollection",
    features: shown.map((method) => ({
      type: "Feature",
      properties: { color: method.color },
      geometry: { type: "Point", coordinates: state.centers[method.operation].coordinates },
    })),
  });

  shown.forEach((method) => {
    const center = state.centers[method.operation];
    const element = document.createElement("div");
    element.className = `center-marker${center.inside ? "" : " outside"}`;
    element.style.background = method.color;
    element.textContent = method.letter;
    element.title = `${method.label}: ${center.inside ? "inside" : "outside"} the city`;

    state.markers[method.operation] = new maplibregl.Marker({ element, anchor: method.anchor, offset: markerOffset(method.anchor) })
      .setLngLat(center.coordinates)
      .addTo(state.map);
  });
}

// Leave a small gap between the exact point and its badge.
function markerOffset(anchor) {
  return { top: [0, 7], bottom: [0, -7], left: [7, 0], right: [-7, 0] }[anchor];
}

function renderResults() {
  METHODS.forEach(({ operation }) => {
    const { coordinates, inside } = state.centers[operation];
    const [lon, lat] = coordinates;
    document.querySelector(`#result-${operation}`).innerHTML =
      `${lat.toFixed(4)}, ${lon.toFixed(4)} · ` +
      (inside ? `<span class="inside">inside</span>` : `<span class="outside">outside the city</span>`);
  });

  // How far apart are the centers? The largest distance between any two of them.
  const points = Object.values(state.centers).map((center) => center.coordinates);
  const spread = Math.max(...points.flatMap((a) => points.map((b) => distanceKm(a, b))));
  const outsideCount = Object.values(state.centers).filter((center) => !center.inside).length;
  summaryElement.textContent =
    `The four centers are up to ${spread.toFixed(1)} km apart. ` +
    (outsideCount ? `${outsideCount} of them ${outsideCount === 1 ? "is" : "are"} outside the city.` : "All four are inside the city.");
}

function updateLayerVisibility() {
  const visibility = (checkbox) => (checkbox.checked ? "visible" : "none");
  state.map.setLayoutProperty("bbox-outline", "visibility", visibility(showBboxCheckbox));
  state.map.setLayoutProperty("vertices", "visibility", visibility(showVerticesCheckbox));
}

// The bounding box as a polygon, to show where the "center" operation takes its midpoint from.
function bboxPolygon(geometry) {
  const positions = polygonPositions(geometry);
  const lons = positions.map((position) => position[0]);
  const lats = positions.map((position) => position[1]);
  const [west, south, east, north] = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
  return {
    type: "Polygon",
    coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]],
  };
}

function verticesAsPoints(geometry) {
  return {
    type: "FeatureCollection",
    features: polygonPositions(geometry).map((position) => ({
      type: "Feature",
      properties: {},
      geometry: { type: "Point", coordinates: position },
    })),
  };
}

function polygonPositions(geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.flat(2);
}

function fitToGeometry(geometry) {
  const bounds = new maplibregl.LngLatBounds();
  polygonPositions(geometry).forEach((position) => bounds.extend(position));
  state.map.fitBounds(bounds, { padding: 50, duration: 500 });
}

// Great-circle distance in kilometers.
function distanceKm([lon1, lat1], [lon2, lat2]) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

function emptyCollection() {
  return { type: "FeatureCollection", features: [] };
}
