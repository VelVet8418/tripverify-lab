'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {fresh, mark, scene} = require('../docs/assets/journey-model.js');
const math = require('../docs/assets/math.js');

const cities = ['hangzhou', 'xiamen', 'beijing'];
const moods = [null, 0, 1, 2, 3, 4];
function journey(first, second, start = null, end = null) {
  return [['start',start],['first',first],['second',second],['end',end]]
    .reduce((state, [key,val]) => mark(state,key,val),fresh());
}

test('Both languages describe the same paths. No choice infers a mood.', () => {
  let count = 0;
  for (const city of cities) for (const first of [null,0,1]) {
    for (const second of (first===null ? [null] : [null,0,1])) {
      for (const start of moods) for (const end of moods) {
        const state = Object.freeze(journey(first,second,start,end));
        const zh = scene(city,state), en = scene(city,state,true);
        assert.equal(zh.value,en.value);
        assert.equal(zh.route.length,en.route.length);
        assert.equal(zh.present,first!==null);
        assert.equal(zh.decided,second!==null);
        assert.equal(zh.route.length, Number(zh.present)+Number(zh.decided));
        assert.equal(zh.start,zh.moods[start] ?? '未记');
        assert.equal(zh.end,zh.moods[end] ?? '未记');
        assert.equal(en.start,en.moods[start] ?? 'Unmarked');
        assert.equal(en.end,en.moods[end] ?? 'Unmarked');
        assert.equal(zh.two === null,first===null);
        assert.doesNotMatch(JSON.stringify(en),/[\u3400-\u9fff]/);
        for(const story of [zh,en]){
          assert.ok(story.one.heading && story.one.body && story.title && story.body && story.test);
          assert.equal(story.one.options.length,2);
          if (story.two) assert.equal(story.two.options.length,2);
          assert.doesNotMatch(JSON.stringify(story),/undefined|NaN/);
        }
        count++;
      }
    }
  }
  assert.equal(count,756);
});

test('Changing a choice invalidates only later entries', () => {
  const state=Object.freeze(journey(0,1,2,4));
  assert.deepEqual(mark(state,'first',0),state);
  assert.deepEqual(mark(state,'start',4),{...state,start:4});
  assert.deepEqual(mark(state,'first',1),journey(1,null,2));
  assert.deepEqual(mark(state,'first',null),journey(null,null,2));
  assert.deepEqual(mark(state,'second',0),journey(0,0,2));
  assert.deepEqual(mark(state,'second',null),journey(0,null,2));
  assert.deepEqual(fresh(),{start:null,first:null,second:null,end:null});
  for(const pair of [['second',0],['first',2],['start',5],['end',-1],['first','0'],['start',.1],['other',0]]) {
    assert.throws(()=>mark(fresh(),...pair),RangeError);
  }
  assert.throws(()=>scene('elsewhere'),RangeError);
});

test('Hangzhou separates the tea appointment from the two-day experiment', () => {
  const result=(first,second)=>scene('hangzhou',journey(first,second));
  assert.match(result(0,0).footer,/早 5/);
  assert.match(result(0,1).footer,/晚 5/);
  assert.match(result(1,0).body,/16:15/);
  assert.match(result(1,1).footer,/16:10/);
  assert.equal(math.lake(5).either,18);
});

test('Xiamen distinguishes the unconfirmed selling price from the caps', () => {
  const meal=scene('xiamen',journey(0,0));
  assert.equal(meal.value,50);
  assert.equal(math.tickets(meal.value).gap,5);
  assert.match(meal.footer,/55/);
  assert.match(meal.two.body,/今天卖多少还没查到/);
  assert.equal(scene('xiamen',journey(1,0)).value,60);
  assert.match(scene('xiamen',journey(0,1)).footer,/30/);
  assert.match(scene('xiamen',journey(1,1)).footer,/30/);
});

test('Beijing leaves two outdoor choices after last entry', () => {
  const photo=scene('beijing',journey(0,0));
  const proceed=scene('beijing',journey(1,0));
  assert.equal(photo.value,935);
  assert.equal(proceed.value,925);
  assert.equal(math.palace(photo.value).status,'cutoff');
  assert.equal(math.palace(proceed.value).status,'open');
  assert.equal(math.palace(930).status,'cutoff');
  assert.match(photo.footer,/已过/);
  assert.match(proceed.footer,/赶上/);
  assert.match(scene('beijing',journey(1,1)).footer,/自选/);
  assert.notEqual(photo.body,scene('beijing',journey(0,1)).body);
});
