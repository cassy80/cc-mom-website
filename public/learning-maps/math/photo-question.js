export function setupPhotoQuestion(){
 const $=s=>document.querySelector(s), status=$('#photo-status'), preview=$('#photo-preview'), box=$('#photo-preview-box'), recognize=$('#photo-recognize'), text=$('#question-text');
 let image=null, pending=null, generation=0;
 const setStatus=message=>{status.textContent=message;};
 function clear(){generation++;pending?.abort();pending=null;text.disabled=false;image=null;preview.removeAttribute('src');box.hidden=true;recognize.disabled=false;for(const id of ['camera','album'])$('#photo-'+id+'-input').value='';setStatus('');}
 async function select(file){
  clear();if(!file)return;const version=generation;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setStatus('请使用 JPG、PNG 或 WebP 图片；可以先将照片截屏再上传。');return;}
  if(file.size>10*1024*1024){setStatus('图片超过 10 MB，请裁剪到一道题后重试。');return;}
  setStatus('正在准备图片…');const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();if(version!==generation)return;
   if(img.width*img.height>40000000)throw new Error('图片尺寸过大，请裁剪后重试。');
   const scale=Math.min(1,1800/Math.max(img.width,img.height)), canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);image=canvas.toDataURL('image/jpeg',.88);
   if(image.length>4*1024*1024)throw new Error('图片内容过多，请裁剪后重试。');
   preview.src=image;box.hidden=false;setStatus('确认图片清晰后，点击“开始识别”。');
  }catch(e){image=null;setStatus(e.message?.startsWith('图片')?e.message:'图片无法读取，请换一张清晰截图。');}finally{URL.revokeObjectURL(url);}
 }
 for(const id of ['camera','album']){const input=$('#photo-'+id+'-input');$('#photo-'+id).onclick=()=>input.click();input.onchange=()=>select(input.files[0]);}
 $('#photo-remove').onclick=clear;
 $('#question-dialog').addEventListener('close',clear);
 recognize.onclick=async()=>{if(!image||pending)return;const version=generation, controller=new AbortController();pending=controller;recognize.disabled=true;const original=text.value;text.disabled=true;setStatus('正在识别，请稍候…');const timeout=setTimeout(()=>controller.abort(),65000);
  try{const response=await fetch('/api/map-ocr',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image}),signal:controller.signal});const result=await response.json().catch(()=>({message:'识别服务暂时不可用，请稍后重试。'}));if(version!==generation)return;if(!response.ok)throw new Error(result.message||'识别服务暂时不可用，请稍后再试。');if(!result.text?.trim())throw new Error('没有识别到清晰题目，请重新拍照。');text.value=result.text;$('#question-results').replaceChildren();setStatus('识别完成。请核对下方文字，修改后点击“找相关知识”。');text.disabled=false;text.focus();
  }catch(e){if(version===generation){text.value=original;setStatus(e.name==='AbortError'?'识别超时，请重试或直接输入题目。':e.message);}}
  finally{clearTimeout(timeout);if(version===generation){text.disabled=false;pending=null;recognize.disabled=false;}}
 };
}
