import * as T from 'three'
import { grain, lamps, lightShader } from './surfaces.js'

// Rows of the shared atlas: faces, outdoor fabrics, and distressed fabrics.
// Slot 9 is untextured hardware. The lighting uses the post-skinning vertex.
export function characterMaterial(map, details) {
  const material = new T.MeshPhongMaterial({ map, vertexColors: true, shininess: 19, specular: 0x18171a })
  material.customProgramCacheKey = () => 'characters'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = { value: lamps }
    shader.uniforms.gritMap = { value: grain }
    shader.uniforms.detailMap = { value: details }
    shader.vertexShader =
      lightShader +
      shader.vertexShader.replace(
        '#include <skinning_vertex>',
        '#include <skinning_vertex>\ngetLighting(transformed);',
      )
    shader.fragmentShader =
      `
      varying vec3 finish,localPos,worldPos,lightTint,lightAxis;
      uniform sampler2D gritMap,detailMap;
    ` +
      shader.fragmentShader.replace('#include <map_fragment>', '').replace(
        '#include <opaque_fragment>',
        `
      float id=floor(finish.x+.5);
      float gloss=finish.y;
      vec2 uv=vMapUv;
      vec3 tex=texture2D(map,uv).rgb;
      vec4 grime=texture2D(gritMap,uv*3.73);
      vec3 thread=texture2D(detailMap,uv).rgb;
      vec3 pigment=id>9.5?thread:id>8.5?vec3(1.):tex;
      if(id<2.5){
        float scalp=max(smoothstep(.762,.806,localPos.y),1.-smoothstep(.065,.115,localPos.z));
        vec2 st=vec2(.246,.74)+vec2(localPos.x,localPos.y-.692)*1.16;
        pigment=mix(tex,texture2D(detailMap,st).rgb*.806,scalp);
      }
      // Stains stay registered to the jaw and collar as the skin deforms.
      if(id==1.||id==2.){
        vec2 q=localPos.xy;
        float front=smoothstep(.075,.144,localPos.z);
        float sockets=1.-smoothstep(.4,1.4,length((vec2(abs(q.x),q.y)-vec2(.032,.731))/vec2(.023,.016)));
        float chin=1.-smoothstep(.022,.065,length((q-vec2(.003,.643))*vec2(.81,1.))+.044*(grime.r-.5));
        pigment*=mix(vec3(.83,.93,.87),vec3(.29,.24,.27),front*sockets);
        pigment*=mix(vec3(1.),vec3(.67,.19,.16),front*chin);
      }
      if(id==6.){
        float collar=length((localPos.xy-vec2(.014,.522))*vec2(1.26,.84));
        float stain=1.-smoothstep(.075,.208,collar+.179*(grime.r-.5));
        pigment*=mix(vec3(1.),vec3(.68,.26,.2),stain*smoothstep(-.087,.125,localPos.z));
      }
      if(id==10.)pigment*=mix(vec3(.49,.35,.34),vec3(.99),smoothstep(.239,.61,grime.r));

      vec3 V=normalize(vViewPosition);
      vec3 L=normalize(mat3(viewMatrix)*lightAxis);
      // Fibre/skin relief reconstructed from the registered colour texture.
      float value=dot(pigment,vec3(.31,.54,.15));
      float relief=sqrt(value+.001);
      vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
      vec3 rx=cross(dy,normal),ry=cross(normal,dx);
      float det=dot(dx,rx);
      vec3 grad=rx*dFdx(relief)+ry*dFdy(relief);
      vec3 N=normalize(normal+sign(det)*grad*(id<2.5?.0014:.0041)/max(abs(det),.0000001)
        +vec3(grime.gb-.5,0.)*(id>8.5?.045:.163));
      float up=clamp(N.y*.52+.56,0.,1.);
      float edge=pow(1.-max(dot(V,N),0.),3.);
      float NoL=max(dot(L,N),0.);
      float back=max(dot(N,normalize(vec3(.45,.8,-.17))),0.);
      vec3 rim=vec3(.47,.56,.73)*pow(back,3.)*(.53+.47*up);
      vec3 key=lightTint*(.152+1.29*NoL);
      vec3 sky=vec3(.133,.148,.198)*(.56+up);
      vec3 base=diffuseColor.rgb*pigment;
      float spot=pow(max(dot(normalize(L+V),N),0.),13.+gloss*72.);
      float wear=clamp(.69+grime.r*.58+grime.a*.067,.68,1.33);
      vec3 color=base*wear*(sky+key+rim);
      color+=outgoingLight*pigment*.245;
      color+=gloss*(rim*.46+lightTint*spot*.32)*finish.z;
      color+=edge*(rim+.18*lightTint)*(.48+.56*gloss);
      if(id<2.5||id==10.)color+=base*vec3(.21,.08,.043)*clamp(.36+dot(L,N)*.45,0.,1.);
      outgoingLight=color;
      #include <opaque_fragment>
    `,
      )
  }
  return material
}
