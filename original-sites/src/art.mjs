// Adapt the shop axonometric from the homepage. Switch on the appropriate
// architectural elements, keeping the same projection, scale and palette.
import fs from 'node:fs'
const root=new URL('../public/visuels/',import.meta.url)
const read=name=>fs.readFileSync(new URL(name+'.svg',root),'utf8')
const write=(name,svg)=>fs.writeFileSync(new URL(name+'.svg',root),svg)
const sign=read('enseigne'), awning=read('store'), front=read('devanture')
const overhead=awning.slice(awning.indexOf('<g transform="translate(13 15)"'),awning.indexOf('</g></g><path d="M-2 0')+4)
  .replace('translate(13 15)','translate(13 32)')
// Use the original sign and shop window groups. The raised beam makes the
// fascia sign visible above the projecting awning.
for (const [file,paint,canopy] of [['enseigne-store',false,true],['enseigne-devanture',true,false],['enseigne-store-devanture',true,true]]){
  let drawing=sign
  if(paint) drawing=front.slice(0,front.indexOf('<rect x="7" y="8"'))+sign.slice(sign.indexOf('<g transform="translate(10 9)"'))
  if(canopy) drawing=drawing.replace('</g><path d="M-2 0',overhead+'</g><path d="M-2 0')
  write(file,drawing)
}
// The three diagrammatic views share the same 3-bay storefront, ink weights,
// construction lines and dimension ticks as the shop illustrations.
const blue='#3670ff', ink='#171d2c', glass='#f2f6ff'
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="236" viewBox="0 0 360 236">
<defs><pattern id="cut" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#64728e" stroke-width="1"/></pattern></defs>
<g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">${body}</g></svg>`
const path=(d,c=ink,w=1.5,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`
const box=(x,y,w,h,fill='#fff',stroke=ink,sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const dim=(x,y,n,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${path(`M0 -7V12M${n} -7V12M-6 0H${n+6}M-4 4l8 -8M${n-4} 4l8 -8`,blue,1.3)}</g>`
const g=(x,y,scale,body)=>`<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`
const storefront=(after,shading=false)=>{
 const trim=shading?blue:'#fff'
 const window=(x,w,door)=>box(x,37,w,door?95:90,trim)+box(x+4,41,w-8,door?72:62,glass)+path(`M${x+4} 57h${w-8}`)+box(x+5,door?117:107,w-10,door?10:15,trim,ink,1.1)+path(`M${x+11} 88l17 -17m-11 20 9-9`,'#8797b0',1.25)+(door?path(`M${x+w-9} 77v14`,ink,3):path(`M${x+w/2} 41v16`))
 return box(0,0,210,132)+box(-3,-2,216,6)+box(4,7,202,26,after?blue:'#fff')+(after?box(7,10,196,20,'none','white',.85)+'<text x="105" y="25" font-family="Arial,sans-serif" text-anchor="middle" fill="#fff" stroke="none" font-size="13" letter-spacing="3.2" font-weight="bold">ENSEIGNE</text>':'')+box(0,127,210,6,'url(#cut)')+window(10,67,false)+window(83,44,true)+window(133,67,false)+path('M-16 133H226M-9 137H219',ink,1.2)
}
write('plan-facade',svg(g(70,58,1.05,storefront(true))+dim(70,36,221)+dim(311,56,142,90)+dim(70,215,81)+dim(151,215,58)+dim(209,215,82)+path('M70 46v13M291 46v13M300 56h-11M300 198h-12','#869dcd',.9)))
const wall=(x,w)=>box(x,55,w,60,'url(#cut)')+box(x,115,w,9,blue)
const pane=x=>box(x,110,66,8,glass)+path(`M${x} 114h66m-36 -4v8h6v-8`,blue)
write('vue-en-plan',svg(
  path('M60 55h240M60 164h240','#a2aec6',1.2)+wall(58,14)+wall(288,14)+pane(72)+pane(222)+
  box(138,106,14,18,'url(#cut)')+box(208,106,14,18,'url(#cut)')+
  path('M152 116V60h4v56Z',ink,1.6,blue)+path('M156 60Q207 62 208 116',blue,1.55)+
  path('M39 124h282M61 132H299',ink,1)+
  '<path d="M54 174H306M41 145H319" stroke-dasharray="6 6" stroke="#92a5c3" stroke-width="1.2"/>'+
  path('M72 121v23h66v-23M222 121v23h66v-23',blue,1.5,glass)+
  path('M75 127h60v14H75ZM225 127h60v14H225Z',blue,1)+
  dim(58,35,244)+dim(321,55,69,90)+dim(58,191,94)+dim(152,191,56)+dim(208,191,94)+dim(58,214,244)
))
const canopy=Array.from({length:12},(_,i)=>path(`M${9+i*16} 36h16l4 24h-16Z`,ink,1.1,i%2?'#fff':blue)).join('')
const framed=(active)=>{
 const x=active?190:10
 return box(x,44,160,148,'#fff')+box(x+6,50,148,136,glass,'#b1bed4',1)+
 g(x+16,77,.61,storefront(active,active)+(active?canopy:''))+
 path(`M${x+7} 69h146M${x+6} 165h148M${x+30} 166l-11 19M${x+81} 166v19M${x+128} 166l11 19`,'#9babc5',1)
}
write('photomontage',svg(framed(false)+framed(true)+path('M180 31v174',blue,2)+
 '<circle cx="180" cy="117" r="13" fill="#f9d601" stroke="none"/>'+path('M176 113l-4 4 4 4m8-8 4 4-4 4',ink,1.8)))
