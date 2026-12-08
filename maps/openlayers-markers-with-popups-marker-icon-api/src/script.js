import Feature from "ol/Feature.js";
import Map from "ol/Map.js";
import Overlay from "ol/Overlay.js";
import View from "ol/View.js";
import Point from "ol/geom/Point.js";
import TileLayer from "ol/layer/Tile.js";
import VectorLayer from "ol/layer/Vector.js";
import VectorSource from "ol/source/Vector.js";
import XYZ from "ol/source/XYZ.js";
import Icon from "ol/style/Icon.js";
import Style from "ol/style/Style.js";
import { defaults as defaultControls } from "ol/control/defaults.js";
import { fromLonLat } from "ol/proj.js";

// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

const places = [
  { name: "Castel Sant'Angelo", lon: 12.4663, lat: 41.9031 },
  { name: "Pantheon", lon: 12.4769, lat: 41.8986 },
  { name: "Colosseum", lon: 12.4922, lat: 41.8902 }
];

// Requests the marker once and reads its display size and anchor (CSS pixels) from the response headers.
async function loadMarker() {
  const params = new URLSearchParams({
    type: "awesome",
    icon: "landmark",
    color: "#d81b60",
    contentColor: "#ffffff",
    noWhiteCircle: "true",
    size: "48",
    contentSize: "20",
    scaleFactor: "2",
    apiKey: yourAPIKey
  });
  const response = await fetch(`https://api.geoapify.com/v2/icon?${params}`);
  const header = (name) => Number(response.headers.get(name));

  return {
    width: header("Icon-Width"),
    height: header("Icon-Height"),
    anchorX: header("Icon-Anchor-X"),
    anchorY: header("Icon-Anchor-Y"),
    imageUrl: URL.createObjectURL(await response.blob())
  };
}

const marker = await loadMarker();

const markerSource = new VectorSource({
  attributions: '| Icons: <a href="https://fontawesome.com/license/free" target="_blank">Font Awesome Free</a> (CC BY 4.0)',
  features: places.map((place) => new Feature({
    name: place.name,
    geometry: new Point(fromLonLat([place.lon, place.lat]))
  }))
});

// All places share one style, so the image is loaded once.
const markerLayer = new VectorLayer({
  source: markerSource,
  style: new Style({
    image: new Icon({
      src: marker.imageUrl,
      width: marker.width,
      height: marker.height,
      // The anchor is a fraction of the image size: this puts the pin tip on the location.
      anchor: [marker.anchorX / marker.width, marker.anchorY / marker.height]
    })
  })
});

const popupElement = document.getElementById("popup");
const popup = new Overlay({
  element: popupElement,
  positioning: "bottom-center",
  offset: [0, -marker.anchorY - 6] // above the pin
});

const map = new Map({
  target: "map",
  // Keep the required attribution visible instead of behind an "i" button.
  controls: defaultControls({ attributionOptions: { collapsible: false } }),
  layers: [
    new TileLayer({
      source: new XYZ({
        url: `https://maps.geoapify.com/v1/tile/positron/{z}/{x}/{y}@2x.png?apiKey=${yourAPIKey}`,
        tilePixelRatio: 2, // @2x tiles are 512 x 512 px images for a 256 x 256 px tile
        maxZoom: 20,
        attributions:
          'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors'
      })
    }),
    markerLayer
  ],
  overlays: [popup],
  view: new View({ center: [0, 0], zoom: 2 })
});

map.getView().fit(markerSource.getExtent(), { padding: [100, 80, 60, 80] });

function showPopup(feature) {
  popupElement.textContent = feature ? feature.get("name") : "";
  popup.setPosition(feature ? feature.getGeometry().getCoordinates() : undefined); // undefined hides the popup
}

map.on("click", (event) => {
  showPopup(map.forEachFeatureAtPixel(event.pixel, (feature) => feature));
});

map.on("pointermove", (event) => {
  map.getTargetElement().style.cursor = map.hasFeatureAtPixel(event.pixel) ? "pointer" : "";
});

showPopup(markerSource.getFeatures()[1]);
