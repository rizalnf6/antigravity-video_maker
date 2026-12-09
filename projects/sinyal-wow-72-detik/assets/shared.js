window.CollageHelpers = {
  /**
   * Steps collage timeline at exact discrete frame rate (12fps Look B, 10fps Look A)
   * inside 30fps master timeline container.
   */
  bindSteppedCollage(masterTl, collageTl, duration, collageFps) {
    const steps = Math.max(1, Math.round(duration * collageFps));
    const proxy = { t: 0 };
    collageTl.seek(0, false);
    masterTl.to(proxy, {
      t: duration,
      duration: duration,
      ease: "steps(" + steps + ")",
      onUpdate: function () {
        collageTl.seek(proxy.t, false);
      }
    }, 0);
  },

  /**
   * Deterministic word-group captions via unique capz-<shot> IDs (safe across compiled sub-compositions).
   */
  mountCaptions(masterTl, shotNum, zoneId) {
    const zone = document.getElementById(zoneId || ("capz-" + shotNum)) || document.querySelector("[id$='capz-" + shotNum + "']");
    if (!zone || !window.DOC_CAPTIONS) return;
    const placeholder = zone.querySelector("#caption-el, [id$='caption-el']");
    if (placeholder) placeholder.remove();

    const chunks = window.DOC_CAPTIONS[String(shotNum)] || [];
    chunks.forEach(function (c, idx) {
      const div = document.createElement("div");
      div.className = "caption-text";
      div.id = "cap-" + shotNum + "-" + idx;
      div.setAttribute("data-layout-allow-overlap", "");
      div.textContent = c.text;
      zone.appendChild(div);
      masterTl.set(div, { opacity: 0 }, 0);
      masterTl.set(div, { opacity: 1 }, c.start);
      masterTl.set(div, { opacity: 0 }, c.end);
    });
  }
};
