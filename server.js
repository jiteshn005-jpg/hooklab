
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||3000;
const BASE=(process.env.ADAPTION_BASE_URL||'https://api.prod.adaptionlabs.ai/api/v1').replace(/\/$/,'');
function fallback(desc){
  const d=desc.trim().replace(/\.$/,''); const cap=d.charAt(0).toUpperCase()+d.slice(1);
  // Patterns from the Adaption dataset insights + @Shortsrizz0700 retention:
  // visible unexpected consequence first, glitch/catastrophe framing,
  // and viewer-action either/or questions.
  const hooks=[
    `${cap.length>58?cap.slice(0,58).trim()+'…':cap} 😳 #shorts`,
    `ONE Move, Instant KARMA 💀 #shorts`,
    `This Glitch BROKE Everything 😳 #shorts`,
    `He Didn't Expect THIS Ending 😂 #shorts`,
    `Wait For The LAST Second 🔥 #shorts`];
  const comments=['Would you try this or run?','Skill issue or bad luck?','Glitch or karma — which one?','Would you have survived that?','Try it yourself or never again?'];
  return hooks.map((h,i)=>({rank:i+1,title:h,hashtags:['#gta6','#gaming','#shorts','#funnygaming','#gtavi'],comment:comments[i],source:'local-pattern-engine',clip:cap}));
}
async function adaption(desc){
  const key=process.env.ADAPTION_API_KEY, model=process.env.ADAPTION_MODEL_ID;
  if(!key||!model) return null;
  const prompt=`Gaming clip: ${desc}\nReturn 5 lines, each: Title | #tag1 #tag2 #tag3 #tag4 #tag5 | either/or question?`;
  const r=await fetch(BASE+'/responses',{method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,input:prompt,instructions:'You write gaming Shorts hooks. Lead with a visible unexpected consequence in the first 2 seconds, use ONE cause to big consequence titles, favour glitch/catastrophe framing, and end each line with a viewer-action either/or question.'})});
  if(!r.ok) throw new Error('Adaption '+r.status);
  const j=await r.json(); const text=j.output_text||j.output?.[0]?.content?.[0]?.text||'';
  const lines=text.split('\n').filter(l=>l.includes('|')).slice(0,5);
  if(!lines.length) return null;
  return lines.map((l,i)=>{const p=l.split('|').map(s=>s.trim());return{rank:i+1,title:p[0],hashtags:(p[1]||'').split(/\s+/),comment:p[2]||'',source:'adaption-responses'}});
}
const server=http.createServer(async(req,res)=>{
  if(req.method==='POST'&&req.url==='/api/hooks'){let b='';req.on('data',c=>b+=c);req.on('end',async()=>{try{const{description}=JSON.parse(b||'{}');if(!description)return res.writeHead(400,{'Content-Type':'application/json'}),res.end(JSON.stringify({error:'description required'}));let out=null;try{out=await adaption(description)}catch(e){} out=out||fallback(description);res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({results:out}))}catch(e){res.writeHead(500);res.end(JSON.stringify({error:String(e)}))}});return}
  const file=req.url==='/'?'index.html':req.url.slice(1); const fp=path.join(__dirname,'public',file);
  if(fs.existsSync(fp)&&fs.statSync(fp).isFile()){res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html':'text/plain'});res.end(fs.readFileSync(fp))}else{res.writeHead(404);res.end('not found')}
});
server.listen(PORT,()=>console.log('HookLab http://localhost:'+PORT));
