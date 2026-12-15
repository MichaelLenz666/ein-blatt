const days = [
  { date: "2026-12-24", occasion: "Heiligabend", title: "Wie oft war Weihnachten in Ochtrup weiß?", names: "Adam und Eva", sunset: "16:22", daylight: 43 },
  { date: "2026-12-25", occasion: "Erster Weihnachtstag", title: "Als am Weihnachtsbaum noch Äpfel hingen", names: "Anastasia", sunset: "16:22", daylight: 43 },
  { date: "2026-12-26", occasion: "Zweiter Weihnachtstag", title: "Karamell aus der Pfanne", names: "Stefan, Stephan, Stefanie", sunset: "16:23", daylight: 44 }
];
const berlinDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", dateStyle: "short" });
const germanDay = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "long" });
const number = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const stations = ["Münster", "Ahaus", "Münster/Osnabrück", "Bocholt-Liedern", "Borken"];
const get = id => document.getElementById(id);
let revision = 0;
let lastDate;
let weatherArchive;
function dateLabel(date) {
  return germanDay.format(new Date(date + "T12:00:00Z"));
}
async function load(url, format) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Abruf fehlgeschlagen");
  return response[format]();
}
function solar(day) {
  return [["Sonnenaufgang", "08:39 Uhr"], ["Sonnenuntergang", day.sunset + " Uhr"],
    ["Tageslänge", "ca. 7 Std. " + day.daylight + " Min."]].map(([label, value]) => {
    const group = document.createElement("div");
    const title = document.createElement("dt");
    const data = document.createElement("dd");
    title.textContent = label;
    data.textContent = value;
    group.append(title, data);
    return group;
  });
}
async function historic(day, request) {
  try {
    weatherArchive ??= load("content/wetter.json", "json").catch(() => null);
    const data = await weatherArchive;
    const entry = data?.days[day.date.slice(5).replace("-", "")]?.[0];
    if (!entry || request !== revision) return;
    const [year, station, low, high, rain, snow] = entry;
    get("past").textContent = dateLabel(year + day.date.slice(4)) + " in " + stations[station]
      + " · Tief " + number.format(low) + " °C · Hoch " + number.format(high)
      + " °C · Niederschlag " + number.format(rain) + " mm"
      + (snow > 0 ? " · Schneedecke " + number.format(snow) + " cm" : "");
    get("weather-source").href = data.sources[station];
    get("history").hidden = false;
  } catch { /* Das Tagesblatt bleibt lesbar. */ }
}
function condition(code) {
  if (code === 0) return "Klar";
  if (code <= 2) return "Zeitweise wolkig";
  if (code === 3) return "Bedeckt";
  if (code <= 48) return "Neblig";
  if (code <= 57) return "Nieselregen";
  if (code <= 67) return "Regen";
  if (code <= 77) return "Schnee";
  if (code <= 82) return "Regenschauer";
  if (code <= 86) return "Schneeschauer";
  return "Gewitter";
}
async function forecast(day, today, request) {
  const status = get("forecast");
  const distance = (Date.parse(day.date) - Date.parse(today)) / 86400000;
  if (distance < 0) {
    status.textContent = "Für dieses Archivblatt ist der Wetterrückblick verfügbar.";
    return;
  }
  if (distance >= 7) {
    status.textContent = "Vorhersage ab sechs Tagen im Voraus.";
    return;
  }
  status.textContent = "Wettervorhersage wird geladen …";
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: "52.21", longitude: "7.19", timezone: "Europe/Berlin",
    start_date: day.date, end_date: day.date,
    daily: "weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_gusts_10m_max,snowfall_sum"
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("Wetter nicht verfügbar");
    const {daily} = await response.json();
    if (request !== revision) return;
    const i = daily.time.indexOf(day.date);
    const low = daily.temperature_2m_min[i], high = daily.temperature_2m_max[i];
    if (!Number.isFinite(low) || !Number.isFinite(high)) throw new Error("Wetter unvollständig");
    const code = daily.weather_code[i], snow = daily.snowfall_sum[i];
    const gust = daily.wind_gusts_10m_max[i], chance = daily.precipitation_probability_max[i];
    const summary = [Number.isFinite(code) ? condition(code) : null,
      Math.round(low) + " bis " + Math.round(high) + " °C",
      snow >= 1 ? number.format(snow) + " cm erwarteter Neuschnee" : null,
      gust >= 50 ? "Böen bis " + Math.round(gust) + " km/h" : null,
      Number.isFinite(chance) ? "max. " + chance + " % Niederschlagswahrscheinlichkeit" : null];
    const source = document.createElement("a");
    source.href = "https://open-meteo.com/";
    source.textContent = "Open-Meteo";
    status.replaceChildren(summary.filter(Boolean).join(" · ") + " · ", source);
  } catch {
    if (request === revision) status.textContent = "Vorhersage gerade nicht verfügbar.";
  } finally {
    clearTimeout(timeout);
  }
}
function archive(released) {
  get("archive-note").textContent = released.length ? "" : "Das erste Blatt erscheint an Heiligabend.";
  get("archive-list").replaceChildren(...released.slice().reverse().map(day => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#blatt/" + day.date;
    link.textContent = dateLabel(day.date) + " · " + day.title;
    row.append(link);
    return row;
  }));
}
async function render() {
  const request = ++revision;
  const today = lastDate = berlinDate.format(new Date());
  const route = location.hash.slice(1) || "heute";
  const released = days.filter(day => day.date <= today);
  const showingArchive = route === "archiv";
  get("archive").hidden = !showingArchive;
  get("reading").hidden = showingArchive;
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === (showingArchive ? "#archiv" : "#heute")) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  window.scrollTo(0, 0);
  if (showingArchive) {
    archive(released);
    return;
  }
  const day = released.find(day => route === "blatt/" + day.date) ?? released.at(-1) ?? days[0];
  const note = get("note");
  note.textContent = !released.length ? "Vorschau · Start am 24. Dezember 2026"
    : route === "heute" && today > days.at(-1).date ? "Letztes Blatt der Weihnachtsausgabe" : "";
  note.hidden = !note.textContent;
  get("date").dateTime = day.date;
  get("date").textContent = day.occasion + " · " + dateLabel(day.date);
  get("names").textContent = day.names;
  get("name-source").href = "https://namenstage.katholisch.de/namenstage.php?day=" + day.date.slice(-2) + "&month=12";
  get("sun").replaceChildren(...solar(day));
  get("history").hidden = true;
  get("history").open = false;
  get("story").textContent = "Das Blatt wird geladen …";
  historic(day, request);
  forecast(day, today, request);
  try {
    const html = await load("content/" + day.date.slice(-2) + ".html", "text");
    if (request === revision) get("story").innerHTML = html;
  } catch {
    if (request === revision) get("story").textContent = "Dieses Blatt konnte gerade nicht geladen werden.";
  }
}
window.addEventListener("hashchange", render);
function checkDate() {
  if (berlinDate.format(new Date()) !== lastDate) render();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDate(); });
setInterval(checkDate, 60000);
render();
