// El recorte es local. Canvas descarta metadatos y comprime a WebP.
export async function decodeProfileImage(file){
 if(!file||file.size>8*1024*1024)throw new Error('Selecciona una imagen de hasta 8 MB.');
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const jpeg=bytes[0]===255&&bytes[1]===216,png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71,webp=String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
 if(!jpeg&&!png&&!webp)throw new Error('Solo se permiten fotografías JPEG, PNG o WebP.');
 let bitmap;try{bitmap=await createImageBitmap(file)}catch{throw new Error('No se pudo abrir la imagen. Prueba con otro archivo JPEG, PNG o WebP.')}
 if(bitmap.width*bitmap.height>40000000||bitmap.width<64||bitmap.height<64){bitmap.close();throw new Error('La imagen debe medir al menos 64 px y no superar 40 megapíxeles.')}
 return bitmap;
}
export function drawCrop(canvas,image,{zoom=1,x=0,y=0}={}){
 const scale=Math.max(canvas.width/image.width,canvas.height/image.height)*zoom,w=image.width*scale,h=image.height*scale;
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#FEF0D5';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,(canvas.width-w)/2+x*(w-canvas.width)/2,(canvas.height-h)/2+y*(h-canvas.height)/2,w,h);
}
export const cropBlob=canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('No se pudo preparar la imagen.')),'image/webp',.86));
