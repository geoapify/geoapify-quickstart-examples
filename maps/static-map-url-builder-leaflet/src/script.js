// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

// ─────────────────────────────────────────────────────────────
// Starting markers: three sights in the Chicago Loop
// ─────────────────────────────────────────────────────────────
let markers = [
  { lat: 41.878738, lon: -87.6359612 }, // Willis Tower
  { lat: 41.8826813, lon: -87.6233399 }, // Cloud Gate
  { lat: 41.875802, lon: -87.6189718 } // Buckingham Fountain
];

// GET URLs have a maximum length of 2,048 characters; longer requests go in a POST request
// Docs: https://apidocs.geoapify.com/docs/maps/static/#post-requests
const MAX_URL_LENGTH = 2048;
const FRAME_MARGIN = 30; // px between the image frame and the map edge

const ui = {
  color: document.getElementById("marker-color"),
  style: document.getElementById("map-style"),
  size: document.getElementById("image-size"),
  scaleFactor: document.getElementById("scale-factor"),
  url: document.getElementById("map-url"),
  frame: document.getElementById("frame")
};

// ─────────────────────────────────────────────────────────────
// Map: the Leaflet map shows the same style as the static image
// ─────────────────────────────────────────────────────────────
const map = L.map("map", { zoomControl: false, zoomSnap: 0.25 }).setView([41.8785, -87.6275], 15);
L.control.zoom({ position: "bottomright" }).addTo(map);

const attribution =
  'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors';
let tileLayer = null;

function setTileStyle(style) {
  if (tileLayer) tileLayer.remove();
  tileLayer = L.tileLayer(`https://maps.geoapify.com/v1/tile/${style}/{z}/{x}/{y}@2x.png?apiKey=${yourAPIKey}`, {
    attribution,
    maxZoom: 20
  }).addTo(map);
}

const markerLayer = L.layerGroup().addTo(map);

// Click inside the frame to add a marker
map.on("click", (e) => {
  if (!frameBounds().contains(e.latlng)) return;
  markers.push({ lat: e.latlng.lat, lon: e.latlng.lng });
  update();
});

map.on("move zoom resize", update);

// ─────────────────────────────────────────────────────────────
// Image frame: the part of the map the static image will show
// ─────────────────────────────────────────────────────────────
function imageSize() {
  const [width, height] = ui.size.value.split("x").map(Number);
  return { width, height };
}

// When the image is larger than the map, the frame is drawn smaller: frameScale < 1
function frameScale() {
  const { width, height } = imageSize();
  const mapSize = map.getSize();
  return Math.min(1, (mapSize.x - 2 * FRAME_MARGIN) / width, (mapSize.y - 2 * FRAME_MARGIN) / height);
}

function frameBounds() {
  const { width, height } = imageSize();
  const s = frameScale();
  const center = map.latLngToContainerPoint(map.getCenter());
  const half = L.point((width * s) / 2, (height * s) / 2);
  return L.latLngBounds(
    map.containerPointToLatLng(center.subtract(half)),
    map.containerPointToLatLng(center.add(half))
  );
}

function drawFrame() {
  const { width, height } = imageSize();
  const s = frameScale();
  const rect = map.getContainer().getBoundingClientRect();
  ui.frame.style.width = `${width * s}px`;
  ui.frame.style.height = `${height * s}px`;
  ui.frame.style.left = `${rect.left + rect.width / 2 - (width * s) / 2}px`;
  ui.frame.style.top = `${rect.top + rect.height / 2 - (height * s) / 2}px`;
}

// ─────────────────────────────────────────────────────────────
// Static Maps API URL
// Docs: https://apidocs.geoapify.com/docs/maps/static/
// ─────────────────────────────────────────────────────────────
function markerDefinition(marker, index) {
  return [
    `lonlat:${marker.lon.toFixed(6)},${marker.lat.toFixed(6)}`, // longitude first
    "type:circle",
    `color:${encodeURIComponent(ui.color.value)}`, // "#" must be URL-encoded as %23
    "size:36",
    `text:${index + 1}`,
    "contentcolor:%23ffffff",
    "contentsize:18",
    "whitecircle:no",
    "strokecolor:%23ffffff",
    "strokewidth:3",
    "shadowtype:drop"
  ].join(";");
}

function buildUrl() {
  const { width, height } = imageSize();
  const center = map.getCenter();

  // Static Maps zoom = Leaflet zoom − 1 at the same scale.
  // A frame drawn smaller than the image means the image shows the same area at a higher zoom.
  const zoom = map.getZoom() - 1 - Math.log2(frameScale());

  const params = [
    `style=${ui.style.value}`,
    `width=${width}`,
    `height=${height}`,
    ui.scaleFactor.checked ? "scaleFactor=2" : null,
    `center=lonlat:${center.lng.toFixed(6)},${center.lat.toFixed(6)}`,
    `zoom=${zoom.toFixed(2)}`,
    markers.length ? `marker=${markers.map(markerDefinition).join("|")}` : null,
    `format=${document.querySelector('input[name="format"]:checked').value}`,
    `apiKey=${yourAPIKey}`
  ];

  return `https://maps.geoapify.com/v1/staticmap?${params.filter(Boolean).join("&")}`;
}

// ─────────────────────────────────────────────────────────────
// Panel
// ─────────────────────────────────────────────────────────────
// The same marker from the Marker Icon API, so the map looks like the image
// Docs: https://apidocs.geoapify.com/docs/icon/
const ICON_URL = "https://api.geoapify.com/v2/icon";
const ICON_STYLE = "type=circle&size=36&contentColor=%23ffffff&contentSize=18&noWhiteCircle&strokeColor=%23ffffff&strokeWidth=3&shadowType=drop";

// The icon image is larger than the 36 px circle: it includes the stroke and the shadow.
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
  markerLayer.clearLayers();
  const list = document.getElementById("marker-list");
  list.innerHTML = "";
  const inFrame = frameBounds();

  markers.forEach((marker, index) => {
    if (iconLayout) {
      const icon = L.icon({
        iconUrl: `${ICON_URL}?${ICON_STYLE}&color=${encodeURIComponent(ui.color.value)}&text=${index + 1}&scaleFactor=2&apiKey=${yourAPIKey}`,
        iconSize: iconLayout.size,
        iconAnchor: iconLayout.anchor
      });
      L.marker([marker.lat, marker.lon], { icon }).addTo(markerLayer);
    }

    const item = document.createElement("li");
    const outside = !inFrame.contains([marker.lat, marker.lon]);
    item.className = outside ? "outside" : "";
    item.innerHTML = `
      <span class="marker-number" style="background:${ui.color.value}">${index + 1}</span>
      <span class="marker-coords">${marker.lat.toFixed(5)}, ${marker.lon.toFixed(5)}${outside ? " · outside the image" : ""}</span>
      <button class="btn-remove" title="Remove marker">×</button>`;
    item.querySelector(".btn-remove").addEventListener("click", () => {
      markers.splice(index, 1);
      update();
    });
    list.appendChild(item);
  });

  document.getElementById("marker-count").textContent = `(${markers.length})`;
}

function update() {
  drawFrame();
  renderMarkers();

  const url = buildUrl();
  ui.url.value = url;
  document.getElementById("url-length").textContent = `${url.length} characters`;

  const { width, height } = imageSize();
  const factor = ui.scaleFactor.checked ? 2 : 1;
  const note = `The image will be ${width * factor} × ${height * factor} pixels.`;
  document.getElementById("url-note").textContent =
    url.length > MAX_URL_LENGTH
      ? `${note} The URL is longer than ${MAX_URL_LENGTH} characters: remove markers or send them in a POST request.`
      : note;
}

// ─────────────────────────────────────────────────────────────
// Copy and preview
// ─────────────────────────────────────────────────────────────
document.getElementById("copy-btn").addEventListener("click", (e) => {
  const button = e.target;
  const done = () => {
    button.textContent = "Copied!";
    setTimeout(() => (button.textContent = "Copy URL"), 1500);
  };
  navigator.clipboard.writeText(ui.url.value).then(done, () => {
    // Clipboard API not allowed (for example in some iframes): copy the selected text instead
    ui.url.select();
    document.execCommand("copy");
    done();
  });
});

// Preview requests the image once and shows its real format and file size
document.getElementById("preview-btn").addEventListener("click", () => {
  const url = ui.url.value;
  const info = document.getElementById("preview-info");
  const img = document.getElementById("preview-img");
  document.getElementById("preview").hidden = false;
  info.textContent = "Loading the image…";
  img.removeAttribute("src");

  fetch(url)
    .then((res) => {
      if (!res.ok) return res.json().then((err) => Promise.reject(err.message || res.statusText));
      return res.blob();
    })
    .then((blob) => {
      img.onload = () => {
        const kb = Math.round(blob.size / 1000); // 1 KB = 1,000 bytes
        const format = blob.type === "image/png" ? "PNG" : "JPEG";
        info.textContent = `${format} · ${img.naturalWidth} × ${img.naturalHeight} px · ${kb.toLocaleString("en-US")} KB`;
      };
      img.src = URL.createObjectURL(blob);
    })
    .catch((message) => {
      info.textContent = `Error: ${message}`;
    });
});

document.getElementById("preview-close").addEventListener("click", () => {
  document.getElementById("preview").hidden = true;
});

// Any option change updates the URL; a new style also changes the map tiles
ui.style.addEventListener("change", () => {
  setTileStyle(ui.style.value);
  update();
});
[ui.color, ui.size, ui.scaleFactor].forEach((el) => el.addEventListener("change", update));
document.querySelectorAll('input[name="format"]').forEach((el) => el.addEventListener("change", update));

document.getElementById("clear-btn").addEventListener("click", () => {
  markers = [];
  update();
});

window.addEventListener("resize", update);

setTileStyle(ui.style.value);
update();
loadIconLayout().then(update); // draw the markers once their size is known
