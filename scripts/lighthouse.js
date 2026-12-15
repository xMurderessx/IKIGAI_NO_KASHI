import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { mkdir, writeFile } from 'node:fs/promises';
const url=process.env.TEST_URL||'http://127.0.0.1:4173/IKIGAI_NO_KASHI/';
const chrome=await launch({chromePath:process.env.CHROME_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',chromeFlags:['--headless','--disable-gpu','--disable-accelerated-video-decode','--no-first-run']});
await mkdir('test-results/lighthouse',{recursive:true});
try{
 const summary={};
 for(const mode of ['mobile','desktop']){
  const result=await lighthouse(url,{port:chrome.port,output:['html','json'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},mode==='desktop'?desktopConfig:undefined);
  if(result.lhr.configSettings.formFactor!==mode)throw new Error(`El informe ${mode} no utilizó el dispositivo solicitado`);
  await writeFile(`test-results/lighthouse/${mode}.html`,result.report[0]);
  await writeFile(`test-results/lighthouse/${mode}.json`,result.report[1]);
  summary[mode]={url:result.lhr.finalDisplayedUrl,scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','cumulative-layout-shift','total-blocking-time'].map(k=>[k,result.lhr.audits[k]?.displayValue])),failures:Object.values(result.lhr.audits).filter(a=>a.score!==null&&a.score<1).map(a=>({id:a.id,title:a.title,score:a.score}))};
  console.log(mode,JSON.stringify(summary[mode]));
 }
 await writeFile('test-results/lighthouse/scores.json',JSON.stringify(summary,null,2));
}finally{await chrome.kill()}
