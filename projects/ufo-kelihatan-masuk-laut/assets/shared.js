window.CollageHelpers = {
  /**
   * Drives a paused child GSAP timeline (`collageTl`) at an exact discrete collage frame rate
   * (12fps for Look B, 10fps for Look A) while keeping the root timeline and <video> elements at 30fps!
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
   * Pre-builds static phrase caption elements inside .caption-zone and toggles opacity
   * deterministically so HyperFrames cold-seeks always render the active phrase!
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
