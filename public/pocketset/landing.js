const beta = document.querySelector("#android-beta");
for (const link of document.querySelectorAll("[data-android]")) {
  if (beta.dataset.storeUrl) {
    link.href = beta.dataset.storeUrl;
    link.textContent = "Google Play에서 받기";
  } else if (typeof beta.showModal === "function") {
    link.addEventListener("click", event => {
      event.preventDefault();
      beta.showModal();
    });
  }
}
beta.querySelector(".dismiss").addEventListener("click", event => {
  if (beta.open) {
    event.preventDefault();
    beta.close();
  }
});

const trackButtons = [...document.querySelectorAll(".track-switch button")];
function selectTrack(button) {
  for (const item of trackButtons) {
    const selected = item === button;
    item.setAttribute("aria-pressed", String(selected));
    document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
  }
}
for (const button of trackButtons) {
  button.addEventListener("click", () => selectTrack(button));
}
selectTrack(trackButtons[0]);
document.documentElement.classList.add("enhanced");

const journey = document.querySelector(".journey");
const stage = journey.querySelector(".stage");
const scenes = [...journey.querySelectorAll(".scene")];
const stops = [...journey.querySelectorAll(".stops button")];
const zones = document.createElement("div");
zones.className = "zones";
zones.setAttribute("aria-hidden", "true");
for (const scene of scenes) zones.append(document.createElement("i"));

const rideAllowed = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 640px)");
const nativeTimeline = CSS.supports("animation-timeline: view()") && CSS.supports("animation-range: contain");
let observer;
function setStop(index) {
  scenes.forEach((scene, i) => {
    scene.classList.toggle("is-current", i === index);
    scene.setAttribute("aria-hidden", String(i !== index));
    if (i === index) stops[i].setAttribute("aria-current", "step");
    else stops[i].removeAttribute("aria-current");
  });
  journey.style.setProperty("--progress", index / (scenes.length - 1));
}

function configureRide() {
  observer?.disconnect();
  const enabled = rideAllowed.matches && "IntersectionObserver" in window;
  journey.classList.toggle("ride", enabled);
  journey.classList.toggle("fallback", enabled && !nativeTimeline);
  if (!enabled) {
    zones.remove();
    scenes.forEach(scene => scene.removeAttribute("aria-hidden"));
    return;
  }
  journey.append(zones);
  // Observe a two-pixel band at the sticky stage's midpoint, including mobile browser chrome.
  const midpoint = Math.floor(stage.clientHeight / 2);
  const bottom = Math.max(0, document.documentElement.clientHeight - midpoint - 2);
  observer = new IntersectionObserver(entries => {
    const crossed = entries.find(entry => entry.isIntersecting);
    if (crossed) setStop([...zones.children].indexOf(crossed.target));
  }, { rootMargin: `-${midpoint}px 0px -${bottom}px 0px` });
  const progress = -journey.getBoundingClientRect().top / (journey.offsetHeight - stage.clientHeight);
  setStop(progress < .3 ? 0 : progress < .7 ? 1 : 2);
  for (const zone of zones.children) observer.observe(zone);
}

stops.forEach((stop, index) => {
  stop.addEventListener("click", () => {
    const start = window.scrollY + journey.getBoundingClientRect().top;
    const distance = journey.offsetHeight - stage.clientHeight;
    window.scrollTo(0, start + distance * [.05, .5, .95][index]);
    setStop(index);
  });
});
configureRide();
window.addEventListener("resize", configureRide);
if (rideAllowed.addEventListener) rideAllowed.addEventListener("change", configureRide);
else rideAllowed.addListener(configureRide);
