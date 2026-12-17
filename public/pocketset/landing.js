const beta = document.querySelector("#android-beta");
for (const link of document.querySelectorAll("[data-android]")) {
  if (beta.dataset.storeUrl) {
    link.href = beta.dataset.storeUrl;
    link.textContent = "Google Play에서 받기";
  } else if (typeof beta.showModal === "function") {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      beta.showModal();
    });
  }
}
beta.querySelector(".dismiss").addEventListener("click", (event) => {
  if (beta.open) {
    event.preventDefault();
    beta.close();
  }
});

const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const ride = $(".ride"),
  stage = $(".stage"),
  mast = $(".mast");
const menu = $(".menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  mast.classList.toggle("expanded", open);
}
menu.addEventListener("click", () => toggleMenu(!mast.classList.contains("expanded")));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mast.classList.contains("expanded")) {
    toggleMenu(false);
    menu.focus();
  }
});
const clips = all(".clip"),
  stories = all(".stories article"),
  steps = all(".steps button");
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const pause = $(".pause");
let paused = reduce.matches,
  active = -1,
  visible = true,
  raf = 0;
function playback() {
  pause.classList.toggle("paused", paused);
  pause.setAttribute("aria-label", paused ? "앱 영상 재생" : "앱 영상 일시정지");
  ride.classList.toggle("paused-art", paused || !visible);
  clips.forEach((clip, i) => {
    if (i !== active || !visible || paused || document.hidden || beta.open) {
      clip.pause();
      return;
    }
    if (!clip.hasAttribute("src")) clip.src = clip.dataset.src;
    clip.muted = true;
    clip.play().catch((error) => {
      if (error.name === "NotAllowedError" && i === active) {
        paused = true;
        playback();
      }
    });
  });
}
pause.addEventListener("click", () => {
  paused = !paused;
  playback();
});
document.addEventListener("visibilitychange", playback);
window.addEventListener("pageshow", playback);
beta.addEventListener("close", playback);
beta.addEventListener("click", (e) => {
  if (e.target !== beta || !e.detail) return;
  const b = beta.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) beta.close();
});
all("[data-android]").forEach((button) => button.addEventListener("click", playback));
const colors = ["#fff0db", "#ffe6cb", "#e1edff", "#dcf3e5"];
function select(index) {
  active = index;
  clips.forEach((clip, i) => {
    clip.classList.toggle("active", i === index);
    clip.setAttribute("aria-hidden", String(i !== index));
  });
  stories.forEach((scene, i) => {
    scene.classList.toggle("active", i === index - 1);
    scene.setAttribute("aria-hidden", String(i !== index - 1));
    if (i === index - 1) steps[i].setAttribute("aria-current", "step");
    else steps[i].removeAttribute("aria-current");
  });
  $(".forward").firstChild.textContent = index === 3 ? "한 문제 풀기 " : "다음 장면 ";
  ride.style.setProperty("--scene", colors[index]);
  stage.dataset.slide = index;
  playback();
}
const clamp = (n) => Math.min(1, Math.max(0, n));
const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
function paint() {
  raf = 0;
  const bounds = ride.getBoundingClientRect();
  const p = clamp(-bounds.top / (bounds.height - stage.offsetHeight)) * 3.05;
  const index = Math.min(3, Math.round(p));
  const inView = bounds.bottom > 0 && bounds.top < innerHeight;
  if (visible !== inView) {
    visible = inView;
    playback();
  }
  if (active !== index) select(index);
  mast.classList.toggle("scrolled", scrollY > 25);
  const t = reduce.matches ? Math.min(index, 1) : smooth(p / 0.98);
  const intro = 1 - smooth(t / 0.51);
  const reveal = smooth((t - 0.44) / 0.56);
  const float = reduce.matches ? 0 : Math.sin(Math.PI * t);
  const beat = reduce.matches || p < 1 || p > 3 ? 0 : Math.sin((p - 1) * Math.PI);
  const style = ride.style;
  style.setProperty("--intro", intro);
  style.setProperty("--reveal", reveal);
  style.setProperty("--side", 70 - 43 * t + "%");
  if (index !== 0) parallax(0, 0);
  style.setProperty("--elev", -30 * float + "px");
  style.setProperty("--breathe", 1 + 0.14 * beat * beat);
  style.setProperty("--depth", 1 + 0.13 * float + 0.018 * t + 0.042 * beat * beat);
  style.setProperty("--turn", 10 * (1 - t) - 8 * float + beat * 3 + "deg");
  for (const sel of [".intro", ".scroll", ".tour"]) {
    const hidden = sel === ".tour" ? reveal < 0.01 : intro < 0.01;
    const el = $(sel);
    if (el.getAttribute("aria-hidden") === String(hidden)) continue;
    el.setAttribute("aria-hidden", String(hidden));
    el.inert = hidden;
  }
}
function update() {
  if (!raf) raf = requestAnimationFrame(paint);
}
function scrollToElement(element, block = "start") {
  element.scrollIntoView({ behavior: reduce.matches ? "instant" : "smooth", block });
}
all('a[href="#tracks"],a[href="#download"],a[href="#top"]:not(.dismiss),.skip').forEach((a) => {
  a.addEventListener("click", (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const target = $(a.hash);
    if (!target) return;
    e.preventDefault();
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    scrollToElement(target);
  });
});
function seek(index) {
  const y = ride.offsetTop + (ride.offsetHeight - stage.offsetHeight) * (index / 3.05);
  window.scrollTo({ top: y, behavior: reduce.matches ? "instant" : "smooth" });
}
steps.forEach((b, i) => b.addEventListener("click", () => seek(i + 1)));
$(".forward").addEventListener("click", () => {
  if (active < 3) seek(active + 1);
  else scrollToElement($("#tracks"));
});
function startTour() {
  seek(1);
  if (!$(".tour").inert) steps[0].focus({ preventScroll: true });
  else
    document.addEventListener(
      "scrollend",
      () => {
        if (active === 1) steps[0].focus({ preventScroll: true });
      },
      { once: true },
    );
}
all('a[href="#journey"]').forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    startTour();
  }),
);
if (location.hash === "#journey") requestAnimationFrame(startTour);
window.addEventListener("scroll", update, { passive: true });
window.addEventListener("resize", update);
window.addEventListener("pageshow", update);
reduce.addEventListener("change", () => {
  paused = reduce.matches;
  playback();
  update();
});
function parallax(x, y) {
  ride.style.setProperty("--mx", x + "px");
  ride.style.setProperty("--my", y + "px");
}
stage.addEventListener("pointermove", (e) => {
  if (reduce.matches || paused || e.pointerType !== "mouse" || active !== 0) return;
  parallax(15 * (e.clientX / innerWidth - 0.5), 12 * (e.clientY / innerHeight - 0.5));
});
stage.addEventListener("pointerleave", () => parallax(0, 0));
paint();

const tasks = [
  {
    image: "cafe",
    kr: "커피 한 잔 주시겠어요?",
    pieces: ["Can I", "get", "a coffee,", "please?"],
    order: [2, 0, 3, 1],
    note: "주문할 때 Can I get 뒤에 원하는 메뉴를 붙여요.",
  },
  {
    image: "meetings",
    kr: "보고서 마감이 언제인가요?",
    pieces: ["When", "is", "the report", "due?"],
    order: [3, 1, 0, 2],
    note: "마감일을 물을 때는 When is … due?를 써요.",
  },
  {
    image: "plans",
    kr: "초청 강연자는 어땠나요?",
    pieces: ["What", "did you", "think of", "the guest speaker?"],
    order: [1, 3, 0, 2],
    note: "What did you think of …?는 상대의 감상을 묻는 표현이에요.",
  },
];
let track = 0,
  choice = [],
  sound = false,
  solved = false;
const quiz = $(".quiz"),
  hint = $(".hint"),
  check = $(".check");
const tracks = all(".tracks button");
const fx = ["wrong", "correct"].map((name) => {
  const a = new Audio();
  a.preload = "none";
  a.src = "/pocketset/assets/" + name + ".wav";
  a.volume = 0.45;
  return a;
});
function draw(added = -1) {
  const { pieces, order } = tasks[track];
  function chip(id, placed) {
    const b = document.createElement(!placed && choice.includes(id) ? "span" : "button");
    b.textContent = pieces[id];
    b.lang = "en";
    if (b.tagName === "SPAN") {
      b.setAttribute("aria-hidden", "true");
      return b;
    }
    b.setAttribute("aria-label", b.textContent + (placed ? " 빼기" : " 넣기"));
    if (placed && id === added) b.className = "added";
    b.disabled = solved;
    b.onclick = () => {
      const focused = b.matches(":focus-visible");
      if (placed) choice = choice.filter((v) => v !== id);
      else choice.push(id);
      hint.textContent = "";
      draw(placed ? -1 : id);
      if (focused) ($(".pool button") || check).focus({ preventScroll: true });
    };
    return b;
  }
  $(".answer").replaceChildren(...choice.map((i) => chip(i, true)));
  $(".pool").replaceChildren(...order.map((i) => chip(i, false)));
  check.disabled = choice.length !== pieces.length;
  check.textContent = solved ? (track === 2 ? "처음부터" : "다음 문제") : "확인";
  quiz.classList.toggle("right", solved);
}
function problem(i) {
  track = i;
  solved = false;
  choice = [];
  hint.textContent = "";
  tracks.forEach((b, n) => b.setAttribute("aria-pressed", String(i === n)));
  $(".quiz img").src = "/pocketset/assets/" + tasks[i].image + ".webp";
  $(".quiz figcaption").textContent = tasks[i].kr;
  draw();
}
tracks.forEach((b, i) => b.addEventListener("click", () => problem(i)));
$(".reset").onclick = () => problem(track);
$(".sound").onclick = () => {
  sound = !sound;
  $(".sound").setAttribute("aria-pressed", String(sound));
  $(".sound span").textContent = sound ? "켜짐" : "꺼짐";
};
check.onclick = () => {
  if (solved) {
    const keyboard = check.matches(":focus-visible");
    problem((track + 1) % tasks.length);
    if (keyboard) $(".pool button").focus({ preventScroll: true });
    if (quiz.getBoundingClientRect().top < mast.offsetHeight) scrollToElement(quiz, "center");
    return;
  }
  solved = choice.every((id, i) => i === id);
  hint.textContent = solved ? "맞았어요! " + tasks[track].note : "다시 해 볼까요? " + tasks[track].note;
  if (sound) {
    const audio = fx[Number(solved)];
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
  draw();
};
problem(0);
