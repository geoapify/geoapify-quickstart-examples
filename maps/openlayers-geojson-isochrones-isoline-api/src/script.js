import Map from "ol/Map.js";
import View from "ol/View.js";
import GeoJSON from "ol/format/GeoJSON.js";
import TileLayer from "ol/layer/Tile.js";
import VectorLayer from "ol/layer/Vector.js";
import VectorSource from "ol/source/Vector.js";
import XYZ from "ol/source/XYZ.js";
import Fill from "ol/style/Fill.js";
import Stroke from "ol/style/Stroke.js";
import Style from "ol/style/Style.js";
import { defaults as defaultControls } from "ol/control/defaults.js";

// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

// Areas within a 5, 10 and 15 minute walk of Marienplatz, Munich. The ranges are in seconds.
const isolineUrl =
  `https://api.geoapify.com/v1/isoline?lat=48.1372&lon=11.5754&type=time&mode=walk&range=300,600,900&apiKey=${yourAPIKey}`;

const response = await fetch(isolineUrl);
const geojson = await response.json();

const source = new VectorSource({
  // GeoJSON is in longitude and latitude; featureProjection converts it to the map projection.
  features: new GeoJSON().readFeatures(geojson, { featureProjection: "EPSG:3857" })
});

const colors = { 300: "#1a9850", 600: "#f9a825", 900: "#d73027" };

function getAreaStyle(feature) {
  const range = feature.get("range");

  return new Style({
    stroke: new Stroke({ color: colors[range], width: 2 }),
    fill: new Fill({ color: `${colors[range]}40` }), // 40 = about 25% opacity
    zIndex: -range // smaller areas on top
  });
}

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
    new VectorLayer({ source, style: getAreaStyle })
  ],
  view: new View({ center: [0, 0], zoom: 2 })
});

map.getView().fit(source.getExtent(), { padding: [40, 40, 40, 40] });
