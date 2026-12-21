'use strict';
const $=id=>document.getElementById(id);
const icons={
expand:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
clock:'M3 4v6h6 M3 10a9.1 9.1 0 1 1 .7 6 M12 7v5l3 2',
moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
sun:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M19 5l-1.5 1.5 M6.5 17.5 5 19 M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
link:'M10 13a4 4 0 0 0 6 0l4-4a4.25 4.25 0 0 0-6-6l-2 2 M14 11a4 4 0 0 0-6 0l-4 4a4.25 4.25 0 0 0 6 6l2-2',
x:'M6 6l12 12M18 6 6 18',
qr:'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h2v3h4m-6 3h2m4-6v1',
download:'M12 3v12m-5-5 5 5 5-5 M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2Z M4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 2',
sliders:'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
chev:'m6 9 6 6 6-6',
brush:'M9 14 18 3a2.2 2.2 0 1 1 3 3l-11 9M9 14c-4-1-5 2-5 4l-2 2c6 2 11-1 8-5Z',
image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
file:'M6 2h8l5 5v15H5V2h1M14 2v6h5M9 13h6M9 17h4',
layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
function icon(k){const n=k==='chev'?17:21;return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('genqr-th-'+k))??d}catch{return d}};
function write(k,v){try{localStorage.setItem('genqr-th-'+k,JSON.stringify(v))}catch{return false}return true}
function theme(dark){document.documentElement.classList.toggle('dark',dark);$('theme').innerHTML=icon(dark?'sun':'moon')}
const oldTheme=stored('GEN_QR_TH_THEME_PREF');
const system=matchMedia('(prefers-color-scheme:dark)');
theme(read('dark',oldTheme?oldTheme==='dark':system.matches));
system.addEventListener?.('change',e=>{if(!oldTheme&&read('dark',null)===null)theme(e.matches)});
$('theme').onclick=()=>{let b=!document.documentElement.classList.contains('dark');theme(b);write('dark',b)};
let timer;
function toast(s){$('msg').textContent=s;$('msg').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('msg').hidden=true,2700)}
const defaults={shapes:'เหลี่ยม',format:'PNG',sizes:1024,levels:'L',ink:'#102b24',paper:'#ffffff',scale:15,logo:''};
let state={...defaults},svg='',serial=0;
const options={shapes:['เหลี่ยม','มุมมน','วงกลม'],format:['PNG','SVG'],sizes:[512,1024,2048,4096],levels:['L','M','Q','H']};
for(const [key,values] of Object.entries(options)){
 for(const v of values){
  const btn=document.createElement('button');btn.textContent=tr(v)+(key==="sizes"?" px":"");
  btn.onclick=()=>{state[key]=v;render()};$(key).append(btn);
 }
}
function sync(){
 for(const [key,values] of Object.entries(options)){
  const lock=key==='levels'&&!!state.logo;
  [...$(key).children].forEach((b,i)=>{b.disabled=lock;b.setAttribute('aria-pressed',values[i]===(lock?'H':state[key]))})
 }
 for(const k of ['ink','paper','scale'])$(k).value=state[k];
 $('sizes').hidden=state.format==='SVG';
 $('ext').textContent=state.format;
 $('spec').textContent=state.format==='PNG'?'PNG  ·  '+state.sizes+' × '+state.sizes+' px':tr('SVG  ·  เวกเตอร์');
 $('remove').hidden=$('logoRow').hidden=!state.logo;
 $('pct').textContent=state.scale+'%';
 $('pick').textContent=state.logo?tr('เปลี่ยนโลโก้'):tr('เลือกรูปภาพ');
 $('leveldesc').textContent=state.logo?tr('ใช้ระดับ H อัตโนมัติเมื่อมีโลโก้'):({L:tr('ข้อมูลสำรองน้อย เหมาะกับภาพที่ไม่มีโลโก้'),M:tr('ข้อมูลสำรองปานกลาง สำหรับงานทั่วไป'),Q:tr('ข้อมูลสำรองมากขึ้น สำหรับงานที่อาจเกิดรอย'),H:tr('ข้อมูลสำรองสูงสุด เหมาะกับ QR ที่มีโลโก้')})[state.levels];
}
function luminance(hex){return hex.slice(1).match(/../g).reduce((v,p,i)=>{const x=parseInt(p,16)/255;return v+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0)}
function build(text,o){
 if(new TextEncoder().encode(text).length>2953)throw Error('too long');
 const matrix=qrcode(0,o.logo?'H':o.levels);
 matrix.addData(unescape(encodeURIComponent(text)));matrix.make();
 const n=matrix.getModuleCount(),N=n+8;
 let marks='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(!matrix.isDark(y,x))continue;
  const finder=(x<7&&y<7)||(x<7&&y>=n-7)||(x>=n-7&&y<7);
  const a=x+4,b=y+4;
  if(finder||o.shapes==='เหลี่ยม')marks+='M'+a+' '+b+'h1v1h-1z';
  else if(o.shapes==='มุมมน')marks+='M'+(a+.28)+' '+b+'h.44q.28 0 .28 .28v.44q0 .28-.28 .28h-.44q-.28 0-.28-.28v-.44q0-.28 .28-.28z';
  else marks+='M'+(a+.06)+' '+(b+.5)+'a.44 .44 0 1 1 .88 0a.44 .44 0 1 1-.88 0z';
 }
 const side=n*o.scale/100,start=(N-side)/2;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+o.sizes+'" height="'+o.sizes+'" viewBox="0 0 '+N+' '+N+'"><rect width="100%" height="100%" fill="'+o.paper+'"/><path fill="'+o.ink+'" '+(o.shapes==='เหลี่ยม'?'shape-rendering="crispEdges"':'')+' d="'+marks+'"/>'+(o.logo?'<rect x="'+(start-.55)+'" y="'+(start-.55)+'" width="'+(side+1.1)+'" height="'+(side+1.1)+'" rx=".7" fill="'+o.paper+'"/><image x="'+start+'" y="'+start+'" width="'+side+'" height="'+side+'" href="'+o.logo+'"/>':'')+'</svg>';
}
const svgBlob=s=>new Blob([s],{type:'image/svg+xml;charset=utf-8'});
async function raster(s,size){
 const im=new Image(),url=URL.createObjectURL(svgBlob(s));
 try{im.src=url;await im.decode();const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(im,0,0,size,size);return c}finally{URL.revokeObjectURL(url)}
}
const png=c=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('png')),'image/png'));
const value=()=>$('payload').value.trim();
async function render(){
 const id=++serial;sync();svg='';if(typeof resetValidation==='function')resetValidation();
 const text=value(),c=$('qr');c.width=1;
 $('zoom').disabled=$('save').disabled=$('copy').disabled=true;
 $('blank').hidden=!!text;$('emptyText').textContent=tr('ตัวอย่าง QR Code');
 $('clear').hidden=!$('payload').value;
 $('paste').hidden=!!$('payload').value&&!isDefault;
 $('payload').rows=Math.min(3,$('payload').value.split('\n').length);
 $('warning').hidden=true;
 if(!text)return;
 try{
  const s=build(text,state),size=state.sizes,drawn=await raster(s,size);
  if(id!==serial)return;
  c.width=c.height=size;c.getContext('2d').drawImage(drawn,0,0);svg=s;
  const contrast=(luminance(state.paper)+.05)/(luminance(state.ink)+.05);
  if(contrast<3||state.logo){
   $('warning').hidden=false;$('warning').textContent=contrast<3?tr('แนะนำให้ใช้สี QR เข้มกว่าพื้นหลังเพื่อให้สแกนง่ายขึ้น'):tr('ลองสแกนเพื่อตรวจสอบก่อนนำไปพิมพ์');
  }
  $('zoom').disabled=$('save').disabled=$('copy').disabled=false;if(typeof paintFeaturePreview==='function')paintFeaturePreview();
 }catch{
  if(id!==serial)return;
  $('blank').hidden=false;$('emptyText').textContent=tr('สร้าง QR ไม่สำเร็จ');
  $('warning').hidden=false;$('warning').textContent=tr('ลองลดความยาวของข้อความหรือเปลี่ยนการตั้งค่า');
 }
}
const filename=()=>$('filename').value.trim().replace(/[\\/:*?"<>|]/g,'-')||'genqr';
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('save').onclick=async()=>{
 if(!svg)return;
 const id=serial;
 try{if(state.format==='SVG'&&typeof activeTemplate!=='undefined'&&activeTemplate!=='none'){toast(tr('เทมเพลตป้ายใช้ไฟล์ PNG'));return}const b=state.format==='SVG'?svgBlob(svg):await png(typeof outputCanvas==='function'?outputCanvas():$('qr'));if(id!==serial)return;download(b,filename()+'.'+state.format.toLowerCase());remember()}catch{toast(tr('ดาวน์โหลดไม่สำเร็จ โปรดลองอีกครั้ง'))}
};
$('copy').onclick=async()=>{if(!svg)return;try{await navigator.clipboard.write([new ClipboardItem({'image/png':png(typeof outputCanvas==='function'?outputCanvas():$('qr'))})]);toast(tr('คัดลอกรูป QR แล้ว'))}catch{toast(tr('คัดลอกไม่ได้ กรุณาดาวน์โหลดรูปแทน'))}};
const fallbackURL='https://www.google.com';
let isDefault=true;
const field=$('payload');
field.oninput=()=>{isDefault=false;render()};
field.onfocus=()=>{if(isDefault)field.select()};
$('clear').onclick=()=>{isDefault=false;field.value='';field.focus();render()};
$('paste').onclick=async()=>{
 const version=serial;
 try{
  const text=await navigator.clipboard.readText();
  if(serial!==version)return;
  if(!text.trim()){toast(tr('ไม่มีข้อความในคลิปบอร์ด'));return}
  isDefault=false;field.value=text;render();
 }catch{
  if(serial!==version)return;
  field.focus();field.select();toast(tr('แตะค้างหรือกด Ctrl / ⌘ + V เพื่อวาง'));
 }
};
async function startWithClipboard(){
 const preset=params.get('data');
 if(preset?.trim()){isDefault=false;field.value=preset;render();return}
 field.value=fallbackURL;
 render();
 const version=serial;
 const untouched=()=>isDefault&&serial===version&&field.value===fallbackURL&&document.activeElement!==field&&document.hasFocus()&&!document.hidden;
 try{
  if(!untouched()||!navigator.clipboard?.readText||!navigator.permissions?.query)return;
  const permission=await navigator.permissions.query({name:'clipboard-read'});
  if(permission.state!=='granted'||!untouched())return;
  const text=await navigator.clipboard.readText();
  if(!untouched()||!text.trim())return;
  isDefault=false;field.value=text;render();
 }catch{/* Keep the default URL if clipboard access is unavailable. */}
}
function panel(open){
 $('advanced').hidden=!open;
 $('more').setAttribute('aria-expanded',open);
 document.body.classList.toggle('editing',open);
 if(open)$('done').focus({preventScroll:true});else $('more').focus({preventScroll:true});
}
$('more').onclick=()=>panel($('advanced').hidden);
$('done').onclick=()=>panel(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&!$('advanced').hidden)panel(false)});
for(const k of ['ink','paper','scale'])$(k).oninput=()=>{state[k]=k==='scale'?Number($(k).value):$(k).value;render()};
$('pick').onclick=()=>$('file').click();
let upload=0;
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 const id=++upload;$('file').value='';
 try{
  if(!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(f.type)||f.size>10000000)throw Error();
  let bitmap;
  if(f.type==='image/svg+xml'){
   const url=URL.createObjectURL(f);
   try{bitmap=new Image();bitmap.src=url;await bitmap.decode()}finally{URL.revokeObjectURL(url)}
  }else bitmap=await createImageBitmap(f);
  if(id!==upload){bitmap.close?.();return}
  const c=document.createElement('canvas');const ratio=Math.min(1,768/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close?.();state.logo=c.toDataURL();render();
 }catch{toast(tr('เลือกรูป PNG, JPG, SVG หรือ WebP ขนาดไม่เกิน 10 MB'))}
};
$('remove').onclick=()=>{upload++;state.logo='';render()};
$('reset').onclick=()=>{upload++;state={...defaults};if(typeof setTemplate==='function')setTemplate('none');$('filename').value='';render();toast(tr('คืนค่าเริ่มต้นแล้ว'))};
$('zip').onclick=async()=>{
 const lines=$('bulk').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),status=$('batchmsg');
 if(!lines.length||lines.length>200){status.textContent=tr('กรอก 1 ถึง 200 รายการ');return}
 const zip=new JSZip(),o={...state},name=filename();$('zip').disabled=true;let i=0;
 try{
  for(;i<lines.length;i++){
   status.textContent=tr('กำลังสร้าง ')+(i+1)+' / '+lines.length;
   const s=build(lines[i],o),b=o.format==='SVG'?svgBlob(s):await png(await raster(s,o.sizes));
   zip.file(name+'-'+String(i+1).padStart(3,'0')+'.'+o.format.toLowerCase(),await b.arrayBuffer());
   if(i%5===0)await new Promise(r=>setTimeout(r,1));
  }
  status.textContent=tr('กำลังรวมไฟล์');download(await zip.generateAsync({type:'blob'}),name+'.zip');status.textContent=tr('สร้างแล้ว ')+lines.length+tr(' รายการ');
 }catch{status.textContent=i<lines.length?tr('โปรดตรวจสอบรายการที่ ')+(i+1):tr('รวมไฟล์ไม่สำเร็จ กรุณาลดจำนวนรายการ')}finally{$('zip').disabled=false}
};
$('keep').checked=read('keep',false);
$('keep').onchange=()=>write('keep',$('keep').checked);
const historyKey='GEN_QR_TH_HISTORY_V2';
function records(){
 try{
  const rows=JSON.parse(stored(historyKey)||'[]');
  return Array.isArray(rows)?rows.filter(r=>typeof r?.payload==='string'):[];
 }catch{return []}
}
function storeRows(rows){
 try{localStorage.setItem(historyKey,JSON.stringify(rows));return true}
 catch{$('items').textContent=tr('บันทึกไม่ได้');return false}
}
function remember(manual=false){
 if(!svg||(!manual&&!$('keep').checked))return;
 const payload=value();
 const row={payload,fgColor:state.ink,bgColor:state.paper,shape:['square','rounded','dots'][options.shapes.indexOf(state.shapes)],ecLevel:state.logo?'H':state.levels,timestamp:new Date().toISOString(),id:Date.now().toString(36)};
 return storeRows([row,...records().filter(r=>r.payload!==payload)].slice(0,30));
}
function list(){
 const box=$('items'),rows=records();box.replaceChildren();
 $('clearHist').hidden=$('backup').hidden=!rows.length;
 $('record').disabled=!svg;
 if(!rows.length){const p=document.createElement('p');p.textContent=tr('ยังไม่มีรายการที่บันทึก');box.append(p)}
 rows.forEach((item,i)=>{
  const row=document.createElement('div'),btn=document.createElement('button'),del=document.createElement('button');
  row.className='line';btn.textContent=item.payload;del.innerHTML=icon('x');del.setAttribute('aria-label',tr('ลบรายการ'));
  btn.onclick=()=>{
   isDefault=false;if(typeof selectType==='function')selectType('link',false);field.value=item.payload;upload++;
   const hex=v=>/^#[a-f0-9]{6}$/i.test(v);
   state={...state,logo:'',ink:hex(item.fgColor)?item.fgColor:defaults.ink,paper:hex(item.bgColor)?item.bgColor:defaults.paper,
    shapes:options.shapes[['square','rounded','dots'].indexOf(item.shape)]||defaults.shapes,
    levels:options.levels.includes(item.ecLevel)?item.ecLevel:defaults.levels};
   $('hist').close();render()
  };
  del.onclick=()=>{if(storeRows(rows.filter((_,j)=>i!==j)))list()};
  row.append(btn,del);box.append(row)
 })
}
$('historyBtn').onclick=()=>{list();$('hist').showModal()};
$('closeHist').onclick=()=>$('hist').close();
$('clearHist').onclick=()=>{if(confirm(tr('ล้างประวัติทั้งหมดในเครื่องนี้?'))&&storeRows([]))list()};
$('record').onclick=()=>{if(remember(true))list()};
$('backup').onclick=()=>download(new Blob([JSON.stringify(records(),null,2)],{type:'application/json'}),'genqr-th-history.json');
$('help').onclick=()=>$('guide').showModal();
$('closeGuide').onclick=()=>$('guide').close();
$('share').hidden=!navigator.share;
$('share').onclick=async()=>{
 try{
  const file=new File([await png(typeof outputCanvas==='function'?outputCanvas():$('qr'))],filename()+'.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
  else await navigator.share({text:value()});
 }catch(e){if(e.name!=='AbortError')$('enlarged').close()}
};
startWithClipboard();

$('zoom').onclick=()=>{
 if(!svg)return;
 $('bigQR').src=(typeof outputCanvas==='function'?outputCanvas():$('qr')).toDataURL();
 $('enlarged').showModal();
};
$('closeZoom').onclick=()=>$('enlarged').close();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d)d.close()});

$('lang').onclick=()=>{
 language=language==='th'?'en':'th';
 try{localStorage.setItem(langKey,language)}catch{}
 const url=new URL(location.href);
 url.searchParams.set('lang',language);
 history.replaceState(null,'',url);
 updateLanguage();
 if(typeof translateFeatureFields==='function')translateFeatureFields();
 [...$('shapes').children].forEach((b,i)=>b.textContent=tr(options.shapes[i]));
 $('batchmsg').textContent='';
 render();
};
