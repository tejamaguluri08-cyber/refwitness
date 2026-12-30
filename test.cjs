const test=require('node:test')
const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('index.html','utf8')
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
const diff=Function(scripts[0][1]+';return diff')()
const line=c=>"2026-03-20T00:00:00Z Download action repository 'demo/tool@release/v1' (SHA:"+c.repeat(40)+")"
const a=line('a'),b=line('b')
test('changed',()=>assert.equal(diff(a,b).rows[0].status,'Changed'))
test('case normalization',()=>assert.equal(diff(a,line('A')).rows[0].status,'Same'))
test('duplicates preserve line numbers',()=>assert.deepEqual(diff(a+'\r\n'+a,b).rows[0].earlier['a'.repeat(40)],[1,2]))
test('ambiguity',()=>assert.equal(diff(a+'\n'+b,b).rows[0].status,'Multiple commits'))
test('different references',()=>assert.deepEqual(diff(a,b.replace('v1','v2')).rows.map(r=>r.status),['Earlier only','Later only']))
test('malformed',()=>assert.deepEqual(diff(a.slice(0,-3),'').skippedLines,[1,0]))
test('empty',()=>assert.equal(diff('','').rows.length,0))
test('demo and clear',()=>{
 const nodes={}
 function node(){return {append(){},replaceChildren(){},value:''}}
 const document={createElement:node,querySelector:node,getElementById:id=>nodes[id]??=node()}
 const report=Function('document',scripts.map(s=>s[1]).join('\n')+';return report')(document)
 assert.deepEqual(report().rows.map(r=>r.status),['Changed','Same'])
 nodes.clear.onclick()
 assert.equal(report().rows.length,0)
})
