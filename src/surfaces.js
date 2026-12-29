import * as T from 'three'

// Packed data travels with the vertices when rigid parts are merged. Coordinates
// are local to the moving part, so the grain stays on the garment as it moves.
const kinds = {
  steel: [1, 0.27, 0.8],
  chrome: [1, 0.16, 0.96],
  brass: [1, 0.29, 0.7],
  enamel: [2, 0.19, 0.4],
  glass: [3, 0.12, 0.35],
  rubber: [4, 0.82, 0],
  shell: [5, 0.47, 0],
  canvas: [5, 0.79, 0],
  knit: [6, 0.91, 0],
  leather: [7, 0.46, 0.03],
  skin: [8, 0.58, 0],
  dead: [9, 0.51, 0],
  stained: [10, 0.64, 0],
  wood: [11, 0.51, 0],
  masonry: [12, 0.86, 0],
  brick: [13, 0.78, 0],
  plastic: [14, 0.27, 0],
  paint: [15, 0.49, 0.13],
}
const swatches = new Map()
export function finish(name, color) {
  const key = name + ':' + color
  if (!swatches.has(key)) {
    const m = new T.MeshPhongMaterial({ color })
    m.userData.surface = kinds[name]
    swatches.set(key, m)
  }
  return swatches.get(key)
}
export function surfaceData(material, street) {
  return material.userData.surface || (street ? kinds.paint : kinds.canvas)
}

// A tileable height field with a coarse dirt mask, a pair of signed slopes
// and fine aggregate. No downloads or runtime texture dependencies.
function makeGrain() {
  const N = 512,
    height = new Float32Array(N * N),
    pixels = new Uint8Array(N * N * 4)
  let seed = 171
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  for (let scale = 64; scale >= 1; scale /= 2) {
    const n = N / scale,
      a = Float32Array.from({ length: n * n }, random)
    const strength = Math.pow(scale, 0.29)
    for (let y = 0; y < N; y++) {
      const v = y / scale,
        j = Math.floor(v),
        j1 = (j + 1) % n
      let b = v - j
      b = b * b * (3 - 2 * b)
      for (let x = 0; x < N; x++) {
        const u = x / scale,
          i = Math.floor(u),
          i1 = (i + 1) % n
        let f = u - i
        f = f * f * (3 - 2 * f)
        const near = a[j * n + i] * (1 - f) + a[j * n + i1] * f
        const far = a[j1 * n + i] * (1 - f) + a[j1 * n + i1] * f
        height[y * N + x] += (near * (1 - b) + far * b - 0.5) * strength
      }
    }
  }
  const pack = (v) => Math.min(255, Math.max(0, Math.round(128 + v)))
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x
      pixels[4 * i] = pack(height[i] * 32)
      pixels[4 * i + 1] = pack((height[i] - height[y * N + ((x + 1) % N)]) * 103)
      pixels[4 * i + 2] = pack((height[i] - height[((y + 1) % N) * N + x]) * 103)
      pixels[4 * i + 3] = random() * 256
    }
  const map = new T.DataTexture(pixels, N, N)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
export const grain = makeGrain()

// x, z, radius and signed intensity. Negative values are cool shop light.
export const lamps = [
  [16.7, 1.55, 3.9, 0.94],
  [23, 0.65, 4.7, -1.02],
  [23.1, 9.2, 3.45, -0.83],
  [25.1, 21.2, 5.4, 1.04],
  [33.4, 15.3, 4.6, 0.92],
  [39, 21.6, 4.1, -0.68],
  [44.55, 15.46, 5.26, -1.62],
  [58.78, 23.88, 5.5, 1.09],
  [61, 14, 4.5, -0.41],
  [69, 6, 5, 1],
  [61, -2, 4, -0.72],
  [70, -10, 4, -0.97],
  [66, -19, 5, 1],
  [29, 29, 4, -0.56],
  [53.54, 21.98, 2.47, 1.11],
  [58.41, 21.86, 2.27, 0.88],
  [55.8, 29.4, 4, 0.84],
].map((l) => new T.Vector4(...l))
export const lampCount = lamps.length

export const lightShader = `
attribute vec3 surface;
varying vec3 finish,localPos,worldPos;
varying vec3 lightTint, lightAxis;
uniform vec4 lamps[${lampCount}];
void getLighting(vec3 deformed){
  finish=surface;
  localPos=position;
  worldPos=(modelMatrix*vec4(deformed,1.)).xyz;
  vec3 p=vec3(worldPos.x,abs(worldPos.y),worldPos.z);
  lightTint=vec3(0.);
  lightAxis=vec3(.01,.025,-.02);
  if(p.x<13.72&&p.z<8.32){
    vec3 light=vec3(8.,3.6,1.6)-p;
    lightAxis=light;
    lightTint=vec3(1.,.72,.44)*(.29+.92/(1.+dot(light,light)*.12));
  }else{
    for(int i=0;i<${lampCount};i++){
      vec4 l=lamps[i];
      vec3 delta=vec3(l.x,i==14||i==15?.8:4.8,l.y)-p;
      float amp=max(0.,1.-dot(delta.xz,delta.xz)/(l.z*l.z*1.55));
      amp*=amp*abs(l.w);
      lightTint+=mix(vec3(1.,.89,.77),vec3(1.,.50,.155),step(0.,l.w))*amp;
      lightAxis+=delta*amp;
    }
  }
}
`
const fragment = `
varying vec3 finish,localPos,worldPos;
varying vec3 lightTint,lightAxis;
uniform sampler2D gritMap;
vec2 planar(vec3 p){
  return vec2(p.x+.67*p.z,p.y+.71*p.z-.23*p.x);
}
`
const shading = `
  float type=floor(finish.x+.5), rough=finish.y, metal=finish.z;
  vec3 v=normalize(vViewPosition);
  vec2 coord=planar(localPos);
  vec4 detail=texture2D(gritMap,coord*.158);
  vec4 micro=texture2D(gritMap,coord*.347);
  float mottling=detail.r-.5, flecks=micro.a-.5;
  float wear=1.+mottling*.39+flecks*.13;
  vec3 albedo=diffuseColor.rgb;
  float bump=.095;
  float sheen=0.;
  if(type<3.5){
    bump=type==1.?.075:.019;
    float streaks=texture2D(gritMap,coord*vec2(.88,.067)).r;
    rough+=.074*mottling+.08*streaks;
    wear*=.92+.15*streaks;
  }else if(type<7.5){
    float weave=sin(coord.x*760.)*sin(coord.y*688.);
    wear*=1.+.39*mottling+.135*weave;
    bump=.32;
    sheen=type==7.?.12:.29;
    if(type==6.) wear*=.85+.19*sin(coord.x*355.);
  }else if(type<10.5){
    float lesion=texture2D(gritMap,coord*.45).r;
    if(type>8.5) {
      float spots=smoothstep(.63,.79,lesion+flecks*.22);
      albedo=mix(albedo,vec3(.061,.006,.005),spots*.91);
      wear*=.72+.38*micro.r;
    }
    bump=type==8.?.12:.34;
    sheen=.16;
    if(type==10.)albedo*=vec3(.41,.45,.51);
  }else if(type==11.){
    float line=texture2D(gritMap,coord*vec2(.08,1.31)).r;
    wear*=.54+.8*line;
  }else if(type<13.5){
    vec2 wall=vec2(worldPos.x+worldPos.z,abs(worldPos.y));
    vec2 blocks=wall*(type==13.?vec2(2.91,7.8):vec2(1.25,2.47));
    blocks.x+=.5*mod(floor(blocks.y),2.);
    vec2 edge=abs(fract(blocks+.5)-.5);
    float seam=smoothstep(.015,.082,min(edge.x*2.,edge.y));
    float brick=texture2D(gritMap,(floor(blocks)+.5)/512.).a;
    wear*= (.61+.44*seam)*(.7+.53*brick)*(.73+.51*detail.r);
    bump=.38;
  }else if(type==14.){
    bump=.24;
  }
  vec3 N=normalize(normal+vec3((detail.gb-.5)*bump,0.));
  vec3 L=normalize(mat3(viewMatrix)*lightAxis);
  float NoL=max(dot(N,L),0.);
  float NoV=clamp(dot(N,v),0.,1.);
  float edge=pow(1.-NoV,3.);
  float sky=smoothstep(-.38,.99,N.y);
  vec3 base=albedo*max(.18,wear);
  vec3 bounce=vec3(.087,.092,.132)+vec3(.065,.074,.116)*sky;
  vec3 key=(.15+NoL*1.38)*lightTint;
  vec3 reflected=reflect(-v,N);
  // Two strips of reflected sodium lamps / bright windows in the clear coat.
  float band=exp(-abs(reflected.y-.43-.25*reflected.x)*14.);
  float strip=exp(-abs(reflected.x+.43)*24.);
  vec3 env=(.025+.20*sky+.42*band+strip*.32)*vec3(.42,.56,.81);
  float gloss=pow(max(0.,dot(N,normalize(v+L))),mix(175.,5.,rough));
  vec3 F=mix(vec3(.039),base,metal);
  vec3 rimTint=mix(vec3(.41,.48,.64),lightTint+.12,.58);
  vec3 outColor=base*(bounce+key)*(1.-metal*.42);
  outColor+=gloss*lightTint*(F+.06)*pow(1.-rough,2.)*10.;
  outColor+=env*(F+(1.-F)*edge)*pow(1.-rough,2.)*2.;
  outColor+=edge*rimTint*(.039+.28*sky+sheen)*(.46+max(0.,dot(N,L)));
  if(type==3.){
    float panes=smoothstep(.21,.33,abs(fract(worldPos.z*.81+worldPos.x*.39)-.5));
    outColor+=env*.046+band*lightTint*.075+vec3(.022,.024,.03)*panes*sky;
  }
  if(type==2.)outColor=outColor*.55+base*.05+lightTint*(.004+band*.154)*sky;
  if(type==4.)outColor*=.59;
  if(type==3.)outColor*=.72;
  if(type==2.||type==3.){
    // Rain beads break up the window strips, strongest on glass and clearcoat.
    vec3 wet=texture2D(gritMap,coord*vec2(.199,.132)).rgb;
    float beads=smoothstep(.77,.99,wet.g)*smoothstep(.61,.94,wet.b);
    outColor+=beads*(lightTint+.08)*(.25+band+gloss*.83);
    outColor*=.903+.18*wet.r;
  }
  if(type==12.||type==13.)outColor*=.69+.23*detail.r;
  if(type>=5.&&type<=10.){
    // A cool back edge and softer folds along the unlit side.
    outColor+=vec3(.375,.42,.53)*pow(max(0.,dot(N,normalize(vec3(.49,.74,.045)))),4.)*(.49+lightTint*.58);
    outColor*=.78+detail.r*.33;
  }

  // Keep actual point lights for muzzle flashes and the player's fill.
  outColor+=outgoingLight*(type>=5.&&type<=10.?.225:.106);
  outgoingLight=outColor;
`
export const lit = new T.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: 0x171820 })
lit.onBeforeCompile = (shader) => {
  shader.uniforms.lamps = { value: lamps }
  shader.uniforms.gritMap = { value: grain }
  shader.vertexShader =
    lightShader +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngetLighting(position);')
  shader.fragmentShader =
    fragment +
    shader.fragmentShader.replace('#include <opaque_fragment>', shading + '\n#include <opaque_fragment>')
}
