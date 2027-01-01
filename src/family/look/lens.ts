// What you see in the glass, and the light it throws on the paper round it. It draws the same
// files that are lying on the table, so whatever you find in it is really there. Real lenses are
// even in the middle and go wild at the rim, where the colours come apart a little.

export type Source = HTMLImageElement|HTMLVideoElement|HTMLCanvasElement
/** Something flat lying on the table. All in pixels, from the table's top left corner. */
export type Sheet = {
  mid:[x:number,y:number]; size:[w:number,h:number]; tilt:number
  /** the white that a printer leaves round a picture: left, top, right, bottom */
  edge:[number,number,number,number]
  /** the part of the file that was printed, 0 to 1 */
  crop:[number,number,number,number]
}
export type Look = {
  here:[number,number]; r:number; zoom:number
  /** out of focus, while it's moving */
  soft:number
  /** how much of its own light is on */
  lit:number
  /** how much of the paper has got there */
  paper:number; under:number
  tile:number
  /** where the table stops, on the far side. On a short screen the window's only over part of it, from `wall` on */
  far:number; wall:number
  top?:Sheet; low?:Sheet
}
/** How far past the rim its light goes, in rims. */
export const spread=2.5
const names=['cloth','low','top','mark'] as const
export type Slot = typeof names[number]
export type Lens = {put:(slot:Slot,from:Source)=>void; draw:(l:Look)=>void; end:()=>void}

const frag=`#version 300 es
precision highp float;
in vec2 a; out vec4 o;
uniform sampler2D cloth,low,top,mark;
uniform vec2 here; uniform float r0,zoom,soft,lit,tile,far,wall;
float near(vec2 p) {return p.x<wall ? 1e4 : p.y;}
uniform vec4 box[2],edge[2],crop[2]; uniform vec3 turn[2];
vec4 sheet(sampler2D t,sampler2D m,int i,vec2 p,float b) {
  vec2 d=p-box[i].xy, wh=box[i].zw, n=turn[i].xy;
  d=vec2(d.x*n.x+d.y*n.y,d.y*n.x-d.x*n.y)+wh*.5;
  vec2 u=(d-edge[i].xy)/(wh-edge[i].xy-edge[i].zw);
  vec4 k=texture(t,crop[i].xy+u*crop[i].zw,b), g=i==1 ? texture(m,u) : vec4(0);
  float on=turn[i].z;
  if(on<=0. || d.x<0. || d.y<0. || d.x>wh.x || d.y>wh.y) return vec4(0);
  bool in_=u.x>0. && u.y>0. && u.x<1. && u.y<1.;
  if(edge[i].x+edge[i].y>0.) k=vec4(mix(vec3(.9,.905,.87),k.rgb,in_ ? 1. : 0.),1);
  k.rgb=mix(k.rgb,g.rgb,in_ ? g.a : 0.);
  return vec4(k.rgb,k.a*on);
}
vec3 table(vec2 p,float b) {
  vec3 c=texture(cloth,p/tile,b).rgb*.86;
  vec4 s=sheet(low,mark,0,p,b); c=mix(c,s.rgb,s.a);
  // past the edge there's only the window
  c=mix(vec3(.05,.075,.085)+.05*smoothstep(.2,.8,fract(p.x/11.)),c,smoothstep(far-1.5,far+1.5,near(p)));
  s=sheet(top,mark,1,p,b); return mix(c,s.rgb,s.a);
}
void main() {
  vec2 q=vec2(a.x,-a.y)*${spread.toFixed(1)}; float r=length(q); vec2 n=r>0. ? q/r : vec2(0);
  // the little lamp sits where the handle joins, low on the right
  float to=dot(n,vec2(.7071));
  if(r<1.) {
    float rim=smoothstep(.72,1.,r), s=r/zoom*(1.-.1*r*r);
    s+=rim*rim*(.93-s);
    float split=.004+.055*rim, b=soft*2.6;
    vec3 c=vec3(table(here+n*s*(1.-split)*r0,b).r,table(here+n*s*r0,b).g,table(here+n*s*(1.+split)*r0,b).b);
    c=(c-.5)*1.06+.52;
    c*=(1.06-.42*smoothstep(.3,1.,r)+.16*to*r)*mix(.05,1.,lit)*vec3(.99,1.,.965);
    // the bulb, in the bevel, and the window across from it
    float bevel=smoothstep(.8,.86,r)*smoothstep(.97,.9,r);
    c+=vec3(1.,.8,.52)*bevel*(.42*smoothstep(.72,1.,dot(n,normalize(vec2(-.35,-1.))))+.14*smoothstep(.86,1.,dot(n,normalize(vec2(-1.,.15)))));
    c+=vec3(.86,1.,.92)*lit*(.5*bevel*smoothstep(.86,1.,to)+.16*smoothstep(.55,1.,to*r));
    vec2 h=(q-vec2(-.36,-.52)-here*vec2(-.00016,-.00022))*mat2(.86,.5,-.5,.86);
    c+=vec3(1.,.88,.68)*.09*smoothstep(.17,.05,length(h*vec2(.5,1.5)));
    c*=1.-.5*smoothstep(.94,1.,r);
    o=vec4(c,1);
    return;
  }
  float d=max(0.,length(q-vec2(-.2,-.2))-.94), k=.86*exp(-d*2.1)*smoothstep(${spread.toFixed(1)},1.35,r)*smoothstep(far-1.,far+1.,near(here+q*r0));
  // a bright line on the far side, where a lens gathers what it's been given
  float line=exp(-pow((length(q-vec2(-.1))-1.17)/.05,2.))*smoothstep(.35,1.,-to);
  vec3 c=table(here+q*r0,0.)*vec3(.95,1.,.94)*(.62+.38*exp(-d*3.))+line*vec3(.3,.31,.25);
  o=vec4(c,1)*min(1.,k+line*.22*step(far,near(here+q*r0)))*lit;
}`

/** No WebGL here, or not the kind this needs: undefined, and a plainer glass gets drawn. */
export function makeLens(canvas:HTMLCanvasElement):Lens|undefined {
  const g=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'})
  if(!g) return
  const p=g.createProgram()!
  for(const [kind,text] of [[g.VERTEX_SHADER,'#version 300 es\nin vec2 p;out vec2 a;void main(){a=p;gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,frag]] as const) {
    const s=g.createShader(kind)!
    g.shaderSource(s,text);g.compileShader(s);g.attachShader(p,s)
  }
  g.linkProgram(p)
  if(!g.getProgramParameter(p,g.LINK_STATUS)) {if(import.meta.env.DEV) console.warn(g.getProgramInfoLog(p),...(g.getAttachedShaders(p) ?? []).map(s=>g.getShaderInfoLog(s)));return}
  g.useProgram(p)
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW)
  const at=g.getAttribLocation(p,'p')
  g.enableVertexAttribArray(at);g.vertexAttribPointer(at,2,g.FLOAT,false,0,0)
  const u=(name:string)=>g.getUniformLocation(p,name), spots=Object.fromEntries(['here','r0','zoom','soft','lit','tile','far','wall'].map(n=>[n,u(n)]))
  const sheets=[0,1].map(i=>[u(`box[${i}]`),u(`edge[${i}]`),u(`crop[${i}]`),u(`turn[${i}]`)])
  const held=names.map((n,i)=>{
    const t=g.createTexture()
    g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
    g.uniform1i(u(n),i)
    return t
  })
  return {
    put(slot,from) {
      const i=names.indexOf(slot), tiled=slot==='cloth' ? g.REPEAT : g.CLAMP_TO_EDGE, fine=slot!=='mark'
      g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,held[i])
      try {g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,from)} catch {return}
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,tiled);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,tiled)
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fine ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR)
      if(fine) g.generateMipmap(g.TEXTURE_2D)
    },
    draw(l) {
      g.viewport(0,0,canvas.width,canvas.height)
      g.uniform2f(spots.here,...l.here)
      for(const [n,v] of [['r0',l.r],['zoom',l.zoom],['soft',l.soft],['lit',l.lit],['tile',l.tile],['far',l.far],['wall',l.wall]] as const) g.uniform1f(spots[n],v)
      ;[l.low,l.top].forEach((s,i)=>{
        const [box,edge,crop,turn]=sheets[i], on=i ? l.paper : l.under
        if(!s) {g.uniform3f(turn,1,0,0);return}
        g.uniform4f(box,...s.mid,...s.size);g.uniform4f(edge,...s.edge);g.uniform4f(crop,...s.crop)
        g.uniform3f(turn,Math.cos(s.tilt),Math.sin(s.tilt),on)
      })
      g.drawArrays(g.TRIANGLES,0,3)
    },
    // Only so many of these can be open at once. Not if the canvas is still in use, which it is when React runs everything twice.
    end() {setTimeout(()=>{if(!canvas.isConnected) g.getExtension('WEBGL_lose_context')?.loseContext()})},
  }
}
