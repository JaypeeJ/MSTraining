// Tiny shared base for the newer simulators: step counting, flash messages, focus.
(function () {
  class Base {
    constructor(root, o = {}, cfg = {}) { this.root = root; this.onChange = o.onChange || (() => {}); this.cfg = cfg; this.steps = 0; this.keys = 0; this.reset(); if (root) this.build(); }
    op(fn) { fn(); this.steps++; this.render(); this.onChange(this); }
    flash(m) { if (this.app) this.app.flash(m); }
    focus() { const e = this.fe || (this.app && this.app.querySelector('[tabindex],input,button')); if (e) e.focus(); }
    render() {}
  }
  if (typeof module !== 'undefined') module.exports = Base; else window.SimBase = Base;
})();
