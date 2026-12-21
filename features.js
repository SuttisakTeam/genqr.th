'use strict';
/* Optional features extend, rather than replace, the original QR renderer. */
let activeTemplate='none',currentType='link',typeMemory={},readerURL='',scanVersion=0;
const typedDefs={
wifi:[['ssid','ชื่อเครือข่าย Wi-Fi','text',''],['password','รหัสผ่าน','password',''],['security','การรักษาความปลอดภัย','select','WPA']],
contact:[['name','ชื่อ–นามสกุล','text',''],['phone','เบอร์โทร','tel',''],['email','อีเมล','email','']],
phone:[['phone','เบอร์โทรศัพท์','tel','']],
email:[['email','อีเมล','email',''],['subject','หัวข้อ','text',''],['message','ข้อความ','textarea','']],
maps:[['place','ชื่อสถานที่หรือพิกัด','text','']],
text:[['text','ข้อความ','textarea','']]
};
const wifiEscape=s=>s.replace(/[\\;,:"]/g,c=>'\\'+c);
const vcardEscape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
function typedValues(){return Object.fromEntries([...$('typed-fields').querySelectorAll('input,select,textarea')].map(e=>[e.name,e.value]))}
function encodeTyped(kind,p){
 switch(kind){
 case 'wifi':return p.ssid.trim()?'WIFI:T:'+p.security+';S:'+wifiEscape(p.ssid)+';'+(p.security==='nopass'?'':'P:'+wifiEscape(p.password)+';')+';':'';
 case 'contact':return p.name.trim()?'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+vcardEscape(p.name)+'\r\nN:'+vcardEscape(p.name)+';;;;\r\n'+(p.phone?'TEL:'+vcardEscape(p.phone)+'\r\n':'')+(p.email?'EMAIL:'+vcardEscape(p.email)+'\r\n':'')+'END:VCARD':'';
 case 'phone':return p.phone.trim()?'tel:'+p.phone.trim().replace(/[\s()-]/g,''):'';
 case 'email':return p.email.trim()?'mailto:'+p.email.trim()+'?subject='+encodeURIComponent(p.subject)+'&body='+encodeURIComponent(p.message):'';
 case 'maps':return p.place.trim()?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.place.trim()):'';
 case 'text':return p.text;
 default:return '';
 }
}
function syncTyped(){isDefault=false;field.value=encodeTyped(currentType,typedValues());render()}
function selectType(next,doRender=true){
 if(currentType==='link')typeMemory.link=field.value;else typeMemory[currentType]=typedValues();
 currentType=next;$('qr-type').value=next;$('entry').hidden=next!=='link';$('typed-fields').hidden=next==='link';
 const wrap=$('typed-fields');wrap.replaceChildren();
 if(next==='link'){field.value=typeMemory.link??fallbackURL;if(doRender)render();return}
 for(const [name,label,type,def] of typedDefs[next]){
  const row=document.createElement('label');row.className='typed-field';const title=document.createElement('span');title.dataset.translation=label;title.textContent=tr(label);row.append(title);
  const el=document.createElement(type==='textarea'?'textarea':type==='select'?'select':'input');el.name=name;el.autocomplete='off';if(type==='select'){for(const opt of ['WPA','WEP','nopass'])el.add(new Option(opt==='nopass'?tr('ไม่มีรหัสผ่าน'):opt,opt))}else if(type==='textarea')el.rows=3;else el.type=type;
  el.value=typeMemory[next]?.[name]??def;el.addEventListener('input',syncTyped);row.append(el);wrap.append(row);
 }
 if(doRender)syncTyped();
}
$('qr-type').onchange=e=>selectType(e.target.value);
function translateFeatureFields(){
 document.querySelectorAll('[data-translation]').forEach(el=>el.textContent=tr(el.dataset.translation));if(currentType==='wifi'){const opt=$('typed-fields').querySelector('option[value=nopass]');if(opt)opt.textContent=tr('ไม่มีรหัสผ่าน')}
 if(activeTemplate!=='none')$('sign-caption').textContent=tr(templateCaptions[activeTemplate]);
}
const templateCaptions={menu:'สแกนเพื่อดูเมนู',wifi:'สแกนเพื่อเชื่อมต่อ Wi-Fi',contact:'สแกนเพื่อติดต่อเรา'};
function setTemplate(t){
 activeTemplate=['none','menu','wifi','contact'].includes(t)?t:'none';
 const sign=$('sign-preview');sign.dataset.template=activeTemplate;
 $('sign-title').hidden=$('sign-caption').hidden=$('sign-name-row').hidden=activeTemplate==='none';
 $('sign-title').textContent=$('sign-name').value||'MALI CAFÉ';$('sign-caption').textContent=tr(templateCaptions[activeTemplate]||'');
 for(const b of $('templates').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.template===activeTemplate));
 if(activeTemplate!=='none'&&state.format==='SVG')state.format='PNG';render();
}
$('templates').onclick=e=>{const b=e.target.closest('[data-template]');if(b)setTemplate(b.dataset.template)};
$('sign-name').oninput=()=>{$('sign-title').textContent=$('sign-name').value||'MALI CAFÉ';resetValidation();if(svg)$('validate').disabled=false};
function outputCanvas(){
 const raw=$('qr');if(activeTemplate==='none')return raw;
 const w=raw.width,c=document.createElement('canvas');c.width=w;c.height=Math.round(w*1.2);const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.fillStyle='#153728';cx.textAlign='center';cx.font='600 '+Math.round(w*.057)+'px Interface, sans-serif';cx.fillText($('sign-name').value||'MALI CAFÉ',w/2,w*.12,w*.9);cx.drawImage(raw,w*.075,w*.18,w*.85,w*.85);cx.font='500 '+Math.round(w*.037)+'px Interface, sans-serif';cx.fillText(tr(templateCaptions[activeTemplate]),w/2,w*1.125,w*.9);return c;
}
function resetValidation(){$('validate').disabled=true;$('validation-result').hidden=true}
function paintFeaturePreview(){$('validate').disabled=false;if(activeTemplate!=='none'&&state.format==='PNG')$('spec').textContent='PNG · '+state.sizes+' × '+Math.round(state.sizes*1.2)+' px'}
async function decodeQR(source){
 if('BarcodeDetector' in window){try{const rows=await new BarcodeDetector({formats:['qr_code']}).detect(source);if(rows.length)return rows[0].rawValue}catch{}}
 if(typeof jsQR!=='function')throw Error('unsupported');
 const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height,scale=Math.min(1,2000/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));const cx=c.getContext('2d',{willReadFrequently:true});cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(source,0,0,c.width,c.height);const hit=jsQR(cx.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'attemptBoth'});if(!hit)throw Error('notfound');return hit.data;
}
$('validate').onclick=async()=>{if(!svg)return;const id=serial,title=$('sign-name').value,box=$('validation-result');box.hidden=false;box.textContent=tr('กำลังตรวจสอบ QR…');try{const val=await decodeQR(outputCanvas());if(id!==serial||title!==$('sign-name').value)return;box.textContent=tr(val===value()?'อ่านข้อมูลได้ตรงกับต้นฉบับ':'ข้อมูลที่อ่านได้ไม่ตรงกัน')}catch{if(id===serial)box.textContent=tr('ยังไม่สามารถอ่าน QR ได้ ลองปรับสีหรือโลโก้')}};
function mode(next){
 const reading=next==='read';
 if(reading&&!$('advanced').hidden)panel(false);
 document.body.classList.toggle('reading',reading);$('create-content').hidden=reading;$('reader-panel').hidden=!reading;
 $('new-year-note').style.display=reading?'none':'';
 $('create-tab').setAttribute('aria-selected',String(!reading));$('read-tab').setAttribute('aria-selected',String(reading));
 $('sample-scan').disabled=!svg;window.scrollTo({top:0,behavior:'auto'});
}
$('create-tab').onclick=()=>mode('create');$('read-tab').onclick=()=>mode('read');
$('home-link').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();if(document.body.classList.contains('reading')||!$('advanced').hidden){mode('create');if(!$('advanced').hidden)panel(false)}else{location.reload()}});
function readerStatus(message,result,image){
 const box=$('reader-result');box.replaceChildren();if(image)box.append(image);
 const p=document.createElement('p');p.textContent=tr(message);box.append(p);if(result!==undefined){const pre=document.createElement('pre');pre.textContent=result;box.append(pre);const copy=document.createElement('button');copy.className='link';copy.textContent=tr('คัดลอกข้อมูล');copy.onclick=async()=>{try{await navigator.clipboard.writeText(result);toast(tr('คัดลอกข้อมูลแล้ว'))}catch{toast(tr('เลือกข้อความเพื่อคัดลอกเอง'))}};box.append(copy)}
}
async function scanFile(file){
 if(!file?.type.startsWith('image/'))return;
 const id=++scanVersion;if(readerURL)URL.revokeObjectURL(readerURL);readerURL=URL.createObjectURL(file);const img=new Image();img.alt='QR Code';img.src=readerURL;readerStatus('กำลังตรวจสอบ QR…',undefined,img);
 try{await img.decode();const result=await decodeQR(img);if(id===scanVersion)readerStatus('ข้อมูลที่อ่านได้',result,img)}catch{if(id===scanVersion)readerStatus('ยังไม่สามารถอ่าน QR ได้ ลองใช้รูปที่คมชัด',undefined,img)}
}
$('choose-scan').onclick=()=>$('scan-file').click();
$('scan-file').onchange=e=>{scanFile(e.target.files[0]);e.target.value=''};
$('scan-drop').ondragover=e=>e.preventDefault();$('scan-drop').ondrop=e=>{e.preventDefault();scanFile(e.dataTransfer.files[0])};
document.addEventListener('paste',e=>{if($('reader-panel').hidden)return;const file=[...e.clipboardData.items].find(i=>i.type.startsWith('image/'))?.getAsFile();if(file){e.preventDefault();scanFile(file)}});
$('sample-scan').onclick=()=>{if(svg)outputCanvas().toBlob(b=>b&&scanFile(new File([b],'QR.png',{type:'image/png'})))};
$('print-qr').onclick=()=>{if(!svg)return;const v=Math.max(20,Math.min(180,Number($('print-size').value)||60));document.documentElement.style.setProperty('--print-width',v+'mm');window.print()};
$('save-style').onclick=()=>{const {logo,...safe}=state;toast(tr(write('favorite-style',{...safe,template:activeTemplate,title:$('sign-name').value})?'บันทึกสไตล์โปรดแล้ว':'บันทึกไม่ได้'))};
$('load-style').onclick=()=>{const saved=read('favorite-style',null);if(!saved){toast(tr('ยังไม่มีสไตล์ที่บันทึก'));return}const hex=v=>/^#[0-9a-f]{6}$/i.test(v);for(const k of ['ink','paper'])if(hex(saved[k]))state[k]=saved[k];for(const k of Object.keys(options))if(options[k].includes(saved[k]))state[k]=saved[k];if(Number.isFinite(saved.scale))state.scale=Math.max(10,Math.min(19,saved.scale));$('sign-name').value=typeof saved.title==='string'?saved.title.slice(0,80):'MALI CAFÉ';setTemplate(saved.template);toast(tr('ใช้สไตล์ที่บันทึกแล้ว'))};
if(svg)paintFeaturePreview();
