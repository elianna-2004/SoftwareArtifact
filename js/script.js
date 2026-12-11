function init() {
  const app = document.querySelector("#app");
  const status = document.querySelector("#status");
  status.textContent = "Assignment 3 page loaded.";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "visualization-canvas");
  svg.setAttribute("viewBox", "0 0 800 500");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Visualization canvas");
  app.appendChild(svg);
}

window.addEventListener("load", init);
