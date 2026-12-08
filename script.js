(() => {
  "use strict";

  const API_BASE = "https://mansik-santulan-score.onrender.com";

  // ---------- elements ----------
  const form = document.getElementById("predict-form");
  const nextBtn = document.getElementById("next-btn");
  const nextLabel = nextBtn.querySelector(".btn-label");
  const backBtn = document.getElementById("back-btn");
  const steps = Array.from(document.querySelectorAll("fieldset.step"));
  const pills = Array.from(document.querySelectorAll(".step-pill"));

  const meter = document.getElementById("meter");
  const states = {
    idle: document.getElementById("state-idle"),
    loading: document.getElementById("state-loading"),
    result: document.getElementById("state-result"),
    error: document.getElementById("state-error"),
  };
  const scoreNumberEl = document.getElementById("score-number");
  const scoreBandEl = document.getElementById("score-band");
  const scoreContextEl = document.getElementById("score-context");
  const tipsEl = document.getElementById("tips");
  const tipsWrap = document.getElementById("tips-wrap");
  const loadingCopyEl = document.getElementById("loading-copy");
  const errorLabelEl = document.getElementById("error-label");
  const errorCopyEl = document.getElementById("error-copy");
  const needle = document.getElementById("needle");

  const stressGroup = document.getElementById("stress_level_group");
  const stressHidden = document.getElementById("stress_level");

  const STEP_FIELDS = {
    1: ["age", "gender", "country", "academic_level"],
    2: ["most_used_platform", "purpose_of_use", "avg_daily_usage_hours", "daily_unlocks"],
    3: ["sleep_hours_per_night", "study_hours", "physical_activity_hours", "stress_level"],
  };
  const NUMERIC_RULES = {
    age: [10, 100],
    avg_daily_usage_hours: [0, 24],
    daily_unlocks: [0, Infinity],
    study_hours: [0, 24],
    physical_activity_hours: [0, 24],
    sleep_hours_per_night: [0, 24],
  };
  const LABELS = {
    age: "age", avg_daily_usage_hours: "screen time", daily_unlocks: "unlocks",
    study_hours: "study hours", physical_activity_hours: "exercise hours", sleep_hours_per_night: "sleep hours",
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let currentStep = 1;
  let maxStep = 1;

  // =========================================================
  // Dial: arcs + labels (0-4 rose, 4-7 amber, 7-10 teal)
  // =========================================================
  (function buildDial() {
    const cx = 130, cy = 140, r = 104;
    const NS = "http://www.w3.org/2000/svg";
    const pt = (v, rad = r) => {
      const a = Math.PI - (v / 10) * Math.PI;
      return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)];
    };
    const arc = (from, to, cls) => {
      const [x1, y1] = pt(from);
      const [x2, y2] = pt(to);
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`);
      p.setAttribute("class", `arc ${cls}`);
      return p;
    };
    const arcs = document.getElementById("dial-arcs");
    const gap = 0.12;
    arcs.append(arc(0, 4 - gap, "arc-low arc-cap"), arc(4 + gap, 7 - gap, "arc-mid"), arc(7 + gap, 10, "arc-high arc-cap"));

    const labels = document.getElementById("dial-labels");
    [0, 4, 7, 10].forEach((v) => {
      const [x, y] = pt(v, r + 22);
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", x.toFixed(1));
      t.setAttribute("y", (y + 4).toFixed(1));
      t.textContent = v;
      labels.appendChild(t);
    });
  })();

  function setNeedle(score) {
    const deg = -90 + (Math.max(0, Math.min(10, score)) / 10) * 180;
    needle.style.transform = `rotate(${deg}deg)`;
  }

  // =========================================================
  // State switching
  // =========================================================
  function showState(name) {
    Object.entries(states).forEach(([k, el]) => (el.hidden = k !== name));
    meter.classList.toggle("is-loading", name === "loading");
    if (name !== "result") {
      meter.classList.remove("has-result", "band-low", "band-mid", "band-high");
    }
    if (name === "idle" || name === "error") {
      scoreNumberEl.textContent = "0.0";
      setNeedle(0);
    }
    if (name === "loading") {
      scoreNumberEl.textContent = "0.0";
      setNeedle(0);
    }
  }

  // =========================================================
  // Steps
  // =========================================================
  function goToStep(n, { focus = true } = {}) {
    currentStep = n;
    maxStep = Math.max(maxStep, n);
    steps.forEach((s) => (s.hidden = Number(s.dataset.step) !== n));
    pills.forEach((p) => {
      const i = Number(p.dataset.go);
      p.classList.toggle("is-current", i === n);
      p.classList.toggle("is-done", i < n);
      p.disabled = i >= n;
      if (i === n) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
    });
    backBtn.hidden = n === 1;
    nextLabel.textContent = n === 3 ? "Get my score" : "Next";
    if (focus) {
      const first = steps[n - 1].querySelector("input:not([type=hidden]), select, button");
      first && first.focus({ preventScroll: true });
    }
  }

  pills.forEach((p) => p.addEventListener("click", () => {
    const i = Number(p.dataset.go);
    if (i < currentStep) goToStep(i);
  }));
  backBtn.addEventListener("click", () => goToStep(currentStep - 1));

  // =========================================================
  // Stress selector
  // =========================================================
  const segBtns = Array.from(stressGroup.querySelectorAll(".seg-btn"));
  function selectStress(btn) {
    segBtns.forEach((b) => {
      const on = b === btn;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    stressHidden.value = btn ? btn.dataset.value : "";
    clearFieldError(stressHidden);
  }
  segBtns.forEach((btn, i) => {
    btn.tabIndex = i === 0 ? 0 : -1;
    btn.addEventListener("click", () => selectStress(btn));
    btn.addEventListener("keydown", (e) => {
      const k = e.key;
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(k)) return;
      e.preventDefault();
      const dir = k === "ArrowRight" || k === "ArrowDown" ? 1 : -1;
      const next = segBtns[(i + dir + segBtns.length) % segBtns.length];
      next.focus();
      selectStress(next);
    });
  });

  // =========================================================
  // Live 24 hour strip
  // =========================================================
  const dayIds = { sleep: "sleep_hours_per_night", study: "study_hours", move: "physical_activity_hours" };
  function num(id) {
    const v = parseFloat(document.getElementById(id).value);
    return Number.isFinite(v) && v > 0 ? v : 0;
  }
  const fmt = (h) => `${Math.round(h * 10) / 10}h`;
  function updateDay() {
    const v = { sleep: num(dayIds.sleep), study: num(dayIds.study), move: num(dayIds.move) };
    const total = v.sleep + v.study + v.move;
    const scale = total > 24 ? total : 24;
    const rest = Math.max(0, 24 - total);
    ["sleep", "study", "move"].forEach((k) => {
      document.getElementById(`seg-${k}`).style.width = `${(v[k] / scale) * 100}%`;
      document.getElementById(`lg-${k}`).textContent = fmt(v[k]);
    });
    document.getElementById("seg-rest").style.width = `${(rest / scale) * 100}%`;
    document.getElementById("lg-rest").textContent = fmt(rest);
    document.getElementById("day-warn").hidden = total <= 24;
  }
  Object.values(dayIds).forEach((id) => document.getElementById(id).addEventListener("input", updateDay));
  updateDay();

  // =========================================================
  // Errors
  // =========================================================
  const wrapOf = (input) => input.closest(".field");
  function setFieldError(input, message) {
    const w = wrapOf(input);
    if (!w) return;
    w.classList.add("field-error");
    const m = w.querySelector(".error-msg");
    if (m) m.textContent = message;
    input.setAttribute("aria-invalid", "true");
  }
  function clearFieldError(input) {
    const w = wrapOf(input);
    if (!w) return;
    w.classList.remove("field-error");
    const m = w.querySelector(".error-msg");
    if (m) m.textContent = "";
    input.removeAttribute("aria-invalid");
  }
  function clearAllErrors() {
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("field-error"));
    form.querySelectorAll(".error-msg").forEach((m) => (m.textContent = ""));
  }
  form.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("input", () => clearFieldError(el));
    el.addEventListener("change", () => clearFieldError(el));
  });

  // =========================================================
  // Payload + validation (mirrors the FastAPI StudentData model)
  // =========================================================
  function collectPayload() {
    const fd = new FormData(form);
    const f = (k) => (fd.get(k) === "" || fd.get(k) === null ? NaN : parseFloat(fd.get(k)));
    const i = (k) => (fd.get(k) === "" || fd.get(k) === null ? NaN : parseInt(fd.get(k), 10));
    return {
      age: i("age"),
      gender: fd.get("gender") || "",
      country: (fd.get("country") || "").trim(),
      academic_level: fd.get("academic_level") || "",
      most_used_platform: fd.get("most_used_platform") || "",
      purpose_of_use: fd.get("purpose_of_use") || "",
      avg_daily_usage_hours: f("avg_daily_usage_hours"),
      daily_unlocks: i("daily_unlocks"),
      study_hours: f("study_hours"),
      physical_activity_hours: f("physical_activity_hours"),
      sleep_hours_per_night: f("sleep_hours_per_night"),
      stress_level: fd.get("stress_level") || "",
    };
  }

  function validateStep(n) {
    const payload = collectPayload();
    const errors = [];
    STEP_FIELDS[n].forEach((key) => {
      const input = document.getElementById(key);
      const val = payload[key];
      if (key === "stress_level") {
        if (!val) errors.push([input, "Choose how stressed you feel."]);
      } else if (NUMERIC_RULES[key]) {
        const [min, max] = NUMERIC_RULES[key];
        if (Number.isNaN(val)) errors.push([input, "Enter a number."]);
        else if (val < min || val > max) {
          errors.push([input, max === Infinity ? `Enter ${min} or more.` : `Enter a ${LABELS[key]} value from ${min} to ${max}.`]);
        }
      } else if (!val || String(val).trim() === "") {
        errors.push([input, key === "country" ? "Enter your country." : "Choose an option."]);
      }
    });
    return errors;
  }

  // =========================================================
  // Result rendering
  // =========================================================
  function bandFor(score) {
    if (score < 4) return { key: "low", label: "Strained", context: "Your answers point to a lot of pressure right now. Small changes to sleep and screen time can make a real difference." };
    if (score < 7) return { key: "mid", label: "Balanced", context: "Your routine looks fairly steady, with room to recover and reset." };
    return { key: "high", label: "Strong", context: "Your habits point to a well-supported baseline. Keep doing what's working." };
  }

  function tipsFor(p) {
    const tips = [];
    if (p.sleep_hours_per_night < 7) tips.push(`You sleep about ${fmt(p.sleep_hours_per_night)} a night. Most students feel better on 7 to 9 hours.`);
    if (p.avg_daily_usage_hours >= 6) tips.push(`${fmt(p.avg_daily_usage_hours)} of screen time a day is high. Try a phone-free hour before bed.`);
    if (p.daily_unlocks > 100) tips.push(`You unlock your phone ${p.daily_unlocks} times a day. Muting non-essential notifications can cut that down.`);
    if (p.physical_activity_hours < 0.5) tips.push("A 20-minute walk most days is an easy way to start moving more.");
    if (p.stress_level === "High" || p.stress_level === "Very High") tips.push("When stress runs high, talk to a friend, a family member or your campus counselor.");
    if (tips.length === 0) tips.push("Keep your sleep and exercise routine steady. It's already working for you.");
    return tips.slice(0, 3);
  }

  function countUp(target) {
    if (reduceMotion) { scoreNumberEl.textContent = target.toFixed(1); return; }
    const start = performance.now();
    const dur = 1200;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      scoreNumberEl.textContent = (target * eased).toFixed(1);
      if (t < 1) requestAnimationFrame(tick); else scoreNumberEl.textContent = target.toFixed(1);
    };
    requestAnimationFrame(tick);
  }

  function renderResult(score, payload) {
    const clamped = Math.max(0, Math.min(10, score));
    const band = bandFor(clamped);
    showState("result");
    meter.classList.add("has-result", `band-${band.key}`);
    scoreBandEl.textContent = band.label;
    scoreContextEl.textContent = band.context;
    tipsEl.innerHTML = "";
    tipsFor(payload).forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      tipsEl.appendChild(li);
    });
    tipsWrap.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => setNeedle(clamped)));
    countUp(clamped);
  }

  function renderError(label, copy) {
    errorLabelEl.textContent = label;
    errorCopyEl.textContent = copy;
    showState("error");
  }

  function applyServerValidationErrors(detail) {
    if (!Array.isArray(detail)) return null;
    let firstStep = null;
    detail.forEach((err) => {
      const field = Array.isArray(err.loc) ? err.loc[err.loc.length - 1] : null;
      const input = field ? document.getElementById(field) : null;
      if (!input) return;
      setFieldError(input, err.msg || "This value isn't valid.");
      const s = Number(Object.keys(STEP_FIELDS).find((k) => STEP_FIELDS[k].includes(field)));
      if (s && (firstStep === null || s < firstStep)) firstStep = s;
    });
    return firstStep;
  }

  function revealMeterOnSmallScreens() {
    if (window.matchMedia("(max-width: 920px)").matches) {
      meter.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  // =========================================================
  // Submit / Next
  // =========================================================
  async function submitPrediction() {
    const payload = collectPayload();

    nextBtn.disabled = true;
    nextBtn.classList.add("loading");
    showState("loading");
    loadingCopyEl.textContent = "Running your answers through the model.";
    revealMeterOnSmallScreens();

    // Free Render servers sleep when idle; the first request can take about a minute.
    const wake = setTimeout(() => {
      loadingCopyEl.textContent = "Waking up the server. The first request can take up to a minute.";
    }, 5000);
    const controller = new AbortController();
    const abort = setTimeout(() => controller.abort(), 90000);

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (res.status === 422) {
        const body = await res.json().catch(() => null);
        const step = body && applyServerValidationErrors(body.detail);
        if (step) goToStep(step, { focus: false });
        renderError("Check your answers", step
          ? "The server rejected a few answers. They're marked on the form."
          : "The server rejected these answers. Review them and try again.");
        return;
      }
      if (!res.ok) {
        let msg = `The server responded with status ${res.status}. Try again in a moment.`;
        const body = await res.json().catch(() => null);
        if (body && typeof body.detail === "string") msg = body.detail;
        renderError("Couldn't get your score", msg);
        return;
      }
      const data = await res.json();
      if (typeof data.predicted_mental_health_score !== "number") {
        renderError("Unexpected response", "The server replied without a score. Try again in a moment.");
        return;
      }
      renderResult(data.predicted_mental_health_score, payload);
    } catch (err) {
      renderError(
        "Can't reach the server",
        err && err.name === "AbortError"
          ? "The server took too long to respond. Try again in a moment."
          : "Check your internet connection and try again."
      );
    } finally {
      clearTimeout(wake);
      clearTimeout(abort);
      nextBtn.disabled = false;
      nextBtn.classList.remove("loading");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAllErrors();
    const errors = validateStep(currentStep);
    if (errors.length) {
      errors.forEach(([input, msg]) => setFieldError(input, msg));
      const first = errors[0][0];
      (first.type === "hidden" ? segBtns[0] : first).focus();
      return;
    }
    if (currentStep < 3) { goToStep(currentStep + 1); return; }

    // Final step: make sure earlier steps are still valid before sending.
    for (const s of [1, 2]) {
      const errs = validateStep(s);
      if (errs.length) {
        goToStep(s, { focus: false });
        errs.forEach(([input, msg]) => setFieldError(input, msg));
        return;
      }
    }
    submitPrediction();
  });

  // =========================================================
  // Meter actions
  // =========================================================
  document.getElementById("edit-btn").addEventListener("click", () => {
    showState("idle");
    goToStep(3);
    form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
  document.getElementById("error-retry-btn").addEventListener("click", () => {
    showState("idle");
    form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
  document.getElementById("restart-btn").addEventListener("click", () => {
    form.reset();
    selectStress(null);
    segBtns[0].tabIndex = 0;
    clearAllErrors();
    updateDay();
    maxStep = 1;
    showState("idle");
    goToStep(1);
    form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  goToStep(1, { focus: false });
  showState("idle");
})();
