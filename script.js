const globeCanvas = document.querySelector("#globeCanvas");
const globeContext = globeCanvas.getContext("2d");
const appRoot = document.querySelector(".app");
const workspace = document.querySelector(".workspace");
const globePanel = document.querySelector(".globe-panel");
const mapToolbar = document.querySelector(".map-toolbar");
const mapModeGroup = document.querySelector(".map-mode-options");
const languageGroup = document.querySelector(".language-options");
const globeShell = document.querySelector(".globe-shell");
const mapModeInputs = document.querySelectorAll(".map-mode-input");
const languageModeInputs = document.querySelectorAll(".language-mode-input");
const mapModeLabelGlobe = document.querySelector('[data-map-mode-label="globe"]');
const mapModeLabelMercator = document.querySelector(
  '[data-map-mode-label="mercator"]',
);
const languageLabelJapanese = document.querySelector('[data-language-label="ja"]');
const languageLabelEnglish = document.querySelector('[data-language-label="en"]');
const countryInfoPanel = document.querySelector(".country-info-panel");
const countryInfo = document.querySelector("#countryInfo");
const countryInfoLeader = document.querySelector("#countryInfoLeader");
const countryInfoLeaderLine = document.querySelector("#countryInfoLeaderLine");
const comparePanel = document.querySelector(".compare-panel");
const compareToolbar = document.querySelector(".compare-toolbar");
const compareTitle = document.querySelector("#compareTitle");
const compareCountBadge = document.querySelector("#compareCountBadge");
const comparisonCanvas = document.querySelector("#comparisonCanvas");
const emptyState = document.querySelector("#emptyState");
const compareMinimizeButton = document.querySelector("#compareMinimizeButton");
const compareExpandButton = document.querySelector("#compareExpandButton");
const clearCanvasButton = document.querySelector("#clearCanvasButton");
const populationToggleButton = document.querySelector("#populationToggleButton");

const WORLD_TOPOJSON_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json";
const LIGHT_WORLD_TOPOJSON_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";
const REST_COUNTRIES_URL =
  "https://restcountries.com/v3.1/all?fields=name,translations,population,area,cca2,ccn3,flag,capitalInfo";
const DATA_CACHE_PREFIX = "world-map-explorer-cache";
const DATA_CACHE_VERSION = "20260426-panel-population";
const WORLD_DATA_CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const COUNTRY_METADATA_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const DATA_FETCH_TIMEOUT_MS = 8000;
const EARTH_RADIUS_KM = 6371;
const WEB_MERCATOR_LATITUDE_LIMIT = 85.05112878;
const MERCATOR_CENTER_LONGITUDE = 150;
const MAP_BACKDROP_COLOR = "#9fd3ed";
const DEFAULT_FLAG_ASPECT_RATIO = 1.5;
const BASE_PX_PER_KM = 0.046;
const MAP_INTERACTION_SETTLE_MS = 180;
const COMPARE_MIN_SCALE = 0.35;
const COMPARE_MAX_SCALE = 5;
const COLOR_PALETTE = [
  "#e45c5c",
  "#3b82f6",
  "#22a06b",
  "#d97706",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#16a34a",
  "#ca8a04",
  "#0f766e",
  "#dc2626",
];
const COUNTRY_READINGS = new Map([
  ["日本", "にほん"],
  ["中国", "ちゅうごく"],
  ["中華人民共和国", "ちゅうごく"],
  ["韓国", "かんこく"],
  ["大韓民国", "かんこく"],
  ["北朝鮮", "きたちょうせん"],
  ["朝鮮民主主義人民共和国", "ちょうせんみんしゅしゅぎじんみんきょうわこく"],
  ["北朝鮮民主主義人民共和国", "きたちょうせんみんしゅしゅぎじんみんきょうわこく"],
  ["台湾", "たいわん"],
  ["香港", "ほんこん"],
  ["南アフリカ", "みなみあふりか"],
  ["中央アフリカ共和国", "ちゅうおうあふりかきょうわこく"],
  ["コンゴ民主共和国", "こんごみんしゅきょうわこく"],
  ["赤道ギニア", "せきどうぎにあ"],
  ["東ティモール", "ひがしてぃもーる"],
  ["西サハラ", "にしさはら"],
  ["英国", "いぎりす"],
  ["イギリス", "いぎりす"],
  ["アメリカ", "あめりか"],
  ["アメリカ合衆国", "あめりかがっしゅうこく"],
  ["アラブ首長国連邦", "あらぶしゅちょうこくれんぽう"],
  ["ラオス人民民主共和国", "らおすじんみんみんしゅきょうわこく"],
  ["タンザニア連合共和国", "たんざにあれんごうきょうわこく"],
  ["ボリビア多民族国", "ぼりびあたみんぞくこく"],
]);
const KANJI_RUBY_READINGS = new Map([
  ["日本", "にほん"],
  ["中華", "ちゅうか"],
  ["中国", "ちゅうごく"],
  ["韓国", "かんこく"],
  ["北朝鮮", "きたちょうせん"],
  ["朝鮮", "ちょうせん"],
  ["台湾", "たいわん"],
  ["香港", "ほんこん"],
  ["南極", "なんきょく"],
  ["南", "みなみ"],
  ["北", "きた"],
  ["東", "ひがし"],
  ["西", "にし"],
  ["中央", "ちゅうおう"],
  ["赤道", "せきどう"],
  ["英国", "いぎりす"],
  ["民主主義", "みんしゅしゅぎ"],
  ["民主", "みんしゅ"],
  ["主義", "しゅぎ"],
  ["人民", "じんみん"],
  ["合衆国", "がっしゅうこく"],
  ["共和国", "きょうわこく"],
  ["共和", "きょうわ"],
  ["民主共和国", "みんしゅきょうわこく"],
  ["多民族国", "たみんぞくこく"],
  ["多民族", "たみんぞく"],
  ["民族", "みんぞく"],
  ["連邦", "れんぽう"],
  ["連合", "れんごう"],
  ["王国", "おうこく"],
  ["公国", "こうこく"],
  ["首長国連邦", "しゅちょうこくれんぽう"],
  ["首長国", "しゅちょうこく"],
  ["国", "くに"],
]);
const KANJI_RUBY_KEYS = [...KANJI_RUBY_READINGS.keys()].sort(
  (a, b) => b.length - a.length,
);

const featuredCountryMetadata = [
  {
    id: "japan",
    isoNumeric: "392",
    ja: "日本",
    en: "Japan",
    flag: "🇯🇵",
    population: 124000000,
    areaKm2: 377975,
    center: [138, 37],
    color: "#e45c5c",
  },
  {
    id: "usa",
    isoNumeric: "840",
    ja: "アメリカ",
    en: "United States",
    flag: "🇺🇸",
    population: 335000000,
    areaKm2: 9833517,
    center: [-98, 39],
    color: "#3b82f6",
  },
  {
    id: "canada",
    isoNumeric: "124",
    ja: "カナダ",
    en: "Canada",
    flag: "🇨🇦",
    population: 40000000,
    areaKm2: 9984670,
    center: [-105, 60],
    color: "#ef4444",
  },
  {
    id: "brazil",
    isoNumeric: "076",
    ja: "ブラジル",
    en: "Brazil",
    flag: "🇧🇷",
    population: 212000000,
    areaKm2: 8515767,
    center: [-53, -10],
    color: "#22a06b",
  },
  {
    id: "australia",
    isoNumeric: "036",
    ja: "オーストラリア",
    en: "Australia",
    flag: "🇦🇺",
    population: 27000000,
    areaKm2: 7692024,
    center: [134, -25],
    color: "#d97706",
  },
  {
    id: "india",
    isoNumeric: "356",
    ja: "インド",
    en: "India",
    flag: "🇮🇳",
    population: 1430000000,
    areaKm2: 3287263,
    center: [78, 22],
    color: "#f97316",
  },
  {
    id: "china",
    isoNumeric: "156",
    ja: "中国",
    en: "China",
    flag: "🇨🇳",
    population: 1410000000,
    areaKm2: 9596961,
    center: [104, 35],
    color: "#dc2626",
  },
  {
    id: "russia",
    isoNumeric: "643",
    ja: "ロシア",
    en: "Russia",
    flag: "🇷🇺",
    population: 146000000,
    areaKm2: 17098242,
    center: [95, 61],
    color: "#8b5cf6",
  },
  {
    id: "greenland",
    isoNumeric: "304",
    ja: "グリーンランド",
    en: "Greenland",
    flag: "🇬🇱",
    population: 56000,
    areaKm2: 2166086,
    center: [-42, 74],
    color: "#14b8a6",
  },
  {
    id: "france",
    isoNumeric: "250",
    ja: "フランス",
    en: "France",
    flag: "🇫🇷",
    population: 68000000,
    areaKm2: 551695,
    center: [2.2, 46.5],
    color: "#2563eb",
  },
  {
    id: "uk",
    isoNumeric: "826",
    ja: "イギリス",
    en: "United Kingdom",
    flag: "🇬🇧",
    population: 68000000,
    areaKm2: 243610,
    center: [-3, 55],
    color: "#6366f1",
  },
  {
    id: "egypt",
    isoNumeric: "818",
    ja: "エジプト",
    en: "Egypt",
    flag: "🇪🇬",
    population: 112000000,
    areaKm2: 1001450,
    center: [30, 27],
    color: "#ca8a04",
  },
  {
    id: "southAfrica",
    isoNumeric: "710",
    ja: "南アフリカ",
    en: "South Africa",
    flag: "🇿🇦",
    population: 62000000,
    areaKm2: 1221037,
    center: [24, -29],
    color: "#16a34a",
  },
  {
    id: "madagascar",
    isoNumeric: "450",
    ja: "マダガスカル",
    en: "Madagascar",
    flag: "🇲🇬",
    population: 31000000,
    areaKm2: 587041,
    center: [47, -20],
    color: "#84cc16",
  },
  {
    id: "indonesia",
    isoNumeric: "360",
    ja: "インドネシア",
    en: "Indonesia",
    flag: "🇮🇩",
    population: 278000000,
    areaKm2: 1904569,
    center: [118, -2],
    color: "#0f766e",
  },
  {
    id: "mexico",
    isoNumeric: "484",
    ja: "メキシコ",
    en: "Mexico",
    flag: "🇲🇽",
    population: 129000000,
    areaKm2: 1964375,
    center: [-102, 23],
    color: "#059669",
  },
];

const featuredMetadataByIso = new Map(
  featuredCountryMetadata.map((country) => [
    normalizeIsoNumeric(country.isoNumeric),
    country,
  ]),
);
let countries = [...featuredCountryMetadata];
let countryById = new Map(countries.map((country) => [country.id, country]));
const comparedIds = [];
const comparePositions = new Map();
const featureByCountryId = new Map();
const lightFeatureByCountryId = new Map();
const flagImageCache = new Map();
const projectedShapeCache = new Map();
const globeProjection = d3.geoOrthographic().precision(0.7);
const globePath = d3.geoPath(globeProjection);
const mercatorProjection = d3.geoMercator().precision(0.7);
const mercatorPath = d3.geoPath(mercatorProjection);
const graticule = d3.geoGraticule10();

let landFeature = null;
let lightLandFeature = null;
let rotation = { lon: 25, lat: 12 };
let viewMode = "globe";
let languageMode = "ja";
let mapZoom = 1;
let mapPan = { x: 0, y: 0 };
let hasUserAdjustedMapView = false;
let globePointer = null;
const globePointers = new Map();
let pinchGesture = null;
const pinchPointerIds = new Set();
let mapInteractionUntil = 0;
let mapSettleTimer = null;
let globeDrawFrame = null;
let hitPaths = new Map();
let hitPathsDirty = true;
let compareScale = 1;
let showPopulationIcons = true;
let dragItem = null;
let comparePanelDrag = null;
let compareViewDrag = null;
let compareGridOffset = { x: 0, y: 0 };
const comparePointers = new Map();
let comparePinchGesture = null;
const comparePinchPointerIds = new Set();
let zIndexCounter = 1;
let mapLoadState = "loading";
let activeCountryId = null;
const COMPARE_PANEL_MODES = ["minimized", "initial", "full"];
let comparePanelMode = "initial";
let comparePanelRestoredPosition = null;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeLongitude(longitude) {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

function normalizeIsoNumeric(value) {
  return String(value).padStart(3, "0");
}

function getDataCacheKey(url) {
  return `${DATA_CACHE_PREFIX}:${DATA_CACHE_VERSION}:${url}`;
}

function readCachedJson(url, maxAgeMs, allowExpired = false) {
  try {
    const rawCache = window.localStorage?.getItem(getDataCacheKey(url));

    if (!rawCache) {
      return null;
    }

    const cache = JSON.parse(rawCache);
    const cacheAge = Date.now() - Number(cache.cachedAt ?? 0);

    if (!allowExpired && cacheAge > maxAgeMs) {
      return null;
    }

    return cache.data ?? null;
  } catch {
    return null;
  }
}

function writeCachedJson(url, data) {
  try {
    window.localStorage?.setItem(
      getDataCacheKey(url),
      JSON.stringify({
        cachedAt: Date.now(),
        data,
      }),
    );
  } catch {
    // localStorage can be unavailable or full; fetching still works without it.
  }
}

async function fetchWithTimeout(url, options = {}) {
  const controller =
    "AbortController" in window ? new AbortController() : null;
  let timeoutId = null;

  try {
    return await Promise.race([
      fetch(url, {
        ...options,
        ...(controller ? { signal: controller.signal } : {}),
      }),
      new Promise((_, reject) => {
        timeoutId = window.setTimeout(() => {
          controller?.abort();
          reject(new Error(`Fetch timeout: ${url}`));
        }, DATA_FETCH_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }
}

async function fetchJsonWithCache(url, maxAgeMs) {
  const cached = readCachedJson(url, maxAgeMs);

  if (cached) {
    return cached;
  }

  const staleCache = readCachedJson(url, maxAgeMs, true);

  if (staleCache) {
    return staleCache;
  }

  try {
    const response = await fetchWithTimeout(url, { cache: "force-cache" });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    writeCachedJson(url, data);
    return data;
  } catch (error) {
    throw error;
  }
}

function katakanaToHiragana(value) {
  return String(value ?? "").replace(/[\u30a1-\u30f6]/g, (character) =>
    String.fromCharCode(character.charCodeAt(0) - 0x60),
  );
}

function getCountryReading(japaneseName) {
  if (COUNTRY_READINGS.has(japaneseName)) {
    return COUNTRY_READINGS.get(japaneseName);
  }

  const converted = katakanaToHiragana(japaneseName);

  if (/[\u4e00-\u9fff]/.test(converted)) {
    return "";
  }

  return converted;
}

function hasKanji(value) {
  return /[\u3400-\u9fff]/.test(String(value ?? ""));
}

function isEnglishMode() {
  return languageMode === "en";
}

function getCountryDisplayName(country) {
  return isEnglishMode() ? country.en || country.ja : country.ja || country.en;
}

function splitKanjiRubyText(text, fallbackReading = "") {
  if (!text) {
    return [];
  }

  if (KANJI_RUBY_READINGS.has(text)) {
    return [{ ruby: KANJI_RUBY_READINGS.get(text), text }];
  }

  if (fallbackReading) {
    return [{ ruby: fallbackReading, text }];
  }

  const segments = [];
  let cursor = 0;

  while (cursor < text.length) {
    const matchedKey = KANJI_RUBY_KEYS.find((key) =>
      text.startsWith(key, cursor),
    );

    if (matchedKey) {
      segments.push({
        ruby: KANJI_RUBY_READINGS.get(matchedKey),
        text: matchedKey,
      });
      cursor += matchedKey.length;
    } else {
      segments.push({ ruby: "", text: text[cursor] });
      cursor += 1;
    }
  }

  return segments;
}

function getCountryLabelSegments(country) {
  if (isEnglishMode()) {
    return [{ ruby: "", text: getCountryDisplayName(country) }];
  }

  const name = country.ja || country.en || "";
  const segments = name.match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g) ?? [
    name,
  ];

  return segments.flatMap((text) => {
    if (hasKanji(text)) {
      return splitKanjiRubyText(
        text,
        segments.length === 1 ? country.reading : "",
      );
    }

    return [{ ruby: "", text }];
  });
}

function appendCountryNameWithRuby(element, country) {
  getCountryLabelSegments(country).forEach((segment) => {
    if (segment.ruby) {
      element.append(createRubyElement(segment.text, segment.ruby));
    } else {
      element.append(segment.text);
    }
  });
}

function getMetricTextLabels() {
  return isEnglishMode()
    ? { population: "People", area: "Country Size" }
    : { population: "人の多さ", area: "国の広さ" };
}

function setElementChildren(element, children) {
  if (!element) {
    return;
  }

  element.replaceChildren(...children);
}

function createRubyElement(text, reading) {
  const ruby = document.createElement("ruby");
  ruby.append(text);

  const rt = document.createElement("rt");
  rt.textContent = reading;
  ruby.append(rt);

  return ruby;
}

function createUiRubyElement(text, reading) {
  const ruby = document.createElement("span");
  ruby.className = "ui-ruby";

  const readingElement = document.createElement("span");
  readingElement.className = "ui-ruby-reading";
  readingElement.setAttribute("aria-hidden", "true");
  readingElement.textContent = reading;

  const baseElement = document.createElement("span");
  baseElement.className = "ui-ruby-base";
  baseElement.textContent = text;

  ruby.append(readingElement, baseElement);
  return ruby;
}

function createUiPlainElement(text) {
  const element = document.createElement("span");
  element.className = "ui-plain";
  element.textContent = text;
  return element;
}

function createMetricInlineElement(className, ...children) {
  const element = document.createElement("span");
  element.className = className;
  element.append(...children);
  return element;
}

function createMetricLabelFragment(kind) {
  const fragment = document.createDocumentFragment();

  if (isEnglishMode()) {
    fragment.append(getMetricTextLabels()[kind]);
    return fragment;
  }

  if (kind === "population") {
    fragment.append(createRubyElement("人", "ひと"), "の", createRubyElement("多", "おお"), "さ");
  } else {
    fragment.append(createRubyElement("国", "くに"), "の", createRubyElement("広", "ひろ"), "さ");
  }

  return fragment;
}

function createMetricValueFragment(kind, value) {
  const fragment = document.createDocumentFragment();

  if (!Number.isFinite(value) || value <= 0) {
    fragment.append(isEnglishMode() ? "No Data" : "データなし");
    return fragment;
  }

  if (isEnglishMode()) {
    fragment.append(createMetricInlineElement("metric-affix", "about"), " ");

    if (kind === "population") {
      if (value >= 1000000000) {
        fragment.append(
          createMetricInlineElement(
            "metric-number",
            formatEnglishCompactNumber(value / 1000000000, 2),
          ),
          " ",
          createMetricInlineElement("metric-unit", "billion people"),
        );
      } else if (value >= 1000000) {
        fragment.append(
          createMetricInlineElement(
            "metric-number",
            formatEnglishCompactNumber(value / 1000000, 1),
          ),
          " ",
          createMetricInlineElement("metric-unit", "million people"),
        );
      } else {
        fragment.append(
          createMetricInlineElement(
            "metric-number",
            value.toLocaleString("en-US"),
          ),
          " ",
          createMetricInlineElement("metric-unit", "people"),
        );
      }
    } else if (value >= 1000000) {
      fragment.append(
        createMetricInlineElement(
          "metric-number",
          formatEnglishCompactNumber(value / 1000000, 2),
        ),
        " ",
        createMetricInlineElement("metric-unit", "million km²"),
      );
    } else {
      fragment.append(
        createMetricInlineElement(
          "metric-number",
          Math.round(value).toLocaleString("en-US"),
        ),
        " ",
        createMetricInlineElement("metric-unit", "km²"),
      );
    }

    return fragment;
  }

  fragment.append(
    createMetricInlineElement("metric-affix", createRubyElement("約", "やく")),
  );

  if (kind === "population") {
    if (value >= 100000000) {
      fragment.append(
        createMetricInlineElement(
          "metric-number",
          formatCompactNumber(value / 100000000, 2),
        ),
        createMetricInlineElement(
          "metric-unit",
          createRubyElement("億人", "おくにん"),
        ),
      );
    } else {
      fragment.append(
        createMetricInlineElement(
          "metric-number",
          formatCompactNumber(value / 10000, 1),
        ),
        createMetricInlineElement(
          "metric-unit",
          createRubyElement("万人", "まんにん"),
        ),
      );
    }
  } else {
    fragment.append(
      createMetricInlineElement(
        "metric-number",
        formatCompactNumber(value / 10000, 1),
      ),
      createMetricInlineElement("metric-unit", createRubyElement("万", "まん")),
      " ",
      createMetricInlineElement(
        "metric-unit",
        createRubyElement("km²", "へいほうキロメートル"),
      ),
    );
  }

  return fragment;
}

function getUiText(key) {
  const texts = {
    empty: { ja: "まだ国がありません", en: "No Countries Yet" },
    loading: { ja: "読み込み中", en: "Loading" },
    mapError: { ja: "地図を読み込めません", en: "Could Not Load the Map" },
    dataLoading: { ja: "地図データを読み込み中", en: "Loading Map Data" },
    dataError: {
      ja: "地図データを読み込めませんでした",
      en: "Could Not Load Map Data",
    },
  };

  return texts[key]?.[languageMode] ?? texts[key]?.ja ?? "";
}

function getUiTextSegments(key) {
  const segments = {
    empty: [
      "まだ",
      { text: "国", ruby: "くに" },
      "がありません",
    ],
    loading: [
      { text: "読", ruby: "よ" },
      "み",
      { text: "込", ruby: "こ" },
      "み",
      { text: "中", ruby: "ちゅう" },
    ],
    mapError: [
      { text: "地図", ruby: "ちず" },
      "を",
      { text: "読", ruby: "よ" },
      "み",
      { text: "込", ruby: "こ" },
      "めません",
    ],
    dataLoading: [
      { text: "地図", ruby: "ちず" },
      "データを",
      { text: "読", ruby: "よ" },
      "み",
      { text: "込", ruby: "こ" },
      "み",
      { text: "中", ruby: "ちゅう" },
    ],
    dataError: [
      { text: "地図", ruby: "ちず" },
      "データを",
      { text: "読", ruby: "よ" },
      "み",
      { text: "込", ruby: "こ" },
      "めませんでした",
    ],
  };

  return segments[key] ?? [getUiText(key)];
}

function setUiMessage(element, key) {
  if (!element) {
    return;
  }

  if (isEnglishMode()) {
    element.textContent = getUiText(key);
    return;
  }

  const message = document.createElement("span");
  message.className = "ui-message";
  message.append(
    ...getUiTextSegments(key).map((segment) =>
      typeof segment === "string"
        ? createUiPlainElement(segment)
        : createUiRubyElement(segment.text, segment.ruby),
    ),
  );
  element.replaceChildren(message);
}

function getUiAriaText(key) {
  const texts = {
    app: { ja: "せかいのくにをくらべてみよう", en: "World Size Explorer" },
    workspace: {
      ja: "地球儀と国の選択",
      en: "Globe and Country Selection",
    },
    globePanel: { ja: "地球儀", en: "Globe" },
    mapToolbar: { ja: "表示設定", en: "Display Settings" },
    mapModeGroup: { ja: "表示モード", en: "Map Mode" },
    languageGroup: { ja: "表示言語", en: "Display Language" },
    globeCanvas: { ja: "回転できる地球儀", en: "Rotatable Globe" },
    comparePanel: { ja: "国の大きさ比較", en: "Country Size Comparison" },
    compareToolbar: {
      ja: "選んだ国パネルを移動",
      en: "Move Selected Countries Panel",
    },
    windowActions: { ja: "パネル操作", en: "Panel Controls" },
    countryInfo: {
      ja: "クリックした国の情報",
      en: "Selected Country Information",
    },
  };

  return texts[key]?.[languageMode] ?? texts[key]?.ja ?? "";
}

function updateCompareCountBadge() {
  if (!compareCountBadge) {
    return;
  }

  const count = comparedIds.length;
  compareCountBadge.textContent = count >= 10 ? "9+" : String(count);
  compareCountBadge.setAttribute(
    "aria-label",
    isEnglishMode() ? `${count} selected` : `選んだ国 ${count}`,
  );
}

function updateCompareTitleLabel() {
  if (!compareTitle) {
    return;
  }

  if (isEnglishMode()) {
    compareTitle.replaceChildren(createUiPlainElement("Selected Countries"));
    return;
  }

  compareTitle.replaceChildren(
    createUiRubyElement("選", "えら"),
    createUiPlainElement("んだ"),
    createUiRubyElement("国", "くに"),
  );
}

function updateClearCanvasButtonLabel() {
  if (!clearCanvasButton) {
    return;
  }

  const label = document.createElement("span");
  label.className = "compare-clear-label";

  if (isEnglishMode()) {
    label.append(createUiPlainElement("Clear"));
    clearCanvasButton.setAttribute("aria-label", "Clear Selected Countries");
  } else {
    label.append(createUiRubyElement("空", "から"), createUiPlainElement("にする"));
    clearCanvasButton.setAttribute("aria-label", "選んだ国を空にする");
  }

  clearCanvasButton.replaceChildren(label);
}

function updateModeLanguageLabels() {
  if (isEnglishMode()) {
    setElementChildren(mapModeLabelGlobe, [createUiPlainElement("Globe")]);
    setElementChildren(mapModeLabelMercator, [
      createUiPlainElement("Mercator Map"),
    ]);
    setElementChildren(languageLabelJapanese, [
      createRubyElement("日本語", "にほんご"),
    ]);
    setElementChildren(languageLabelEnglish, [createUiPlainElement("English")]);
    return;
  }

  setElementChildren(mapModeLabelGlobe, [createRubyElement("地球儀", "ちきゅうぎ")]);
  setElementChildren(mapModeLabelMercator, [
    document.createTextNode("メルカトル"),
    createRubyElement("地図", "ちず"),
  ]);
  setElementChildren(languageLabelJapanese, [
    createRubyElement("日本語", "にほんご"),
  ]);
  setElementChildren(languageLabelEnglish, [document.createTextNode("English")]);
}

function updateStaticLanguageUi() {
  document.title = isEnglishMode()
    ? "World Size Explorer"
    : "せかいのくにをくらべてみよう";

  appRoot?.setAttribute("aria-label", getUiAriaText("app"));
  workspace?.setAttribute("aria-label", getUiAriaText("workspace"));
  globePanel?.setAttribute("aria-label", getUiAriaText("globePanel"));
  mapToolbar?.setAttribute("aria-label", getUiAriaText("mapToolbar"));
  mapModeGroup?.setAttribute("aria-label", getUiAriaText("mapModeGroup"));
  languageGroup?.setAttribute("aria-label", getUiAriaText("languageGroup"));
  globeCanvas.setAttribute("aria-label", getUiAriaText("globeCanvas"));
  comparePanel.setAttribute("aria-label", getUiAriaText("comparePanel"));
  compareToolbar.setAttribute("aria-label", getUiAriaText("compareToolbar"));
  document
    .querySelector(".compare-window-actions")
    ?.setAttribute("aria-label", getUiAriaText("windowActions"));
  countryInfoPanel.setAttribute("aria-label", getUiAriaText("countryInfo"));

  updateModeLanguageLabels();
  updateCompareTitleLabel();
  updateCompareCountBadge();
  updateClearCanvasButtonLabel();
  updateComparePanelActionLabels();
}

function getFlagUrl(country) {
  const alpha2 = String(country.alpha2 ?? "").toLowerCase();

  return /^[a-z]{2}$/.test(alpha2)
    ? `https://flagcdn.com/w320/${alpha2}.png`
    : "";
}

function createFlagElement(country, className) {
  const host = document.createElement("span");
  host.className = className;
  const flagUrl = country.flagUrl ?? getFlagUrl(country);

  if (flagUrl) {
    const image = document.createElement("img");
    image.className = "flag-image";
    image.src = flagUrl;
    image.alt = isEnglishMode()
      ? `${getCountryDisplayName(country)} flag`
      : `${getCountryDisplayName(country)}の旗`;
    image.loading = "lazy";
    host.append(image);
  } else {
    host.textContent = country.flag || "□";
  }

  return host;
}

function createCountrySpeakButton(country, className) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.disabled = !canUseSpeechSynthesis();
  const speakButtonLabel = isEnglishMode()
    ? `Read ${getCountryDisplayName(country)} Aloud`
    : `${getCountryDisplayName(country)}を読み上げる`;
  button.setAttribute("aria-label", speakButtonLabel);
  button.title = speakButtonLabel;
  button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  `;
  button.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    speakCountryName(country.id);
  });
  return button;
}

function getFlagImage(country) {
  const flagUrl = country.flagUrl ?? getFlagUrl(country);

  if (!flagUrl) {
    return null;
  }

  const cached = flagImageCache.get(flagUrl);

  if (cached) {
    return cached.loaded ? cached.image : null;
  }

  const image = new Image();
  const entry = {
    image,
    loaded: false,
  };

  flagImageCache.set(flagUrl, entry);
  image.crossOrigin = "anonymous";
  image.onload = () => {
    entry.loaded = true;
    requestGlobeDraw();
  };
  image.onerror = () => {
    flagImageCache.delete(flagUrl);
  };
  image.src = flagUrl;

  return null;
}

function getFlagImageAspectRatio(image) {
  if (!image?.naturalWidth || !image?.naturalHeight) {
    return DEFAULT_FLAG_ASPECT_RATIO;
  }

  return clamp(image.naturalWidth / image.naturalHeight, 0.45, 3.1);
}

function getFlagIconSize(country, maxWidth, maxHeight) {
  const image = getFlagImage(country);
  const aspectRatio = getFlagImageAspectRatio(image);
  let drawWidth = maxWidth;
  let drawHeight = drawWidth / aspectRatio;

  if (drawHeight > maxHeight) {
    drawHeight = maxHeight;
    drawWidth = drawHeight * aspectRatio;
  }

  return {
    image,
    width: Math.max(1, drawWidth),
    height: Math.max(1, drawHeight),
  };
}

function drawFlatFlagIcon(
  context,
  country,
  x,
  y,
  width,
  height,
  flagSize = null,
) {
  const size = flagSize ?? getFlagIconSize(country, width, height);
  const drawX = x + (width - size.width) / 2;
  const drawY = y + (height - size.height) / 2;

  context.save();
  context.strokeStyle = "rgba(23, 32, 51, 0.45)";
  context.lineWidth = 1;

  if (size.image) {
    context.save();
    context.beginPath();
    context.rect(drawX, drawY, size.width, size.height);
    context.clip();
    context.drawImage(size.image, drawX, drawY, size.width, size.height);
    context.restore();
  } else {
    context.fillStyle = hexToRgba(country.color, 0.9);
    context.fillRect(
      drawX + 1,
      drawY + 1,
      Math.max(1, size.width - 2),
      Math.max(1, size.height - 2),
    );
    if (country.alpha2) {
      context.fillStyle = "#ffffff";
      context.font = `900 ${Math.max(8, size.height * 0.48)}px system-ui, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(
        country.alpha2,
        drawX + size.width / 2,
        drawY + size.height / 2,
      );
    }
  }

  context.strokeRect(drawX, drawY, size.width, size.height);
  context.restore();
}

function refreshCountryIndex() {
  countryById = new Map(countries.map((country) => [country.id, country]));
}

function getPxPerKm() {
  return BASE_PX_PER_KM * compareScale;
}

function isMapReady() {
  return mapLoadState === "ready";
}

function markMapInteraction() {
  mapInteractionUntil = performance.now() + MAP_INTERACTION_SETTLE_MS;
}

function isLightMapFrame() {
  return (
    performance.now() < mapInteractionUntil ||
    Boolean(globePointer) ||
    globePointers.size > 0 ||
    Boolean(pinchGesture)
  );
}

function scheduleSettledMapDraw() {
  window.clearTimeout(mapSettleTimer);
  mapSettleTimer = window.setTimeout(() => {
    mapSettleTimer = null;
    requestGlobeDraw();
  }, MAP_INTERACTION_SETTLE_MS + 20);
}

function getCountryFeature(countryId) {
  return featureByCountryId.get(countryId) ?? null;
}

function getMapFeature(countryId, lightFrame) {
  if (lightFrame) {
    return lightFeatureByCountryId.get(countryId) ?? getCountryFeature(countryId);
  }

  return getCountryFeature(countryId);
}

function getMapLandFeature(lightFrame) {
  return lightFrame ? lightLandFeature ?? landFeature : landFeature;
}

function isCountryCompared(countryId) {
  return comparedIds.includes(countryId);
}

function formatCompactNumber(value, fractionDigits = 1) {
  return value
    .toLocaleString("ja-JP", {
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: value < 10 ? 1 : 0,
    })
    .replace(/\.0$/, "");
}

function formatPopulation(population) {
  if (!Number.isFinite(population) || population <= 0) {
    return "データなし";
  }

  if (population >= 100000000) {
    return `約${formatCompactNumber(population / 100000000, 2)}億人`;
  }

  return `約${formatCompactNumber(population / 10000, 1)}万人`;
}

function formatEnglishCompactNumber(value, maximumFractionDigits = 1) {
  return value.toLocaleString("en-US", {
    maximumFractionDigits,
    minimumFractionDigits: value < 10 ? 1 : 0,
  });
}

function formatPopulationEnglish(population) {
  if (!Number.isFinite(population) || population <= 0) {
    return "No Data";
  }

  if (population >= 1000000000) {
    return `about ${formatEnglishCompactNumber(population / 1000000000, 2)} billion people`;
  }

  if (population >= 1000000) {
    return `about ${formatEnglishCompactNumber(population / 1000000, 1)} million people`;
  }

  return `about ${population.toLocaleString("en-US")} people`;
}

function hexToRgba(hex, alpha) {
  const value = hex.replace("#", "");
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function getVisibleViewportSize() {
  const viewport = window.visualViewport;
  const width =
    viewport?.width ?? window.innerWidth ?? document.documentElement.clientWidth;
  const height =
    viewport?.height ??
    window.innerHeight ??
    document.documentElement.clientHeight;

  return {
    width: Math.max(280, Math.round(width)),
    height: Math.max(280, Math.round(height)),
  };
}

function updateViewportMetrics() {
  const { width, height } = getVisibleViewportSize();
  document.documentElement.style.setProperty("--visible-width", `${width}px`);
  document.documentElement.style.setProperty("--visible-height", `${height}px`);
}

function getGlobeBaseRadius(width, height) {
  return Math.min(width, height) * 0.455;
}

function getGlobeFillRadius(width, height) {
  return Math.hypot(width, height) / 2 + 2;
}

function getMercatorRawHalfHeight() {
  const latitude = (WEB_MERCATOR_LATITUDE_LIMIT * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + latitude / 2));
}

function getMercatorFitScale(width, height, padding = 18) {
  const availableHeight = Math.max(1, height - padding * 2);
  return availableHeight / (getMercatorRawHalfHeight() * 2);
}

function getLongitudeOffsetFromMercatorCenter(longitude) {
  return normalizeLongitude(longitude - MERCATOR_CENTER_LONGITUDE);
}

function getMinMapZoom() {
  return 0.7;
}

function getMapModeScaleRatio() {
  const width = globeCanvas.width;
  const height = globeCanvas.height;

  if (!width || !height) {
    return 1;
  }

  const globeScale = getGlobeBaseRadius(width, height);
  const mercatorScale = getMercatorFitScale(width, height, 18);

  if (!globeScale || !mercatorScale) {
    return 1;
  }

  return globeScale / mercatorScale;
}

function getMercatorLatitudeZoomFactor(latitude) {
  const clampedLatitude = clamp(Number(latitude) || 0, -68, 68);
  const latitudeRadians = (clampedLatitude * Math.PI) / 180;

  // Mercator enlarges local ground scale by sec(latitude).
  // Multiplying by cos(latitude) keeps the apparent local scale closer to the globe.
  return clamp(Math.cos(latitudeRadians), 0.25, 1);
}

function getModeTransitionZoom(previousMode, nextMode, center, zoom) {
  if (previousMode === nextMode || !center?.every(Number.isFinite)) {
    return zoom;
  }

  const scaleRatio = getMapModeScaleRatio();
  const latitudeFactor = getMercatorLatitudeZoomFactor(center[1]);
  let nextZoom = zoom;

  if (previousMode === "globe" && nextMode === "mercator") {
    nextZoom = zoom * scaleRatio * latitudeFactor;
    return clamp(Math.max(nextZoom, 1), getMinMapZoom(), 20);
  }

  if (previousMode === "mercator" && nextMode === "globe") {
    nextZoom = zoom / Math.max(0.001, scaleRatio * latitudeFactor);
    return clamp(nextZoom, getMinMapZoom(), 20);
  }

  return zoom;
}

function clampMercatorPan(pan = mapPan, zoom = mapZoom) {
  if (viewMode !== "mercator") {
    return pan;
  }

  const width = globeCanvas.width || 0;
  const height = globeCanvas.height || 0;

  if (!width || !height) {
    return pan;
  }

  const padding = 18;
  const scale = getMercatorFitScale(width, height, padding) * zoom;
  const worldWidth = Math.PI * 2 * scale;
  const worldHeight = getMercatorRawHalfHeight() * 2 * scale;
  const maxPanX = worldWidth / 2;
  const maxPanY = worldHeight / 2;

  return {
    x: clamp(pan.x, -maxPanX, maxPanX),
    y: clamp(pan.y, -maxPanY, maxPanY),
  };
}

function isZoomedGlobeViewport(width = globeCanvas.width, height = globeCanvas.height) {
  if (viewMode !== "globe" || !width || !height) {
    return false;
  }

  return getGlobeBaseRadius(width, height) * mapZoom >= getGlobeFillRadius(width, height);
}

function getGlobeProjectionCenter(width, height, zoomedViewport) {
  return {
    centerX: width / 2,
    centerY: height / 2,
  };
}

function configureGlobeProjection() {
  const width = globeCanvas.width;
  const height = globeCanvas.height;
  const baseRadius = getGlobeBaseRadius(width, height);
  const zoomedViewport = isZoomedGlobeViewport(width, height);
  const radius = baseRadius * mapZoom;
  const { centerX, centerY } = getGlobeProjectionCenter(
    width,
    height,
    zoomedViewport,
  );

  globeProjection
    .precision(isLightMapFrame() ? 1.8 : 0.7)
    .translate([centerX, centerY])
    .scale(radius)
    .clipAngle(90)
    .rotate([-rotation.lon, -rotation.lat]);

  return {
    centerX,
    centerY,
    radius,
    zoomedViewport,
  };
}

function configureMercatorProjection() {
  const width = globeCanvas.width;
  const height = globeCanvas.height;
  const padding = 18;
  const baseScale = getMercatorFitScale(width, height, padding);
  const scale = baseScale * mapZoom;

  mercatorProjection
    .precision(isLightMapFrame() ? 1.4 : 0.7)
    .translate([width / 2 + mapPan.x, height / 2 + mapPan.y])
    .scale(scale)
    .rotate([-MERCATOR_CENTER_LONGITUDE, 0])
    .center([0, 0])
    .clipExtent(null);

  return {
    centerX: width / 2,
    centerY: height / 2,
    scale,
  };
}

function drawPathData(pathData, fillStyle, strokeStyle, lineWidth) {
  if (!pathData) {
    return null;
  }

  const path = new Path2D(pathData);

  if (fillStyle) {
    globeContext.fillStyle = fillStyle;
    globeContext.fill(path);
  }

  if (strokeStyle && lineWidth > 0) {
    globeContext.strokeStyle = strokeStyle;
    globeContext.lineWidth = lineWidth;
    globeContext.stroke(path);
  }

  return path;
}

function getCountriesForMapFrame(lightFrame) {
  return countries;
}

function rebuildHitPaths() {
  if (!isMapReady()) {
    hitPaths = new Map();
    hitPathsDirty = false;
    return;
  }

  const pathGenerator = viewMode === "mercator" ? mercatorPath : globePath;

  if (viewMode === "mercator") {
    configureMercatorProjection();
  } else {
    configureGlobeProjection();
  }

  const nextHitPaths = new Map();

  countries.forEach((country) => {
    const feature = getCountryFeature(country.id);

    if (!feature) {
      return;
    }

    const pathData = pathGenerator(feature);

    if (pathData) {
      nextHitPaths.set(country.id, new Path2D(pathData));
    }
  });

  hitPaths = nextHitPaths;
  hitPathsDirty = false;
}

function createGlobeOceanFill(
  context,
  centerX,
  centerY,
  radius,
  width,
  height,
  useRectangularViewport,
) {
  if (useRectangularViewport || radius > Math.max(width, height) * 1.8) {
    return createFlatOceanFill(context, width, height);
  }

  const innerRadius = Math.max(1, radius * 0.08);
  const outerRadius = Math.max(innerRadius + 1, radius);
  const ocean = context.createRadialGradient(
    centerX - radius * 0.32,
    centerY - radius * 0.34,
    innerRadius,
    centerX,
    centerY,
    outerRadius,
  );
  ocean.addColorStop(0, "#f5fbff");
  ocean.addColorStop(0.5, "#d5eef7");
  ocean.addColorStop(1, "#b8ddea");
  return ocean;
}

function createFlatOceanFill(context, width, height, x = 0, y = 0) {
  const ocean = context.createLinearGradient(x, y, x + width, y + height);
  ocean.addColorStop(0, "#f5fbff");
  ocean.addColorStop(0.58, "#d5eef7");
  ocean.addColorStop(1, "#b8ddea");
  return ocean;
}

function getMercatorWorldBounds() {
  const width = globeCanvas.width;
  const height = globeCanvas.height;
  const scale = getMercatorFitScale(width, height, 18) * mapZoom;
  const centerX = width / 2 + mapPan.x;
  const centerY = height / 2 + mapPan.y;
  const halfWidth = Math.PI * scale;
  const halfHeight = getMercatorRawHalfHeight() * scale;

  return {
    x: centerX - halfWidth,
    y: centerY - halfHeight,
    width: halfWidth * 2,
    height: halfHeight * 2,
  };
}

function drawMercatorOcean(context, bounds) {
  context.save();
  context.beginPath();
  context.rect(bounds.x, bounds.y, bounds.width, bounds.height);
  context.clip();
  context.fillStyle = createFlatOceanFill(
    context,
    bounds.width,
    bounds.height,
    bounds.x,
    bounds.y,
  );
  context.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
  context.restore();
}

function isGeoPointVisible(coordinates) {
  return d3.geoDistance(coordinates, [rotation.lon, rotation.lat]) <= Math.PI / 2;
}

function getProjectedBoundsSize(pathGenerator, feature) {
  const bounds = pathGenerator.bounds(feature);
  const width = bounds[1][0] - bounds[0][0];
  const height = bounds[1][1] - bounds[0][1];

  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return null;
  }

  return {
    height,
    width,
    area: Math.max(0, width) * Math.max(0, height),
  };
}

function rectanglesOverlap(first, second) {
  return !(
    first.right < second.left ||
    second.right < first.left ||
    first.bottom < second.top ||
    second.bottom < first.top
  );
}

function getAreaBasedLabelScore(country) {
  return Number.isFinite(country.areaKm2) && country.areaKm2 > 0
    ? country.areaKm2
    : 0;
}

function getAreaBasedLabelFontSize(country, minFontSize, maxFontSize) {
  const areaKm2 = getAreaBasedLabelScore(country);

  if (areaKm2 <= 0) {
    return minFontSize;
  }

  const zoomScale = 0.012 + mapZoom * 0.004;
  return clamp(Math.sqrt(areaKm2) * zoomScale, minFontSize, maxFontSize);
}

function getPopulationIconCount(country) {
  if (!Number.isFinite(country.population) || country.population <= 0) {
    return 0;
  }

  return clamp(Math.ceil(country.population / 20000000), 1, 90);
}

function createPersonIconElement() {
  const icon = document.createElement("span");
  icon.className = "compare-person-icon";
  icon.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5.6" r="3.2" />
      <path d="M7 12.5c0-2.25 1.85-4.1 4.1-4.1h1.8c2.25 0 4.1 1.85 4.1 4.1v3.2h-2.15V22h-2.1v-6.3h-1.5V22h-2.1v-6.3H7v-3.2z" />
    </svg>
  `;
  return icon;
}

function createPopulationIconCluster(country) {
  const count = getPopulationIconCount(country);
  const cluster = document.createElement("span");
  cluster.className = "compare-population-icons";
  cluster.setAttribute(
    "aria-label",
    isEnglishMode()
      ? `${formatPopulationEnglish(country.population)}`
      : `人の多さ ${formatPopulation(country.population)}`,
  );

  if (count <= 0) {
    return cluster;
  }

  const columns = clamp(Math.ceil(Math.sqrt(count * 1.55)), 1, 14);
  cluster.style.setProperty("--population-icon-columns", String(columns));

  for (let index = 0; index < count; index += 1) {
    cluster.append(createPersonIconElement());
  }

  return cluster;
}

function updatePopulationToggleButton() {
  if (!populationToggleButton) {
    return;
  }

  populationToggleButton.replaceChildren();
  populationToggleButton.setAttribute(
    "aria-pressed",
    showPopulationIcons ? "true" : "false",
  );

  const label = document.createElement("span");
  label.className = "compare-clear-label";

  if (isEnglishMode()) {
    label.append(
      createUiPlainElement(`People ${showPopulationIcons ? "On" : "Off"}`),
    );
    populationToggleButton.setAttribute(
      "aria-label",
      showPopulationIcons ? "Hide People Icons" : "Show People Icons",
    );
  } else {
    label.append(
      createUiRubyElement("人", "ひと"),
      createUiPlainElement("の"),
      createUiRubyElement("多", "おお"),
      createUiPlainElement("さを "),
      createUiRubyElement(
        showPopulationIcons ? "表示" : "非表示",
        showPopulationIcons ? "ひょうじ" : "ひひょうじ",
      ),
    );
    populationToggleButton.setAttribute(
      "aria-label",
      showPopulationIcons ? "人の多さを非表示にする" : "人の多さを表示する",
    );
  }

  populationToggleButton.append(label);
}

function togglePopulationIcons() {
  showPopulationIcons = !showPopulationIcons;
  updatePopulationToggleButton();
  renderComparison();
}

function cancelCountrySpeech() {
  if (!("speechSynthesis" in window)) {
    return;
  }

  window.speechSynthesis.cancel();
}

function canUseSpeechSynthesis() {
  return (
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window
  );
}

function speakCountryName(countryId) {
  if (!canUseSpeechSynthesis()) {
    return false;
  }

  const country = countryById.get(countryId);

  if (!country) {
    return false;
  }

  const utterance = new window.SpeechSynthesisUtterance(
    getCountryDisplayName(country),
  );
  utterance.lang = isEnglishMode() ? "en-US" : "ja-JP";
  utterance.rate = isEnglishMode() ? 0.9 : 0.86;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}

function drawCountryLabels(pathGenerator, projection, options = {}) {
  const context = globeContext;
  const width = globeCanvas.width;
  const height = globeCanvas.height;
  const drawnBoxes = [];
  const minArea = options.minArea ?? 1100;
  const minSide = options.minSide ?? 34;

  const labelCandidates = countries
    .map((country) => {
      const feature = getCountryFeature(country.id);

      if (!feature) {
        return null;
      }

      if (options.requireGlobeVisibility && !isGeoPointVisible(country.center)) {
        return null;
      }

      const size = getProjectedBoundsSize(pathGenerator, feature);

      if (!size) {
        return null;
      }

      const isActive = country.id === activeCountryId;
      const isLargeEnough =
        size.area >= minArea && Math.max(size.width, size.height) >= minSide;

      if (!isLargeEnough && !isActive) {
        return null;
      }

      const projected = projection(country.center);

      if (
        !projected ||
        projected[0] < -30 ||
        projected[0] > width + 30 ||
        projected[1] < -30 ||
        projected[1] > height + 30
      ) {
        return null;
      }

      return {
        country,
        isActive,
        projected,
        score: getAreaBasedLabelScore(country) + (isActive ? 1000000000 : 0),
        size,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";

  labelCandidates.forEach(({ country, isActive, projected, size }) => {
    const maxFontSize = clamp(10 + mapZoom * 2.5, 14, 39);
    const minFontSize = clamp(9 + (mapZoom - 1) * 0.85, 9, 18);
    const fontSize = getAreaBasedLabelFontSize(
      country,
      minFontSize,
      maxFontSize,
    );
    const readingFontSize = Math.max(8, fontSize * 0.62);
    const labelSegments = getCountryLabelSegments(country);
    const hasRuby = labelSegments.some((segment) => segment.ruby);
    const flagMaxWidth = fontSize * 1.95;
    const flagMaxHeight = fontSize * 1.22;
    const flagSize = getFlagIconSize(country, flagMaxWidth, flagMaxHeight);
    const flagGap = fontSize * 0.42;
    context.font = `900 ${fontSize}px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
    const measuredSegments = labelSegments.map((segment) => ({
      ...segment,
      textWidth: context.measureText(segment.text).width,
    }));
    context.font = `900 ${readingFontSize}px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
    measuredSegments.forEach((segment) => {
      segment.rubyWidth = segment.ruby
        ? context.measureText(segment.ruby).width
        : 0;
      segment.blockWidth = Math.max(segment.textWidth, segment.rubyWidth);
    });
    const nameBlockWidth = measuredSegments.reduce(
      (sum, segment) => sum + segment.blockWidth,
      0,
    );
    const mainLineWidth = flagSize.width + flagGap + nameBlockWidth;
    const labelWidth = mainLineWidth;
    const textHeight = fontSize + (hasRuby ? readingFontSize + 2 : 0);
    const labelHeight = Math.max(textHeight, flagMaxHeight);
    const labelCenterX =
      labelWidth + 20 < width
        ? clamp(projected[0], labelWidth / 2 + 10, width - labelWidth / 2 - 10)
        : width / 2;
    const labelCenterY =
      labelHeight + 16 < height
        ? clamp(projected[1], labelHeight / 2 + 8, height - labelHeight / 2 - 8)
        : height / 2;
    const box = {
      left: labelCenterX - labelWidth / 2 - 8,
      right: labelCenterX + labelWidth / 2 + 8,
      top: labelCenterY - labelHeight / 2 - 6,
      bottom: labelCenterY + labelHeight / 2 + 6,
    };

    if (!isActive && drawnBoxes.some((drawnBox) => rectanglesOverlap(box, drawnBox))) {
      return;
    }

    drawnBoxes.push(box);
    const labelTop = labelCenterY - labelHeight / 2;
    const textTop = labelTop + (labelHeight - textHeight) / 2;
    const readingY = hasRuby
      ? textTop + readingFontSize / 2
      : textTop + fontSize / 2;
    const nameY =
      textTop + (hasRuby ? readingFontSize + 2 : 0) + fontSize / 2;

    context.lineWidth = isActive ? 7 : 4.5;
    context.strokeStyle = isActive
      ? "rgba(255, 245, 180, 0.96)"
      : "rgba(255, 255, 255, 0.92)";
    context.fillStyle = isActive ? "#10233f" : "#172033";

    const mainStartX = labelCenterX - mainLineWidth / 2;
    const nameStartX = mainStartX + flagSize.width + flagGap;
    drawFlatFlagIcon(
      context,
      country,
      mainStartX,
      labelCenterY - flagMaxHeight / 2,
      flagSize.width,
      flagMaxHeight,
      flagSize,
    );

    let segmentX = nameStartX;
    measuredSegments.forEach((segment) => {
      const segmentCenterX = segmentX + segment.blockWidth / 2;

      if (segment.ruby) {
        context.font = `900 ${readingFontSize}px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
        context.strokeText(segment.ruby, segmentCenterX, readingY);
        context.fillText(segment.ruby, segmentCenterX, readingY);
      }

      context.font = `900 ${fontSize}px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
      context.strokeText(segment.text, segmentCenterX, nameY);
      context.fillText(segment.text, segmentCenterX, nameY);
      segmentX += segment.blockWidth;
    });
  });

  context.restore();
}

function drawLoadingText(key) {
  const { centerX, centerY } = configureGlobeProjection();

  globeContext.save();
  globeContext.textAlign = "center";
  globeContext.textBaseline = "middle";

  if (isEnglishMode()) {
    const text = getUiText(key);
    globeContext.font = "900 18px system-ui, sans-serif";
    globeContext.lineWidth = 4;
    globeContext.strokeStyle = "rgba(255, 255, 255, 0.82)";
    globeContext.fillStyle = "#172033";
    globeContext.strokeText(text, centerX, centerY);
    globeContext.fillText(text, centerX, centerY);
    globeContext.restore();
    return;
  }

  const baseFont = `900 18px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
  const rubyFont = `900 11px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, system-ui, sans-serif`;
  const segments = getUiTextSegments(key).map((segment) =>
    typeof segment === "string" ? { text: segment, ruby: "" } : segment,
  );

  globeContext.font = baseFont;
  const widths = segments.map((segment) =>
    globeContext.measureText(segment.text).width,
  );
  const totalWidth = widths.reduce((total, width) => total + width, 0);
  let x = centerX - totalWidth / 2;
  const hasRuby = segments.some((segment) => segment.ruby);
  const baseY = centerY + (hasRuby ? 6 : 0);
  const rubyY = centerY - 12;

  segments.forEach((segment, index) => {
    const width = widths[index];
    const segmentCenterX = x + width / 2;

    if (segment.ruby) {
      globeContext.font = rubyFont;
      globeContext.lineWidth = 3;
      globeContext.strokeStyle = "rgba(255, 255, 255, 0.84)";
      globeContext.fillStyle = "#172033";
      globeContext.strokeText(segment.ruby, segmentCenterX, rubyY);
      globeContext.fillText(segment.ruby, segmentCenterX, rubyY);
    }

    globeContext.font = baseFont;
    globeContext.lineWidth = 4;
    globeContext.strokeStyle = "rgba(255, 255, 255, 0.84)";
    globeContext.fillStyle = "#172033";
    globeContext.strokeText(segment.text, segmentCenterX, baseY);
    globeContext.fillText(segment.text, segmentCenterX, baseY);
    x += width;
  });

  globeContext.restore();
}

function drawMercatorMap() {
  const context = globeContext;
  const width = globeCanvas.width;
  const height = globeCanvas.height;

  if (!width || !height) {
    return;
  }

  configureMercatorProjection();
  const lightFrame = isLightMapFrame();
  const frameCountries = getCountriesForMapFrame(lightFrame);
  const worldBounds = getMercatorWorldBounds();

  context.clearRect(0, 0, width, height);
  context.fillStyle = MAP_BACKDROP_COLOR;
  context.fillRect(0, 0, width, height);
  drawMercatorOcean(context, worldBounds);

  drawPathData(mercatorPath(graticule), null, "rgba(255, 255, 255, 0.42)", 1);

  const mapLandFeature = getMapLandFeature(lightFrame);

  if (mapLandFeature) {
    drawPathData(
      mercatorPath(mapLandFeature),
      "rgba(140, 197, 116, 0.5)",
      "rgba(51, 101, 66, 0.28)",
      1.1,
    );
  }

  if (lightFrame) {
    hitPathsDirty = true;
  } else {
    hitPaths = new Map();
  }

  frameCountries.forEach((country) => {
    const feature = getMapFeature(country.id, lightFrame);

    if (!feature) {
      return;
    }

    const pathData = mercatorPath(feature);
    const isSelected = isCountryCompared(country.id);
    const isActive = country.id === activeCountryId;
    const path = drawPathData(
      pathData,
      isSelected || isActive
        ? hexToRgba(country.color, 0.88)
        : hexToRgba(country.color, 0.38),
      isActive
        ? "rgba(255, 226, 90, 0.98)"
        : isSelected
          ? "rgba(255, 255, 255, 0.96)"
          : "rgba(23, 32, 51, 0.26)",
      isActive ? 3.4 : isSelected ? 2.5 : 0.9,
    );

    if (pathData && isActive) {
      drawPathData(pathData, null, "rgba(255, 208, 34, 0.98)", 8);
      drawPathData(pathData, null, "rgba(23, 32, 51, 0.88)", 2.2);
    }

    if (!lightFrame && path) {
      hitPaths.set(country.id, path);
    }
  });

  if (!lightFrame) {
    hitPathsDirty = false;
    drawCountryLabels(mercatorPath, mercatorProjection, {
      minArea: 900,
      minSide: 30,
    });
  }

  context.strokeStyle = "rgba(23, 32, 51, 0.18)";
  context.lineWidth = 1.5;
  context.strokeRect(
    worldBounds.x + 0.75,
    worldBounds.y + 0.75,
    Math.max(1, worldBounds.width - 1.5),
    Math.max(1, worldBounds.height - 1.5),
  );

  if (mapLoadState === "loading") {
    drawLoadingText("loading");
  } else if (mapLoadState === "error") {
    drawLoadingText("mapError");
  }

  updateCountryInfoOverlay();
}

function drawOrthographicGlobe() {
  const context = globeContext;
  const width = globeCanvas.width;
  const height = globeCanvas.height;

  if (!width || !height) {
    return;
  }

  const { centerX, centerY, radius, zoomedViewport } = configureGlobeProjection();
  const useRectangularViewport = zoomedViewport;
  const lightFrame = isLightMapFrame();
  const frameCountries = getCountriesForMapFrame(lightFrame);

  context.clearRect(0, 0, width, height);

  const ocean = createGlobeOceanFill(
    context,
    centerX,
    centerY,
    radius,
    width,
    height,
    useRectangularViewport,
  );

  context.save();
  context.beginPath();
  if (useRectangularViewport) {
    context.rect(0, 0, width, height);
  } else {
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  }
  context.clip();
  context.fillStyle = ocean;
  context.fillRect(0, 0, width, height);

  drawPathData(globePath(graticule), null, "rgba(255, 255, 255, 0.32)", 1);

  const mapLandFeature = getMapLandFeature(lightFrame);

  if (mapLandFeature) {
    drawPathData(
      globePath(mapLandFeature),
      "rgba(140, 197, 116, 0.48)",
      "rgba(51, 101, 66, 0.26)",
      1.1,
    );
  }

  if (lightFrame) {
    hitPathsDirty = true;
  } else {
    hitPaths = new Map();
  }

  frameCountries.forEach((country) => {
    const feature = getMapFeature(country.id, lightFrame);

    if (!feature) {
      return;
    }

    const pathData = globePath(feature);
    const isSelected = isCountryCompared(country.id);
    const isActive = country.id === activeCountryId;
    const path = drawPathData(
      pathData,
      isSelected || isActive
        ? hexToRgba(country.color, 0.88)
        : hexToRgba(country.color, 0.45),
      isActive
        ? "rgba(255, 226, 90, 0.98)"
        : isSelected
          ? "rgba(255, 255, 255, 0.94)"
          : "rgba(23, 32, 51, 0.34)",
      isActive ? 3.5 : isSelected ? 2.7 : 1.3,
    );

    if (pathData && isActive) {
      drawPathData(pathData, null, "rgba(255, 208, 34, 0.98)", 8.5);
      drawPathData(pathData, null, "rgba(23, 32, 51, 0.88)", 2.2);
    }

    if (!lightFrame && path) {
      hitPaths.set(country.id, path);
    }
  });

  if (!lightFrame) {
    hitPathsDirty = false;
    drawCountryLabels(globePath, globeProjection, {
      minArea: 1000,
      minSide: 34,
      requireGlobeVisibility: true,
    });
  }

  context.restore();

  if (!useRectangularViewport) {
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.strokeStyle = "rgba(23, 32, 51, 0.18)";
    context.lineWidth = 2;
    context.stroke();
  } else {
    context.strokeStyle = "rgba(23, 32, 51, 0.16)";
    context.lineWidth = 2;
    context.strokeRect(1, 1, width - 2, height - 2);
  }

  if (!useRectangularViewport) {
    const shine = context.createRadialGradient(
      centerX - radius * 0.42,
      centerY - radius * 0.38,
      Math.max(1, radius * 0.02),
      centerX - radius * 0.1,
      centerY - radius * 0.1,
      Math.max(2, radius * 0.9),
    );
    shine.addColorStop(0, "rgba(255, 255, 255, 0.55)");
    shine.addColorStop(0.28, "rgba(255, 255, 255, 0.12)");
    shine.addColorStop(1, "rgba(255, 255, 255, 0)");

    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.fillStyle = shine;
    context.fill();
  }

  if (mapLoadState === "loading") {
    drawLoadingText("loading");
  } else if (mapLoadState === "error") {
    drawLoadingText("mapError");
  }

  updateCountryInfoOverlay();
}

function drawGlobe() {
  if (viewMode === "mercator") {
    drawMercatorMap();
    return;
  }

  drawOrthographicGlobe();
}

function requestGlobeDraw() {
  if (globeDrawFrame) {
    return;
  }

  globeDrawFrame = window.requestAnimationFrame(() => {
    globeDrawFrame = null;
    drawGlobe();
  });
}

function resizeGlobeCanvas() {
  const rect = globeCanvas.getBoundingClientRect();
  const width = Math.max(280, Math.round(rect.width));
  const height = Math.max(280, Math.round(rect.height));

  if (globeCanvas.width !== width || globeCanvas.height !== height) {
    globeCanvas.width = width;
    globeCanvas.height = height;
    hitPathsDirty = true;
  }

  requestGlobeDraw();
}

function handleViewportChange() {
  updateViewportMetrics();
  resizeGlobeCanvas();
  mapPan = clampMercatorPan(mapPan, mapZoom);
  clampComparePanelToViewport();
  renderComparison();
  updateCountryInfoOverlay();
  requestGlobeDraw();
}

function addCountryToComparison(countryId) {
  if (!getCountryFeature(countryId)) {
    return;
  }

  if (activeCountryId === countryId && isCountryCompared(countryId)) {
    setComparedCountries(
      comparedIds.filter((comparedId) => comparedId !== countryId),
      false,
    );
    activeCountryId = null;
    cancelCountrySpeech();
    renderCountryInfo();
    requestGlobeDraw();
    return;
  }

  activeCountryId = countryId;

  if (!isCountryCompared(countryId)) {
    comparedIds.push(countryId);
    layoutComparedItems(comparedIds);
  }

  renderCountryInfo();
  renderComparison();
  requestGlobeDraw();
}

function clearActiveCountrySelection() {
  if (!activeCountryId) {
    return;
  }

  activeCountryId = null;
  cancelCountrySpeech();
  renderCountryInfo();
  renderComparison();
  requestGlobeDraw();
}

function removeCountryFromComparison(countryId) {
  setComparedCountries(
    comparedIds.filter((comparedId) => comparedId !== countryId),
    false,
  );
}

function hitTestCountry(event) {
  if (hitPathsDirty || hitPaths.size === 0) {
    rebuildHitPaths();
  }

  const rect = globeCanvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const context = globeContext;

  for (let index = countries.length - 1; index >= 0; index -= 1) {
    const country = countries[index];
    const path = hitPaths.get(country.id);

    if (path && context.isPointInPath(path, x, y)) {
      return country.id;
    }
  }

  return null;
}

function getPointerDistance(first, second) {
  return Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
}

function getPointerCenter(first, second) {
  return {
    clientX: (first.clientX + second.clientX) / 2,
    clientY: (first.clientY + second.clientY) / 2,
  };
}

function getPinchPointers() {
  return [...globePointers.values()].slice(0, 2);
}

function beginPinchGesture() {
  const [first, second] = getPinchPointers();

  if (!first || !second) {
    return;
  }

  const distance = getPointerDistance(first, second);

  if (distance < 8) {
    return;
  }

  pinchGesture = {
    startDistance: distance,
    startZoom: mapZoom,
  };
  pinchPointerIds.add(first.pointerId);
  pinchPointerIds.add(second.pointerId);
  globePointer = null;
}

function updatePinchGesture() {
  if (globePointers.size < 2) {
    return;
  }

  if (!pinchGesture) {
    beginPinchGesture();
  }

  if (!pinchGesture) {
    return;
  }

  const [first, second] = getPinchPointers();
  const distance = getPointerDistance(first, second);

  setMapZoom(
    pinchGesture.startZoom * (distance / pinchGesture.startDistance),
    getPointerCenter(first, second),
  );
}

function handleGlobePointerDown(event) {
  event.preventDefault();
  markMapInteraction();
  globeCanvas.setPointerCapture(event.pointerId);
  globePointers.set(event.pointerId, {
    pointerId: event.pointerId,
    clientX: event.clientX,
    clientY: event.clientY,
  });

  if (globePointers.size >= 2) {
    beginPinchGesture();
    return;
  }

  globePointer = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startLon: rotation.lon,
    startLat: rotation.lat,
    startPanX: mapPan.x,
    startPanY: mapPan.y,
    startZoom: mapZoom,
    moved: false,
  };
}

function handleGlobePointerMove(event) {
  markMapInteraction();
  scheduleSettledMapDraw();

  if (globePointers.has(event.pointerId)) {
    globePointers.set(event.pointerId, {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    });
  }

  if (globePointers.size >= 2 || pinchGesture) {
    event.preventDefault();
    updatePinchGesture();
    return;
  }

  if (!globePointer || globePointer.id !== event.pointerId) {
    return;
  }

  const deltaX = event.clientX - globePointer.startX;
  const deltaY = event.clientY - globePointer.startY;

  if (Math.abs(deltaX) + Math.abs(deltaY) > 4) {
    globePointer.moved = true;
    hasUserAdjustedMapView = true;
  }

  if (viewMode === "mercator") {
    mapPan = clampMercatorPan({
      x: globePointer.startPanX + deltaX,
      y: globePointer.startPanY + deltaY,
    });
    hitPathsDirty = true;
    requestGlobeDraw();
    return;
  }

  const zoomAdjustedDrag = 1 / Math.max(1, globePointer.startZoom);

  rotation = {
    lon: normalizeLongitude(
      globePointer.startLon - deltaX * 0.35 * zoomAdjustedDrag,
    ),
    lat: clamp(
      globePointer.startLat + deltaY * 0.28 * zoomAdjustedDrag,
      -68,
      68,
    ),
  };
  hitPathsDirty = true;

  requestGlobeDraw();
}

function handleGlobePointerUp(event) {
  const wasPinchPointer = pinchPointerIds.has(event.pointerId);
  globePointers.delete(event.pointerId);

  if (globeCanvas.hasPointerCapture(event.pointerId)) {
    globeCanvas.releasePointerCapture(event.pointerId);
  }

  if (wasPinchPointer || pinchGesture) {
    pinchGesture = null;
    globePointer = null;

    if (globePointers.size === 0) {
      pinchPointerIds.clear();
    }

    requestGlobeDraw();
    return;
  }

  if (!globePointer || globePointer.id !== event.pointerId) {
    return;
  }

  if (event.type === "pointercancel") {
    globePointer = null;
    return;
  }

  if (!globePointer.moved && isMapReady()) {
    const countryId = hitTestCountry(event);

    if (countryId) {
      addCountryToComparison(countryId);
    } else {
      clearActiveCountrySelection();
    }
  }

  globePointer = null;
  requestGlobeDraw();
}

function renderCountryInfo() {
  countryInfo.replaceChildren();

  const country = activeCountryId ? countryById.get(activeCountryId) : null;

  if (!country) {
    countryInfoPanel.hidden = true;
    countryInfoLeader.setAttribute("hidden", "");
    return;
  }

  countryInfoPanel.hidden = false;

  const main = document.createElement("article");
  main.className = "country-info-main";

  const title = document.createElement("div");
  title.className = "country-info-title";

  const flag = createFlagElement(country, "country-info-flag");

  const name = document.createElement("span");
  name.className = "country-info-name";

  const primaryName = document.createElement("strong");
  appendCountryNameWithRuby(primaryName, country);

  const speakButton = createCountrySpeakButton(
    country,
    "country-info-speak-button",
  );

  name.append(primaryName);

  const nameRow = document.createElement("div");
  nameRow.className = "country-info-name-row";
  nameRow.append(name, speakButton);
  title.append(flag, nameRow);

  const metrics = document.createElement("div");
  metrics.className = "country-info-metrics";

  [
    ["population", country.population],
    ["area", country.areaKm2],
  ].forEach(([kind, value]) => {
    const metric = document.createElement("div");
    metric.className = "country-info-metric";

    const labelElement = document.createElement("span");
    labelElement.append(createMetricLabelFragment(kind));

    const valueElement = document.createElement("strong");
    valueElement.append(createMetricValueFragment(kind, value));

    metric.append(labelElement, valueElement);
    metrics.append(metric);
  });

  main.append(title, metrics);
  countryInfo.append(main);
  requestAnimationFrame(updateCountryInfoOverlay);
}

function getActiveCountryAnchorPoint() {
  const country = activeCountryId ? countryById.get(activeCountryId) : null;
  const feature = activeCountryId ? getCountryFeature(activeCountryId) : null;

  if (!country || !feature) {
    return null;
  }

  const pathCentroid =
    viewMode === "mercator"
      ? mercatorPath.centroid(feature)
      : globePath.centroid(feature);
  const projected =
    pathCentroid && pathCentroid.every(Number.isFinite)
      ? pathCentroid
      : viewMode === "mercator"
        ? mercatorProjection(country.center)
        : isGeoPointVisible(country.center)
          ? globeProjection(country.center)
          : null;

  if (!projected || !projected.every(Number.isFinite)) {
    return null;
  }

  const canvasRect = globeCanvas.getBoundingClientRect();
  const workspaceRect = workspace.getBoundingClientRect();

  return {
    x: canvasRect.left - workspaceRect.left + projected[0],
    y: canvasRect.top - workspaceRect.top + projected[1],
  };
}

function updateCountryInfoOverlay() {
  const country = activeCountryId ? countryById.get(activeCountryId) : null;

  if (!country) {
    countryInfoPanel.hidden = true;
    countryInfoLeader.setAttribute("hidden", "");
    return;
  }

  const anchor = getActiveCountryAnchorPoint();

  if (!anchor) {
    countryInfoPanel.hidden = true;
    countryInfoLeader.setAttribute("hidden", "");
    return;
  }

  countryInfoPanel.hidden = false;

  const workspaceWidth = workspace.clientWidth;
  const workspaceHeight = workspace.clientHeight;
  const margin = 16;
  const gap = 92;
  const panelWidth = countryInfoPanel.offsetWidth || 320;
  const panelHeight = countryInfoPanel.offsetHeight || 180;
  const spaces = {
    above: anchor.y - margin,
    below: workspaceHeight - anchor.y - margin,
    left: anchor.x - margin,
    right: workspaceWidth - anchor.x - margin,
  };
  const placement =
    spaces.right >= panelWidth + gap
      ? "right"
      : spaces.left >= panelWidth + gap
        ? "left"
        : spaces.below >= panelHeight + gap
          ? "below"
          : spaces.above >= panelHeight + gap
            ? "above"
            : Object.entries(spaces).sort((a, b) => b[1] - a[1])[0][0];

  const rawLeft =
    placement === "right"
      ? anchor.x + gap
      : placement === "left"
        ? anchor.x - gap - panelWidth
        : anchor.x - panelWidth / 2;
  const rawTop =
    placement === "below"
      ? anchor.y + gap
      : placement === "above"
        ? anchor.y - gap - panelHeight
        : anchor.y - panelHeight / 2;
  const left = clamp(rawLeft, margin, workspaceWidth - panelWidth - margin);
  const top = clamp(rawTop, margin, workspaceHeight - panelHeight - margin);
  const lineEndX =
    placement === "right"
      ? left
      : placement === "left"
        ? left + panelWidth
        : clamp(anchor.x, left + 24, left + panelWidth - 24);
  const lineEndY =
    placement === "below"
      ? top
      : placement === "above"
        ? top + panelHeight
        : clamp(anchor.y, top + 24, top + panelHeight - 24);

  countryInfoPanel.style.setProperty("--info-left", `${left}px`);
  countryInfoPanel.style.setProperty("--info-top", `${top}px`);

  countryInfoLeader.removeAttribute("hidden");
  countryInfoLeaderLine.setAttribute("x1", anchor.x.toFixed(1));
  countryInfoLeaderLine.setAttribute("y1", anchor.y.toFixed(1));
  countryInfoLeaderLine.setAttribute("x2", lineEndX.toFixed(1));
  countryInfoLeaderLine.setAttribute("y2", lineEndY.toFixed(1));
}

function createEqualAreaProjection(country) {
  const center = country.compareCenter ?? country.center;

  return d3
    .geoAzimuthalEqualArea()
    .center([0, 0])
    .rotate([-center[0], -center[1]])
    .translate([0, 0])
    .scale(EARTH_RADIUS_KM)
    .precision(0.1);
}

function getProjectedShape(country, lightFrame = false) {
  const cacheKey = `${lightFrame ? "light" : "detail"}:${country.id}`;

  if (projectedShapeCache.has(cacheKey)) {
    return projectedShapeCache.get(cacheKey);
  }

  const feature = lightFrame
    ? getMapFeature(country.id, true)
    : getCountryFeature(country.id);

  if (!feature) {
    return null;
  }

  const projection = createEqualAreaProjection(country);
  const pathGenerator = d3.geoPath(projection);
  const bounds = pathGenerator.bounds(feature);
  const pathData = pathGenerator(feature);
  const projectedLabelPoint = projection(country.compareCenter ?? country.center);

  if (!pathData) {
    return null;
  }

  const padding = 80;
  const minX = bounds[0][0] - padding;
  const minY = bounds[0][1] - padding;
  const width = bounds[1][0] - bounds[0][0] + padding * 2;
  const height = bounds[1][1] - bounds[0][1] + padding * 2;
  const labelX =
    projectedLabelPoint && Number.isFinite(projectedLabelPoint[0])
      ? clamp(
          projectedLabelPoint[0] - minX,
          padding * 0.55,
          width - padding * 0.55,
        )
      : width / 2;
  const labelY =
    projectedLabelPoint && Number.isFinite(projectedLabelPoint[1])
      ? clamp(
          projectedLabelPoint[1] - minY,
          padding * 0.55,
          height - padding * 0.55,
        )
      : height / 2;
  const shape = {
    pathData,
    minX,
    minY,
    width,
    height,
    labelX,
    labelY,
  };

  projectedShapeCache.set(cacheKey, shape);
  return shape;
}

function getEstimatedItemSize(country) {
  const shape = getProjectedShape(country);

  if (!shape) {
    return {
      width: 160,
      height: 180,
    };
  }

  const pxPerKm = getPxPerKm();

  return {
    width: Math.max(56, shape.width * pxPerKm),
    height: Math.max(56, shape.height * pxPerKm),
  };
}

function layoutComparedItems(ids) {
  const canvasWidth = Math.max(300, comparisonCanvas.clientWidth);
  const leftPadding = 22;
  const topPadding = 22;
  const gap = 18;
  let x = leftPadding;
  let y = topPadding;
  let rowHeight = 0;

  ids.forEach((countryId) => {
    const country = countryById.get(countryId);

    if (!country) {
      return;
    }

    const size = getEstimatedItemSize(country);
    const maxX = Math.max(leftPadding, canvasWidth - size.width - leftPadding);

    if (x > leftPadding && x + size.width > canvasWidth - leftPadding) {
      x = leftPadding;
      y += rowHeight + gap;
      rowHeight = 0;
    }

    comparePositions.set(countryId, {
      x: Math.min(x, maxX),
      y,
    });

    x += Math.min(size.width, canvasWidth - leftPadding * 2) + gap;
    rowHeight = Math.max(rowHeight, size.height);
  });
}

function setComparedCountries(ids, shouldArrange = false) {
  comparedIds.splice(0, comparedIds.length, ...ids);

  if (activeCountryId && !comparedIds.includes(activeCountryId)) {
    activeCountryId = null;
    cancelCountrySpeech();
    renderCountryInfo();
    requestGlobeDraw();
  }

  [...comparePositions.keys()].forEach((countryId) => {
    if (!comparedIds.includes(countryId)) {
      comparePositions.delete(countryId);
    }
  });

  const hasNewCountry = comparedIds.some(
    (countryId) => !comparePositions.has(countryId),
  );

  if (shouldArrange || hasNewCountry) {
    layoutComparedItems(comparedIds);
  }

  renderComparison();
}

function createComparisonItem(country) {
  const shape = getProjectedShape(country);
  const lightShape = getProjectedShape(country, true) ?? shape;

  if (!shape) {
    return null;
  }

  const item = document.createElement("article");
  item.className = "compare-item";
  item.classList.toggle("compare-item-active", country.id === activeCountryId);
  item.dataset.countryId = country.id;
  item.style.zIndex = String(zIndexCounter);

  const removeButton = document.createElement("button");
  removeButton.className = "compare-remove-button";
  removeButton.type = "button";
  removeButton.setAttribute(
    "aria-label",
    isEnglishMode()
      ? `Remove ${getCountryDisplayName(country)}`
      : `${getCountryDisplayName(country)}を外す`,
  );
  removeButton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7l10 10" />
      <path d="M17 7 7 17" />
    </svg>
  `;
  removeButton.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  removeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    removeCountryFromComparison(country.id);
  });

  const pxPerKm = getPxPerKm();
  const svgWidth = Math.max(56, shape.width * pxPerKm);
  const svgHeight = Math.max(56, shape.height * pxPerKm);
  const scaleX = svgWidth / shape.width;
  const scaleY = svgHeight / shape.height;
  const isCompact = Math.min(svgWidth, svgHeight) < 120;

  item.classList.toggle("compare-item-compact", isCompact);
  item.style.width = `${svgWidth.toFixed(1)}px`;
  item.style.height = `${svgHeight.toFixed(1)}px`;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("country-svg");
  svg.setAttribute(
    "viewBox",
    `${shape.minX} ${shape.minY} ${shape.width} ${shape.height}`,
  );
  svg.setAttribute("width", svgWidth.toFixed(1));
  svg.setAttribute("height", svgHeight.toFixed(1));
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.classList.add("country-shape");
  path.dataset.detailD = shape.pathData;
  path.dataset.lightD = lightShape.pathData;
  path.setAttribute(
    "d",
    comparisonCanvas.classList.contains("comparison-canvas-light")
      ? lightShape.pathData
      : shape.pathData,
  );
  path.setAttribute("fill", hexToRgba(country.color, 0.76));
  svg.append(path);

  const label = document.createElement("div");
  label.className = "compare-country-label";
  label.style.left = `${(shape.labelX * scaleX).toFixed(1)}px`;
  label.style.top = `${(shape.labelY * scaleY).toFixed(1)}px`;
  const compareLabelSize = clamp(Math.max(svgWidth, svgHeight) / 8, 11, 18);
  label.style.setProperty(
    "--compare-label-size",
    `${compareLabelSize.toFixed(1)}px`,
  );

  const flag = createFlagElement(country, "compare-flag");
  const flagWrap = document.createElement("span");
  flagWrap.className = "compare-flag-wrap";
  const flagActions = document.createElement("span");
  flagActions.className = "compare-flag-actions";
  flagActions.append(
    createCountrySpeakButton(
      country,
      "country-info-speak-button compare-speak-button",
    ),
    removeButton,
  );
  flagWrap.append(flagActions, flag);

  const name = document.createElement("span");
  name.className = "compare-country-name";

  const primaryName = document.createElement("strong");
  appendCountryNameWithRuby(primaryName, country);

  name.append(primaryName);

  const nameRow = document.createElement("span");
  nameRow.className = "compare-country-name-row";
  nameRow.append(name);

  label.append(flagWrap, nameRow);

  if (showPopulationIcons) {
    label.append(createPopulationIconCluster(country));
  }

  item.append(svg, label);
  item.addEventListener("pointerdown", handleComparePointerDown);

  const rawPosition = comparePositions.get(country.id) ?? { x: 22, y: 22 };
  const position = getFreeItemPosition(rawPosition.x, rawPosition.y);
  comparePositions.set(country.id, position);
  item.style.left = `${position.x}px`;
  item.style.top = `${position.y}px`;

  return item;
}

function setCompareScale(nextScale, focusPoint = null) {
  const previousScale = compareScale;
  const clampedScale = clamp(nextScale, COMPARE_MIN_SCALE, COMPARE_MAX_SCALE);

  if (Math.abs(clampedScale - previousScale) < 0.001) {
    return;
  }

  if (focusPoint && previousScale > 0) {
    const rect = comparisonCanvas.getBoundingClientRect();
    const focusX = focusPoint.clientX - rect.left;
    const focusY = focusPoint.clientY - rect.top;
    const ratio = clampedScale / previousScale;

    comparedIds.forEach((countryId) => {
      const position = comparePositions.get(countryId);

      if (!position) {
        return;
      }

      comparePositions.set(countryId, {
        x: focusX - (focusX - position.x) * ratio,
        y: focusY - (focusY - position.y) * ratio,
      });
    });

    compareGridOffset = {
      x: focusX - (focusX - compareGridOffset.x) * ratio,
      y: focusY - (focusY - compareGridOffset.y) * ratio,
    };
    updateComparisonCanvasBackground();
  }

  compareScale = clampedScale;
  renderComparison();
}

function handleCompareWheel(event) {
  event.preventDefault();
  const zoomFactor = Math.exp(-event.deltaY * 0.0015);

  setCompareScale(compareScale * zoomFactor, {
    clientX: event.clientX,
    clientY: event.clientY,
  });
}

function renderComparison() {
  comparisonCanvas
    .querySelectorAll(".compare-item")
    .forEach((item) => item.remove());

  updateCompareCountBadge();

  if (clearCanvasButton) {
    clearCanvasButton.disabled = !isMapReady() || comparedIds.length === 0;
  }

  if (mapLoadState === "loading") {
    emptyState.hidden = false;
    setUiMessage(emptyState, "dataLoading");
    return;
  }

  if (mapLoadState === "error") {
    emptyState.hidden = false;
    setUiMessage(emptyState, "dataError");
    return;
  }

  emptyState.hidden = comparedIds.length > 0;
  setUiMessage(emptyState, "empty");

  comparedIds.forEach((countryId) => {
    const country = countryById.get(countryId);

    if (!country) {
      return;
    }

    const item = createComparisonItem(country);

    if (item) {
      comparisonCanvas.append(item);
    }
  });
}

function getCanvasPoint(event) {
  const rect = comparisonCanvas.getBoundingClientRect();

  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function getComparePanelMargin() {
  if (window.matchMedia("(max-width: 640px)").matches) {
    return 10;
  }

  if (window.matchMedia("(max-width: 900px)").matches) {
    return 14;
  }

  return 20;
}

function updateComparisonCanvasBackground() {
  comparisonCanvas.style.backgroundPosition = `${compareGridOffset.x}px ${compareGridOffset.y}px`;
}

function setComparisonLightMode(isLight) {
  comparisonCanvas.classList.toggle("comparison-canvas-light", isLight);
  comparisonCanvas.querySelectorAll(".country-shape").forEach((path) => {
    const nextPath = isLight ? path.dataset.lightD : path.dataset.detailD;

    if (nextPath) {
      path.setAttribute("d", nextPath);
    }
  });
}

function finishComparisonLightModeIfIdle() {
  if (!dragItem && !compareViewDrag && !comparePinchGesture) {
    setComparisonLightMode(false);
  }
}

function clampComparePanelPosition(left, top) {
  const { width, height } = getVisibleViewportSize();
  const margin = getComparePanelMargin();
  const panelWidth = comparePanel.offsetWidth || 0;
  const panelHeight = comparePanel.offsetHeight || 0;
  const maxLeft = Math.max(margin, width - panelWidth - margin);
  const maxTop = Math.max(margin, height - panelHeight - margin);

  return {
    left: clamp(left, margin, maxLeft),
    top: clamp(top, margin, maxTop),
  };
}

function setComparePanelPosition(left, top) {
  const position = clampComparePanelPosition(left, top);
  comparePanel.style.left = `${position.left}px`;
  comparePanel.style.top = `${position.top}px`;
}

function clampComparePanelToViewport() {
  const left = comparePanel.offsetLeft || getComparePanelMargin();
  const top = comparePanel.offsetTop || getComparePanelMargin();
  setComparePanelPosition(left, top);
}

function getFreeItemPosition(x, y) {
  return {
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
  };
}

function getComparePinchPointers() {
  return [...comparePointers.values()].slice(0, 2);
}

function applyCompareViewOffset(deltaX, deltaY) {
  if (!compareViewDrag) {
    return;
  }

  comparedIds.forEach((countryId) => {
    const startPosition =
      compareViewDrag.startPositions.get(countryId) ?? { x: 22, y: 22 };
    const next = {
      x: startPosition.x + deltaX,
      y: startPosition.y + deltaY,
    };
    comparePositions.set(countryId, next);

    const element = comparisonCanvas.querySelector(
      `[data-country-id="${countryId}"]`,
    );

    if (element) {
      element.style.left = `${next.x}px`;
      element.style.top = `${next.y}px`;
    }
  });

  compareGridOffset = {
    x: compareViewDrag.startGridX + deltaX,
    y: compareViewDrag.startGridY + deltaY,
  };
  updateComparisonCanvasBackground();
}

function cancelCompareDrag() {
  if (!dragItem) {
    return;
  }

  if (dragItem.element.hasPointerCapture(dragItem.pointerId)) {
    dragItem.element.releasePointerCapture(dragItem.pointerId);
  }

  dragItem.element.classList.remove("compare-item-dragging");
  dragItem = null;
  finishComparisonLightModeIfIdle();
}

function cancelCompareViewDrag() {
  if (!compareViewDrag) {
    return;
  }

  if (comparisonCanvas.hasPointerCapture(compareViewDrag.pointerId)) {
    comparisonCanvas.releasePointerCapture(compareViewDrag.pointerId);
  }

  comparisonCanvas.classList.remove("comparison-canvas-panning");
  compareViewDrag = null;
  finishComparisonLightModeIfIdle();
}

function beginComparePinchGesture() {
  const [first, second] = getComparePinchPointers();

  if (!first || !second) {
    return;
  }

  const distance = getPointerDistance(first, second);

  if (distance < 8) {
    return;
  }

  comparePinchGesture = {
    startDistance: distance,
    startScale: compareScale,
  };
  comparePinchPointerIds.add(first.pointerId);
  comparePinchPointerIds.add(second.pointerId);
  cancelCompareDrag();
  cancelCompareViewDrag();
  setComparisonLightMode(true);
}

function updateComparePinchGesture() {
  if (comparePointers.size < 2) {
    return;
  }

  if (!comparePinchGesture) {
    beginComparePinchGesture();
  }

  if (!comparePinchGesture) {
    return;
  }

  const [first, second] = getComparePinchPointers();
  const distance = getPointerDistance(first, second);

  setCompareScale(
    comparePinchGesture.startScale *
      (distance / comparePinchGesture.startDistance),
    getPointerCenter(first, second),
  );
}

function handleComparePanelPointerDown(event) {
  if (event.target.closest("button")) {
    return;
  }

  comparePanelDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startLeft: comparePanel.offsetLeft,
    startTop: comparePanel.offsetTop,
  };
  comparePanel.classList.add("compare-panel-dragging");
  comparePanel.setPointerCapture(event.pointerId);
  event.preventDefault();
}

function handleComparePanelPointerMove(event) {
  if (!comparePanelDrag || comparePanelDrag.pointerId !== event.pointerId) {
    return;
  }

  setComparePanelPosition(
    comparePanelDrag.startLeft + event.clientX - comparePanelDrag.startX,
    comparePanelDrag.startTop + event.clientY - comparePanelDrag.startY,
  );
}

function handleComparePanelPointerUp(event) {
  if (!comparePanelDrag || comparePanelDrag.pointerId !== event.pointerId) {
    return;
  }

  if (comparePanel.hasPointerCapture(event.pointerId)) {
    comparePanel.releasePointerCapture(event.pointerId);
  }

  comparePanel.classList.remove("compare-panel-dragging");
  comparePanelDrag = null;
}

function handleCompareCanvasPointerDown(event) {
  if (event.target.closest("button")) {
    return;
  }

  const isCountryDrag = Boolean(event.target.closest(".compare-item"));

  comparePointers.set(event.pointerId, {
    pointerId: event.pointerId,
    clientX: event.clientX,
    clientY: event.clientY,
  });

  if (comparePointers.size >= 2) {
    event.preventDefault();
    beginComparePinchGesture();
    return;
  }

  if (!isCountryDrag && comparePointers.size === 1) {
    compareViewDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startGridX: compareGridOffset.x,
      startGridY: compareGridOffset.y,
      startPositions: new Map(comparePositions),
    };
    comparisonCanvas.classList.add("comparison-canvas-panning");
    setComparisonLightMode(true);
    comparisonCanvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
}

function toggleComparePanelSize() {
  setComparePanelMode(comparePanelMode === "full" ? "initial" : "full");
}

function getCompareExpandIcon(mode) {
  if (mode === "full") {
    return `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 8h8v8H8z" />
        <path d="M5 11v8h8" />
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7h10v10H7z" />
    </svg>
  `;
}

function updateComparePanelActionLabels() {
  compareMinimizeButton.setAttribute(
    "aria-label",
    isEnglishMode()
      ? "Minimize Selected Countries Panel"
      : "選んだ国パネルを最小化",
  );
  compareMinimizeButton.setAttribute(
    "aria-pressed",
    String(comparePanelMode === "minimized"),
  );
  compareExpandButton.setAttribute(
    "aria-pressed",
    String(comparePanelMode === "full"),
  );
  compareExpandButton.setAttribute(
    "aria-label",
    comparePanelMode === "full"
      ? isEnglishMode()
        ? "Restore Selected Countries Panel"
        : "選んだ国パネルを元の大きさに戻す"
      : isEnglishMode()
        ? "Maximize Selected Countries Panel"
        : "選んだ国パネルを最大化",
  );
}

function setComparePanelMode(mode) {
  const nextMode = COMPARE_PANEL_MODES.includes(mode) ? mode : "initial";
  const wasFull = comparePanelMode === "full";
  const wasMinimized = comparePanelMode === "minimized";

  if (
    comparePanelMode === "initial" &&
    (nextMode === "full" || nextMode === "minimized")
  ) {
    comparePanelRestoredPosition = {
      left: comparePanel.offsetLeft || getComparePanelMargin(),
      top: comparePanel.offsetTop || getComparePanelMargin(),
    };
  }

  comparePanelMode = nextMode;
  comparePanel.classList.remove("compare-panel-half");
  comparePanel.classList.toggle("compare-panel-full", comparePanelMode === "full");
  comparePanel.classList.toggle(
    "compare-panel-minimized",
    comparePanelMode === "minimized",
  );

  if (comparePanelMode === "full") {
    const margin = getComparePanelMargin();
    setComparePanelPosition(margin, margin);
  } else if (comparePanelMode === "minimized") {
    const margin = getComparePanelMargin();
    setComparePanelPosition(margin, margin);
  } else if (wasFull && comparePanelRestoredPosition) {
    setComparePanelPosition(
      comparePanelRestoredPosition.left,
      comparePanelRestoredPosition.top,
    );
    comparePanelRestoredPosition = null;
  } else if (wasMinimized && comparePanelRestoredPosition) {
    setComparePanelPosition(
      comparePanelRestoredPosition.left,
      comparePanelRestoredPosition.top,
    );
    comparePanelRestoredPosition = null;
  } else {
    clampComparePanelToViewport();
  }

  updateComparePanelActionLabels();
  compareExpandButton.dataset.panelMode = comparePanelMode;
  compareExpandButton.innerHTML = getCompareExpandIcon(comparePanelMode);
}

function handleComparePointerDown(event) {
  if (comparePinchGesture || comparePointers.size >= 2) {
    event.preventDefault();
    return;
  }

  const item = event.currentTarget;
  const countryId = item.dataset.countryId;
  const pointer = getCanvasPoint(event);
  const position = comparePositions.get(countryId) ?? {
    x: item.offsetLeft,
    y: item.offsetTop,
  };

  dragItem = {
    id: countryId,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
    offsetX: pointer.x - position.x,
    offsetY: pointer.y - position.y,
    element: item,
  };
  zIndexCounter += 1;
  item.style.zIndex = String(zIndexCounter);
  item.classList.add("compare-item-dragging");
  setComparisonLightMode(true);
  item.setPointerCapture(event.pointerId);
  event.preventDefault();
}

function handleComparePointerMove(event) {
  if (comparePointers.has(event.pointerId)) {
    comparePointers.set(event.pointerId, {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    });
  }

  if (comparePointers.size >= 2 || comparePinchGesture) {
    event.preventDefault();
    updateComparePinchGesture();
    return;
  }

  if (compareViewDrag && compareViewDrag.pointerId === event.pointerId) {
    event.preventDefault();
    applyCompareViewOffset(
      event.clientX - compareViewDrag.startX,
      event.clientY - compareViewDrag.startY,
    );
    return;
  }

  if (!dragItem || dragItem.pointerId !== event.pointerId) {
    return;
  }

  if (
    Math.abs(event.clientX - dragItem.startX) +
      Math.abs(event.clientY - dragItem.startY) >
    4
  ) {
    dragItem.moved = true;
  }

  const pointer = getCanvasPoint(event);
  const next = getFreeItemPosition(
    pointer.x - dragItem.offsetX,
    pointer.y - dragItem.offsetY,
  );

  comparePositions.set(dragItem.id, next);
  dragItem.element.style.left = `${next.x}px`;
  dragItem.element.style.top = `${next.y}px`;
}

function handleComparePointerUp(event) {
  const wasPinchPointer = comparePinchPointerIds.has(event.pointerId);
  comparePointers.delete(event.pointerId);

  if (compareViewDrag && compareViewDrag.pointerId === event.pointerId) {
    cancelCompareViewDrag();
    return;
  }

  if (wasPinchPointer || comparePinchGesture) {
    comparePinchGesture = null;

    if (comparePointers.size === 0) {
      comparePinchPointerIds.clear();
    }

    finishComparisonLightModeIfIdle();
    return;
  }

  if (!dragItem || dragItem.pointerId !== event.pointerId) {
    return;
  }

  if (dragItem.element.hasPointerCapture(event.pointerId)) {
    dragItem.element.releasePointerCapture(event.pointerId);
  }

  const clickedCountryId = dragItem.id;
  const wasClick = !dragItem.moved;

  dragItem.element.classList.remove("compare-item-dragging");
  dragItem = null;

  if (wasClick && countryById.has(clickedCountryId)) {
    activeCountryId = clickedCountryId;
    renderCountryInfo();
    renderComparison();
    requestGlobeDraw();
  }

  finishComparisonLightModeIfIdle();
}

function updateMapControls() {
  const isZoomedViewport = isZoomedGlobeViewport();

  globeCanvas.classList.toggle("map-canvas-mercator", viewMode === "mercator");
  globeCanvas.classList.toggle(
    "map-canvas-zoomed",
    isZoomedViewport,
  );
  globeShell.classList.toggle("globe-shell-map", viewMode === "mercator");
  globeShell.classList.toggle(
    "globe-shell-zoomed",
    isZoomedViewport,
  );

  mapModeInputs.forEach((input) => {
    input.checked = input.value === viewMode;
  });

  resizeGlobeCanvas();
}

function updateLanguageControls() {
  languageModeInputs.forEach((input) => {
    input.checked = input.value === languageMode;
  });
  document.documentElement.lang = isEnglishMode() ? "en" : "ja";
  updateStaticLanguageUi();
  updatePopulationToggleButton();
}

function setLanguageMode(nextMode) {
  const normalizedMode = nextMode === "en" ? "en" : "ja";

  if (languageMode === normalizedMode) {
    return;
  }

  languageMode = normalizedMode;
  updateLanguageControls();
  renderCountryInfo();
  renderComparison();
  requestGlobeDraw();
}

function getMercatorCenterCoordinates() {
  const width = globeCanvas.width;
  const height = globeCanvas.height;

  if (!width || !height) {
    return null;
  }

  configureMercatorProjection();
  const center = mercatorProjection.invert([width / 2, height / 2]);

  return center?.every(Number.isFinite) ? center : null;
}

function getCurrentViewCenterCoordinates(mode = viewMode) {
  if (mode === "mercator") {
    return getMercatorCenterCoordinates();
  }

  return [rotation.lon, rotation.lat];
}

function setGlobeCenterCoordinates(coordinates) {
  if (!coordinates?.every(Number.isFinite)) {
    return;
  }

  rotation = {
    lon: normalizeLongitude(coordinates[0]),
    lat: clamp(coordinates[1], -68, 68),
  };
}

function setMercatorCenterCoordinates(coordinates) {
  if (!coordinates?.every(Number.isFinite)) {
    return;
  }

  const width = globeCanvas.width;
  const height = globeCanvas.height;

  if (!width || !height) {
    return;
  }

  const latitude = clamp(
    coordinates[1],
    -WEB_MERCATOR_LATITUDE_LIMIT,
    WEB_MERCATOR_LATITUDE_LIMIT,
  );
  const longitude = normalizeLongitude(coordinates[0]);
  const scale = getMercatorFitScale(width, height, 18) * mapZoom;
  const longitudeRadians =
    (getLongitudeOffsetFromMercatorCenter(longitude) * Math.PI) / 180;
  const latitudeRadians = (latitude * Math.PI) / 180;
  const mercatorY = Math.log(Math.tan(Math.PI / 4 + latitudeRadians / 2));

  mapPan = clampMercatorPan(
    {
      x: -scale * longitudeRadians,
      y: scale * mercatorY,
    },
    mapZoom,
  );
}

function setViewMode(nextMode) {
  const previousMode = viewMode;
  const normalizedMode = nextMode === "mercator" ? "mercator" : "globe";

  if (previousMode === normalizedMode) {
    updateMapControls();
    return;
  }

  const viewCenter = getCurrentViewCenterCoordinates(previousMode);
  const targetCenter =
    previousMode === "globe" &&
    normalizedMode === "mercator" &&
    !hasUserAdjustedMapView
      ? [MERCATOR_CENTER_LONGITUDE, 0]
      : viewCenter;
  const transitionZoom = getModeTransitionZoom(
    previousMode,
    normalizedMode,
    targetCenter,
    mapZoom,
  );

  viewMode = normalizedMode;
  mapZoom = transitionZoom;
  hitPathsDirty = true;

  if (viewMode === "mercator") {
    setMercatorCenterCoordinates(targetCenter);
  } else {
    setGlobeCenterCoordinates(targetCenter);
  }

  mapPan = clampMercatorPan(mapPan, mapZoom);
  updateMapControls();
  requestGlobeDraw();
}

function setMapZoom(nextZoom, focusPoint = null) {
  markMapInteraction();
  hasUserAdjustedMapView = true;
  const previousZoom = mapZoom;
  const clampedZoom = clamp(nextZoom, getMinMapZoom(), 20);
  hitPathsDirty = true;

  if (focusPoint && viewMode === "mercator" && previousZoom > 0) {
    const rect = globeCanvas.getBoundingClientRect();
    const focusX = focusPoint.clientX - rect.left;
    const focusY = focusPoint.clientY - rect.top;
    const centerX = globeCanvas.width / 2;
    const centerY = globeCanvas.height / 2;
    const zoomRatio = clampedZoom / previousZoom;

    mapPan = {
      x: focusX - centerX - (focusX - centerX - mapPan.x) * zoomRatio,
      y: focusY - centerY - (focusY - centerY - mapPan.y) * zoomRatio,
    };
  }

  mapZoom = clampedZoom;
  mapPan = clampMercatorPan(mapPan, mapZoom);
  updateMapControls();
  requestGlobeDraw();
  scheduleSettledMapDraw();
}

function handleMapWheel(event) {
  event.preventDefault();
  const zoomFactor = Math.exp(-event.deltaY * 0.0015);

  setMapZoom(mapZoom * zoomFactor, {
    clientX: event.clientX,
    clientY: event.clientY,
  });
}

function getFlagFromAlpha2(alpha2) {
  const code = String(alpha2 ?? "").toUpperCase();

  if (!/^[A-Z]{2}$/.test(code)) {
    return "";
  }

  return [...code]
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join("");
}

function getFeatureAreaKm2(feature) {
  return Math.round(d3.geoArea(feature) * EARTH_RADIUS_KM * EARTH_RADIUS_KM);
}

function getFeatureCenter(feature) {
  const center = d3.geoCentroid(feature);

  if (!center.every(Number.isFinite)) {
    return [0, 0];
  }

  return center;
}

function getFeatureName(feature, isoNumeric) {
  return (
    feature.properties?.name ??
    feature.properties?.NAME ??
    feature.properties?.name_en ??
    `Country ${isoNumeric}`
  );
}

function createCountryFromFeature(feature, index, restMetadataByIso) {
  const isoNumeric = normalizeIsoNumeric(feature.id);
  const featured = featuredMetadataByIso.get(isoNumeric);
  const restMetadata = restMetadataByIso.get(isoNumeric);
  const fallbackName = getFeatureName(feature, isoNumeric);
  const featureCenter = getFeatureCenter(feature);
  const id =
    featured?.id ??
    `country-${isoNumeric.replace(/[^a-zA-Z0-9]/g, "") || index}`;

  return {
    id,
    isoNumeric,
    alpha2: restMetadata?.alpha2 ?? null,
    ja: featured?.ja ?? restMetadata?.ja ?? fallbackName,
    en: featured?.en ?? restMetadata?.en ?? fallbackName,
    flag:
      featured?.flag ??
      restMetadata?.flag ??
      getFlagFromAlpha2(restMetadata?.alpha2),
    flagUrl: restMetadata?.flagUrl ?? null,
    population: featured?.population ?? restMetadata?.population ?? null,
    areaKm2: featured?.areaKm2 ?? restMetadata?.areaKm2 ?? getFeatureAreaKm2(feature),
    center: featured?.center ?? featureCenter,
    compareCenter: featured?.center ?? featureCenter,
    capitalCenter: restMetadata?.capitalCenter ?? null,
    color: featured?.color ?? COLOR_PALETTE[index % COLOR_PALETTE.length],
    reading: getCountryReading(featured?.ja ?? restMetadata?.ja ?? fallbackName),
  };
}

function parseRestCountryData(records) {
  return new Map(
    records
      .filter((record) => record.ccn3)
      .map((record) => {
        const isoNumeric = normalizeIsoNumeric(record.ccn3);
        const englishName = record.name?.common ?? `Country ${isoNumeric}`;
        const japaneseName = record.translations?.jpn?.common ?? englishName;

        return [
          isoNumeric,
          {
            alpha2: record.cca2,
            areaKm2: Number.isFinite(record.area) ? record.area : null,
            capitalCenter: Array.isArray(record.capitalInfo?.latlng)
              ? [record.capitalInfo.latlng[1], record.capitalInfo.latlng[0]]
              : null,
            en: englishName,
            flag: record.flag ?? getFlagFromAlpha2(record.cca2),
            flagUrl: /^[A-Z]{2}$/.test(record.cca2 ?? "")
              ? `https://flagcdn.com/w320/${record.cca2.toLowerCase()}.png`
              : null,
            ja: japaneseName,
            population: Number.isFinite(record.population)
              ? record.population
              : null,
          },
        ];
      }),
  );
}

async function loadRestCountryMetadata() {
  try {
    return parseRestCountryData(
      await fetchJsonWithCache(
        REST_COUNTRIES_URL,
        COUNTRY_METADATA_CACHE_MAX_AGE_MS,
      ),
    );
  } catch {
    return new Map();
  }
}

function parseWorldData(topology, restMetadataByIso) {
  const countriesFeatureCollection = topojson.feature(
    topology,
    topology.objects.countries,
  );
  const countriesByIso = new Map();

  countriesFeatureCollection.features
    .filter((feature) => feature.id && feature.geometry)
    .forEach((feature) => {
      const isoNumeric = normalizeIsoNumeric(feature.id);
      const existingFeature = countriesByIso.get(isoNumeric);

      if (
        !existingFeature ||
        getFeatureAreaKm2(feature) > getFeatureAreaKm2(existingFeature)
      ) {
        countriesByIso.set(isoNumeric, feature);
      }
    });

  const featureCountries = [...countriesByIso.values()]
    .map((feature, index) =>
      createCountryFromFeature(feature, index, restMetadataByIso),
    )
    .sort((a, b) => a.ja.localeCompare(b.ja, "ja"));

  countries = featureCountries;
  refreshCountryIndex();
  featureByCountryId.clear();

  countries.forEach((country) => {
    const feature = countriesByIso.get(country.isoNumeric);

    if (feature) {
      featureByCountryId.set(country.id, feature);
    }
  });

  landFeature = topology.objects.land
    ? topojson.feature(topology, topology.objects.land)
    : countriesFeatureCollection;
  projectedShapeCache.clear();
}

function parseLightWorldData(topology) {
  const countriesFeatureCollection = topojson.feature(
    topology,
    topology.objects.countries,
  );
  const lightCountriesByIso = new Map();

  countriesFeatureCollection.features
    .filter((feature) => feature.id && feature.geometry)
    .forEach((feature) => {
      const isoNumeric = normalizeIsoNumeric(feature.id);
      const existingFeature = lightCountriesByIso.get(isoNumeric);

      if (
        !existingFeature ||
        getFeatureAreaKm2(feature) > getFeatureAreaKm2(existingFeature)
      ) {
        lightCountriesByIso.set(isoNumeric, feature);
      }
    });

  lightFeatureByCountryId.clear();
  countries.forEach((country) => {
    const feature = lightCountriesByIso.get(country.isoNumeric);

    if (feature) {
      lightFeatureByCountryId.set(country.id, feature);
    }
  });

  lightLandFeature = topology.objects.land
    ? topojson.feature(topology, topology.objects.land)
    : countriesFeatureCollection;
  projectedShapeCache.clear();
}

async function loadLightWorldTopology() {
  try {
    return await fetchJsonWithCache(
      LIGHT_WORLD_TOPOJSON_URL,
      WORLD_DATA_CACHE_MAX_AGE_MS,
    );
  } catch {
    return null;
  }
}

async function loadWorldData() {
  try {
    const [topology, lightTopology, restMetadataByIso] = await Promise.all([
      fetchJsonWithCache(WORLD_TOPOJSON_URL, WORLD_DATA_CACHE_MAX_AGE_MS),
      loadLightWorldTopology(),
      loadRestCountryMetadata(),
    ]);

    parseWorldData(topology, restMetadataByIso);

    if (lightTopology) {
      parseLightWorldData(lightTopology);
    } else {
      lightFeatureByCountryId.clear();
      lightLandFeature = null;
    }

    mapLoadState = "ready";
    if (activeCountryId && !countryById.has(activeCountryId)) {
      activeCountryId = null;
    }
    renderCountryInfo();
    setComparedCountries(
      comparedIds.filter((countryId) => countryById.has(countryId)),
      true,
    );
    requestGlobeDraw();
  } catch {
    mapLoadState = "error";
    renderCountryInfo();
    renderComparison();
    requestGlobeDraw();
  }
}

function initialize() {
  updateViewportMetrics();
  setComparePanelMode("initial");
  renderCountryInfo();
  renderComparison();
  updateMapControls();
  updateLanguageControls();
  loadWorldData();

  globeCanvas.addEventListener("pointerdown", handleGlobePointerDown);
  globeCanvas.addEventListener("pointermove", handleGlobePointerMove);
  globeCanvas.addEventListener("pointerup", handleGlobePointerUp);
  globeCanvas.addEventListener("pointercancel", handleGlobePointerUp);
  globeCanvas.addEventListener("wheel", handleMapWheel, { passive: false });

  if (clearCanvasButton) {
    clearCanvasButton.addEventListener("click", () => {
      setComparedCountries([], true);
    });
  }

  if (populationToggleButton) {
    populationToggleButton.addEventListener("click", togglePopulationIcons);
  }

  compareMinimizeButton.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  compareMinimizeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setComparePanelMode("minimized");
  });

  compareExpandButton.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  compareExpandButton.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleComparePanelSize();
  });

  compareToolbar.addEventListener("pointerdown", handleComparePanelPointerDown);
  comparePanel.addEventListener("pointermove", handleComparePanelPointerMove);
  comparePanel.addEventListener("pointerup", handleComparePanelPointerUp);
  comparePanel.addEventListener("pointercancel", handleComparePanelPointerUp);

  mapModeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        setViewMode(input.value);
      }
    });
  });

  languageModeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        setLanguageMode(input.value);
      }
    });
  });

  comparisonCanvas.addEventListener(
    "pointerdown",
    handleCompareCanvasPointerDown,
    true,
  );
  comparisonCanvas.addEventListener("pointermove", handleComparePointerMove);
  comparisonCanvas.addEventListener("pointerup", handleComparePointerUp);
  comparisonCanvas.addEventListener("pointercancel", handleComparePointerUp);
  comparisonCanvas.addEventListener("wheel", handleCompareWheel, {
    passive: false,
  });

  if ("ResizeObserver" in window) {
    const globeObserver = new ResizeObserver(resizeGlobeCanvas);
    globeObserver.observe(globeCanvas);

    const comparisonObserver = new ResizeObserver(() => {
      comparedIds.forEach((countryId) => {
        const element = comparisonCanvas.querySelector(
          `[data-country-id="${countryId}"]`,
        );

        if (!element) {
          return;
        }

        const position = comparePositions.get(countryId);

        if (!position) {
          return;
        }

        const next = getFreeItemPosition(position.x, position.y);
        comparePositions.set(countryId, next);
        element.style.left = `${next.x}px`;
        element.style.top = `${next.y}px`;
      });
    });
    comparisonObserver.observe(comparisonCanvas);
  }

  window.addEventListener("resize", handleViewportChange);
  window.addEventListener("orientationchange", handleViewportChange);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", handleViewportChange);
    window.visualViewport.addEventListener("scroll", handleViewportChange);
  }
}

initialize();
