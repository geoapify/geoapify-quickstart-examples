import Map from "ol/Map.js";
import View from "ol/View.js";
import { defaults as defaultControls } from "ol/control/defaults.js";
import { fromLonLat } from "ol/proj.js";
import { apply } from "ol-mapbox-style";

// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

const map = new Map({
  target: "map",
  // Keep the required attribution visible instead of behind an "i" button.
  controls: defaultControls({ attributionOptions: { collapsible: false } }),
  view: new View({
    center: fromLonLat([11.5754, 48.1372]),
    zoom: 13
  })
});

const styleSelect = document.getElementById("style-select");

async function showStyle(styleId) {
  styleSelect.disabled = true; // one style at a time

  map.setLayers([]); // remove the layers of the previous style
  await apply(map, `https://maps.geoapify.com/v1/styles/${styleId}/style.json?apiKey=${yourAPIKey}`);

  styleSelect.disabled = false;
}

styleSelect.addEventListener("change", () => showStyle(styleSelect.value));
showStyle(styleSelect.value);
