// Two small edits to our own paper pictures, made here so they always match.
//   node scripts/light-pictures.mjs            writes the daylight and dawn wallpapers
//   node scripts/light-pictures.mjs <clean breakfast.webp>   also toasts the pandesal in it (never run it on a toasted one)
import sharp from 'sharp'

const wallpaper='craft/dead-air/paper/paper-pandesal.webp'
const {width:w,height:h}=await sharp(wallpaper).metadata()
/** Light through the window only. The frame, the sill and the bread stay as they are. */
async function light(to,stops) {
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="s" x2="0" y2="1">${stops.map(([at,color])=>`<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient></defs>
    <rect x="${w*.094}" width="${w*.906}" height="${h*.776}" fill="url(#s)"/></svg>`
  await sharp(wallpaper).composite([{input:Buffer.from(svg),blend:'screen'}]).webp({quality:82}).toFile(to)
}
await light('craft/dead-air/paper/paper-pandesal-day.webp',[[0,'#6fb3c4'],[.6,'#a3cbcd'],[.86,'#b9b79a'],[1,'#6f6c55']])
await light('craft/dead-air/paper/paper-pandesal-dawn.webp',[[0,'#3f6f8c'],[.55,'#c98a6a'],[.84,'#d59a62'],[1,'#6b4526']])

const breakfast=process.argv[2]
if(breakfast) {
  const m=await sharp(breakfast).metadata(), k=m.width/900
  const roll=(cx,cy,rx,ry,turn)=>`<ellipse cx="${cx*k}" cy="${cy*k}" rx="${rx*k}" ry="${ry*k}" transform="rotate(${turn} ${cx*k} ${cy*k})" fill="url(#b)" filter="url(#f)"/>`
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}"><defs>
    <radialGradient id="b" cy=".4" r=".6"><stop offset="0" stop-color="#2a1a12" stop-opacity=".95"/><stop offset=".45" stop-color="#3a2114" stop-opacity=".88"/><stop offset=".75" stop-color="#6b3a18" stop-opacity=".6"/><stop offset="1" stop-color="#8a4c1c" stop-opacity="0"/></radialGradient>
    <filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${.16/k}" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${7*k}"/></filter></defs>
    ${roll(444,803,38,17,2)}${roll(541,793,50,25,16)}${roll(512,838,54,23,5)}</svg>`
  await sharp(breakfast).composite([{input:Buffer.from(svg),blend:'multiply'}]).webp({quality:86}).toFile('craft/dead-air/paper/paper-morning.webp')
}
