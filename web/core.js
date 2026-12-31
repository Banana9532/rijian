const types=['纪念日','计划','吐槽']
const pad=n=>String(n).padStart(2,'0')
const key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const date=s=>new Date(s+'T12:00:00')
const shift=(s,n)=>{let d=date(s); d.setDate(d.getDate()+n);return key(d)}
const occurs=(r,s)=>r.day===s||(!r.type&&r.day<s&&r.day.slice(4)===s.slice(4))
const visible=r=>r.tags.filter(t=>r.type||t!==r.title)
const labels=r=>[...new Set([...(r.type?[]:[r.title]),...(r.tags.length?r.tags:['无'])])]
function library(rows){
 const m=new Map()
 for(const r of rows)for(const t of labels(r)){
  if(!m.has(t))m.set(t,[])
  m.get(t).push(r)
 }
 return m
}
function replace(rows,r){
 const rest=rows.filter(x=>x.id!==r.id)
 if(!r.title.trim())throw Error('请填写标题')
 if(rest.filter(x=>x.type===r.type&&(r.type?x.day===r.day:x.day.slice(4)===r.day.slice(4))).length>=300)throw Error('这一天的'+types[r.type]+'已达 300 条')
 return [...rest,r]
}
function lunar(s){
 try{
 const parts=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{timeZone:'Asia/Shanghai',month:'long',day:'numeric'}).formatToParts(new Date(s+'T12:00:00+08:00'))
 const part=k=>parts.find(x=>x.type===k).value
 const n=parseInt(part('day'))
 return n===1?part('month'):n===20?'二十':n===30?'三十':['初','十','廿'][Math.floor(n/10)]+ '十一二三四五六七八九'[n%10]
 }catch{return '—'}
}
if(typeof module!=='undefined')module.exports={library,replace,occurs,lunar,visible,shift}

function ranked(rows,filter,order,query=""){
 const anniversaries=new Set(rows.filter(r=>r.type===0).map(r=>r.title))
 return [...library(rows)].map(([name,items])=>({name,count:items.length,special:anniversaries.has(name)}))
 .filter(x=>x.name.toLowerCase().includes(query.trim().toLowerCase()))
 .filter(x=>filter==='all'||x.special===(filter==='ann'))
 .sort((a,b)=>order*(a.count-b.count)||a.name.localeCompare(b.name,'zh-CN'))
}
if(typeof module!=='undefined')module.exports.ranked=ranked
if(typeof module!=='undefined')Object.assign(module.exports,{key,date})
