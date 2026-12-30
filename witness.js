'use strict'
// Shared by the browser and CLI. Input order is the evidence order.
function parse(log) {
  const refs = new Map(), skipped = []
  log.split(/\r?\n/).forEach((line,i)=>{
    if (!line.includes('Download action repository')) return
    const m = line.match(/^(?:\d{4}-\d{2}-\d{2}T[\d:.]+Z\s+)?\s*Download action repository '([\w.-]+\/[\w.\/-]+@[^'\s@]+)'\s+\(SHA:\s*([a-f\d]{40})\)\s*$/i)
    if (!m) { skipped.push(i+1); return }
    const ref=m[1], sha=m[2].toLowerCase()
    if (!refs.has(ref)) refs.set(ref,new Map())
    const commits=refs.get(ref)
    if (!commits.has(sha)) commits.set(sha,[])
    commits.get(sha).push(i+1)
  })
  return {refs,skipped}
}

function investigate(logs, approved=null) {
  if (!Array.isArray(logs) || logs.length<2) throw Error('Supply at least two ordered setup excerpts.')
  if (approved!==null && (!approved || typeof approved!=='object' || Array.isArray(approved) ||
      !Object.keys(approved).length || Object.values(approved).some(v=>typeof v!=='string'||!/^[a-f0-9]{40}$/i.test(v))))
    throw Error('Expected a JSON object mapping each approved reference to one full commit SHA.')
  const runs=logs.map(parse)
  const refs=new Set(runs.flatMap(r=>[...r.refs.keys()]))
  if (approved) Object.keys(approved).forEach(ref=>refs.add(ref))
  const rows=Array.from(refs,ref=>{
    const evidence=runs.map(r=>Object.fromEntries(r.refs.get(ref)||[]))
    const ids=evidence.map(e=>Object.keys(e))
    const gap=ids.some(a=>a.length===0), mixed=ids.some(a=>a.length>1)
    const changed=new Set(ids.flat()).size>1
    const returned=changed && !gap && !mixed && ids[0][0]===ids.at(-1)[0]
    const status=mixed?'Ambiguous':returned?'Returned':changed?'Changed':gap?'Missing':'Stable'
    const expected=approved && Object.hasOwn(approved,ref)?approved[ref].toLowerCase():null
    const violation=approved!==null && (!expected || ids.flat().some(id=>id!==expected))
    return {ref,status,gap,changed,expected,violation,evidence}
  })
  const skipped=runs.map(r=>r.skipped)
  const incomplete=!rows.length || skipped.some(a=>a.length) || rows.some(r=>r.gap||r.status==='Ambiguous')
  const review=rows.some(r=>r.changed||r.violation)
  return {version:2,runCount:runs.length,skipped,incomplete,review,rows,
    result:incomplete?'Incomplete':review?'Review':approved?'Matches policy':'No observed change'}
}

if (typeof module!=='undefined') {
  module.exports={parse,investigate}
  if (require.main===module) {
    try {
      const fs=require('node:fs')
      const [policy,...files]=process.argv.slice(2)
      if (!policy||files.length<2) throw Error('Usage: node witness.js approved.json earlier.log later.log [more.log ...]')
      const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
      const approved=JSON.parse(read(policy))
      if (!approved) throw Error('Policy required')
      const report=investigate(files.map(read),approved)
      console.log(JSON.stringify(report,null,2))
      process.exitCode=report.incomplete?2:report.review?1:0
    } catch(e) { console.error(e.message); process.exitCode=2 }
  }
}
