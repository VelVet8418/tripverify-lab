/* Fixed-order trips, measured in whole minutes. This module has no DOM dependencies. */
(function () {
  'use strict';

  const minute = (value, low = 0, high = 1440) => {
    if (!Number.isInteger(value) || value < low || value > high) {
      throw new RangeError('Minute outside this scenario');
    }
    return value;
  };

  // Each step represents travel/service up to a checkpoint. On arrival one can wait
  // for its opening. "before" is exclusive. The final checkpoint needs a deadline.
  // The all-low and all-high durations are both allowed. A null high is unspecified.
  function analyze(start, steps) {
    minute(start);
    if (!Array.isArray(steps) || !steps.length || steps[steps.length - 1]?.before == null) {
      throw new TypeError('End the route with a deadline');
    }
    let earliest = start, latest = start, failure = null, conditional = null;
    let possibleStart = Infinity, safeStart = Infinity;
    for (let i = 0; i < steps.length; ++i) {
      const {min, max = min, opens = 0, before} = steps[i];
      minute(min);
      if (max !== null) minute(max, min);
      minute(opens);
      if (before !== undefined) minute(before, 1);
      earliest = Math.max(opens, earliest + min);
      latest = latest === null || max === null ? null : Math.max(opens, latest + max);
      if (before !== undefined) {
        if (failure === null && earliest >= before) failure = i;
        if (conditional === null && (latest === null || latest >= before)) conditional = i;
      }
    }
    // Backwards: arrival may be no later than the last usable minute at this
    // checkpoint AND the last departure that can still clear the suffix.
    function previous(bound, travel, opens, before) {
      if (bound === null || travel === null) return null;
      const last = before === undefined ? bound : Math.min(bound, before - 1);
      if (opens > last || travel > last) return null;
      return last - travel;
    }
    for (let i = steps.length - 1; i >= 0; --i) {
      const {min, max = min, opens = 0, before} = steps[i];
      possibleStart = previous(possibleStart, min, opens, before);
      safeStart = previous(safeStart, max, opens, before);
    }
    const status = failure !== null ? 'miss' : latest === null ? 'unknown' :
                   conditional !== null ? 'depends' : 'safe';
    return {earliest, latest, possibleStart, safeStart, status, failure, conditional};
  }

  const start = 8 * 60 + 40;
  const cutoff = 8 * 60 + 57;
  const defaults = Object.freeze({wait: 4, queue: 0});
  const limits = Object.freeze({wait: 12, queue: 10});

  function settings(wait, queue) {
    minute(wait, 0, limits.wait);
    if (queue !== null) minute(queue, 0, limits.queue);
    return {wait, queue};
  }
  function routes(wait, queue) {
    settings(wait, queue);
    function way(id, pause, walk) {
      const leave = start + pause;
      const bounds = analyze(leave, [{min: walk}, {min: 0, max: queue, before: cutoff}]);
      return {
        id, pause, walk, leave, ...bounds,
        // A negative balance means even immediate verification would be too late.
        room: cutoff - 1 - bounds.earliest,
        change: bounds.safeStart === null ? null : Math.max(0, leave - bounds.safeStart)
      };
    }
    return [way('arcade', 0, 16), way('chestnuts', 3, 16),
            way('river', wait, 10), way('return', wait, 16)];
  }

  // The link encodes only the problem. No route, reply or mood is serialized.
  function encode(wait, queue) {
    settings(wait, queue);
    return '#rain?wait=' + wait + (queue === null ? '&known=0' : '&queue=' + queue);
  }
  function decode(hash) {
    const m = /^#rain\?wait=(0|[1-9]\d?)&(?:queue=(0|[1-9]\d?)|known=0)$/.exec(hash);
    if (!m || +m[1] > limits.wait || (m[2] && +m[2] > limits.queue)) return null;
    return settings(+m[1], m[2] === undefined ? null : +m[2]);
  }
  const api = Object.freeze({analyze, start, cutoff, defaults, limits, routes, encode, decode});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.TripArrival = api;
})();
