(function () {
  "use strict";

  function check(value, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new RangeError(`Expected an integer from ${min} to ${max}`);
    }
  }

  function lake(b) {
    check(b, 0, 8);
    // The tighter day sets the shared margin. Zero still fits.
    return {
      delay: b <= 5 ? 10 - 2 * b : null,
      either: b <= 7 ? Math.min(60 - 8 * b, 43 - 5 * b) : null
    };
  }

  function choose(n, k) {
    let count = 1;
    for (let i = 1; i <= k; i++) count = count * (n - i + 1) / i;
    return count;
  }

  function mask(k) {
    check(k, 1, 3);
    const total = choose(22, k);
    const a = choose(12, k);
    const b = choose(4, k);
    const tied = total - a - b;
    // Every default tie can break without limits. These counts use ±60 minutes.
    const bounded = [2, 49, 516][k - 1];
    return { total, a, b, tied, free: tied, bounded };
  }

  function tickets(budget) {
    check(budget, 0, 80);
    const total = 30 + 25;
    return { total, gap: total - budget };
  }

  function palace(minute) {
    check(minute, 660, 1020);
    const status = minute >= 990 ? "closed" : minute >= 930 ? "cutoff" : "open";
    return { status, remaining: Math.max(990 - minute, 0) };
  }

  const api = Object.freeze({ lake, mask, tickets, palace });
  if (typeof window !== "undefined") window.TripMath = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
