(function(){
'use strict';
const $=id=>document.getElementById(id);
const stage=$('ve-stage'),file=$('pe-file'),save=$('ve-save'),label=$('ve-page-label');
if(!stage||!file)return;
let sourceBytes=null,pdfDoc=null,pdfJsDoc=null,pageIndex=0,mode='select',edits=[],rotations=[],drag=null,loadedImage=null;
const color=()=> $('ve-color').value||'#202020';
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const hex=h=>h;
function setMode(m){mode=m;document.querySelectorAll('#ve-toolbar [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));if(m==='image')$('ve-image-file').click();}
document.querySelectorAll('#ve-toolbar [data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('ve-image-file').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(!/^image\/(png|jpeg)$/.test(f.type)){alert('Please choose a PNG or JPG image.');return;}const reader=new FileReader();reader.onload=()=>{loadedImage={data:reader.result,type:f.type};setMode('image');};reader.readAsDataURL(f);});
function currentEdits(){return edits[pageIndex]||(edits[pageIndex]=[]);}
function syncControls(){
const canEdit=!!pdfDoc;
document.querySelectorAll('#ve-toolbar [data-mode]').forEach(b=>b.disabled=!canEdit);
['ve-text','ve-size','ve-color','ve-rotate'].forEach(id=>{const el=$(id);if(el)el.disabled=!canEdit;});
$('ve-undo').disabled=!canEdit||!currentEdits().length;
$('ve-clear').disabled=!canEdit||!currentEdits().length;
save.disabled=!canEdit;
}
function pdfPoint(x,y){const p=viewport.convertToPdfPoint(x,y);return {x:p[0],y:p[1]};}
let viewport=null,baseCanvas=null,overlay=null,ctx=null,scale=1.35;
async function openPdf(f){try{
if(!window.pdfjsLib||!window.PDFLib)throw Error('PDF tools are still loading. Refresh the page and try again.');
if(f.size>60*1024*1024)throw Error('PDF must be 60 MB or smaller.');
if(f.type&&f.type!=='application/pdf'&&!/\.pdf$/i.test(f.name))throw Error('Please choose a PDF file.');
stage.textContent='Opening PDF…';pdfDoc=null;pdfJsDoc=null;syncControls();sourceBytes=await f.arrayBuffer();
if(!sourceBytes.byteLength)throw Error('The selected file is empty.');
pdfJsDoc=await pdfjsLib.getDocument({data:sourceBytes.slice(0)}).promise;
if(pdfJsDoc.numPages>100)throw Error('Maximum 100 pages in the visual editor.');
try{pdfDoc=await PDFLib.PDFDocument.load(sourceBytes.slice(0),{ignoreEncryption:true,updateMetadata:false});}
catch(parseError){pdfDoc=null;}
pageIndex=0;edits=Array.from({length:pdfJsDoc.numPages},()=>[]);rotations=Array.from({length:pdfJsDoc.numPages},()=>0);await renderPage();syncControls();
}catch(e){pdfDoc=null;pdfJsDoc=null;syncControls();stage.textContent='Could not open PDF: '+(e.message||e);label.textContent='PDF not loaded';}}
file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(f)openPdf(f);});
async function renderPage(){if(!pdfJsDoc)return;stage.textContent='Rendering page…';const page=await pdfJsDoc.getPage(pageIndex+1);viewport=page.getViewport({scale,rotation:rotations[pageIndex]});
const wrap=document.createElement('div');wrap.className='ve-page-wrap';wrap.style.width=viewport.width+'px';wrap.style.maxWidth='100%';
baseCanvas=document.createElement('canvas');baseCanvas.width=Math.ceil(viewport.width);baseCanvas.height=Math.ceil(viewport.height);baseCanvas.style.width=viewport.width+'px';baseCanvas.style.maxWidth='100%';
await page.render({canvasContext:baseCanvas.getContext('2d'),viewport}).promise;
overlay=document.createElement('canvas');overlay.id='ve-overlay';overlay.width=baseCanvas.width;overlay.height=baseCanvas.height;overlay.style.width=viewport.width+'px';overlay.style.maxWidth='100%';ctx=overlay.getContext('2d');wrap.append(baseCanvas,overlay);stage.replaceChildren(wrap);
if(!pdfDoc){const note=document.createElement('p');note.className='notice';note.style.lineHeight='1.4';note.textContent='This PDF can be previewed, but the editor cannot safely rewrite this file format. Download/editing is unavailable for this file.';stage.appendChild(note);}
drawOverlay();syncControls();label.textContent='Page '+(pageIndex+1)+' of '+pdfJsDoc.numPages; $('ve-prev').disabled=pageIndex===0;$('ve-next').disabled=pageIndex===pdfJsDoc.numPages-1;
}
function drawOverlay(){if(!ctx||!viewport)return;ctx.clearRect(0,0,overlay.width,overlay.height);for(const it of currentEdits()){
const a=viewport.convertToViewportPoint(it.x,it.y);
if(it.type==='text'||it.type==='signature'){ctx.fillStyle=it.color;ctx.font=(it.type==='signature'?'italic ':'')+Math.max(8,it.size*scale)+'px Arial';ctx.fillText(it.text,a[0],a[1]);}
else if(it.type==='rect'){const b=viewport.convertToViewportPoint(it.x2,it.y2),x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(b[0]-a[0]),h=Math.abs(b[1]-a[1]);ctx.fillStyle=it.kind==='whiteout'?'#fff':'rgba(255,230,0,.38)';ctx.fillRect(x,y,w,h);if(it.kind==='highlight'){ctx.strokeStyle='rgba(200,160,0,.7)';ctx.strokeRect(x,y,w,h);}}
else if(it.type==='path'){ctx.strokeStyle=it.color;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();it.points.forEach((p,i)=>{const q=viewport.convertToViewportPoint(p.x,p.y);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.stroke();}
else if(it.type==='image'&&it.preview){const im=new Image();im.onload=()=>{const b=viewport.convertToViewportPoint(it.x+it.w,it.y+it.h);ctx.drawImage(im,a[0],b[1],b[0]-a[0],a[1]-b[1]);};im.src=it.preview;}
}}
function pointer(e){const r=overlay.getBoundingClientRect();return {x:(e.clientX-r.left)*(overlay.width/r.width),y:(e.clientY-r.top)*(overlay.height/r.height)};}
stage.addEventListener('pointerdown',e=>{if(e.target!==overlay)return;if(!viewport||mode==='select')return;const p=pointer(e),q=pdfPoint(p.x,p.y);if(mode==='text'||mode==='signature'){let t=$('ve-text').value.trim();if(mode==='signature'&&!t)t=prompt('Type your signature:')||'';if(mode==='text'&&!t)t=prompt('Enter text to add:')||'';if(t){currentEdits().push({type:mode,text:t,x:q.x,y:q.y,color:color(),size:Math.max(6,Math.min(96,Number($('ve-size').value)||18))});drawOverlay();syncControls();}return;}
if(mode==='image'){if(!loadedImage){$('ve-image-file').click();return;}const im=new Image();im.onload=()=>{const w=im.naturalWidth*.35,h=im.naturalHeight*.35;currentEdits().push({type:'image',x:q.x,y:q.y,w,h,data:loadedImage.data,typeMime:loadedImage.type,preview:loadedImage.data});drawOverlay();syncControls();};im.src=loadedImage.data;return;}
if(mode==='whiteout'||mode==='highlight'){drag={start:p,end:p,kind:mode};overlay.setPointerCapture(e.pointerId);return;}
if(mode==='draw'){drag={points:[q]};overlay.setPointerCapture(e.pointerId);}
});
stage.addEventListener('pointermove',e=>{if(e.target!==overlay||!drag)return;if(!drag)return;const p=pointer(e),q=pdfPoint(p.x,p.y);if(drag.points)drag.points.push(q);else drag.end=p;drawOverlay();if(drag.kind){const x=Math.min(drag.start.x,drag.end.x),y=Math.min(drag.start.y,drag.end.y);ctx.fillStyle=drag.kind==='whiteout'?'rgba(255,255,255,.8)':'rgba(255,230,0,.4)';ctx.fillRect(x,y,Math.abs(drag.end.x-drag.start.x),Math.abs(drag.end.y-drag.start.y));}else if(drag.points){const pts=drag.points;ctx.strokeStyle=color();ctx.lineWidth=3;ctx.beginPath();pts.forEach((v,i)=>{const z=viewport.convertToViewportPoint(v.x,v.y);i?ctx.lineTo(z[0],z[1]):ctx.moveTo(z[0],z[1]);});ctx.stroke();}});
stage.addEventListener('pointerup',e=>{if(e.target!==overlay||!drag)return;if(!drag)return;if(drag.kind){const a=pdfPoint(drag.start.x,drag.start.y),b=pdfPoint(drag.end.x,drag.end.y);if(Math.abs(a.x-b.x)>2&&Math.abs(a.y-b.y)>2)currentEdits().push({type:'rect',kind:drag.kind,x:a.x,y:a.y,x2:b.x,y2:b.y});}else if(drag.points&&drag.points.length>1)currentEdits().push({type:'path',points:drag.points,color:color()});drag=null;drawOverlay();syncControls();});
$('ve-prev').addEventListener('click',async()=>{if(pageIndex>0){pageIndex--;await renderPage();}});
$('ve-next').addEventListener('click',async()=>{if(pdfJsDoc&&pageIndex<pdfJsDoc.numPages-1){pageIndex++;await renderPage();}});
$('ve-rotate').addEventListener('click',async()=>{if(!pdfJsDoc)return;rotations[pageIndex]=(rotations[pageIndex]+90)%360;await renderPage();});
$('ve-undo').addEventListener('click',()=>{currentEdits().pop();drawOverlay();syncControls();});
$('ve-clear').addEventListener('click',()=>{if(confirm('Clear all edits on this page?')){edits[pageIndex]=[];drawOverlay();syncControls();}});
async function exportPdf(){if(!pdfDoc)return;save.disabled=true;save.textContent='Preparing PDF…';try{
const pages=pdfDoc.getPages();
for(let i=0;i<pages.length;i++){const pg=pages[i],items=edits[i]||[];if(rotations[i])pg.setRotation(PDFLib.degrees((pg.getRotation().angle+rotations[i])%360));
for(const it of items){const c=rgb(it.color||'#202020');
if(it.type==='text'||it.type==='signature'){const font=await pdfDoc.embedFont(it.type==='signature'?PDFLib.StandardFonts.HelveticaOblique:PDFLib.StandardFonts.Helvetica);pg.drawText(it.text,{x:it.x,y:it.y,size:it.size,font,color:PDFLib.rgb(c.r,c.g,c.b),maxWidth:pg.getWidth()-it.x});}
else if(it.type==='rect'){const x=Math.min(it.x,it.x2),y=Math.min(it.y,it.y2),w=Math.abs(it.x2-it.x),h=Math.abs(it.y2-it.y);pg.drawRectangle({x,y,width:w,height:h,color:it.kind==='whiteout'?PDFLib.rgb(1,1,1):PDFLib.rgb(1,.92,.1),opacity:it.kind==='whiteout'?1:.35,borderWidth:0});}
else if(it.type==='path'){for(let j=1;j<it.points.length;j++){const p=it.points[j-1],q=it.points[j];pg.drawLine({start:p,end:q,thickness:2,color:PDFLib.rgb(c.r,c.g,c.b)});}}
else if(it.type==='image'){const bytes=Uint8Array.from(atob(it.data.split(',')[1]),ch=>ch.charCodeAt(0));const img=it.typeMime==='image/png'?await pdfDoc.embedPng(bytes):await pdfDoc.embedJpg(bytes);pg.drawImage(img,{x:it.x,y:it.y,width:it.w,height:it.h});}
}}
const out=await pdfDoc.save();const blob=new Blob([out],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='toolzyro-edited.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}catch(e){alert('Could not save PDF: '+(e.message||e));}finally{save.disabled=false;save.textContent='Download edited PDF';}}
save.addEventListener('click',exportPdf);
syncControls();
})();