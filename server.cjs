const http=require('node:http'),fs=require('node:fs')
module.exports=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 const mime={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}[file.split('.').pop()]
 if(!mime||!/^\w+\.\w+$/.test(file)||!fs.existsSync(__dirname+'/web/'+file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime);fs.createReadStream(__dirname+'/web/'+file).pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
