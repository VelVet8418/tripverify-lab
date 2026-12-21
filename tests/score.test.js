/* 用四格位置的整数权重独立核对页面里的计算，离线运行。 */
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");

const page = readFileSync(join(__dirname,"../docs/score/index.html"),"utf8");
const [,src] = page.match(/<script id="arithmetic">([\s\S]+?)<\/script>/);
const score = vm.runInNewContext(src + "\nscoreSheet;", {});

test("同一题少一份，平均的分母可以不同", () => {
  for(const [code, micro, macro] of [
    ["CCXM",2/3,1/2],["CMXX",1/3,1/2],["CCXX",1/2,1/2],
    ["CTXX",1/4,1/4],["CCMM",1,1],["XMCM",1/2,1/2]
  ]) {
    const r = score(code);
    assert.equal(r.score,micro,code);
    assert.equal(r["Pass@1"],macro,code);
  }
  for (const code of ["","M","CCXMC","0000",null,["CCXM"]]) {
    assert.throws(()=>score(code));
  }
});

test("逐格枚举，空记录与零分分开，按题权重只分给有记录的题", () => {
  let empty = 0, complete = 0, partial = 0;
  for(let value=0; value<256; value++) {
    const cells=[0,1,2,3].map(i=>"CXMT"[(value >> (2*i)) & 3]);
    const code=cells.join("");
    const a=Number(cells[0]!=="M")+Number(cells[1]!=="M");
    const b=Number(cells[2]!=="M")+Number(cells[3]!=="M");
    const tasks=Number(a>0)+Number(b>0);
    const r=score(code);
    if(!tasks) {
      assert.equal(r,null,code);
      empty++;
      continue;
    }
    assert.equal(r.expected_rollouts,4,code);
    assert.equal(r.num_rollouts,a+b,code);
    assert.equal(r.num_tasks,tasks,code);
    assert.equal(r.missing_tasks,2-tasks,code);
    assert.equal(r.truncated_rollouts,code.split("T").length-1,code);
    assert.equal(r.coverage_complete,a+b===4,code);
    let points=0, units=0;
    for(let i=0;i<4;i++) {
      if(cells[i]!=="C") continue;
      points++;
      units+=2/(i<2 ? a : b);
    }
    assert.equal(r.score,points/(a+b),code);
    assert.equal(r["Pass@1"],units/(2*tasks),code);
    if(r.coverage_complete) complete++;
    else partial++;
  }
  assert.deepEqual([empty,complete,partial],[1,81,174]);
});
