const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
let elements={},saved
let c={document:{getElementById:id=>elements[id]??={value:'',focus(){},showModal(){},close(){},append(){},replaceChildren(){}},createElement:()=>({})},navigator:{},localStorage:{getItem:()=>null,setItem:(k,v)=>saved=JSON.parse(v)},setInterval(){},confirm:()=>true}
vm.runInNewContext(['core','app'].map(n=>fs.readFileSync('web/'+n+'.js','utf8')).join('\n')+';tagsPage();edit(1)',c)
assert.ok(elements.home.innerHTML.match(/class="day /g).length>=28)
elements.title.value='测试'
elements.yes.onclick()
for(const t of ['家人','旅行','家人']){elements.query.value=t;elements.add.onclick()}
elements.save.onclick()
assert.deepEqual(saved[0].tags,['家人','旅行'])
c.tagsPage();c.picker();c.places()
console.log('UI logic smoke passed')