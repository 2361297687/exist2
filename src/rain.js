import { grain, lamps, lampCount } from './surfaces.js'
import * as T from 'three'
import { mesh } from './art.js'

// A second, half-resolution pass draws the mirrored facades and vehicles.
// Surface roughness, water depth and the broken reflection vary independently.
export function pavement(scene, mirrored) {
  const target = new T.WebGLRenderTarget(768, 512)
  target.texture.colorSpace = T.SRGBColorSpace
  const uniforms = {
    reflected: { value: target.texture },
    grain: { value: grain },
    time: { value: 0 },
    lamps: { value: lamps },
    flash: { value: new T.Vector3() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
    varying vec3 world;
    varying vec4 clip;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      clip=projectionMatrix*viewMatrix*vec4(world,1.);
      gl_Position=clip;
    }`,
    fragmentShader: `
    uniform sampler2D reflected,grain;
    uniform vec4 lamps[${lampCount}];
    uniform float time;
    uniform vec3 flash;
    varying vec3 world;
    varying vec4 clip;
    float n(vec2 p){return texture2D(grain,p/512.).a;}

    float stripe(float v,float width){return 1.-smoothstep(width,width+.022,abs(v));}
    void main(){
      vec2 p=world.xz;
      if(p.x<13.9 && p.y<20.38) discard;
      if(p.x>25. && p.x<60. && p.y<13.8) discard;
      if(p.x<13.15||p.y< -24.||p.x>71.66||(p.x<25.&&p.y< -7.4))discard;
      float x=p.x,z=p.y;
      float fine=n(p*41.);
      float grit=n(p*22.);
      float mid=n(p*5.);
      vec4 detail=texture2D(grain,p*.094);
      float h=.46*detail.r+.29*n(p*.54)+.13*n(p*1.2)+.09*mid+.03*grit;
      float water=smoothstep(.418,.505,h);
      float ripple=n(3.5*p+vec2(0.,time*.49));
      float rough=(.018+grit*.078+.057*fine)*(1.-water*.92);
      vec2 off=vec2(fine-.5,grit-.5)*rough*.193+
           (vec2(mid,ripple)-.5)*(.0008+.006*(1.-water));
      vec3 image=texture2D(reflected,clip.xy/clip.w*.5+.5+off).rgb;
      image=pow(image,vec3(.455));
      bool walk=(x>23.35&&x<62.4&&z>13.72&&z<20.38)||(x>=60.&&x<62.4&&z<20.38)||x>69.94;
      vec3 base=vec3(.089,.094,.124);
      float railLight=0.;
      if(walk){
        vec2 tile=(p-vec2(23.35,13.8))/1.65;
        vec2 edge=abs(fract(tile+.5)-.5);
        float seam=min(edge.x,edge.y);
        base=vec3(.121,.117,.139)*(.84+.31*n(floor(tile)));
        base*=.44+.56*smoothstep(.002,.015,seam);
        base+=.041*stripe(seam-.018,.002);
        base+=.061*stripe(z-20.29,.08);
        water*=.71;
      }else if(z>20.38||x>60.){
        float road=x>60.&&z<20.38?x-41.8:z;
        base+=vec3(.004,.003,.006);
        base+=.29*stripe(road-22.83,.053)*step(.38,fract((x+z)*.25));
        base+=.21*stripe(road-29.42,.052)*step(.52,fract((x+z)*.24));
        base+=.16*stripe(road-26.29,.058);
        float rail=abs(abs(abs(road-26.25)-1.65)-.76);
        base*=.33+.67*smoothstep(.069,.142,rail);
        railLight=stripe(rail-.042,.012)*.68+stripe(rail,.016)*.37;
        if(z>20.4 && z<30.8 && abs(x-61.3)<1.28)base+=.195*step(.41,fract(z*.97));
        if(z>20.4 && z<30.8)base+=.25*stripe(x-59.63,.075);
        if(x>60.&&x<69.9&&abs(z-18.46)<1.26)base+=.18*step(.45,fract(x*.85));
      }
      float crack=stripe(n(p*.68+.066*vec2(grit,mid)+.125*detail.r)-.47,.004)*step(.48,h);
      float mud=texture2D(grain,p*.231).r;
      base*=.72+.54*mud;
      base*=.86+.26*grit+.13*(fine-.5)+.3*(h-.5)-crack*.33;
      vec3 diffuse=vec3(0.),spec=vec3(0.);
      for(int i=0;i<${lampCount};i++){
        vec4 l=lamps[i];
        vec2 d=(p-l.xy)/l.z;
        vec3 color=mix(vec3(.98,.91,.86),vec3(1.,.64,.323),step(0.,l.w));
        float f=max(0.,1.-.79*dot(d,d));
        float power=abs(l.w);
        diffuse+=color*f*f*power*(i==6?.438:.231);
        bool headlights=i==14||i==15;
        d+=vec2(.285,-.285)*(headlights?.62:1.)+off*5.;
        // A long streak toward the camera, broken into wet and dry patches.
        vec2 axis=vec2(d.x+d.y,d.x-d.y)*.7071;
        axis*=headlights?vec2(1.23,.674):vec2(1.22,.753);
        float fall=1./(1.+dot(axis,axis)*(i==6?6.1:11.));
        if(headlights)color=vec3(1.,.608,.129)*1.84;
        if(i==6)color*=.59;
        spec+=color*power*fall*fall;
      }
      float shade=1.-.55*exp(-abs(x-25.)*1.4)*step(z,13.9)
                 -.48*exp(-abs(z-13.8))*step(25.,x)*step(x,60.);
      float flashLight=flash.z*max(0.,1.-distance(flash.xy,p)*.45);
      vec3 col=(base+diffuse*(.821+fine*.27))*shade;
      float fresnel=.36+.64*water;
      col=mix(col,col*.58+image*.44,water*.82);
      col+=spec*(.53+fine*.47+grit*.36)*fresnel+.073*image;
      // Rounded highlight rolloff on the lit pavement outside 620 King.
      vec3 hot=max(vec3(0.),col-.744);
      col+=hot/(1.+hot*3.7)-hot;
      col+=railLight*(vec3(.36,.38,.48)+spec*.84+diffuse*.79);
      col+=.046*smoothstep(.73,.87,mud)*water;
      col+=vec3(.025,.031,.044)*smoothstep(.24,.68,detail.r);

      col+=vec3(1.,.59,.26)*flashLight*.76;
      col+=.025*pow(grit,4.);
      col*=1.-.5*smoothstep(29.,33.,z);
      col*=.65+.35*smoothstep(0.,1.,z-20.35)+.35*step(z,20.35);
      if(z>31.1)col=mix(col,vec3(.046,.048,.081),smoothstep(31.1,32.,z));
      vec2 cell=floor(p*2.);
      float age=fract(time*1.88+n(cell)*7.);
      float ring=length(fract(p*2.)-.5);
      float drop=stripe(ring-age*.43,.009)+stripe(ring-age*.29,.012)*.5;
      col+=drop*.084*(1.-age)*water*step(.77,n(cell+8.));
      gl_FragColor=vec4(col,1.);
    }`,
  })
  const floor = mesh(scene, new T.PlaneGeometry(64, 58).rotateX(-Math.PI / 2), material, 42, -0.012, 3)
  const black = new T.Color(0x060610)
  function reflect(renderer, camera) {
    const bg = mirrored.background
    mirrored.background = black
    mirrored.scale.y = -1
    renderer.setRenderTarget(target)
    renderer.render(mirrored, camera)
    renderer.setRenderTarget(null)
    mirrored.scale.y = 1
    mirrored.background = bg
  }
  return { floor, reflect, uniforms }
}

export function rain(scene) {
  const count = 1590,
    points = new Float32Array(count * 6),
    drops = []
  const geo = new T.BufferGeometry()
  for (let i = 0; i < count; i++)
    drops.push([
      Math.random() * 31 - 15.5,
      Math.random() * 11,
      Math.random() * 31 - 15.5,
      0.06 + Math.random() * 0.23,
    ])
  const tint = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) {
    const value = 0.31 + 0.96 * Math.random()
    tint.fill(value, i * 6, i * 6 + 3)
    tint.fill(0.048, i * 6 + 3, i * 6 + 6)
  }
  geo.setAttribute('color', new T.BufferAttribute(tint, 3))
  geo.setAttribute('position', new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage))
  const lines = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      color: 0xe2eafa,
      opacity: 0.46,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  lines.frustumCulled = false
  scene.add(lines)
  return function update(x, z, dt) {
    lines.visible = !!dt
    if (!dt) return
    for (let i = 0; i < count; i++) {
      const d = drops[i]
      d[1] -= dt * (10 + 16 * d[3])
      d[0] -= dt * 2.14
      if (d[1] < 0) {
        d[1] += 11
        d[0] = Math.random() * 31 - 15.5
        d[2] = Math.random() * 31 - 15.5
      }
      const a = d[0] + x,
        b = d[2] + z
      const len = a < 14 && b < 20 ? 0 : d[3]
      const j = i * 6
      points[j] = a
      points[j + 1] = d[1]
      points[j + 2] = b
      points[j + 3] = a + 0.174 * len
      points[j + 4] = d[1] + len
      points[j + 5] = b + 0.005 * len
    }
    geo.attributes.position.needsUpdate = true
  }
}
