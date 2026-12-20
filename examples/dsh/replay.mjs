/**
 * Local DSH headless transport exercise. No model service is contacted.
 * Only a fixed command selected below is executed. No user profile is used.
 * Usage: node replay.mjs UPSTREAM DSH_ENTRY PYTHON CITE_REPO [case,...]
 */
import { execFile as cb, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
import { join, dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { readFile, mkdir, copyFile, mkdtemp, writeFile, rm, stat } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const run = promisify(cb)
const args = process.argv.slice(2)
if(args.length<4) throw Error('Expected DSH source, CLI entry, Python and cite-or-die checkout')
const [repo, entry, py, cite] = args.slice(0,4).map(s=>resolve(s))
const ids=(args[4] || 'A,B,C,D,T3-11,T1-99,missing,T4-01').split(',')
const valid=['A','B','C','D','T3-11','T1-99','missing','T4-01']
assert.ok(ids.length>0 && new Set(ids).size===ids.length && ids.every(x=>valid.includes(x)))
const here=import.meta.dirname
const source=pathToFileURL(join(repo,'packages/test-support/llm-mock-server/src/index.ts')).href
const {startMockLlmServer}=await import(source)
const git=(base,...a)=>execFileSync('git',['-C',base,...a],{encoding:'utf8',windowsHide:true,maxBuffer:4*1024*1024}).trim()
const commit=git(repo,'rev-parse','HEAD')
assert.equal(commit,'9e7a0955611d0ce6ad198b8b750cbb90ee1d120b','Expected the pinned DSH mock service checkout')
const citeRef='41901a0614ffc6d47b5c9cf0420be3de99465ad9'
const pythonName=process.platform==='win32'?'python.exe':'python'
const platformTool=process.platform==='win32'?'pwsh':'bash'
const pre=entry.endsWith('.js')||entry.endsWith('.mjs')?[entry]:[]
const bin=pre.length?process.execPath:entry
const baseEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(systemroot|windir|comspec|pathext|temp|tmp|tmpdir|lang|lc_all|os|programfiles|programfiles\(x86\)|processor_architecture|number_of_processors)$/i.test(k)))
const safePath=[dirname(py),dirname(process.execPath),process.env.PATH].join(process.platform==='win32'?';':':')
const makeEnv=(home,url)=>({...baseEnv,PATH:safePath,HOME:home,USERPROFILE:home,
    APPDATA:join(home,'Roaming'),LOCALAPPDATA:join(home,'Local'),
    DSH_HOME:join(home,'dsh'),DSH_AGENTS_HOME:join(home,'agents'),
    DSH_TELEMETRY_DISABLED:'1',DO_NOT_TRACK:'1',NO_COLOR:'1',
    DEEPSEEK_API_KEY:'keyless-profile-test',DEEPSEEK_BASE_URL:url,
    DSH_PRIMARY_RUNTIME:'',PYTHONUTF8:'1',PYTHONNOUSERSITE:'1',PYTHONDONTWRITEBYTECODE:'1'})
const tmp = await mkdtemp(join(tmpdir(),'verdict-'))
const results = []
const safeDebug=s=>String(s??'').replace(/(https?:\/\/[^\s]+|[A-Za-z]:[\\/][^\r\n]*|\/Users\/[^\r\n]*|\/home\/[^\r\n]*)/g,'[path]').replaceAll('keyless-profile-test','[local]').slice(0,500)
const copyDemo=async dir=>{
  const paths=git(cite,'ls-tree','-r','--name-only',citeRef,'--','scripts/check_run.py','examples/visa-free-china-2026','LICENSE').split('\n')
  for(const path of paths) {
    if(!/^(scripts\/check_run\.py|LICENSE|examples\/visa-free-china-2026\/[a-zA-Z0-9._/-]+\.md)$/.test(path) || path.split('/').includes('..')) continue
    const to=join(dir,path)
    await mkdir(dirname(to),{recursive:true})
    const raw=execFileSync('git',['-C',cite,'show',citeRef+':'+path],{windowsHide:true,maxBuffer:4*1024*1024})
    await writeFile(to,raw)
  }
}

// Record the actual input in the isolated working directory, independently
// of the CLI's verdicts. Only the four public synthetic plans may be copied.
async function fixtureFor(id, cwd) {
  if (id.startsWith('T')) return {demo: 'visa-free-china-2026', claim: id, citeRef}
  const file = id + '.json'
  if (id === 'missing') {
    await assert.rejects(stat(join(cwd, file)), {code: 'ENOENT'})
    return {file, present: false}
  }
  return {file, plan: JSON.parse(await readFile(join(cwd, file), 'utf8'))}
}

// Preserve the source values and summaries used by the teaching exercise.
// Map by rule id, so a different ordering of the six verdicts is immaterial.
function reportEvidence(report) {
  const rules = Object.fromEntries(report.verdicts.map(({constraint_id, evidence}) => {
    assert.equal(typeof evidence?.rationale, 'string')
    assert.ok(evidence.rationale.trim())
    return [constraint_id, {
      elements: evidence.elements,
      source: evidence.source_values,
      elementStates: evidence.element_states,
    }]
  }))
  return {
    semantics: report.semantics_version, ruleset: report.ruleset_sha256,
    adapter: report.adapter, lostFields: report.lost_fields,
    rules, aggregation: report.aggregation, elementAggregation: report.element_aggregation,
  }
}

const clean = s => String(s).trim().replaceAll('\r\n', '\n')
function resultInRequest(body, expectedText) {
  const messages = Array.isArray(body?.messages) ? body.messages : []
  const blocks = messages.flatMap(m => Array.isArray(m.content) ? m.content : [])
  const matches = blocks.filter(b => b?.type === 'tool_result' && b.tool_use_id === 'mock-call-1')
  if (!matches.length) return false
  assert.equal(matches.length, 1, 'Conflicting tool results in one request')
  const block = matches[0]
  const text = typeof block.content === 'string' ? block.content : block.content.map(p => p.text ?? '').join('')
  assert.ok(!block.is_error && clean(text) === expectedText, 'Unexpected tool result in follow-up')
  return true
}
try{
  const probeEnv=makeEnv(tmp,'http://127.0.0.1:1/v1')
  const version=(await run(bin,[...pre,'--version'],{cwd:tmp,env:probeEnv,timeout:60000,windowsHide:true})).stdout.trim()
  const pyInfo=JSON.parse((await run(py,['-B','-c','import json,platform,importlib.metadata as m;print(json.dumps([platform.python_version(),m.version("tripverify")]))'],{cwd:tmp,env:probeEnv,timeout:45000,windowsHide:true})).stdout)
  assert.equal(pyInfo[1],'0.3.0')
  const out={runtime:version,source:commit,node:process.version,python:pyInfo[0],tripverify:pyInfo[1],citeRef,os:process.platform,mode:'real DSH CLI + local scripted messages; no model',results}
  let sample
  for (const id of ids) {
    const home=await mkdtemp(join(tmp,'home-'))
    const cwd=await mkdtemp(join(tmp,'case-'))
    const skill=join(cwd,'.dsh/skills/verify-results')
    await mkdir(skill,{recursive:true})
    await copyFile(join(here,'skill/verify-results/SKILL.md'),join(skill,'SKILL.md'))
    const isCite=id.startsWith('T')
    if(isCite){
      if(!sample) {sample=join(tmp,'sample');await copyDemo(sample)}
      const {cp}=await import('node:fs/promises')
      await cp(sample,cwd,{recursive:true})
    } else if(id!=='missing') await copyFile(join(here,'plans',id+'.json'),join(cwd,id+'.json'))
    const argv=['-B','-X','utf8',...(isCite?['scripts/check_run.py','--demo','--claim',id]:['-m','tripverify.cli','verify',id+'.json','--format','json'])]
    const command=[pythonName,...argv].join(' ')+(platformTool==='pwsh'?'; exit $LASTEXITCODE':'')
    const fixture=await fixtureFor(id,cwd)
    const baseline=await run(py,argv,{cwd,env:makeEnv(home,'http://127.0.0.1:1/v1'),timeout:45000,windowsHide:true}).then(v=>({...v,code:0}),e=>e)
    if(!Number.isInteger(baseline.code))throw Error('Direct baseline unavailable')
    const st=String(baseline.stdout??'').trim()
    const err=String(baseline.stderr??'').trim()
    const transcript={id,fixture,directExit:baseline.code}
    if(!isCite && st){
      const report=JSON.parse(st)
      assert.equal(report.plan_id,id)
      assert.ok(Array.isArray(report.verdicts) && report.verdicts.length>0)
      transcript.states=Object.fromEntries(report.verdicts.map(v=>[v.constraint_id,v.state]))
      assert.equal(Object.keys(transcript.states).length,report.verdicts.length)
      transcript.reportExit=report.exit_code
      transcript.evidence=reportEvidence(report)
    }
    if(isCite) transcript.claim=st.match(/^T\d-\d+ (?:FIX|KEEP|KILL)\s*$/m)?.[0]?.trim()??null
    if(id==='T1-99') transcript.diagnostic=!st && err.includes('ledger.md: no such claim T1-99')?'missing-claim':'other'
    if(id==='missing') transcript.diagnostic=!st && err.includes("cannot read plan file 'missing.json'")?'missing-input':'other'
    if(id==='T3-11'||id==='T4-01') transcript.ledgerOk=/^OK\s+5 tracks \| 58 claims \| 53 KEEP \| 3 FIX \| 2 KILL/m.test(st)
    const server=await startMockLlmServer({host:'127.0.0.1',port:0,sequence:['tool_call_success','success'],repeatLast:true,
      toolName:platformTool,toolArguments:JSON.stringify({command,description:'Run one offline teaching example.'}),
      successText:'LOCAL_SCRIPT_END'})
    try{
      const url=server.baseURL.replace(/\/?$/,'/v1')
      assert.equal(new URL(url).hostname,'127.0.0.1')
      const task='/verify-results '+id+' — use the local demo once.'
      const cliOutput=await run(bin,[...pre,'--profile','headless','--permission-mode','read-only','--approval-policy','never','--json',task],
        {cwd,env:makeEnv(home,url),timeout:120000,windowsHide:true,maxBuffer:3*1024*1024}).then(v=>({...v,code:0}),e=>e)
      transcript.dshExit=cliOutput.code??null
      const lines=String(cliOutput.stdout??'').split(/\r?\n/).filter(l=>l.trim())
      const events=lines.flatMap(l=>{try{return [JSON.parse(l)]}catch{return []}})
      const calls=events.filter(e=>e.type==='tool_call')
      const returns=events.filter(e=>e.type==='tool_result')
      const finals=events.filter(e=>e.type==='final')
      const call=calls[0], result=returns[0], last=finals[0]
      const text=typeof result?.result==='string'?result.result:''
      assert.deepEqual(await fixtureFor(id,cwd),fixture,'Fixture changed during replay')
      const memory=server.requests.map(e=>JSON.stringify(e.body)??'')
      // A Windows pwsh preamble can add two constrained-language diagnostics.
      // Count them explicitly. All other lines must match the baseline exactly.
      const warning = 'InvalidOperation: Cannot create type. Only core types are supported in this language mode.'
      const warningCount = platformTool === 'pwsh' ? clean(text).split('\n').filter(s => s === warning).length : 0
      transcript.pwshWarnings = warningCount
      const expectedText = [st, (err || warningCount) && '[stderr]', ...Array(warningCount).fill(warning),
        err, baseline.code && '[exit code: '+baseline.code+']'].filter(Boolean).map(clean).join('\n')
      const marker=text.match(/\[exit code: (-?\d+)\]\s*$/)
      const evidenceRequests=server.requests.flatMap(({body},i)=>
        i>0 && resultInRequest(body,clean(text)) ? [i+1] : [])
      const observedMarker=marker?Number(marker[1]):null
      Object.assign(transcript,{
        requests:memory.length,skillBodyInRequest:memory[0]?.includes('LOCAL_VERDICT_CARD_V1')??false,
        tool:call?.tool??null,callCount:calls.length,returnCount:returns.length,commandMatched:call?.input?.command===command,
        paired:Boolean(call?.callId) && call.callId===result?.callId && events.indexOf(call)<events.indexOf(result),
        toolStatus:result?.status??null,truncated:Boolean(result?.truncated || call?.truncated || /\[output truncated|timed out after|killed by signal|stopped:|still running after/.test(text)),
        observedMarker,contentMatchesBaseline:warningCount<=2 && Boolean(st||err) && clean(text)===expectedText,
        roundTripEvidence:Boolean(st||err) && evidenceRequests.length>0,evidenceRequests,
        finalCount:finals.length,finalReason:last?.reason?.kind??null,finalMarker:last?.text==='LOCAL_SCRIPT_END' && events.at(-1)===last,
        unparsedLines:lines.length-events.length})
      const transported=transcript.dshExit===0 && transcript.finalReason==='completed' && transcript.finalCount===1 && transcript.finalMarker &&
        transcript.requests>=2 && transcript.callCount===1 && transcript.returnCount===1 && transcript.paired &&
        transcript.tool===platformTool && transcript.commandMatched && transcript.toolStatus==='completed' &&
        !transcript.truncated && !transcript.unparsedLines && transcript.contentMatchesBaseline && transcript.roundTripEvidence &&
        transcript.observedMarker===(transcript.directExit||null)
      transcript.transportVerified=transported
      if(!transported) console.error('Diagnostic only',id,JSON.stringify({requestCount:memory.length,events:events.map(x=>x.type),error:safeDebug(cliOutput.stderr),result:safeDebug(text.slice(0,230)),reason:safeDebug(JSON.stringify(last?.reason))}))
      console.error('Case',id,'host',transcript.dshExit,'skill',transcript.skillBodyInRequest,'transport',transported)
      results.push(transcript)
    }finally{await server.close()}
  }
  console.log(JSON.stringify(out,null,2))
  if(results.some(r=>!r.transportVerified||!r.skillBodyInRequest))process.exitCode=1
}finally{
  // Only the unique directory created by mkdtemp for this run.
  if(dirname(resolve(tmp))===resolve(tmpdir()) && /^verdict-[A-Za-z0-9]+$/.test(tmp.slice(dirname(tmp).length+1)))
    await rm(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:500})
}
