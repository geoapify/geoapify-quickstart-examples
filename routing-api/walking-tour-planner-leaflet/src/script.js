// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

// ─────────────────────────────────────────────────────────────
// Starting stops: sights along the National Mall in Washington, DC.
// The middle stops are deliberately out of order, so "Optimize stop order" has work to do.
// ─────────────────────────────────────────────────────────────
let stops = [
  { name: "Lincoln Memorial", lat: 38.8892138, lon: -77.0501722 },
  { name: "National Air and Space Museum", lat: 38.8881349, lon: -77.0198154 },
  { name: "World War II Memorial", lat: 38.8893951, lon: -77.040308 },
  { name: "Smithsonian Castle", lat: 38.8887945, lon: -77.0259381 },
  { name: "Washington Monument", lat: 38.8894754, lon: -77.0352426 },
  { name: "United States Capitol", lat: 38.889813, lon: -77.0090208 }
];

const ROUTE_COLOR = "#2e7d32";
const HIGHLIGHT_COLOR = "#ff6f00";

// The last built route: { legs, distance, time }, or null when the stops changed since
let route = null;
let legLayers = [];
let markerLayers = [];

// ─────────────────────────────────────────────────────────────
// Map
// ─────────────────────────────────────────────────────────────
const map = L.map("map", { zoomControl: false, zoomSnap: 0.25 });
L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer(`https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}@2x.png?apiKey=${yourAPIKey}`, {
  attribution:
    'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors',
  maxZoom: 20
}).addTo(map);

map.fitBounds(L.latLngBounds(stops.map((s) => [s.lat, s.lon])), { padding: [60, 60] });

// ─────────────────────────────────────────────────────────────
// Add a stop with a map click; Reverse Geocoding API gives it a name
// Docs: https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/
// ─────────────────────────────────────────────────────────────
map.on("click", (e) => {
  const stop = { name: "New stop", lat: e.latlng.lat, lon: e.latlng.lng };
  stops.push(stop);
  stopsChanged();

  fetch(`https://api.geoapify.com/v1/geocode/reverse?lat=${stop.lat}&lon=${stop.lon}&format=json&apiKey=${yourAPIKey}`)
    .then((res) => res.json())
    .then((data) => {
      const place = data.results[0];
      if (place) {
        stop.name = place.name || place.address_line1;
        renderList();
        renderMarkers();
      }
    });
});

function removeStop(index) {
  stops.splice(index, 1);
  stopsChanged();
}

// Any change to the stops makes the old route outdated
function stopsChanged() {
  route = null;
  clearRoute();
  renderMarkers();
  renderList();
}

// ─────────────────────────────────────────────────────────────
// Routing API: one request, mode=walk, every stop is a waypoint.
// optimize_stops=true reorders the middle stops; the first and last stay fixed.
// Docs: https://apidocs.geoapify.com/docs/routing/
// ─────────────────────────────────────────────────────────────
function buildRoute() {
  const optimize = document.getElementById("optimize-stops").checked;
  const waypoints = stops.map((s) => `${s.lat},${s.lon}`).join("|");
  const url = `https://api.geoapify.com/v1/routing?waypoints=${waypoints}&mode=walk&units=imperial&optimize_stops=${optimize}&apiKey=${yourAPIKey}`;

  setBuilding(true);

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      setBuilding(false);
      const feature = data.features[0];
      const properties = feature.properties;

      // properties.waypoints lists the stops in visit order;
      // original_index points back to the position in our request
      stops = properties.waypoints.map((wp) => stops[wp.original_index]);

      route = { legs: properties.legs, distance: properties.distance, time: properties.time };

      clearRoute();
      drawLegs(feature.geometry.coordinates);
      renderMarkers();
      renderList();
      showWholeTour();
    });
}

function setBuilding(isBuilding) {
  const button = document.getElementById("build-btn");
  button.disabled = isBuilding || stops.length < 2;
  button.textContent = isBuilding ? "Building…" : "Build a route";
}

// ─────────────────────────────────────────────────────────────
// The route geometry is a MultiLineString: one line per leg,
// so leg i (stop i → stop i+1) is geometry.coordinates[i]
// ─────────────────────────────────────────────────────────────
function drawLegs(lines) {
  lines.forEach((line, index) => {
    const latLngs = line.map(([lon, lat]) => [lat, lon]);
    const layer = L.polyline(latLngs, {
      color: ROUTE_COLOR,
      weight: 6,
      opacity: 0.85,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(map);

    // Stop the click from reaching the map, where it would add a stop
    layer.on("click", (e) => {
      L.DomEvent.stopPropagation(e);
      selectLeg(index);
    });
    legLayers.push(layer);
  });
}

function clearRoute() {
  legLayers.forEach((layer) => map.removeLayer(layer));
  legLayers = [];
  document.getElementById("show-all-btn").hidden = true;
}

// Numbered stops from the Marker Icon API: https://apidocs.geoapify.com/docs/icon/
const ICON_URL = "https://api.geoapify.com/v2/icon";
const ICON_STYLE = `type=circle&color=${encodeURIComponent(ROUTE_COLOR)}&contentColor=%23ffffff&noWhiteCircle&strokeColor=%23ffffff&strokeWidth=3&shadowType=drop&size=40&contentSize=20`;

// The icon image is larger than the 40 px circle: it includes the stroke and the shadow.
// The Icon-Width, Icon-Height and Icon-Anchor-* headers give its size and anchor in CSS pixels.
let iconLayout = null;

function loadIconLayout() {
  return fetch(`${ICON_URL}?${ICON_STYLE}&text=1&apiKey=${yourAPIKey}`, { method: "HEAD" }).then((res) => {
    iconLayout = {
      size: [Number(res.headers.get("Icon-Width")), Number(res.headers.get("Icon-Height"))],
      anchor: [Number(res.headers.get("Icon-Anchor-X")), Number(res.headers.get("Icon-Anchor-Y"))]
    };
  });
}

function renderMarkers() {
  markerLayers.forEach((marker) => map.removeLayer(marker));
  if (!iconLayout) {
    markerLayers = [];
    return; // drawn as soon as the icon size is known
  }

  markerLayers = stops.map((stop, index) => {
    const icon = L.icon({
      iconUrl: `${ICON_URL}?${ICON_STYLE}&text=${index + 1}&scaleFactor=2&apiKey=${yourAPIKey}`,
      iconSize: iconLayout.size,
      iconAnchor: iconLayout.anchor
    });

    return L.marker([stop.lat, stop.lon], { icon })
      .bindTooltip(`${index + 1}. ${stop.name}`, { direction: "top", offset: [0, -18] })
      .addTo(map);
  });
}

// ─────────────────────────────────────────────────────────────
// Side panel: each stop with a remove button and, once the route
// is built, the walk to the next stop
// ─────────────────────────────────────────────────────────────
function renderList() {
  const summary = document.getElementById("tour-summary");
  if (route) {
    // With units=imperial, distances are in miles; time is always in seconds
    summary.innerHTML = `<strong>${formatMiles(route.distance)}</strong> · <strong>${formatMinutes(route.time)}</strong> of walking, ${stops.length} stops`;
  } else {
    summary.textContent = stops.length < 2
      ? "Add at least two stops."
      : `${stops.length} stops. Press "Build a route" to get walking times.`;
  }

  const list = document.getElementById("tour-list");
  list.innerHTML = "";

  stops.forEach((stop, index) => {
    const row = document.createElement("li");
    row.className = "tour-stop";
    row.innerHTML = `<span class="stop-number">${index + 1}</span><span class="stop-name"></span><button class="btn-remove" title="Remove this stop">×</button>`;
    row.querySelector(".stop-name").textContent = stop.name;
    row.querySelector(".btn-remove").addEventListener("click", () => removeStop(index));
    list.appendChild(row);

    const leg = route && route.legs[index];
    if (!leg) return;

    const legRow = document.createElement("li");
    legRow.className = "tour-leg";
    legRow.dataset.leg = index;
    legRow.innerHTML = `<span class="leg-time">${formatMinutes(leg.time)}</span><span class="leg-distance">${formatMiles(leg.distance)}</span>`;
    legRow.addEventListener("click", () => selectLeg(index));
    list.appendChild(legRow);
  });

  setBuilding(false);
}

// ─────────────────────────────────────────────────────────────
// Highlight one leg on the map and in the list
// ─────────────────────────────────────────────────────────────
function selectLeg(index) {
  legLayers.forEach((layer, i) => {
    layer.setStyle(i === index
      ? { color: HIGHLIGHT_COLOR, weight: 8, opacity: 1 }
      : { color: ROUTE_COLOR, weight: 5, opacity: 0.35 });
  });
  legLayers[index].bringToFront();

  document.querySelectorAll(".tour-leg").forEach((row) => {
    row.classList.toggle("selected", Number(row.dataset.leg) === index);
  });

  map.fitBounds(legLayers[index].getBounds(), { padding: [80, 80], maxZoom: 17 });
  document.getElementById("show-all-btn").hidden = false;
}

function showWholeTour() {
  legLayers.forEach((layer) => layer.setStyle({ color: ROUTE_COLOR, weight: 6, opacity: 0.85 }));
  document.querySelectorAll(".tour-leg").forEach((row) => row.classList.remove("selected"));
  map.fitBounds(L.featureGroup(legLayers).getBounds(), { padding: [60, 60] });
  document.getElementById("show-all-btn").hidden = true;
}

document.getElementById("build-btn").addEventListener("click", buildRoute);
document.getElementById("show-all-btn").addEventListener("click", showWholeTour);

// ─────────────────────────────────────────────────────────────
// Formatting
// ─────────────────────────────────────────────────────────────
function formatMinutes(seconds) {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

function formatMiles(miles) {
  return `${miles.toFixed(2)} mi`;
}

// ─────────────────────────────────────────────────────────────
// Initialize: show the stops and build the route in the given order
// ─────────────────────────────────────────────────────────────
renderMarkers();
renderList();
buildRoute();
loadIconLayout().then(renderMarkers);
