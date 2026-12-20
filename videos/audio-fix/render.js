// Usage: node render.js <outdir> [fps] [t1,t2,...]   (times list = stills only)
const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{
  const out=process.argv[2]||'frames', fps=+(process.argv[3]||30), stills=process.argv[4];
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('file://'+path.resolve(__dirname,'index.html')+'?render');
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(800);
  const D=await p.evaluate(()=>window.DURATION);
  fs.writeFileSync(path.join(out,'sfx.json'),JSON.stringify(await p.evaluate(()=>sfxTimes())));
  const times=stills?stills.split(',').map(Number):[...Array(Math.round(D*fps)).keys()].map(i=>i/fps);
  for(let i=0;i<times.length;i++){
    await p.evaluate(t=>render(t),times[i]);
    await p.screenshot({path:path.join(out,(stills?'s_'+times[i]:String(i).padStart(5,'0'))+(stills?'.png':'.jpg')),type:stills?'png':'jpeg',quality:stills?undefined:95});
    if(i%150==0) console.log('frame',i,'/',times.length);
  }
  await b.close();
})();
