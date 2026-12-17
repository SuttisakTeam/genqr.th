'use strict';
const params=new URLSearchParams(location.search);
function stored(key){try{return localStorage.getItem(key)}catch{return null}}
const langKey='GEN_QR_TH_LANG_PREF';
let language=[params.get('lang'),stored(langKey)].find(v=>['th','en'].includes(v))||(/^th/i.test(navigator.language)?'th':'en');
const messages={
 'สร้าง':'Create','วางลิงก์หรือพิมพ์ข้อความ แล้วดาวน์โหลดได้ทันที':'Paste a link or type text to get your QR code.',
 'ประวัติ':'History','สลับธีม':'Change theme','ลิงก์หรือข้อความ':'Link or text','วางลิงก์หรือพิมพ์ข้อความ':'Paste a link or enter text',
 'วาง':'Paste','ล้างข้อความ':'Clear','ตัวอย่าง QR Code':'QR preview','ขยาย QR Code':'Expand QR code','ดาวน์โหลด':'Download',
 'คัดลอก':'Copy','คัดลอกรูป QR':'Copy image','ตัวเลือกขั้นสูง':'Advanced options','คืนค่าเริ่มต้น':'Reset',
 'สีและรูปทรง':'Colors and shape','สี QR':'QR color','สีพื้นหลัง':'Background','รูปทรง':'Shape','เหลี่ยม':'Square','มุมมน':'Rounded','วงกลม':'Dots',
 'โลโก้':'Logo','เลือกรูปภาพ':'Choose image','เปลี่ยนโลโก้':'Replace logo','ลบโลโก้':'Remove logo','ขนาดโลโก้':'Logo size',
 'PNG, JPG, SVG หรือ WebP · ใช้ระดับ H อัตโนมัติเมื่อมีโลโก้':'PNG, JPG, SVG or WebP · Level H is applied with a logo.',
 'ไฟล์และความละเอียด':'File and resolution','ชนิดไฟล์':'File type','ขนาด PNG เป็นพิกเซล':'PNG size in pixels','ชื่อไฟล์':'Filename',
 'ระดับการกู้คืนข้อมูล':'Error correction','ระดับการแก้ไขข้อผิดพลาด':'Correction level','สร้างหลายรายการ':'Batch generation',
 'หนึ่งลิงก์ต่อบรรทัด สูงสุด 200 รายการ':'One entry per line, up to 200 entries','รายการลิงก์หรือข้อความ':'Links or text',
 'ดาวน์โหลด ZIP':'Download ZIP','เสร็จสิ้น':'Done','ปิด':'Close','แชร์ QR':'Share QR','ประมวลผลบนอุปกรณ์ของคุณ':'Processed on your device',
 'วิธีใช้':'Help','วิธีใช้ Gen QR TH':'Using Gen QR TH','ประวัติ QR':'QR history','จำลิงก์และข้อความในเครื่องนี้':'Remember downloads on this device',
 'บันทึก QR นี้':'Save this QR','ส่งออก JSON':'Export JSON','ล้างประวัติ':'Clear history','ยังไม่มีรายการที่บันทึก':'Nothing saved yet',
 'ลบรายการ':'Delete entry','ล้างประวัติทั้งหมดในเครื่องนี้?':'Clear all history on this device?','บันทึกไม่ได้':'Unable to save',
 'SVG  ·  เวกเตอร์':'SVG  ·  Vector','ใช้ระดับ H อัตโนมัติเมื่อมีโลโก้':'Level H is applied with a logo.',
 'ข้อมูลสำรองน้อย เหมาะกับภาพที่ไม่มีโลโก้':'Low redundancy, suitable without logos.','ข้อมูลสำรองปานกลาง สำหรับงานทั่วไป':'Medium redundancy for everyday use.',
 'ข้อมูลสำรองมากขึ้น สำหรับงานที่อาจเกิดรอย':'Extra redundancy for expected wear.','ข้อมูลสำรองสูงสุด เหมาะกับ QR ที่มีโลโก้':'Highest redundancy, suitable for logos.',
 'แนะนำให้ใช้สี QR เข้มกว่าพื้นหลังเพื่อให้สแกนง่ายขึ้น':'Choose a darker QR color on a lighter background.',
 'ลองสแกนเพื่อตรวจสอบก่อนนำไปพิมพ์':'Test the code before printing.','สร้าง QR ไม่สำเร็จ':'Unable to generate QR',
 'ลองลดความยาวของข้อความหรือเปลี่ยนการตั้งค่า':'Try shorter text or different settings.','ดาวน์โหลดไม่สำเร็จ โปรดลองอีกครั้ง':'Download failed. Try again.',
 'คัดลอกรูป QR แล้ว':'Image copied','คัดลอกไม่ได้ กรุณาดาวน์โหลดรูปแทน':'Unable to copy. Try downloading the image.',
 'ไม่มีข้อความในคลิปบอร์ด':'No text in clipboard','แตะค้างหรือกด Ctrl / ⌘ + V เพื่อวาง':'Press and hold or use Ctrl / ⌘ + V to paste',
 'เลือกรูป PNG, JPG, SVG หรือ WebP ขนาดไม่เกิน 10 MB':'Choose a PNG, JPG, SVG or WebP under 10 MB','คืนค่าเริ่มต้นแล้ว':'Settings reset',
 'กรอก 1 ถึง 200 รายการ':'Enter 1–200 items','กำลังสร้าง ':'Creating ','กำลังรวมไฟล์':'Building ZIP','สร้างแล้ว ':'Created ',' รายการ':' items',
 'โปรดตรวจสอบรายการที่ ':'Check entry ','รวมไฟล์ไม่สำเร็จ กรุณาลดจำนวนรายการ':'Unable to build ZIP. Try fewer items.'
};
function tr(value){return language==='en'&&Object.hasOwn(messages,value)?messages[value]:value}
const labels=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
 const node=walker.currentNode,original=node.data,key=original.trim();
 if(Object.hasOwn(messages,key))labels.push(()=>node.data=original.replace(key,tr(key)));
}
for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')){
 for(const attr of ['title','aria-label','placeholder']){
  const original=el.getAttribute(attr);
  if(original&&el.id!=='lang')labels.push(()=>el.setAttribute(attr,tr(original)));
 }
}
const originalTitle=document.title;
function updateLanguage(){
 document.documentElement.lang=language;
 document.title=language==='th'?originalTitle:'Gen QR TH — Free QR Code Generator';
 const btn=document.getElementById('lang');
 btn.textContent=language==='th'?'EN':'TH';
 btn.setAttribute('aria-label',language==='th'?'Switch to English':'เปลี่ยนเป็นภาษาไทย');
 labels.forEach(fn=>fn());
}
updateLanguage();
