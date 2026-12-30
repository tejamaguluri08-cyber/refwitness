const test=require('node:test')
const assert=require('node:assert/strict')
const {investigate,parse}=require('./witness')
const ref='demo/action@release/v1'
const line=c=>"2026-03-20T00:00:00Z Download action repository '"+ref+"' (SHA:"+c.repeat(40)+")"
const a=line('a'), b=line('b'), policy={[ref]:'a'.repeat(40)}
const status=(...logs)=>investigate(logs).rows[0].status
test('changed',()=>assert.equal(status(a,b),'Changed'))
test('case normalization',()=>assert.equal(status(a,line('A')),'Stable'))
test('duplicates preserve line numbers',()=>assert.deepEqual(parse(a+'\r\n'+a).refs.get(ref).get('a'.repeat(40)),[1,2]))
test('ambiguity',()=>assert.equal(status(a+'\n'+b,b),'Ambiguous'))
test('different references',()=>assert.equal(status(a,a.replace('v1','v2')),'Missing'))
test('malformed',()=>assert.deepEqual(parse(a.slice(0,-3)).skipped,[1]))
test('empty input cannot pass',()=>assert.ok(investigate(['','']).incomplete))
test('temporary change',()=>assert.equal(status(a,b,a),'Returned'))
test('gap prevents return inference',()=>assert.equal(status(a,b,'',a),'Changed'))
test('unchanged but unapproved',()=>assert.ok(investigate([b,b],policy).review))
test('approved',()=>assert.equal(investigate([a,a],policy).result,'Matches policy'))
test('unknown reference',()=>assert.ok(investigate([a,a],{other:'a'.repeat(40)}).review))
test('invalid policy',()=>assert.throws(()=>investigate([a,b],{[ref]:'bad'})))
test('ignores echoed fragments',()=>assert.equal(parse('echo '+a).refs.size,0))
test('no unrelated log data in export',()=>assert.ok(!JSON.stringify(investigate([a+'\nPRIVATE',b])).includes('PRIVATE')))
test('sample command exit codes and JSON',()=>{
 const run=(...files)=>require('node:child_process').spawnSync(process.execPath,['witness.js','approved.json',...files],{encoding:'utf8'})
 assert.equal(run('mon.txt','fri.txt').status,0)
 const changed=run('mon.txt','tue.txt','fri.txt')
 assert.equal(changed.status,1)
 assert.equal(JSON.parse(changed.stdout).rows[0].status,'Returned')
 assert.equal(run('mon.txt','README.md').status,2)
})
test('dashboard renders five runs and clears the demo',()=>{
 const nodes={}
 function node(){return {children:[],append(n){this.children.push(n)},replaceChildren(){this.children=[]}}}
 const document={createElement:node,getElementById:id=>nodes[id]??=node()}
 const html=require('node:fs').readFileSync('index.html','utf8')
 const read=Function('document','investigate',html.split('<script>')[1].split('</script>')[0]+';return ()=>report')(document,investigate)
 assert.deepEqual(read().rows.map(r=>r.status),['Returned','Changed','Stable','Stable'])
 assert.equal(nodes.rows.children.length,4)
 nodes.filter.selectedIndex=1
 nodes.filter.onchange()
 assert.equal(nodes.rows.children.length,2)
 nodes.clear.onclick()
 assert.equal(read(),null)
})
