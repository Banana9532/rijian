const a=require('node:assert/strict')
Object.assign(global,require('./web/core'))
const {syncDiary}=require('./web/cloud')
const data=[{type:0,title:'测试纪念日',body:'🎂',day:'2026-10-11',id:1,tags:['家人','生日']}]
let file,privateRepo=true,uploads=0
global.confirm=()=>true
global.fetch=async(url,options)=>{
 if(!url.includes('/contents/'))return Response.json({private:privateRepo,visibility:privateRepo?'private':'public',full_name:'demo/diary'})
 if(options.method==='PUT'){uploads++;file=JSON.parse(options.body).content;return Response.json({})}
 return file?Response.json({sha:'example',content:file}):new Response('',{status:404})
}
const run=(save,pass='test-password')=>syncDiary('demo/diary','mock',pass,save,data,new AbortController().signal)
;(async()=>{
 a.equal(await run(true),true)
 a.ok(!Buffer.from(file,'base64').toString().includes('测试纪念日'))
 a.deepEqual(await run(false),data)
 await a.rejects(run(true,'incorrect-pass'),/密码/)
 privateRepo=false
 await a.rejects(run(true),/私有/)
 a.equal(uploads,1)
 a.equal(ranked(data,'normal',1,' 家 ').length,1)
 a.equal(ranked(data,'ann',1,' 家 ').length,0)
 console.log('Cloud and search tests passed')
})()