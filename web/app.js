const $=id=>document.getElementById(id),home=$('home'),sheet=$('sheet')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const get=(k,d)=>JSON.parse(localStorage.getItem(k)||'null')??d
let rows=get('entries',[]),city=get('place',null),wx=get('forecast',{}),today=key(new Date()),day=today,statusText=''
const fmt=s=>s.replace('-','年').replace('-','月')+'日'
const tagIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h9l10 10-8 8L3 11Z"/><circle cx="8" cy="8" r="1"/></svg>'
function icon(s){
 const n=wx[s]
 return n==null?'':n===0?'☀️':n<3?'🌤️':n===3?'☁️':n<50?'🌫️':n>=95?'⛈️':(n>=71&&n<=77)||n>=85?'❄️':'🌧️'
}
function go(s){
 if(+s.slice(0,4)<1901||+s.slice(0,4)>2100)return
 day=s;render()
}
function month(y,m){
 const d=new Date(y,m,1,12)
 d.setDate(Math.min(date(day).getDate(),new Date(y,m+1,0).getDate()))
 go(key(d))
}
function render(){
 const d=date(day),y=d.getFullYear(),m=d.getMonth(),first=new Date(y,m,1,12)
 const start=shift(key(first),-first.getDay()),count=Math.ceil((first.getDay()+new Date(y,m+1,0).getDate())/7)*7
 const plans=rows.filter(r=>r.type===1&&r.day===today)
 const cells=Array.from({length:count},(_,j)=>{
 const s=shift(start,j),dots=new Set(rows.filter(r=>occurs(r,s)).map(r=>r.type))
 return '<button aria-label="'+fmt(s)+'" onclick="go(\''+s+'\')" class="day '+(s===day?'selected':j%7===0||j%7===6?'weekend':'')+(s===today?' today':'')+(s.slice(0,7)!==day.slice(0,7)?' outside':'')+'">'+Number(s.slice(-2))+'<span class="weather">'+icon(s)+'</span><small>'+lunar(s)+'</small><div class="dots">'+[...dots].sort().map(i=>'<i class="t'+i+'"></i>').join('')+'</div></button>'
 }).join('')
 home.innerHTML='<header><span class="logo">日笺</span><button class="clip grow muted" onclick="places()">⌖ '+esc(city?.name||'选择天气城市')+'</button><button class="pill" onclick="tagsPage()">'+tagIcon+' 标签库</button><button class="pill cloud" aria-label="云备份" onclick="cloudPanel()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1-1 9M12 21V10m-4 4 4-4 4 4"/></svg></button></header>'+
 (plans.length?'<button class="remind clip" onclick="showToday()"><b>今日计划 · '+plans.length+'</b>　'+esc(plans.map(r=>r.title).join(' / '))+'</button>':'')+
 '<section class="card"><div class="bar"><button class="month" onclick="picker()">'+y+'年 '+(m+1)+'月 ﹀</button><div class="flex"><button aria-label="上月" onclick="month('+y+','+(m-1)+')">❮</button><button class="pill" onclick="go(today)">今天</button><button aria-label="下月" onclick="month('+y+','+(m+1)+')">❯</button></div></div><div class="grid">'+[...'日一二三四五六'].map(x=>'<span class="week">'+x+'</span>').join('')+cells+'</div></section>'+
 '<div class="bar"><h2>'+fmt(day).slice(5)+'　<small>星期'+'日一二三四五六'[d.getDay()]+'</small></h2><small>'+icon(day)+' '+esc(statusText)+'</small></div>'+
 types.map((name,i)=>{
 const items=rows.filter(r=>r.type===i&&occurs(r,day))
 return '<section class="section" id="section'+i+'"><div class="bar"><b><i class="t'+i+'"></i>　'+name+' <small>'+items.length+'</small></b><button onclick="edit('+i+')">＋ 添加</button></div>'+(items.map(r=>'<button class="line" onclick="detail('+r.id+')"><b class="clip">'+esc(r.title)+'</b><small class="clip">'+esc(r.body)+'</small>›</button>').join('')||'<div class="empty">还没有'+name+'</div>')+'</section>'
 }).join('')+'<div class="foot"><small>数据保存在本机 · 天气来自 <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></small></div>'
}
function showToday(){go(today);$('section1').scrollIntoView({behavior:'smooth'})}
function panel(title,html){
 sheet.innerHTML='<div class="bar"><h2>'+esc(title)+'</h2><button onclick="sheet.close()" aria-label="关闭">✕</button></div>'+html
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function picker(){
 const opts=(a,n,v)=>Array.from({length:n},(_,i)=>'<option '+(a+i===v?'selected':'')+'>'+(a+i)+'</option>').join('')
 panel('跳转年月','<div class="flex"><select id="year">'+opts(1901,200,date(day).getFullYear())+'</select>年<select id="mon">'+opts(1,12,date(day).getMonth()+1)+'</select>月</div><br><button class="primary full" id="jump">确定</button>')
 $('jump').onclick=()=>{month(+$('year').value,$('mon').value-1);sheet.close()}
}
function commit(next){
 try{localStorage.setItem('entries',JSON.stringify(next))}catch{alert('本机存储空间不足或不可用，未保存');return}
 rows=next;sheet.close();render()
}
function edit(type,old){
 const s=old?.day||day,lib=library(rows),chosen=new Set(old?.tags||[])
 let enabled=chosen.size>0
 panel((old?'编辑':'添加')+types[type],'<small>'+fmt(s)+(type?'':' 起，每年公历同日显示')+'</small><label for="title">标题</label><input id="title" maxlength="100" placeholder="写下'+types[type]+'标题"><label for="body">内容</label><textarea id="body" placeholder="补充一些细节（选填）"></textarea><div class="bar"><b>是否添加标签？</b><div><button id="yes">添加多个</button><button id="no">不添加</button></div></div><div id="tagArea"><div id="chosen" class="wrap"></div><div class="flex"><input id="query" placeholder="搜索或新建标签"><button id="add" class="pill" style="flex:none">添加</button></div><div id="matches" class="wrap"></div></div><small id="hint"></small><br><br><button class="primary full" id="save">保存</button>')
 const title=$('title'),q=$('query')
 title.value=old?.title||'';$('body').value=old?.body||''
 const near=new Set(rows.filter(r=>!r.type&&[-2,-1,0,1,2].some(n=>occurs(r,shift(s,n)))).map(r=>r.title))
 function chip(parent,text,fn){
 const b=document.createElement('button');b.className='chip';b.textContent=text;b.onclick=fn;$(parent).append(b)
 }
 function refresh(){
 $('yes').className=enabled?'active':'';$('no').className=enabled?'':'active'
 $('tagArea').hidden=!enabled
 $('hint').textContent=(enabled&&chosen.size?'点击已选标签可移除。':'未选择时标记为「无」。')+(type?'':'标题会自动关联到标签库。')
 $('chosen').replaceChildren();$('matches').replaceChildren()
 for(const t of chosen)chip('chosen',t+' ×',()=>{chosen.delete(t);refresh()})
 const needle=q.value.trim().toLowerCase()
 const names=[...lib.keys()].filter(t=>t!=='无'&&!chosen.has(t)&&t.toLowerCase().includes(needle)&&(type||t!==title.value.trim()))
 names.sort((a,b)=>Number(b.toLowerCase()===needle)-Number(a.toLowerCase()===needle)||Number(near.has(b))-Number(near.has(a)))
 for(const t of names.slice(0,15))chip('matches',(type&&near.has(t)?'★ ':'')+t,()=>add(t))
 }
 function add(t){
 if(!t)return false
 if(t==='无'){alert('「无」用于没有标签的记录');return false}
 if(!type&&t===title.value.trim()){alert('纪念日标题已自动关联');return false}
 if(!lib.has(t)&&!chosen.has(t)&&!confirm('「'+t+'」是新标签，确定使用吗？'))return false
 chosen.add(t);q.value='';refresh();return true
 }
 $('yes').onclick=()=>{enabled=true;refresh();q.focus()}
 $('no').onclick=()=>{enabled=false;refresh()}
 $('add').onclick=()=>add(q.value.trim())
 q.oninput=title.oninput=refresh
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)add(q.value.trim())}
 $('save').onclick=()=>{
 if(enabled&&q.value.trim()&&!add(q.value.trim()))return
 const name=title.value.trim()
 const r={id:old?.id||Date.now(),day:s,type,title:name,body:$('body').value.trim(),tags:enabled?[...chosen].filter(t=>type||t!==name):[]}
 try{commit(replace(rows,r))}catch(e){alert(e.message)}
 }
 refresh()
}
function detail(id,back){
 const r=rows.find(x=>x.id===id)
 panel(types[r.type],'<div class="result"><small>'+(r.type?fmt(r.day)+' '+icon(r.day):'每年 '+fmt(r.day).slice(5)+' · 始于 '+r.day.slice(0,4)+' 年')+'</small><h2>'+esc(r.title)+'</h2><p>'+esc(r.body)+'</p><div class="wrap">'+(visible(r).length?visible(r):['无']).map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div></div><div class="bar"><button class="danger" id="del">删除</button><button id="return">返回</button><button class="primary" id="modify">编辑</button></div>')
 $('modify').onclick=()=>edit(r.type,r)
 $('return').onclick=back||(()=>sheet.close())
 $('del').onclick=()=>{if(confirm(r.type?'确定删除此记录？':'确定删除这个纪念日及所有年份的显示？'))commit(rows.filter(x=>x.id!==id))}
}
let filter='all',order=-1,tagQuery=''
function tagsPage(t){
 const lib=library(rows)
 panel(t===undefined?'标签库':'# '+t,t===undefined?'<input type="search" id="tagSearch" placeholder="搜索标签" aria-label="搜索标签"><div class="flex"><select aria-label="标签类型" id="filter"><option value="all">全部标签</option><option value="ann">纪念日标签</option><option value="normal">普通标签</option></select><select aria-label="按内容数量排序" id="order"><option value="-1">数量 ↓ 降序</option><option value="1">数量 ↑ 升序</option></select></div><div class="wrap" id="list"></div>':'<button onclick="tagsPage()">‹ 全部标签</button><div id="list"></div>')
 if(t===undefined){
 $('filter').value=filter;$('order').value=String(order)
 $('filter').onchange=e=>{filter=e.target.value;tagsPage()}
 $('order').onchange=e=>{order=Number(e.target.value);tagsPage()}
 $('tagSearch').value=tagQuery
 $('tagSearch').oninput=e=>{tagQuery=e.target.value;draw()}
 draw()
 function draw(){
 $('list').replaceChildren()
 const items=ranked(rows,filter,order,tagQuery)
 if(!items.length)$('list').textContent='暂无符合条件的标签'
 for(const x of items){
 const b=document.createElement('button');b.className='chip';b.textContent=(x.special?'♡ ':'')+x.name+' · '+x.count;b.onclick=()=>tagsPage(x.name);$('list').append(b)
 }
 }
 }else for(const r of lib.get(t).sort((a,b)=>b.day.localeCompare(a.day))){
 const b=document.createElement('button');b.className='result'
 b.innerHTML='<small>'+types[r.type]+'　'+(r.type?fmt(r.day)+' '+(icon(r.day)||'暂无天气'):fmt(r.day).slice(5))+'</small><b>'+esc(r.title)+'</b><p>'+esc(r.body)+'</p>'
 b.onclick=()=>detail(r.id,()=>tagsPage(t));$('list').append(b)
 }
}

async function weather(){
 if(!city)return
 const c=city
 statusText='更新天气中';render()
 try{
 const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+c.latitude+'&longitude='+c.longitude+'&daily=weather_code&timezone=auto&past_days=92&forecast_days=16')
 const {daily}=await res.json()
 if(city!==c)return
 daily.time.forEach((s,i)=>{if(daily.weather_code[i]!=null)wx[s]=daily.weather_code[i]})
 localStorage.setItem('forecast',JSON.stringify(wx));statusText=''
 }catch{if(city===c)statusText='天气更新失败'}
 render()
}
function places(){
 panel('天气城市','<div class="flex"><input id="place" placeholder="城市名，如广州"><button class="primary" style="flex:none" id="search">搜索</button></div><small>向 Open-Meteo 查询城市和天气，仅显示可获取的天气。</small><div id="cities"></div>'+(city?'<button onclick="weather();sheet.close()">重新获取天气</button>':''))
 $('search').onclick=async()=>{
 const box=$('cities'),name=$('place').value.trim()
 if(!name)return
 box.textContent='搜索中…'
 try{
 const data=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?language=zh&count=8&name='+encodeURIComponent(name))).json()
 box.textContent=data.results?.length?'':'未找到，试试拼音'
 for(const c of data.results||[]){
 const b=document.createElement('button');b.className='result';b.textContent=[c.name,c.admin1,c.country].filter(Boolean).join(' · ')
 b.onclick=()=>{if(c.id!==city?.id){wx={};localStorage.removeItem('forecast')}city=c;localStorage.setItem('place',JSON.stringify(c));sheet.close();weather()}
 box.append(b)
 }
 }catch{box.textContent='无法联网，请稍后重试'}
 }
}
render();weather()
setInterval(()=>{const now=key(new Date());if(now!==today){if(day===today)day=now;today=now;render();weather()}},30000)
if('serviceWorker' in navigator&&location.hostname!=='app.local'&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
