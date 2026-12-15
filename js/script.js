const temperatureInput = document.querySelector("#temperature");
const durationInput = document.querySelector("#duration");
const temperatureValue = document.querySelector("#temperature-value");
const durationValue = document.querySelector("#duration-value");
const heatDose = document.querySelector("#heat-dose");
const coralStatus = document.querySelector("#coral-status");
const bleachedCoral = document.querySelector("#bleached-coral");
const bleachedCoralDetails = document.querySelector("#bleached-coral-details");
const heatHaze = document.querySelector(".heat-haze");
const algaeCells = document.querySelectorAll(".algae-cells");
const scene = document.querySelector(".ocean-scene");
const tooltip = document.querySelector("#coral-tooltip");
const tooltipColony = document.querySelector("#tooltip-colony");
const tooltipState = document.querySelector("#tooltip-state");
const tooltipMessage = document.querySelector("#tooltip-message");
const algaeGlyph = document.querySelector(".algae-glyph svg");
const algaePercent = document.querySelector("#algae-percent");
const algaeFill = document.querySelector("#algae-fill");
let selectedColony = null;
let touchFocusedColony = null;
let scenario = { heatDose: 0, bleaching: 0, algaeRetained: 1, deadCoralDisplay: false };

function updateScenario() {
  const temperature = Number(temperatureInput.value);
  const weeks = Number(durationInput.value);
  const heatDoseValue = temperature >= 1 ? temperature * weeks : 0;
  const bleaching = Math.min(1, heatDoseValue / 8);
  const deadCoralDisplay = heatDoseValue >= 20;

  scenario = {
    heatDose: heatDoseValue,
    bleaching,
    algaeRetained: 1 - bleaching,
    deadCoralDisplay
  };

  temperatureValue.value = `${temperature.toFixed(1)} °C`;
  durationValue.value = `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
  heatDose.textContent = heatDoseValue.toFixed(1);
  bleachedCoral.setAttribute("opacity", deadCoralDisplay ? "0" : bleaching.toFixed(3));
  bleachedCoralDetails.setAttribute("opacity", deadCoralDisplay ? "0" : bleaching.toFixed(3));
  heatHaze.style.opacity = (bleaching * 0.65).toFixed(3);
  algaeCells.forEach((cells) => {
    cells.style.opacity = (deadCoralDisplay ? 0 : scenario.algaeRetained).toFixed(3);
  });

  scene.classList.toggle("show-dead-coral", deadCoralDisplay);
  coralStatus.classList.remove("is-bleaching", "is-severe", "is-dead");
  if (deadCoralDisplay) {
    coralStatus.textContent = "Near-complete mortality risk";
    coralStatus.classList.add("is-dead");
  } else if (heatDoseValue >= 8) {
    coralStatus.textContent = "Severe bleaching";
    coralStatus.classList.add("is-severe");
  } else if (heatDoseValue > 0) {
    coralStatus.textContent = "Bleaching in progress";
    coralStatus.classList.add("is-bleaching");
  } else {
    coralStatus.textContent = "Healthy";
  }

  updateSliderTrack(temperatureInput);
  updateSliderTrack(durationInput);
  if (selectedColony) updateTooltipContent();
}

function updateSliderTrack(slider) {
  const min = Number(slider.min);
  const max = Number(slider.max);
  const progress = ((Number(slider.value) - min) / (max - min)) * 100;
  const color = slider === temperatureInput
    ? "linear-gradient(90deg, #53d9e8 0%, #8de7bd 38%, #ffd477 70%, #ff7868 100%)"
    : `linear-gradient(90deg, #4bcfd0 ${progress}%, rgba(222, 244, 245, .24) ${progress}%, rgba(222, 244, 245, .24) 100%)`;

  slider.style.background = color;
}

function updateTooltipContent() {
  const algaeRetention = scenario.deadCoralDisplay ? 0 : scenario.algaeRetained;
  const retainedPercent = Math.round(algaeRetention * 100);
  tooltipColony.textContent = selectedColony.dataset.colony;
  tooltipState.classList.remove("is-bleaching", "is-severe", "is-dead");

  if (scenario.deadCoralDisplay) {
    tooltipState.textContent = "Near-complete mortality risk";
    tooltipState.classList.add("is-dead");
    tooltipMessage.textContent = "At 20 or more degree heating weeks, NOAA identifies a risk of near-complete coral mortality. The brown coloring illustrates that risk; it does not predict the death of every coral. Bleaching alone does not mean death.";
  } else if (scenario.heatDose >= 8) {
    tooltipState.textContent = "Severe bleaching";
    tooltipState.classList.add("is-severe");
    tooltipMessage.textContent = "This scenario shows the coral with almost none of its symbiotic algae. Without them, it loses much of its color and a major source of energy.";
  } else if (scenario.heatDose > 0) {
    tooltipState.textContent = "Bleaching in progress";
    tooltipState.classList.add("is-bleaching");
    tooltipMessage.textContent = "Heat stress causes the coral to expel symbiotic algae. As they leave, the coral loses color and a major source of energy.";
  } else {
    tooltipState.textContent = "Healthy";
    tooltipMessage.textContent = "Symbiotic algae live in the coral's tissue. They use sunlight to make food and share much of that energy with the coral.";
  }

  algaePercent.textContent = `${retainedPercent}%`;
  algaeFill.style.width = `${retainedPercent}%`;
  algaeGlyph.style.opacity = String(algaeRetention);
}

function positionTooltip() {
  if (!selectedColony || tooltip.hidden) return;

  if (window.matchMedia("(max-width: 850px)").matches) {
    tooltip.style.left = "";
    tooltip.style.top = "";
    tooltip.classList.remove("tooltip-below");
    return;
  }

  const sceneRect = scene.getBoundingClientRect();
  const colonyRect = selectedColony.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const minLeft = tooltipRect.width / 2 + 16;
  const maxLeft = scene.clientWidth - tooltipRect.width / 2 - 16;
  const left = Math.max(minLeft, Math.min(maxLeft, colonyRect.left + colonyRect.width / 2 - sceneRect.left));
  let top = colonyRect.top - sceneRect.top - 14;
  let below = false;

  if (top - tooltipRect.height < 12) {
    top = colonyRect.bottom - sceneRect.top + 14;
    below = true;
  }
  if (top + (below ? tooltipRect.height : 0) > scene.clientHeight - 12) {
    top = Math.max(tooltipRect.height + 12, scene.clientHeight - 12);
    below = false;
  }

  tooltip.classList.toggle("tooltip-below", below);
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function hideTooltip() {
  if (!selectedColony) return;
  selectedColony.classList.remove("is-active");
  selectedColony.removeAttribute("aria-describedby");
  selectedColony = null;
  tooltip.hidden = true;
  tooltip.classList.remove("tooltip-below");
}

function showTooltip(colony) {
  hideTooltip();
  selectedColony = colony;
  selectedColony.classList.add("is-active");
  selectedColony.setAttribute("aria-describedby", tooltip.id);
  updateTooltipContent();
  tooltip.hidden = false;
  positionTooltip();
}

document.querySelectorAll(".coral-colony").forEach((colony) => {
  colony.addEventListener("pointerenter", (event) => {
    touchFocusedColony = event.pointerType === "touch" ? colony : null;
    showTooltip(colony);
  });
  colony.addEventListener("pointerleave", () => {
    if (touchFocusedColony === colony && document.activeElement === colony) return;
    if (selectedColony === colony) hideTooltip();
  });
  colony.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch") return;
    touchFocusedColony = colony;
    colony.focus();
    showTooltip(colony);
  });
  colony.addEventListener("focus", () => showTooltip(colony));
  colony.addEventListener("blur", () => {
    if (touchFocusedColony === colony) touchFocusedColony = null;
    if (selectedColony === colony) hideTooltip();
  });
  colony.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      touchFocusedColony = null;
      if (selectedColony === colony) hideTooltip();
    }
  });
});

scene.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" || event.target.closest?.(".coral-colony")) return;
  const activeColony = selectedColony;
  touchFocusedColony = null;
  if (activeColony && document.activeElement === activeColony) activeColony.blur();
  hideTooltip();
});

window.addEventListener("resize", positionTooltip);
window.addEventListener("scroll", positionTooltip, true);
temperatureInput.addEventListener("input", updateScenario);
durationInput.addEventListener("input", updateScenario);
updateScenario();

const mapSlider = document.querySelector("#map-time-slider");
const mapDate = document.querySelector("#map-current-date");
const mapTimeValue = document.querySelector("#map-time-value");
const mapObservationCount = document.querySelector("#map-observation-count");
const mapFirstDate = document.querySelector("#map-first-date");
const mapLastDate = document.querySelector("#map-last-date");
const mapReadings = document.querySelector("#map-region-readings");
const mapDataError = document.querySelector("#map-data-error");
const worldMap = document.querySelector("#reef-world-map");
const heatGridCanvas = document.querySelector("#reef-heat-grid");
const mapWrap = document.querySelector(".world-map-wrap");
const mapCellTooltip = document.querySelector("#map-cell-tooltip");
const mapCellRegion = document.querySelector("#map-cell-region");
const mapCellAlert = document.querySelector("#map-cell-alert");
const mapCellCoordinates = document.querySelector("#map-cell-coordinates");
const mapCellTrend = document.querySelector("#map-cell-trend");
const mapCellTrendDates = document.querySelector("#map-cell-trend-dates");
const mapLongitudeAxis = document.querySelector("#map-longitude-axis");
const mapLatitudeAxis = document.querySelector("#map-latitude-axis");
const mapViewButtons = document.querySelectorAll(".map-view-button");
const mapLocationMarkers = document.querySelectorAll(".map-location-marker");
const reefConditionInput = document.querySelector("#reef-condition");
const reefConditionValue = document.querySelector("#reef-condition-value");
const reefImpactArt = document.querySelector("#reef-impact-art");
const stressorButtons = document.querySelectorAll(".stressor-button");
const stressorVisual = document.querySelector("#stressor-visual");
const stressorVisualLabel = document.querySelector("#stressor-visual-label");
const stressorTag = document.querySelector("#stressor-tag");
const stressorTitle = document.querySelector("#stressor-title");
const stressorDescription = document.querySelector("#stressor-description");
const stressorEffect = document.querySelector("#stressor-effect");
const responseButtons = document.querySelectorAll(".response-option");
const responseCount = document.querySelector("#response-count");
const responseTrackFill = document.querySelector("#response-track-fill");
const responseSummary = document.querySelector("#response-summary");
const alertColors = ["#54d4bd", "#9bdc77", "#f3d16f", "#f1a05f", "#ef795f", "#e85e6c"];
const impactConditions = [
  {
    name: "Healthy reef",
    condition: "healthy",
    effects: [
      "Complex coral provides shelter and nursery habitat for fish and other marine life.",
      "A structurally complex reef can absorb and break up wave energy before it reaches shore.",
      "Reefs support food, local fishing, tourism, and cultural practices."
    ]
  },
  {
    name: "Under stress",
    condition: "stressed",
    effects: [
      "Heat stress can cause corals to lose symbiotic algae; repeated stress can reduce growth and habitat.",
      "If heat stress slows reef growth, the reef may have less capacity to maintain its protective structure.",
      "Bleaching can affect fishing and tourism, though local impacts depend on severity and recovery."
    ]
  },
  {
    name: "Damaged reef",
    condition: "damaged",
    effects: [
      "When branching coral dies and crumbles, crevices used by juvenile reef fish for shelter disappear. Fewer young fish may then replenish local reef populations.",
      "A living reef crest breaks wave energy like a natural barrier. If the reef flattens, larger waves can reach beaches and low-lying homes, increasing erosion and storm-flooding risk.",
      "Less fish habitat can mean smaller catches for families and local fishers. Faded or broken coral can also make snorkeling less appealing, affecting dive guides and tourism businesses."
    ]
  }
];
const bleachingStressors = {
  heat: {
    visual: "HEAT",
    tag: "PRIMARY GLOBAL DRIVER",
    title: "Heat that lasts",
    description: "When water stays warmer than corals’ usual range, marine heat stress disrupts the partnership between coral animals and microscopic algae. Sustained ocean heat is the leading driver of mass bleaching.",
    effect: "The coral may expel some algae. It turns pale and loses a major food source, but bleaching does not automatically mean it is dead."
  },
  sunlight: {
    visual: "LIGHT",
    tag: "HEAT AMPLIFIER",
    title: "Sunlight adds strain",
    description: "High solar exposure can intensify heat-related bleaching, especially for shallow corals in clear, calm conditions. Sunlight amplifies stress; it does not replace sustained ocean heat as the leading cause of mass bleaching.",
    effect: "Heat combined with intense light can make the coral–algae partnership more vulnerable."
  },
  runoff: {
    visual: "RUNOFF",
    tag: "LOCAL PRESSURE",
    title: "Water quality matters",
    description: "Sediment, excess nutrients, sewage, and toxic pollutants can harm nearshore corals and degrade water quality. Some pollution can directly disrupt coral and algae; other local pressures raise disease risk or make recovery harder.",
    effect: "Cleaner coastal water can reduce added stress, but local measures cannot stop ocean warming."
  }
};
let selectedMapRegion = "global";
let heatMapData = null;
let heatMapSamples = null;
let pinnedMapCell = null;

function formatMapDate(value) {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  });
}

function alertLabel(code, labels) {
  if (code === null) return "No data";
  if (code > 5) return "Alert Level 3+";
  return labels[code] || `Alert code ${code}`;
}

function projectLongitude(longitude) {
  return ((longitude + 180) / 360) * 1000;
}

function projectLatitude(latitude) {
  return ((90 - latitude) / 180) * 500;
}

function getCoordinateTicks(min, max, maxTicks = 5) {
  const roughStep = (max - min) / (maxTicks - 1);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalizedStep = roughStep / magnitude;
  const step = (normalizedStep <= 1 ? 1 : normalizedStep <= 2 ? 2 : normalizedStep <= 5 ? 5 : 10) * magnitude;
  const ticks = [];
  for (let value = Math.ceil(min / step) * step; value <= max; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  return ticks;
}

function formatCoordinate(value, positiveHemisphere, negativeHemisphere) {
  if (value === 0) return "0°";
  const magnitude = Math.abs(value);
  const formatted = Number.isInteger(magnitude) ? magnitude : magnitude.toFixed(1);
  return `${formatted}°${value > 0 ? positiveHemisphere : negativeHemisphere}`;
}

function renderMapAxes(data, viewBox) {
  const regional = selectedMapRegion !== "global";
  const bounds = regional ? data.regions[selectedMapRegion].bounds : null;
  const longitudes = bounds
    ? getCoordinateTicks(bounds[2], bounds[3])
    : [-150, -90, -30, 30, 90, 150];
  const latitudes = bounds
    ? getCoordinateTicks(bounds[1], bounds[0])
    : [-60, -30, 0, 30, 60];

  mapLongitudeAxis.replaceChildren();
  longitudes.forEach((longitude) => {
    const tick = document.createElement("span");
    tick.className = "map-axis-tick";
    tick.style.left = `${((projectLongitude(longitude) - viewBox.x) / viewBox.width) * 100}%`;
    tick.textContent = formatCoordinate(longitude, "E", "W");
    mapLongitudeAxis.append(tick);
  });

  mapLatitudeAxis.replaceChildren();
  latitudes.forEach((latitude) => {
    const tick = document.createElement("span");
    tick.className = "map-axis-tick";
    tick.style.top = `${((projectLatitude(latitude) - viewBox.y) / viewBox.height) * 100}%`;
    tick.textContent = formatCoordinate(latitude, "N", "S");
    mapLatitudeAxis.append(tick);
  });
}

function getMapViewport(data) {
  if (selectedMapRegion === "global") return { x: 0, y: 0, width: 1000, height: 500 };

  const bounds = data.regions[selectedMapRegion]?.bounds;
  if (!bounds) return { x: 0, y: 0, width: 1000, height: 500 };
  const [north, south, west, east] = bounds;
  const westX = projectLongitude(west);
  const eastX = projectLongitude(east);
  const northY = projectLatitude(north);
  const southY = projectLatitude(south);
  const centerX = (westX + eastX) / 2;
  const centerY = (northY + southY) / 2;
  let viewportWidth = (eastX - westX) * 1.6;
  let viewportHeight = (southY - northY) * 1.6;
  const mapAspectRatio = 2;

  if (viewportWidth / viewportHeight < mapAspectRatio) {
    viewportWidth = viewportHeight * mapAspectRatio;
  } else {
    viewportHeight = viewportWidth / mapAspectRatio;
  }

  return {
    x: centerX - viewportWidth / 2,
    y: centerY - viewportHeight / 2,
    width: viewportWidth,
    height: viewportHeight
  };
}

function drawHeatGrid(data, monthIndex) {
  const frame = heatGridCanvas.getBoundingClientRect();
  if (!frame.width || !frame.height) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.ceil(frame.width);
  const height = Math.ceil(frame.height);
  heatGridCanvas.width = Math.round(width * pixelRatio);
  heatGridCanvas.height = Math.round(height * pixelRatio);
  const context = heatGridCanvas.getContext("2d");
  if (!context) throw new Error("Could not render the NOAA heat-stress grid");
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);

  const viewBox = getMapViewport(data);
  worldMap.setAttribute("viewBox", `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`);
  renderMapAxes(data, viewBox);
  const maxLevels = new Uint8Array(width * height);
  const sampleRegionIndices = new Uint8Array(width * height);
  const sampleCellIndices = new Int32Array(width * height);
  sampleCellIndices.fill(-1);
  const cellWidthView = (data.resolutionDegrees * 1000) / 360;
  const cellHeightView = (data.resolutionDegrees * 500) / 180;
  const cellWidth = (width * cellWidthView) / viewBox.width;
  const cellHeight = (height * cellHeightView) / viewBox.height;
  const regions = Object.entries(data.regions);
  regions.forEach(([, region], regionIndex) => {
    region.cells.forEach(([latitudeMilli, longitudeMilli, monthlyCodes], cellIndex) => {
      const code = monthlyCodes[monthIndex];
      if (code === ".") return;
      const xView = projectLongitude(longitudeMilli / 1000);
      const yView = projectLatitude(latitudeMilli / 1000);
      const xStart = Math.max(0, Math.floor(((xView - cellWidthView / 2 - viewBox.x) / viewBox.width) * width));
      const xEnd = Math.min(width, Math.ceil(((xView + cellWidthView / 2 - viewBox.x) / viewBox.width) * width));
      const yStart = Math.max(0, Math.floor(((yView - cellHeightView / 2 - viewBox.y) / viewBox.height) * height));
      const yEnd = Math.min(height, Math.ceil(((yView + cellHeightView / 2 - viewBox.y) / viewBox.height) * height));
      const level = Math.min(Number(code), alertColors.length - 1);
      for (let y = yStart; y < yEnd; y += 1) {
        for (let x = xStart; x < xEnd; x += 1) {
          const position = y * width + x;
          if (sampleCellIndices[position] === -1 || level > maxLevels[position]) {
            maxLevels[position] = level;
            sampleRegionIndices[position] = regionIndex;
            sampleCellIndices[position] = cellIndex;
          }
        }
      }
    });
  });

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const position = y * width + x;
      if (sampleCellIndices[position] === -1) continue;
      const level = maxLevels[position];
      context.globalAlpha = level === 0 ? 0.62 : 0.98;
      context.fillStyle = alertColors[level];
      context.fillRect(x, y, 1, 1);
    }
  }
  context.globalAlpha = 1;
  heatMapSamples = {
    width,
    height,
    monthIndex,
    regions,
    regionIndices: sampleRegionIndices,
    cellIndices: sampleCellIndices
  };
}

function hideMapCellTooltip() {
  pinnedMapCell = null;
  mapCellTooltip.hidden = true;
}

function renderMapTrend(codes, dates) {
  mapCellTrend.replaceChildren();
  codes.forEach((trendCode, index) => {
    const bar = document.createElement("span");
    const numericCode = trendCode === "." || trendCode === null ? null : Number(trendCode);
    const level = numericCode === null ? null : Math.min(numericCode, alertColors.length - 1);
    bar.style.height = level === null ? "3px" : `${7 + level * 5}px`;
    bar.style.backgroundColor = level === null ? "#59727c" : alertColors[level];
    bar.title = `${formatMapDate(dates[index])}: ${alertLabel(numericCode, heatMapData.labels)}`;
    mapCellTrend.append(bar);
  });
  mapCellTrend.setAttribute(
    "aria-label",
    codes.map((trendCode, index) => {
      const numericCode = trendCode === "." || trendCode === null ? null : Number(trendCode);
      return `${formatMapDate(dates[index])}: ${alertLabel(numericCode, heatMapData.labels)}`;
    }).join("; ")
  );
  mapCellTrendDates.replaceChildren();
  const firstDate = document.createElement("span");
  const lastDate = document.createElement("span");
  firstDate.textContent = formatMapDate(dates[0]);
  lastDate.textContent = formatMapDate(dates[dates.length - 1]);
  mapCellTrendDates.append(firstDate, lastDate);
}

function positionMapCellTooltip(event) {
  mapCellTooltip.hidden = false;
  const wrapRect = mapWrap.getBoundingClientRect();
  const tooltipRect = mapCellTooltip.getBoundingClientRect();
  const pointerX = event.clientX - wrapRect.left;
  const pointerY = event.clientY - wrapRect.top;
  const left = pointerX + tooltipRect.width + 14 > wrapRect.width
    ? Math.max(8, pointerX - tooltipRect.width - 12)
    : Math.min(wrapRect.width - tooltipRect.width - 8, pointerX + 12);
  const top = pointerY + tooltipRect.height + 12 > wrapRect.height
    ? Math.max(8, pointerY - tooltipRect.height - 12)
    : Math.min(wrapRect.height - tooltipRect.height - 8, pointerY + 12);
  mapCellTooltip.style.left = `${left}px`;
  mapCellTooltip.style.top = `${top}px`;
}

function showMapCellTooltip(event, pin = false) {
  if (!heatMapSamples || (event.pointerType === "touch" && !pin) || (pinnedMapCell && !pin)) return;
  const canvasRect = heatGridCanvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - canvasRect.left) / canvasRect.width) * heatMapSamples.width);
  const y = Math.floor(((event.clientY - canvasRect.top) / canvasRect.height) * heatMapSamples.height);
  const position = y * heatMapSamples.width + x;
  if (
    x < 0 || y < 0 || x >= heatMapSamples.width || y >= heatMapSamples.height ||
    heatMapSamples.cellIndices[position] === -1
  ) {
    hideMapCellTooltip();
    return;
  }

  const regionIndex = heatMapSamples.regionIndices[position];
  const cellIndex = heatMapSamples.cellIndices[position];
  const cellKey = `${regionIndex}:${cellIndex}`;
  if (pin && pinnedMapCell === cellKey) {
    hideMapCellTooltip();
    return;
  }
  pinnedMapCell = pin ? cellKey : null;
  const [regionName, region] = heatMapSamples.regions[regionIndex];
  const [latitudeMilli, longitudeMilli, monthlyCodes] = region.cells[cellIndex];
  const code = Number(monthlyCodes[heatMapSamples.monthIndex]);
  const latitude = latitudeMilli / 1000;
  const longitude = longitudeMilli / 1000;
  const trendStart = Math.max(0, heatMapSamples.monthIndex - 5);
  const trendCodes = Array.from(monthlyCodes.slice(trendStart, heatMapSamples.monthIndex + 1));
  const dateLabels = heatMapData.dates.slice(trendStart, heatMapSamples.monthIndex + 1);

  mapCellRegion.textContent = regionName;
  mapCellAlert.textContent = `${alertLabel(code, heatMapData.labels)} · ${formatMapDate(heatMapData.dates[heatMapSamples.monthIndex])}`;
  mapCellCoordinates.textContent =
    `${Math.abs(latitude).toFixed(3)}°${latitude >= 0 ? "N" : "S"} · ` +
    `${Math.abs(longitude).toFixed(3)}°${longitude >= 0 ? "E" : "W"}`;
  renderMapTrend(trendCodes, dateLabels);
  positionMapCellTooltip(event);
}

function showMapRegionTooltip(event, regionName) {
  if (!heatMapData) return;
  const region = heatMapData.regions[regionName];
  const monthIndex = Number(mapSlider.value);
  const summary = region.summaries[monthIndex];
  const trendStart = Math.max(0, monthIndex - 5);
  const trendSummaries = region.summaries.slice(trendStart, monthIndex + 1);
  const dateLabels = heatMapData.dates.slice(trendStart, monthIndex + 1);
  const coverage = summary.totalCells
    ? `${summary.alertCells.toLocaleString()} of ${summary.totalCells.toLocaleString()} cells at Watch or higher`
    : "No grid cells available";

  mapCellRegion.textContent = regionName;
  mapCellAlert.textContent = `${alertLabel(summary.maxAlert, heatMapData.labels)} · ${formatMapDate(heatMapData.dates[monthIndex])}`;
  mapCellCoordinates.textContent = coverage;
  renderMapTrend(trendSummaries.map((item) => item.maxAlert), dateLabels);
  positionMapCellTooltip(event);
}

function updateReefImpact() {
  const condition = impactConditions[Number(reefConditionInput.value)];
  reefConditionValue.textContent = condition.name;
  reefImpactArt.dataset.condition = condition.condition;
  reefImpactArt.setAttribute(
    "aria-label",
    condition.condition === "stressed"
      ? "Illustration of a reef under stress"
      : `Illustration of a ${condition.condition} reef`
  );
  document.querySelector("#impact-habitat").textContent = condition.effects[0];
  document.querySelector("#impact-coast").textContent = condition.effects[1];
  document.querySelector("#impact-communities").textContent = condition.effects[2];
  updateSliderTrack(reefConditionInput);
}

function selectBleachingStressor(button) {
  const stressor = bleachingStressors[button.dataset.stressor];
  stressorButtons.forEach((option) => {
    const isActive = option === button;
    option.classList.toggle("is-active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  });
  stressorVisual.dataset.stressor = button.dataset.stressor;
  stressorVisualLabel.textContent = stressor.visual;
  stressorTag.textContent = stressor.tag;
  stressorTitle.textContent = stressor.title;
  stressorDescription.textContent = stressor.description;
  stressorEffect.textContent = stressor.effect;
}

function updateResponsePlan() {
  const selected = Array.from(responseButtons).filter((button) => button.getAttribute("aria-pressed") === "true");
  const hasGlobalAction = selected.some((button) => button.dataset.action === "global");
  const selectedCount = selected.length;

  responseCount.textContent = `${selectedCount} of 3 action scales selected`;
  responseTrackFill.style.width = `${(selectedCount / responseButtons.length) * 100}%`;

  if (!selectedCount) {
    responseSummary.textContent = "Choose one or more actions above. Select an added action again to remove it.";
  } else if (selectedCount === 1 && hasGlobalAction) {
    responseSummary.textContent = "Your selection addresses the main global heat driver. Add local protections to reduce additional pressures where reefs are managed.";
  } else if (selectedCount === responseButtons.length) {
    responseSummary.textContent = "Your mix spans global warming, coastal water quality, and reef stewardship. These actions complement one another; none guarantees recovery.";
  } else if (hasGlobalAction) {
    responseSummary.textContent = "Your mix pairs action on the main global heat driver with local protection that can further reduce pressure on reefs.";
  } else if (selectedCount === 1) {
    responseSummary.textContent = "Your selected local scale can reduce additional pressure, but it cannot offset continued ocean warming.";
  } else {
    responseSummary.textContent = "Your mix reduces pressures at watershed and reef scales. These steps support recovery, but cannot offset continued ocean warming.";
  }
}

function renderMapMonth(data) {
  const monthIndex = Number(mapSlider.value);
  const dateLabel = formatMapDate(data.dates[monthIndex]);
  mapWrap.dataset.view = selectedMapRegion;
  mapDate.textContent = dateLabel;
  mapTimeValue.value = dateLabel;
  const visibleCellCount = selectedMapRegion === "global"
    ? Object.values(data.regions).reduce((total, region) => total + region.summaries[monthIndex].totalCells, 0)
    : data.regions[selectedMapRegion].summaries[monthIndex].totalCells;
  mapObservationCount.textContent =
    `${visibleCellCount.toLocaleString()} sampled cells` +
    (selectedMapRegion === "global" ? ` · ${Object.keys(data.regions).length} regions` : "");
  mapReadings.replaceChildren();

  Object.entries(data.regions).forEach(([regionName, region]) => {
    const summary = region.summaries[monthIndex];
    const alertCode = summary.maxAlert;
    const level = alertCode === null ? 0 : Math.min(alertCode, alertColors.length - 1);
    const color = alertCode === null ? "#8caeb5" : alertColors[level];
    const reading = document.createElement("article");
    reading.className = "map-reading";
    const nameHeading = document.createElement("h3");
    nameHeading.textContent = regionName;
    const status = document.createElement("p");
    status.className = "map-reading-status";
    status.textContent = alertLabel(alertCode, data.labels);
    status.style.setProperty("--reading-color", color);
    const coverage = document.createElement("span");
    const coveragePercent = summary.totalCells
      ? Math.round((summary.alertCells / summary.totalCells) * 100)
      : 0;
    coverage.textContent = summary.totalCells
      ? `${coveragePercent}% of ${summary.totalCells.toLocaleString()} cells at Watch or higher`
      : "No grid cells available";
    reading.append(nameHeading, status, coverage);
    mapReadings.append(reading);
  });
  drawHeatGrid(data, monthIndex);
}

function selectMapRegion(regionName) {
  selectedMapRegion = regionName;
  mapViewButtons.forEach((button) => {
    const isActive = button.dataset.mapRegion === regionName;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  hideMapCellTooltip();
  if (heatMapData) renderMapMonth(heatMapData);
}

fetch("data/coral_heat_stress_map/map_data.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Could not load NOAA heat-stress grid (${response.status})`);
    }
    return response.json();
  })
  .then((data) => {
    if (!data.dates?.length || !data.regions || !data.resolutionDegrees) {
      throw new Error("NOAA heat-stress grid is missing dates, regions, or resolution");
    }
    heatMapData = data;
    mapSlider.max = String(data.dates.length - 1);
    mapSlider.value = String(data.dates.length - 1);
    mapSlider.disabled = false;
    mapFirstDate.textContent = formatMapDate(data.dates[0]);
    mapLastDate.textContent = formatMapDate(data.dates[data.dates.length - 1]);
    mapSlider.addEventListener("input", () => renderMapMonth(data));
    renderMapMonth(data);
  })
  .catch((error) => {
    console.error("Unable to display the NOAA heat-stress map:", error);
    mapDate.textContent = "Observations unavailable";
    mapDataError.hidden = false;
    mapDataError.textContent = `${error.message}. Open this page through a local web server to load its data file.`;
  });

window.addEventListener("resize", () => {
  hideMapCellTooltip();
  if (heatMapData) renderMapMonth(heatMapData);
});

mapViewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectMapRegion(button.dataset.mapRegion);
  });
});

mapLocationMarkers.forEach((marker) => {
  marker.addEventListener("pointerenter", (event) => {
    showMapRegionTooltip(event, marker.dataset.mapRegion);
  });
  marker.addEventListener("pointerleave", hideMapCellTooltip);
  marker.addEventListener("click", () => selectMapRegion(marker.dataset.mapRegion));
});

heatGridCanvas.addEventListener("pointermove", showMapCellTooltip);
heatGridCanvas.addEventListener("pointerup", (event) => {
  if (event.pointerType === "touch") showMapCellTooltip(event, true);
});
heatGridCanvas.addEventListener("pointerleave", () => {
  if (!pinnedMapCell) hideMapCellTooltip();
});
mapSlider.addEventListener("input", hideMapCellTooltip);
reefConditionInput.addEventListener("input", updateReefImpact);
stressorButtons.forEach((button) => {
  button.addEventListener("click", () => selectBleachingStressor(button));
});
responseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isSelected = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!isSelected));
    button.querySelector(".response-toggle").textContent = isSelected ? "+ ADD" : "✓ ADDED";
    updateResponsePlan();
  });
});
updateReefImpact();
