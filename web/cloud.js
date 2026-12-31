const enc=new TextEncoder()
function b64(bytes){
 let out=''
 for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(out)
}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function derive(password,salt){
 const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(records,password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(password,salt),enc.encode(JSON.stringify(records)))
 return {version:1,time:new Date().toISOString(),salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(data))}
}
async function unseal(file,password){
 if(file.version!==1)throw Error('备份版本不兼容')
 let records
 try{
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(file.iv)},await derive(password,bytes(file.salt)),bytes(file.data))
 records=JSON.parse(new TextDecoder().decode(clear))
 }catch{throw Error('备份密码错误或文件损坏，未更改数据')}
 const ids=new Set()
 if(!Array.isArray(records)||!records.every(r=>{
 if(!r||!Number.isSafeInteger(r.id)||ids.has(r.id))return false
 ids.add(r.id)
 return [0,1,2].includes(r.type)&&/^\d{4}-\d\d-\d\d$/.test(r.day)&&key(date(r.day))===r.day&&typeof r.title==='string'&&typeof r.body==='string'&&Array.isArray(r.tags)&&r.tags.every(t=>typeof t==='string')
 }))throw Error('记录格式不正确')
 return records
}
async function syncDiary(repo,token,password,save,local,signal){
 if(!/^[\w-]+\/[\w.-]+$/.test(repo)||repo.endsWith('/.')||repo.endsWith('/..'))throw Error('请填写 账号/仓库名')
 if(!token||password.length<10)throw Error('请填写令牌及至少 10 位的备份密码')
 if(!globalThis.crypto?.subtle)throw Error('请在应用或 HTTPS 安全页面中操作')
 async function api(path='',method='GET',body,raw=false){
 const res=await fetch('https://api.github.com/repos/'+repo+path,{method,body,signal,cache:'no-store',redirect:'error',credentials:'omit',headers:{Authorization:'Bearer '+token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','Content-Type':'application/json'}})
 if(path.startsWith('/contents/')&&method==='GET'&&res.status===404)return null
 if(!res.ok)throw Error('GitHub '+res.status+([409,422].includes(res.status)?'，云端有变化，请重新同步':'，请检查仓库名、令牌及权限'))
 return res.json()
 }
 const check=async()=>{const meta=await api();if(meta.private!==true||meta.visibility!=='private'||meta.full_name.toLowerCase()!==repo.toLowerCase())throw Error('仅支持指定的私有仓库')}
 await check()
 const path='/contents/rijian.enc.json'
 const info=await api(path)
 let remote
 if(info){
 const file=info.content?JSON.parse(new TextDecoder().decode(bytes(info.content))):await api(path,'GET',undefined,true)
 remote=await unseal(file,password)
 }
 if(signal.aborted)return
 if(!save){
 if(!remote)throw Error('尚未找到备份')
 if(confirm('云端 '+remote.length+' 条，将替换本机 '+local.length+' 条记录。仅保存在本机的改动会丢失，确认恢复？'))return remote
 return
 }
 if(!local.length)throw Error('本机没有记录，未上传')
 if(!confirm('将本机 '+local.length+' 条记录加密保存到 '+repo+(remote?'，替换云端 '+remote.length+' 条记录':'')+'，确定吗？'))return
 const file=await seal(local,password)
 await check()
 await api(path,'PUT',JSON.stringify({message:'Update encrypted diary',sha:info?.sha,content:b64(enc.encode(JSON.stringify(file)))}))
 return true
}
function cloudPanel(){
 panel('云备份','<p class="muted">仅同步三类记录及标签。请使用独立的 GitHub 私有仓库。同步会覆盖本机记录，不会合并。</p><label>私有仓库<input id="repo" placeholder="账号/仓库名" autocomplete="off"></label><label>GitHub 细粒度令牌<input id="token" type="password" autocomplete="off" placeholder="仅授权备份仓库的 Contents 读写"></label><label>备份密码<input id="secret" type="password" autocomplete="new-password" placeholder="至少 10 位，换机时使用同一密码"></label><small>令牌和密码不会保存在应用中。密码遗失无法恢复，请单独保管。GitHub 会保留加密历史版本。</small><label id="againLabel">保存时再次输入密码<input id="again" type="password" autocomplete="new-password"></label><p id="message" role="status"></p><br><div class="flex"><button id="upload" class="primary grow">云保存</button><button id="restore" class="pill grow">云同步</button></div>')
 $('repo').value=localStorage.getItem('backupRepo')||''
 const controller=new AbortController(),msg=$('message'),buttons=[$('upload'),$('restore')],fields=[$('token'),$('secret'),$('again')]
 sheet.addEventListener('close',()=>{controller.abort();fields.forEach(f=>f.value='')},{once:true})
 buttons.forEach((btn,i)=>btn.onclick=async()=>{
 const repo=$('repo').value.trim()
 if(!i&&fields[1].value!==fields[2].value){msg.textContent='两次备份密码不一致';return}
 buttons.forEach(b=>b.disabled=true);msg.textContent='正在验证仓库和备份…'
 try{
 const result=await syncDiary(repo,fields[0].value.trim(),fields[1].value,!i,rows,controller.signal)
 if(controller.signal.aborted)return
 if(!result){msg.textContent='已取消';return}
 localStorage.setItem('backupRepo',repo)
 if(i)commit(result)
 else{sheet.close();alert('云保存成功，共 '+rows.length+' 条')}
 }catch(e){msg.textContent=e instanceof TypeError?'网络连接失败，请检查网络后重试':e.message}
 finally{buttons.forEach(b=>b.disabled=false)}
 })
}
if(typeof module!=='undefined')module.exports={seal,unseal,syncDiary}