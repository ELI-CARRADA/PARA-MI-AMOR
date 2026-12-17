const api='https://api.github.com/repos/ELI-CARRADA/PARA-MI-AMOR/contents/fotos.bin'
const random=n=>crypto.getRandomValues(new Uint8Array(n))
async function galleryKey(base,salt){
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function unpack(base,bytes){
 const key=await galleryKey(base,bytes.slice(0,16))
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28))
 const photos=JSON.parse(new TextDecoder().decode(plain))
 if(!Array.isArray(photos)||!photos.length||!photos.every(p=>typeof p==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(p)))throw Error('Galería inválida')
 return photos
}
async function pack(base,photos){
 const salt=random(16),iv=random(12)
 const key=await galleryKey(base,salt)
 const plain=new TextEncoder().encode(JSON.stringify(photos))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain)
 const bytes=new Uint8Array(28+cipher.byteLength)
 bytes.set(salt);bytes.set(iv,16);bytes.set(new Uint8Array(cipher),28)
 return bytes
}
