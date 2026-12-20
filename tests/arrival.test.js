const test = require('node:test');
const assert = require('node:assert/strict');
const {analyze, start, cutoff, routes, encode, decode, defaults} = require('../docs/assets/arrival.js');

// Tiny independent simulator. No use of the backwards recurrence.
function runs(steps, begin) {
  let states = [[begin, true]];
  for (const step of steps) {
    const out = [];
    for (const [time, valid] of states) {
      for (let duration = step.min; duration <= (step.max ?? step.min); ++duration) {
        let actual = time + duration;
        while (actual < (step.opens || 0)) ++actual;
        out.push([actual, valid && !(actual >= step.before)]);
      }
    }
    states = out;
  }
  return states;
}

test('Bounded windows, openings, intermediate deadlines and inverse times agree with enumeration', () => {
  let cases = 0;
  for (let duration = 0; duration <= 2; ++duration)
  for (let rise = 0; rise <= 2; ++rise)
  for (const opens of [0, 3, 6])
  for (const first of [undefined, 3, 6, 9])
  for (const final of [1, 5, 8, 12]) {
    const steps = [
      {min: duration, max: duration + rise, opens, before: first},
      {min: 0, max: 1, opens: 1},
      {min: 1, max: 2, before: final}
    ];
    let possible = null, safe = null;
    for (let i = 0; i <= 12; ++i) {
      const examples = runs(steps, i);
      if (examples.some(x => x[1])) possible = i;
      if (examples.every(x => x[1])) safe = i;
    }
    for (let begin = 0; begin <= 12; ++begin) {
      const result = analyze(begin, steps);
      const examples = runs(steps, begin);
      const success = examples.filter(x => x[1]).length;
      assert.equal(result.earliest, Math.min(...examples.map(x => x[0])));
      assert.equal(result.latest, Math.max(...examples.map(x => x[0])));
      assert.equal(result.status, !success ? 'miss' : success === examples.length ? 'safe' : 'depends');
      assert.equal(result.possibleStart, possible);
      assert.equal(result.safeStart, safe);
      ++cases;
    }
  }
  assert.equal(cases, 5616);
});

test('All four paths, every wait and queue setting, round trips and strict boundaries', () => {
  let cases = 0;
  for (let wait = 0; wait <= 12; ++wait) {
    for (const queue of [null, ...Array.from({length: 11}, (_, i) => i)]) {
      assert.deepEqual(decode(encode(wait, queue)), {wait, queue});
      const paths = routes(wait, queue);
      const baseline = [536, 539, 530 + wait, 536 + wait];
      assert.deepEqual(paths.map(p => p.earliest), baseline);
      for (const [i, path] of paths.entries()) {
        const min = baseline[i];
        const outcomes = [];
        for (let q = 0; q <= (queue ?? 0); ++q) outcomes.push(min + q < 537);
        assert.equal(path.status, !outcomes.some(Boolean) ? 'miss' : queue === null ?
                     'unknown' : outcomes.every(Boolean) ? 'safe' : 'depends');
        assert.equal(path.room, 536 - min);
        if (queue === null) {
          assert.equal(path.latest, null);
          assert.equal(path.safeStart, null);
          assert.equal(path.change, null);
        } else {
          assert.equal(path.latest, min + queue);
          const departures = [];
          for (let t = 480; t <= 540; ++t) {
            if (t + [16,16,10,16][i] + queue < 537) departures.push(t);
          }
          assert.equal(path.safeStart, departures.at(-1));
          assert.equal(path.change, Math.max(0,path.leave - departures.at(-1)));
        }
        ++cases;
      }
    }
  }
  assert.equal(cases, 624);
});

test('The first missed checkpoint is named and a missing upper bound is never a zero', () => {
  assert.equal(start, 520);
  assert.equal(cutoff, 537);
  assert.equal(routes(6, 0)[2].status, 'safe');
  assert.equal(routes(7, 0)[2].status, 'miss');
  assert.equal(routes(4, 2)[2].status, 'safe');
  assert.equal(routes(4, 3)[2].status, 'depends');
  assert.equal(routes(4, null)[2].status, 'unknown');
  assert.equal(routes(4, null)[1].status, 'miss');
  assert.deepEqual(routes(defaults.wait, defaults.queue).map(x => x.earliest), [536,539,534,540]);
  let example = analyze(9, [{min: 1, max: 3, before: 10}, {min: 1, max: null, before: 45}]);
  assert.equal(example.failure, 0);
  assert.equal(example.conditional, 0);
  assert.equal(example.status, 'miss');
  assert.equal(example.possibleStart, 8);
  assert.equal(example.safeStart, null);
  assert.equal(analyze(0,[{min: 1,opens: 8,before: 8}]).possibleStart, null);
  assert.equal(analyze(1439,[{min: 0,before: 1440}]).status, 'safe');
});

test('Invalid inputs cannot create a plausible challenge or a share state containing extra fields', () => {
  for (const fragment of ['', '#rain?', '#rain?wait=01&queue=0', '#rain?wait=0&queue=11',
       '#rain?wait=-1&queue=0', '#rain?wait=13&known=0', '#rain?wait=4&known=1',
       '#rain?wait=4&queue=0&queue=2', '#rain?wait=2&queue=1&note=hi', '#story']) {
    assert.equal(decode(fragment), null);
  }
  for (const [w, q] of [[1.1,0],[0,-1],[13,1],[1,11],['1',0],[0,undefined],[null,0]]) {
    assert.throws(() => routes(w,q), RangeError);
    assert.throws(() => encode(w,q), RangeError);
  }
  for (const steps of [[], [{min: 1}], [{min: 2, max: 1, before: 2}], [{min: 0,before: 1441}],
                       [{min: -1,before: 6}],[{min: 2.5,before: 7}]]) {
    assert.throws(() => analyze(0, steps));
  }
});
