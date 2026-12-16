(() => {
  "use strict";
  const field = document.getElementById("camera-key");
  const connect = document.getElementById("camera-connect");
  const forget = document.getElementById("camera-forget");
  const storage = document.getElementById("camera-storage");
  const status = document.getElementById("cam-status");
  const scene = document.getElementById("scene");
  const card = scene.closest("section");
  const layer = document.getElementById("cam-layer");
  const credit = document.getElementById("camera-credit");
  const attribution = document.getElementById("windy-credit");
  const sampleCredit = credit.innerHTML;
  const android = location.origin === "https://tagesblatt.invalid";
  const choiceName = "tagesblatt-camera-choice";
  let browserKey = ""; // The standalone browser preview has no access to the Android Keystore.
  let hasKey = false;
  let storageKnown = false;
  let editingKey = false;
  let loading = false;
  let listVersion = 0;
  let imageVersion = 0;
  let selectionVersion = 0;
  let lastImageAttempt = 0;
  let imageFailed = false;
  let listFailed = false;
  let preferred = null;

  try {
    preferred = localStorage.getItem(choiceName);
    // Version 1.2 saved "burg" for both the sample and every live camera.
    if (!preferred && localStorage.getItem("tagesblatt-cam") === "plain") preferred = "plain";
  } catch {}

  function remember(choice) {
    preferred = choice;
    try { localStorage.setItem(choiceName, choice); } catch {}
  }

  function updateControls() {
    const entered = Boolean(field.value.trim());
    field.disabled = editingKey;
    field.placeholder = hasKey ? "Neuen Schlüssel eingeben" : "";
    if (android) {
      storage.textContent = !storageKnown ? "Gerätespeicher wird geprüft …" :
        hasKey ? "Schlüssel auf diesem Gerät gespeichert." : "Der Schlüssel wird auf diesem Gerät verschlüsselt gespeichert.";
    } else {
      storage.textContent = hasKey ? "Schlüssel für diese Browsersitzung gesetzt." : "In der Android-App bleibt der Schlüssel gespeichert.";
    }
    if (!storageKnown && !editingKey) storage.textContent = "Der Speicherstatus ist unbekannt.";
    forget.hidden = !hasKey;
    forget.disabled = editingKey;
    connect.disabled = editingKey || (!entered && (loading || (storageKnown && !hasKey)));
    if (!storageKnown && !entered) connect.textContent = "Speicher erneut prüfen";
    else if (!entered && hasKey) connect.textContent = loading ? "Kameras werden geladen …" : "Kameras neu laden";
    else if (!android) connect.textContent = "Regionale Kameras laden";
    else connect.textContent = hasKey ? "Neuen Schlüssel speichern" : "Schlüssel speichern und Kameras laden";
  }

  async function localApi(path, method = "GET", value) {
    const headers = {"X-Tagesblatt-Client": "app"};
    if (value) headers["X-Tagesblatt-Windy-Key"] = value;
    const response = await fetch("/windy/" + path, { method, headers, cache: "no-store", credentials: "omit" });
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw new Error(problem.error || "Die App konnte die Anfrage nicht ausführen.");
    }
    return response.json();
  }

  async function requestCamera(id) {
    if (android) return localApi(id ? "camera/" + id : "nearby");
    const path = id ? "/" + id + "?include=images,urls&lang=de" : "?nearby=52.21,7.19,50&limit=50&include=location&lang=de";
    const response = await fetch("https://api.windy.com/webcams/api/v3/webcams" + path, {
      headers: {"x-windy-api-key": browserKey}, signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error("Windy meldet HTTP " + response.status + ".");
    return response.json();
  }

  async function showCamera(id) {
    const job = ++imageVersion;
    lastImageAttempt = Date.now();
    imageFailed = false;
    if (layer.hidden) credit.textContent = "Kamerabild wird geladen …";
    try {
      const camera = await requestCamera(id);
      const url = camera.images?.current?.preview;
      if (!url || new URL(url).protocol !== "https:") throw new Error("Kein Vorschaubild verfügbar.");
      const image = new Image();
      image.src = url;
      image.alt = camera.title;
      await image.decode();
      if (job !== imageVersion) return;
      layer.href = "https://www.windy.com/webcams/" + id;
      layer.setAttribute("aria-label", camera.title + " bei Windy öffnen");
      layer.replaceChildren(image);
      layer.hidden = false;
      credit.textContent = "";
      credit.classList.add("camera-ready");
      attribution.hidden = false;
    } catch (error) {
      if (job !== imageVersion) return;
      imageFailed = true;
      if (layer.hidden) credit.textContent = "Kamerabild nicht verfügbar. " + error.message;
    }
  }

  function applyScene() {
    ++imageVersion;
    const choice = scene.value;
    layer.hidden = true;
    layer.replaceChildren();
    layer.removeAttribute("href");
    credit.hidden = choice === "plain";
    credit.classList.remove("camera-ready");
    attribution.hidden = true;
    credit.innerHTML = choice === "burg" ? sampleCredit : "";
    card.classList.toggle("camera-on", choice === "burg");
    if (choice.startsWith("id-")) showCamera(choice.slice(3));
  }

  function clearOptions() {
    scene.querySelectorAll("[data-camera]").forEach(option => option.remove());
    const sample = scene.querySelector('option[value="burg"]');
    if (sample) sample.hidden = false;
  }

  async function loadCameras(activate = false) {
    const job = ++listVersion;
    const selectionAtStart = selectionVersion;
    loading = true;
    listFailed = false;
    status.textContent = "Kameraliste wird geladen …";
    updateControls();
    try {
      const data = await requestCamera();
      if (job !== listVersion) return;
      const cameras = (data.webcams || []).filter(camera => /^[0-9]{1,16}$/.test(camera.webcamId) && camera.title);
      if (!cameras.length) throw new Error("Keine Kameras im Umkreis gefunden.");
      clearOptions();
      for (const camera of cameras) {
        const option = new Option(camera.title, "id-" + camera.webcamId);
        option.dataset.camera = "1";
        scene.add(option);
      }
      const first = cameras.find(camera => /bentheim/i.test(camera.title) && /castle|burg/i.test(camera.title))
        || cameras.find(camera => /bentheim/i.test(camera.title)) || cameras[0];
      // Sobald Live-Kameras da sind, zählt das Beispielbild nicht mehr als Auswahl.
      const sample = scene.querySelector('option[value="burg"]');
      if (sample) sample.hidden = true;
      const available = preferred === "plain" || (preferred?.startsWith("id-") && Array.from(scene.options).some(option => option.value === preferred));
      const firstActivation = activate && selectionAtStart === selectionVersion && !preferred?.startsWith("id-");
      scene.value = available && !firstActivation ? preferred : "id-" + first.webcamId;
      remember(scene.value);
      applyScene();
      status.textContent = cameras.length + " Kameras zur Auswahl.";
    } catch (error) {
      if (job !== listVersion) return;
      listFailed = true;
      status.textContent = "Kameraliste nicht verfügbar. " + error.message;
    } finally {
      if (job === listVersion) {
        loading = false;
        updateControls();
      }
    }
  }

  function beginEdit() {
    editingKey = true;
    loading = false;
    ++listVersion;
    updateControls();
  }

  async function restore() {
    beginEdit();
    try {
      hasKey = android ? (await localApi("key")).stored === true : Boolean(browserKey);
      storageKnown = true;
      status.textContent = "";
    } catch {
      storageKnown = false;
      status.textContent = "Die App konnte den gespeicherten Schlüssel nicht prüfen.";
    } finally {
      editingKey = false;
      updateControls();
    }
    if (hasKey && storageKnown) loadCameras();
  }

  connect.addEventListener("click", async () => {
    if (editingKey) return;
    const value = field.value.trim();
    if (!value) {
      if (!storageKnown) restore();
      else if (hasKey && !loading) loadCameras();
      return;
    }
    const firstUse = !hasKey;
    beginEdit();
    try {
      if (android) await localApi("key", "PUT", value);
      else browserKey = value;
      field.value = "";
      hasKey = true;
      storageKnown = true;
    } catch (error) {
      status.textContent = "Schlüssel konnte nicht gespeichert werden. " + error.message;
      return;
    } finally {
      editingKey = false;
      updateControls();
    }
    loadCameras(firstUse);
  });

  forget.addEventListener("click", async () => {
    if (editingKey) return;
    beginEdit();
    try {
      if (android) await localApi("key", "DELETE");
      browserKey = "";
      field.value = "";
      hasKey = false;
      storageKnown = true;
      listFailed = false;
      clearOptions();
      scene.value = preferred === "plain" ? "plain" : "burg";
      remember(scene.value);
      applyScene();
      status.textContent = "Schlüssel entfernt.";
    } catch {
      status.textContent = "Der Schlüssel konnte nicht entfernt werden. Bitte erneut versuchen.";
    } finally {
      editingKey = false;
      updateControls();
    }
  });

  field.addEventListener("input", updateControls);
  field.addEventListener("keydown", event => {
    if (event.key === "Enter" && !connect.disabled) connect.click();
  });
  scene.addEventListener("change", () => {
    ++selectionVersion;
    remember(scene.value);
    applyScene();
  });
  function refreshIfDue() {
    if (!document.hidden && scene.value.startsWith("id-") && Date.now() - lastImageAttempt >= 3600000) {
      showCamera(scene.value.slice(3));
    }
  }
  setInterval(refreshIfDue, 60000);
  document.addEventListener("visibilitychange", refreshIfDue);
  window.addEventListener("online", () => {
    if (!hasKey || editingKey || loading) return;
    if (listFailed) loadCameras();
    else if (imageFailed && scene.value.startsWith("id-")) showCamera(scene.value.slice(3));
    else refreshIfDue();
  });

  scene.value = preferred === "plain" ? "plain" : "burg";
  applyScene();
  restore();
})();
