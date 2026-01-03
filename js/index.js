document.addEventListener("DOMContentLoaded", () => {

  //SIDEBAR TOGGLE (MOBILE)
const sidebar = document.getElementById("sidebar");  //نصر الـ sidebar نفسه
const sidebarBtn = document.getElementById("sidebar-toggle");  // نصر الـ sidebar نفسه

sidebarBtn?.addEventListener("click", () => {
  sidebar.classList.toggle("-translate-x-full");
});
/*
?. = optional chaining لو الزرار مش موجود، الكود ما يقعش
عند الضغط: نضيف أو نشيل class -translate-x-full وده بيحرّك الـ sidebar (Tailwind animation)
*/

  //SECTION NAVIGATION
const navLinks = document.querySelectorAll(".nav-link");   // كل أزرار القائمة
const sections = document.querySelectorAll(".app-section");   // كل الأقسام في الصفحة

navLinks.forEach(link => {   // لفّ على كل زر في القائمة
  link.addEventListener("click", e => {
    e.preventDefault(); //منع السلوك الافتراضي (reload أو jump)

    const target = link.dataset.section;  // كل زر عنده:
    sections.forEach(sec => sec.classList.add("hidden"));   // نخفي كل الأقسام
    document.getElementById(target)?.classList.remove("hidden");  // نُظهر القسم اللي اسمه مطابق لـ data-section

    navLinks.forEach(l => {
      l.classList.remove("bg-blue-500/10", "text-blue-400");
      l.classList.add("text-slate-300");
    });  // نشيل الـ active style من كل الأزرار

    link.classList.add("bg-blue-500/10", "text-blue-400");
    sidebar?.classList.add("-translate-x-full");
  });   // ندي الزر اللي اتضغط شكل Active
});

  //NASA APOD CONFIG (REAL NASA)
const NASA_API_KEY = "DEMO_KEY"; // بدليه بمفتاحك الحقيقي لو حابة
const NASA_APOD_URL = "https://api.nasa.gov/planetary/apod";

  //APOD ELEMENTS (CLASSES)
const dateInput = document.getElementById("apod-date-input");
const dateLabel = document.querySelector(".date-input-wrapper span");
const loadBtn = document.getElementById("load-date-btn");
const todayBtn = document.getElementById("today-apod-btn");
const imgContainer = document.getElementById("apod-image-container");
const titleEls = document.querySelectorAll(".apod-title");
const explanationEls = document.querySelectorAll(".apod-explanation");
const dateTextEls = document.querySelectorAll(".apod-date-text");
const dateInfoEls = document.querySelectorAll(".apod-date-info");
const mediaTypeEls = document.querySelectorAll(".apod-media-type");
const copyrightEls = document.querySelectorAll(".apod-copyright");

  //DATE SETUP
const TODAY = new Date().toISOString().split("T")[0];
const MIN_DATE = "1995-06-16";

dateInput.min = MIN_DATE;
dateInput.max = TODAY;
dateInput.value = TODAY;
updateDateLabel(TODAY);

function updateDateLabel(date) {
  const d = new Date(date);
  dateLabel.textContent = d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

  //FETCH NASA APOD
async function loadAPOD(date) {
  try {
    imgContainer.innerHTML =
      `<p class="text-center text-slate-400">Loading...</p>`;

    const res = await fetch(
      `${NASA_APOD_URL}?api_key=${NASA_API_KEY}&date=${date}`
    );

    if (!res.ok) throw new Error("NASA API error");

    const data = await res.json();
    updateAPODUI(data);

  } 
  catch (err) {
    imgContainer.innerHTML = `
      <div class="flex items-center justify-center h-full text-red-400">
        Failed to load data
      </div>`;
    console.error(err);
  }
}

  //UPDATE UI (SYNC ALL COPIES)
function updateAPODUI(data) {
  titleEls.forEach(el =>
    el.textContent = data.title || "No title available"
  );

  explanationEls.forEach(el =>
    el.textContent = data.explanation || ""
  );

  dateTextEls.forEach(el =>
    el.textContent = `Astronomy Picture of the Day - ${data.date}`
  );

  dateInfoEls.forEach(el =>
    el.textContent = data.date
  );

  mediaTypeEls.forEach(el =>
    el.textContent = data.media_type === "video" ? "Video" : "Image"
  );

  copyrightEls.forEach(el =>
    el.textContent = data.copyright ? `© ${data.copyright}` : "© NASA"
  );

  /* IMAGE */
  if (data.media_type === "image" && (data.hdurl || data.url)) {
    imgContainer.innerHTML = `
      <img
        src="${data.hdurl ?? data.url}"
        alt="${data.title}"
        class="w-full h-full object-cover"
      />
    `;
  }

  /* VIDEO */
  else if (data.media_type === "video" && data.url) {
    const embedURL = data.url.includes("youtube")
      ? data.url.replace("watch?v=", "embed/")
      : data.url;

    imgContainer.innerHTML = `
      <iframe
        src="${embedURL}"
        class="w-full h-full"
        allowfullscreen>
      </iframe>
    `;
  }

  /* NO MEDIA */
  else {
    imgContainer.innerHTML = `
      <div class="flex items-center justify-center h-full text-slate-400">
        No image or video available for this date
      </div>
    `;
  }
}

  //EVENTS
dateInput.addEventListener("change", () => {
  updateDateLabel(dateInput.value);
});

loadBtn.addEventListener("click", () => {
  loadAPOD(dateInput.value);
});

todayBtn.addEventListener("click", () => {
  dateInput.value = TODAY;
  updateDateLabel(TODAY);
  loadAPOD(TODAY);
});

  //INITIAL LOAD
loadAPOD(TODAY);
});

// Planets
const PLANETS_API =
  "https://solar-system-opendata-proxy.vercel.app/api/planets";

const planetsGrid = document.getElementById("planets-grid");
const planetName = document.getElementById("planet-detail-name");
const planetDesc = document.getElementById("planet-detail-description");
const planetRadius = document.getElementById("planet-radius");
const planetDistance = document.getElementById("planet-distance");
const planetImg = document.getElementById("planet-detail-image");

async function getAllPlanets() {
  const res = await fetch(PLANETS_API);
  const data = await res.json();
  const planets = data.bodies.filter(b => b.isPlanet);

  planetsGrid.innerHTML = "";
  planets.forEach(p => {
    const card = document.createElement("div");
    card.className = "planet-card cursor-pointer";
    card.innerHTML = `<h4>${p.englishName}</h4>`;
    card.onclick = () => showPlanetDetails(p);
    planetsGrid.appendChild(card);
  });

  showPlanetDetails(planets.find(p => p.englishName === "Earth"));
}

function showPlanetDetails(p) {
  planetName.textContent = p.englishName;
  planetDesc.textContent =
    p.discoveredBy ? `Discovered by ${p.discoveredBy}` : "Known since ancient times";
  planetRadius.textContent = `${p.meanRadius.toLocaleString()} km`;
  planetDistance.textContent = `${p.semimajorAxis.toLocaleString()} km`;
  planetImg.src = `assets/planets/${p.englishName.toLowerCase()}.png`;
  planetImg.onerror = () => planetImg.src = "assets/planets/default.png";
}

