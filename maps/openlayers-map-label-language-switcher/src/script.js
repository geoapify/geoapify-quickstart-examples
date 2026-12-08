import Map from "ol/Map.js";
import View from "ol/View.js";
import { defaults as defaultControls } from "ol/control/defaults.js";
import { fromLonLat } from "ol/proj.js";
import { apply, updateMapboxLayer } from "ol-mapbox-style";

// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

const supportedLanguages = ["en", "de", "fr", "it", "ja"];

// The first browser language that the map offers, for example "de" for "de-CH".
function getUserLanguage() {
  const languages = navigator.languages.map((tag) => tag.split("-")[0].toLowerCase());
  return languages.find((language) => supportedLanguages.includes(language)) ?? "en";
}

// True for layers that draw names; false for road numbers and icons.
function showsName(layer) {
  return layer.type === "symbol" && JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name");
}

// Returns a copy of the layer that shows the translation, then the Latin name, then the local name.
function localizeLayer(layer, language) {
  if (!showsName(layer)) return layer;

  return {
    ...layer,
    layout: {
      ...layer.layout,
      "text-field": ["coalesce", ["get", `name:${language}`], ["get", "name:latin"], ["get", "name"]]
    }
  };
}

const map = new Map({
  target: "map",
  // Keep the required attribution visible instead of behind an "i" button.
  controls: defaultControls({ attributionOptions: { collapsible: false } }),
  view: new View({
    center: fromLonLat([9.5, 46.6]),
    zoom: 7.3
  })
});

const languageSelect = document.getElementById("language-select");
languageSelect.value = getUserLanguage();

// Change the labels before the style is applied, so the map opens in the right language.
const response = await fetch(`https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${yourAPIKey}`);
const style = await response.json();
style.layers = style.layers.map((layer) => localizeLayer(layer, languageSelect.value));
await apply(map, style);

// The tiles already contain all names, so switching the language only redraws the labels.
languageSelect.addEventListener("change", () => {
  map.get("mapbox-style").layers
    .filter(showsName)
    .forEach((layer) => updateMapboxLayer(map, localizeLayer(layer, languageSelect.value)));
});
languageSelect.disabled = false;
