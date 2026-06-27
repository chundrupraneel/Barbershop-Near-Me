document.getElementById("year").textContent = new Date().getFullYear();

// Header background on scroll
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
navToggle.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
navMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  })
);

// Scroll reveal — hero elements sit in the initial viewport, so the observer's
// first check (fired async right after observe()) reveals them with no special-casing.
const revealTargets = document.querySelectorAll("[data-reveal], .reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
revealTargets.forEach((el) => revealObserver.observe(el));

// Safety net: if anything never crosses the threshold (e.g. a very short viewport),
// reveal it anyway after a few seconds rather than leaving it permanently hidden.
setTimeout(() => {
  revealTargets.forEach((el) => el.classList.add("in-view"));
}, 4000);

// Count-up stats
const countTargets = document.querySelectorAll("[data-count]");
const animateCount = (el) => {
  const target = parseFloat(el.dataset.count);
  const isDecimal = el.dataset.count.includes(".");
  const duration = 1100;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);
countTargets.forEach((el) => countObserver.observe(el));

// Hours: open/closed status + highlight today
const HOURS = {
  0: null, // Sunday
  1: null, // Monday
  2: [9 * 60, 19 * 60],
  3: [9 * 60, 19 * 60],
  4: [9 * 60 + 30, 19 * 60],
  5: [9 * 60 + 30, 19 * 60],
  6: [9 * 60, 17 * 60],
};
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const formatTime = (minutes) => {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
};

const now = new Date();
const todayIndex = now.getDay();
const nowMinutes = now.getHours() * 60 + now.getMinutes();

const todayRow = document.querySelector(`.hours-table tr[data-day="${todayIndex}"]`);
if (todayRow) todayRow.classList.add("today");

const statusEl = document.getElementById("openStatus");
const todayHours = HOURS[todayIndex];
const isOpenNow = todayHours && nowMinutes >= todayHours[0] && nowMinutes < todayHours[1];

if (isOpenNow) {
  statusEl.textContent = `Open now — closes at ${formatTime(todayHours[1])}`;
  statusEl.classList.add("is-open");
} else {
  let nextDay = todayIndex;
  let daysAhead = 0;
  do {
    nextDay = (nextDay + 1) % 7;
    daysAhead += 1;
  } while (!HOURS[nextDay] && daysAhead < 8);

  if (HOURS[nextDay]) {
    const dayLabel = daysAhead === 1 ? "tomorrow" : DAY_NAMES[nextDay];
    statusEl.textContent = `Closed — opens ${dayLabel} at ${formatTime(HOURS[nextDay][0])}`;
  } else {
    statusEl.textContent = "Closed";
  }
}
