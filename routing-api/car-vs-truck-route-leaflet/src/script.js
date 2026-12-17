// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

// ─────────────────────────────────────────────────────────────
// Starting points in Connecticut. Cars can take the Merritt Parkway (CT 15),
// where commercial vehicles are not allowed, so trucks take I-95 instead.
// ─────────────────────────────────────────────────────────────
const points = {
  A: { lat: 41.048, lon: -73.637 },
  B: { lat: 41.243, lon: -73.2 }
};

// Documented limits of each mode (Routing API travel modes table):
// https://apidocs.geoapify.com/docs/routing/#api
const MODE_LIMITS = {
  drive: { weight: 3.5, height: 1.6 },
  light_truck: { weight: 3.5, height: 3.2 },
  medium_truck: { weight: 7.5, height: 4.1 },
  truck: { weight: 22, height: 4.1 },
  heavy_truck: { weight: 40, height: 4.1 },
  truck_dangerous_goods: { weight: 22, height: 4.1, note: "For trucks carrying dangerous goods" },
  long_truck: { weight: 22, height: 4.1, length: 34 }
};

const CAR_COLOR = "#1565c0";
const TRUCK_COLOR = "#ef6c00";

const modeSelect = document.getElementById("truck-mode");

let carLayer = null;
let truckLayer = null;
let carRoute = null; // { distance, time } of the car route for the current points
let nextPoint = "A"; // which point the next map click moves
let requestId = 0; // ignores responses that arrive after the points or mode changed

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

// Show A and B right away; the map zooms to the routes when they arrive
map.fitBounds([[points.A.lat, points.A.lon], [points.B.lat, points.B.lon]], { padding: [60, 60] });

// ─────────────────────────────────────────────────────────────
// A and B: an address field (Geocoder Autocomplete) and a draggable marker for each
// Library: https://github.com/geoapify/geocoder-autocomplete
// Markers: Marker Icon API, https://apidocs.geoapify.com/docs/icon/
// ─────────────────────────────────────────────────────────────
const autocompletes = {};
const markers = {};

const ICON_URL = "https://api.geoapify.com/v2/icon";
const ICON_STYLE = "type=circle&color=%23263238&contentColor=%23ffffff&noWhiteCircle&strokeColor=%23ffffff&strokeWidth=3&shadowType=drop&size=40&contentSize=20";
let iconLayout = null;

// Until the headers arrive, the marker is drawn at 40 px with a centered anchor
function markerIcon(key) {
  return L.icon({
    iconUrl: `${ICON_URL}?${ICON_STYLE}&text=${key}&scaleFactor=2&apiKey=${yourAPIKey}`,
    iconSize: iconLayout ? iconLayout.size : [40, 40],
    iconAnchor: iconLayout ? iconLayout.anchor : [20, 20]
  });
}
["A", "B"].forEach((key) => {
  autocompletes[key] = new autocomplete.GeocoderAutocomplete(
    document.getElementById(`autocomplete-${key}`),
    yourAPIKey,
    { placeholder: `Enter an address for ${key}` }
  );

  // A selected address moves the point; both routes are calculated again
  autocompletes[key].on("select", (location) => {
    if (!location) return;
    movePoint(key, location.properties.lat, location.properties.lon, true);
  });

  markers[key] = L.marker([points[key].lat, points[key].lon], { icon: markerIcon(key), draggable: true, zIndexOffset: 1000 })
    .addTo(map)
    .on("dragend", (e) => {
      const { lat, lng } = e.target.getLatLng();
      movePoint(key, lat, lng, false);
      fillAddress(key);
    });
});

// The icon image is larger than the 40 px circle: it includes the stroke and the shadow.
// The Icon-Width, Icon-Height and Icon-Anchor-* headers give its size and anchor in CSS pixels.
fetch(`${ICON_URL}?${ICON_STYLE}&text=A&apiKey=${yourAPIKey}`, { method: "HEAD" }).then((res) => {
  iconLayout = {
    size: [Number(res.headers.get("Icon-Width")), Number(res.headers.get("Icon-Height"))],
    anchor: [Number(res.headers.get("Icon-Anchor-X")), Number(res.headers.get("Icon-Anchor-Y"))]
  };
  markers.A.setIcon(markerIcon("A"));
  markers.B.setIcon(markerIcon("B"));
});

// Clicks set A, then B, then A again
map.on("click", (e) => {
  movePoint(nextPoint, e.latlng.lat, e.latlng.lng, false);
  fillAddress(nextPoint);
  nextPoint = nextPoint === "A" ? "B" : "A";
});

// Suggest addresses near the visible part of the map first
map.on("moveend", () => {
  const center = map.getCenter();
  Object.values(autocompletes).forEach((ac) => ac.addBiasByProximity({ lat: center.lat, lon: center.lng }));
});

modeSelect.addEventListener("change", () => {
  renderLimits();
  buildRoutes(false, false); // the car route stays the same, only the truck route changes
});

// ─────────────────────────────────────────────────────────────
// Points
// ─────────────────────────────────────────────────────────────
// Every change of A or B calculates both routes again.
// fitMap: zoom to the routes (after an address search, not while the user works on the map)
function movePoint(key, lat, lon, fitMap) {
  points[key] = { lat, lon };
  markers[key].setLatLng([lat, lon]);
  buildRoutes(true, fitMap);
}

// A clicked or dragged point gets its address from the Reverse Geocoding API
// Docs: https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/
function fillAddress(key) {
  const point = points[key];
  autocompletes[key].setValue("…");

  fetch(`https://api.geoapify.com/v1/geocode/reverse?lat=${point.lat}&lon=${point.lon}&format=json&apiKey=${yourAPIKey}`)
    .then((res) => res.json())
    .then((data) => {
      const place = data.results[0];
      if (points[key] !== point) return; // the point moved again meanwhile
      autocompletes[key].setValue(place ? place.formatted : `${point.lat.toFixed(5)}, ${point.lon.toFixed(5)}`);
    });
}

// ─────────────────────────────────────────────────────────────
// Routing API: the same two points, once with mode=drive and once with the truck mode
// Docs: https://apidocs.geoapify.com/docs/routing/
// ─────────────────────────────────────────────────────────────
function fetchRoute(mode) {
  const waypoints = `${points.A.lat},${points.A.lon}|${points.B.lat},${points.B.lon}`;
  const url = `https://api.geoapify.com/v1/routing?waypoints=${waypoints}&mode=${mode}&units=imperial&apiKey=${yourAPIKey}`;

  return fetch(url)
    .then((res) => res.json())
    .then((data) => (data.features && data.features.length ? data : null));
}

function buildRoutes(pointsChanged, fitMap) {
  const id = ++requestId;
  const truckMode = modeSelect.value;

  document.getElementById("difference").textContent = "";
  document.getElementById("truck-result").textContent = "…";
  if (pointsChanged) {
    document.getElementById("car-result").textContent = "…";
  }

  const carRequest = pointsChanged || !carRoute ? fetchRoute("drive") : Promise.resolve(undefined);

  Promise.all([carRequest, fetchRoute(truckMode)]).then(([carData, truckData]) => {
    if (id !== requestId) return; // a newer request is on its way

    // undefined = the car route was not requested again
    if (carData !== undefined) {
      if (carLayer) carLayer.remove();
      carLayer = carData ? drawRoute(carData, { color: CAR_COLOR, weight: 4, dashArray: "8 8" }) : null;
      carRoute = carData ? carData.features[0].properties : null;
      document.getElementById("car-result").textContent = carRoute ? formatRoute(carRoute) : "No route";
    }

    if (truckLayer) truckLayer.remove();
    truckLayer = truckData ? drawRoute(truckData, { color: TRUCK_COLOR, weight: 7, opacity: 0.85 }) : null;
    const truckRoute = truckData ? truckData.features[0].properties : null;
    document.getElementById("truck-result").textContent = truckRoute ? formatRoute(truckRoute) : "No route";

    // The dashed car route stays on top, so both are visible where they overlap
    if (carLayer) carLayer.bringToFront();

    renderDifference(carRoute, truckRoute);

    if (fitMap) {
      const layers = [carLayer, truckLayer].filter(Boolean);
      const bounds = layers.length
        ? L.featureGroup(layers).getBounds()
        : L.latLngBounds([[points.A.lat, points.A.lon], [points.B.lat, points.B.lon]]);
      map.fitBounds(bounds, { padding: [60, 60] });
    }
  });
}

// GeoJSON response → Leaflet layer
function drawRoute(data, style) {
  return L.geoJSON(data, {
    style: { lineCap: "round", lineJoin: "round", ...style }
  }).addTo(map);
}

// ─────────────────────────────────────────────────────────────
// Panel
// ─────────────────────────────────────────────────────────────
// The limits are in metric tons and meters; US units are shown next to them
function renderLimits() {
  const limits = MODE_LIMITS[modeSelect.value];
  const pounds = Math.round((limits.weight * 1000) / 0.45359237).toLocaleString("en-US");
  const totalInches = Math.floor(limits.height / 0.0254);
  const feet = `${Math.floor(totalInches / 12)} ft ${totalInches % 12} in`;

  let html = `
    <p class="mode-code"><code>mode=${modeSelect.value}</code></p>
    <div><span>Max weight</span><b>${limits.weight} t</b><small>${pounds} lb</small></div>
    <div><span>Max height</span><b>${limits.height} m</b><small>${feet}</small></div>`;
  if (limits.length) {
    html += `<div><span>Max length</span><b>${limits.length} m</b><small>${Math.floor(limits.length / 0.3048)} ft</small></div>`;
  }
  if (limits.note) {
    html += `<p>${limits.note}</p>`;
  }
  html += `<p>Car (<code>mode=drive</code>): up to ${MODE_LIMITS.drive.weight} t and ${MODE_LIMITS.drive.height} m</p>`;

  document.getElementById("mode-limits").innerHTML = html;
}

function renderDifference(car, truck) {
  const el = document.getElementById("difference");
  if (!car || !truck) {
    el.textContent = "";
    return;
  }

  const miles = truck.distance - car.distance;
  const minutes = Math.round((truck.time - car.time) / 60);

  if (Math.abs(miles) < 0.05 && minutes === 0) {
    el.textContent = "The truck can take the same route as the car.";
  } else {
    const longer = miles >= 0 ? "longer" : "shorter";
    el.textContent = `The truck route is ${Math.abs(miles).toFixed(1)} mi ${longer} and takes ${formatSignedMinutes(minutes)}.`;
  }
}

function formatRoute(route) {
  return `${route.distance.toFixed(1)} mi · ${formatMinutes(route.time)}`;
}

function formatMinutes(seconds) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function formatSignedMinutes(minutes) {
  if (minutes === 0) return "about the same time";
  return minutes > 0 ? `${minutes} min more` : `${-minutes} min less`;
}

renderLimits();
fillAddress("A");
fillAddress("B");
buildRoutes(true, true);
