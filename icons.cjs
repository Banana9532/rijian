const z=require('node:zlib'),fs=require('node:fs')
function num(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(k,v){const d=Buffer.concat([Buffer.from(k),v]);return Buffer.concat([num(v.length),d,num(z.crc32(d))])}
for(const n of [192,512]){
 let a=[]
 for(let j=0;j<n;j++){
 a.push(0)
 for(let i=0;i<n;i++){
 let x=i/n,y=j/n
 const page=x>.19&&x<.81&&y>.24&&y<.81
 const ring=(Math.abs(x-.34)<.028||Math.abs(x-.66)<.028)&&y>.16&&y<.32
 const sun=Math.hypot(x-.5,y-.59)<.145
 a.push(...(ring?[248,222,159]:sun?[225,131,86]:page?(y<.39?[171,218,255]:[255,251,237]):[47,130,211]))
 }}
 fs.writeFileSync('web/'+n+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(n),num(n),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(Buffer.from(a))),chunk('IEND',Buffer.alloc(0))]))
}