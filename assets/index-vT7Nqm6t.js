(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var ui=[{id:`biter`,label:`撕咬型`,name:`shambler`,speed:.92,attack:`bite`,clip:`Bite`,spec:{start:.86,reach:.94,arc:.67,grip:.3,wind:.68,drive:.18,rest:.46,travel:.11,damage:22,cool:.48},variants:[{clip:`SideBite`,label:`侧头撕咬`,rate:1,damage:.9},{clip:`DeepBite`,label:`俯身撕扯`,rate:1,damage:1.14}],choose(e,t){return t>this.spec.start?`hook`:this.attack},begin(e){e.action.nextBite=this.spec.wind+this.spec.drive},hold(e,t,n,r,i){let a=e.action,o=a.target,s=this.spec,c=o.x-e.x,l=o.z-e.z,u=c*i-l*r,d=c*r+l*i;if(a.time>=s.grip){if(o.hp<=0||o.grabbedBy!==e&&(o.grabbedBy||o.invincible)||d<0||Math.abs(u)>.27||Math.hypot(c,l)>=s.reach||!n(e,o))return!1;o.grabbedBy||(o.grabbedBy=e,t.events.push({type:`grab`}))}return!0},stride(e,t,n,r){let i=e.pace;return i*=1-.31*Math.sin(2*t+.53),{v:i,side:0}}},{id:`runner`,label:`冲锋型`,name:`runner`,speed:1.66,attack:`tackle`,clip:`Tackle`,spec:{start:1.78,reach:1.08,arc:.58,wind:.18,drive:.2,rest:.61,travel:1.06,damage:21,cool:.51},variants:[{clip:`Shoulder`,label:`侧肩冲撞`,rate:1.12,damage:.9},{clip:`Snatch`,label:`前扑抓击`,rate:.93,damage:1.14}],choose(e){return e.limp>.48?`hook`:this.attack},begin(e){e.action.carry=.14*e.runBlend,e.action.origin={x:e.x,z:e.z}},travelFraction(e,t){let n=this.spec,r=e.carry??0;return t<0?r*(1-(1-e.time/n.wind)**4):t>=1?1:r+(1-r)*t*t*(2-t)},onContact(e,t,n){let r=Math.hypot(e.x-t.origin.x,e.z-t.origin.z),i=.48+.52*Math.min(1,r/this.spec.travel);return n.tackleHit={strength:i,time:0,angle:t.angle},{strength:i}},prepare(e,t,n,r){!(e.limp>.48)&&n&&t>2.4&&t<8.3&&!e.rush&&!e.hit&&!e.cool&&(e.roar=.53,e.rush=5.6,r.push({type:`roar`,strength:Math.min(1,3.5/t)}))},stride(e,t,n,r){let i=e.pace;return i+=e.runBlend*(2.28+.26*Math.sin(2*t)),{v:i,side:0}}},{id:`limper`,label:`跛行型`,name:`limper`,speed:1.08,attack:`hook`,clip:`Claw`,spec:{start:1.26,reach:1.27,arc:1.21,wind:.28,drive:.18,rest:.39,travel:.25,damage:17,cool:.41},variants:[{clip:`LowHook`,label:`低位横抓`,rate:1.13,damage:.9},{clip:`Backhand`,label:`反手爪击`,rate:.9,damage:1.14}],stride(e,t,n,r){let i=e.pace;return i*=1+.42*Math.sin(t)*(e.variant%2?-1:1),{v:i,side:0}}},{id:`stalker`,label:`跃扑型`,name:`stalker`,speed:1.53,attack:`pounce`,clip:`Pounce`,spec:{start:2.31,reach:1.02,arc:.63,wind:.47,drive:.36,rest:.58,travel:1.53,damage:24,cool:.52},variants:[{clip:`Dive`,label:`俯冲扑击`,rate:1.07,damage:.9},{clip:`Ambush`,label:`蓄力跃扑`,rate:.86,damage:1.14}],choose(e){return e.limp>.48?`hook`:this.attack},stride(e,t,n,r){let i=e.pace;return i*=1+.13*Math.sin(2*t),{v:i,side:0}}},{id:`brute`,label:`重击型`,name:`brute`,speed:1.02,attack:`hammer`,clip:`Hammer`,spec:{start:1.39,reach:1.1,arc:.95,wind:.63,drive:.2,rest:.7,travel:.49,damage:32,cool:.46},variants:[{clip:`Slam`,label:`单侧重砸`,rate:1.14,damage:.9},{clip:`Crush`,label:`双手下砸`,rate:.84,damage:1.14}],stride(e,t,n,r){let i=e.pace;return i*=1+.24*Math.cos(t*2),{v:i,side:0}}},{id:`weaver`,label:`变向型`,name:`weaver`,speed:1.79,attack:`rake`,clip:`Rake`,spec:{start:1.18,reach:1.21,arc:1.07,wind:.21,drive:.16,rest:.33,travel:.26,damage:15,cool:.36},variants:[{clip:`CrossRake`,label:`交叉爪击`,rate:1.12,damage:.9},{clip:`Sweep`,label:`转身横扫`,rate:.89,damage:1.14}],stride(e,t,n,r){let i=e.pace,a=0;return r&&n>1.55&&(a=.81*Math.sin(e.clock*4.1)),{v:i,side:a}}}],Ed=Object.fromEntries(ui.map(e=>[e.attack,e.spec])),Sm={IdleSway:`摇晃待机`,IdleHang:`垂臂喘息`,IdleTwitch:`颈部抽动`,WalkDrag:`拖步`,WalkReach:`伸手逼近`,WalkSlack:`垂肩行进`,Alert:`警觉`,Search:`环顾搜索`,Turn:`转身探查`,Stumble:`失衡踉跄`,Miss:`扑空收势`,Fall:`扑倒`,Rise:`撑地起身`,Crawl:`匍匐`,GroundStrike:`伏地抓击`};({...Sm,...Object.fromEntries(ui.flatMap(e=>e.variants.map(e=>[e.clip,e.label])))});var Cm={health:[`生命值`,500,50,2500,50,``],speed:[`移动速度`,1,.25,2,.05,`倍`],damage:[`攻击伤害`,1,0,3,.05,`倍`],attackRate:[`攻击速度`,1,.5,2,.05,`倍`],impulse:[`受击冲力`,1,.2,2,.05,`倍`],slide:[`倒地滑行`,1,.4,2,.05,`倍`],resistance:[`失衡抗性`,1,.5,2,.05,`倍`],vision:[`视野距离`,18,2,35,1,`米`],angle:[`视野角度`,130,40,360,5,`°`],hearing:[`听觉范围`,1,0,2,.05,`倍`],memory:[`追踪记忆`,12,1,30,1,`秒`]};function i(e,t){return Object.fromEntries(ui.map(({id:n})=>{let r=e?.[n],i={attack:r?.attack!==!1,chase:r?.chase!==!1};for(let[e,[,t,n,a]]of Object.entries(Cm)){let o=r?.[e];i[e]=Number.isFinite(o)?Math.min(a,Math.max(n,o)):t}return t!=null&&(i.health=t),[n,i]}))}var a=e=>(e=Math.max(0,Math.min(1,e)))*e*(3-2*e);function o(e){let t=e.action?.target;t?.grabbedBy===e&&(t.grabbedBy=null)}function s(e){o(e),e.action.cancelled=!0,e.action.weight=1}function c(e){(e.action||e.roar)&&(o(e),e.interrupted={kind:e.action?.kind,clip:e.action?.clip,hand:e.action?.hand,time:e.action?.time,roar:e.roar,weight:e.action?.weight??1},e.action=null,e.roar=0)}function l(e,t,n){let r=(e.time-t.wind)/t.drive;return e.kind===n.attack&&n.travelFraction?n.travelFraction(e,r):a(r)}var u=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),d=(e,t)=>Math.atan2(t.x-e.x,t.z-e.z);function f(e,t,n,r,i,a,o=0){let s=1/(n||1e-10),c=1/(r||1e-10);for(let[n,r,l,u]of a){let a=(n-e-o)*s,d=(l-e+o)*s,f=(r-t-o)*c,p=(u-t+o)*c,m=Math.max(0,Math.min(a,d),Math.min(f,p));m<=Math.min(Math.max(a,d),Math.max(f,p))&&(i=Math.min(i,m))}return i}function p(e,t,n){let r=e.players.find(e=>e.hp>0);if(!r)return 0;let i=0;for(let a=0;a<160&&i<n;a++){let n=r.angle+a%16*Math.PI/8,o=2.4+Math.floor(a/16)*.91,s={x:r.x+Math.sin(n)*o,z:r.z+Math.cos(n)*o};if(e.solid(s.x,s.z,.42)||e.obstructed(r,s)||e.players.some(e=>u(e,s)<1.4)||e.enemies.some(e=>u(e,s)<.9))continue;let c=t??i%ui.length,l=e.spawn(s.x,s.z,!0,c,c,d(s,r));l&&(l.test=!0,i++)}return i}var m={idle:`待机`,wander:`游荡`,alert:`警觉`,turn:`转身`,search:`搜索`,investigate:`调查`,chase:`追击`,roar:`嘶吼`,charge:`冲锋`,windup:`蓄力`,attack:`出击`,bite:`撕咬`,recover:`收势`,miss:`扑空`,stagger:`踉跄`,flinch:`轻伤`,recoil:`击退`,down:`倒地`,fall:`失衡`,rise:`起身`,crawl:`爬行`,dead:`死亡`},h=`night-service.zombies.v1`,g=e=>document.getElementById(e);function _(){try{return i(JSON.parse(localStorage.getItem(h)))}catch{return i()}}var v=Object.freeze({walk:Object.freeze({speed:2,step:.74,acceleration:19,brake:19}),run:Object.freeze({speed:4.3,step:1.43,acceleration:19,brake:19})}),y={walk:{speed:[1.4,2.8,.1],step:[.65,.85,.01]},run:{speed:[3,7.5,.1],step:[1.3,1.7,.01]}};for(let e of Object.values(y))e.acceleration=[6,40,1],e.brake=[10,50,1];function b(e){let t={};for(let n of[`walk`,`run`]){let r=t[n]={...v[n]};for(let[t,[i,a,o]]of Object.entries(y[n])){let s=e?.[n]?.[t];Number.isFinite(s)&&s>=i&&s<=a&&(r[t]=Number((Math.round(s/o)*o).toFixed(2)))}}return t}var x=`night-service.movement.v1`,S={speed:[`前进速度`,`米/秒`,1],step:[`单步长度`,`米`,2],acceleration:[`加速度`,`米/秒²`,0],brake:[`减速度`,`米/秒²`,0]};function C(){try{return b(JSON.parse(localStorage.getItem(x)))}catch{return b()}}var w=e=>Math.floor(e/1.5),T=(e,t)=>e*65536+t,E=class{buckets=new Map;rebuild(e){for(let e of this.buckets.values())e.length=0;for(let t of e){if(t.hp<=0||t.dormant)continue;let e=T(w(t.x),w(t.z));this.buckets.has(e)||this.buckets.set(e,[]),this.buckets.get(e).push(t)}for(let[e,t]of this.buckets)t.length||this.buckets.delete(e)}steer(e,t,n,r){let i=w(e.x),a=w(e.z),o=Math.sin(e.angle),s=Math.cos(e.angle),c=0,l=0;for(let t=i-1;t<=i+1;t++)for(let n=a-1;n<=a+1;n++){let i=this.buckets.get(T(t,n));if(i)for(let t of i){if(t===e||t.hp<=0)continue;let n=u(e,t);if(n>=1.45)continue;let i=e.x-t.x,a=e.z-t.z;if(n<.79){let r=(.79-n)*5;c+=n?i*r/n:e.index<t.index?-r:r,l+=n?a*r/n:0}let d=i*s-a*o;if(r>1&&i*o+a*s<-.18&&Math.abs(d)<.63){let t=(Math.abs(d)<.08?e.flank:Math.sign(d))*(1.45-n)*.83;c+=t*s,l-=t*o}}}let d=Math.max(1,Math.hypot(c,l)/1.65);return{dx:t+c/d,dz:n+l/d}}},D=`attached`,O=1e3,k=1001,A=1002,j=1003,M=1004,ee=1005,te=1006,ne=1007,re=1008,ie=1009,ae=1010,oe=1011,se=1012,ce=1013,le=1014,ue=1015,de=1016,fe=1017,pe=1018,me=1020,he=35902,ge=35899,_e=1021,ve=1022,ye=1023,be=1026,xe=1027,Se=1028,Ce=1029,we=1030,Te=1031,Ee=1033,et=33776,tt=33777,nt=33778,rt=33779,it=35840,at=35841,ot=35842,st=35843,ct=36196,lt=37492,ut=37496,dt=37488,ft=37489,N=37490,pt=37491,mt=37808,ht=37809,P=37810,gt=37811,F=37812,_t=37813,vt=37814,yt=37815,bt=37816,xt=37817,St=37818,Ct=37819,wt=37820,Tt=37821,Et=36492,en=36494,tn=36495,nn=36283,rn=36284,an=36285,on=36286,sn=2300,cn=2301,ln=2302,un=2303,dn=2400,fn=2401,pn=2402,mn=2500,hn=3200,gn=`srgb`,_n=`srgb-linear`,vn=`linear`,yn=`srgb`,bn=7680,xn=35044,Sn=35048,Cn=2e3;function wn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var Tn={};function En(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function er(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function I(...e){e=er(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function L(...e){e=er(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function tr(...e){let t=e.join(` `);t in Tn||(Tn[t]=!0,I(...e))}var nr={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},rr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ir=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ar=1234567,or=Math.PI/180,sr=180/Math.PI;function cr(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ir[e&255]+ir[e>>8&255]+ir[e>>16&255]+ir[e>>24&255]+`-`+ir[t&255]+ir[t>>8&255]+`-`+ir[t>>16&15|64]+ir[t>>24&255]+`-`+ir[n&63|128]+ir[n>>8&255]+`-`+ir[n>>16&255]+ir[n>>24&255]+ir[r&255]+ir[r>>8&255]+ir[r>>16&255]+ir[r>>24&255]).toLowerCase()}function R(e,t,n){return Math.max(t,Math.min(n,e))}function lr(e,t){return(e%t+t)%t}function ur(e,t,n){return(1-n)*e+n*t}function dr(e){return 2**Math.floor(Math.log2(e))}function fr(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function pr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=fr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function mr(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=fr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var hr={DEG2RAD:or,RAD2DEG:sr,generateUUID:cr,clamp:R,euclideanModulo:lr,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:ur,damp:function(e,t,n,r){return ur(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(lr(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(ar=e);let t=ar+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*or},radToDeg:function(e){return e*sr},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:dr,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:I(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:mr,denormalize:pr},z=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gr=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:I(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(R(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(vr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(vr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return _r.copy(this).projectOnVector(e),this.sub(_r)}reflect(e){return this.sub(_r.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(R(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},_r=new B,vr=new gr,V=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return tr(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(yr.makeScale(e,t)),this}rotate(e){return tr(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(yr.makeRotation(-e)),this}translate(e,t){return tr(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(yr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},yr=new V,br=new V().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xr=new V().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),Sr=function(){let e={enabled:!0,workingColorSpace:_n,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Cr(e.r),e.g=Cr(e.g),e.b=Cr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=wr(e.r),e.g=wr(e.g),e.b=wr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?vn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[_n]:{primaries:t,whitePoint:r,transfer:vn,toXYZ:br,fromXYZ:xr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:r,transfer:yn,toXYZ:br,fromXYZ:xr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),e}();function Cr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function wr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Tr,Er=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Tr===void 0&&(Tr=wn(`canvas`)),Tr.width=e.width,Tr.height=e.height;let t=Tr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Tr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=wn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Cr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Cr(t[e]/255)*255):t[e]=Cr(t[e]);return{data:t,width:e.width,height:e.height}}return I(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ei=0,ti=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ei++}),this.uuid=cr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ni(r[t].image)):e.push(ni(r[t]))}else e=ni(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ni(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Er.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(I(`Texture: Unable to serialize Texture.`),{})}var ri=0,ii=new B,ai=class e extends rr{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=k,i=k,a=te,o=re,s=ye,c=ie,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ri++}),this.uuid=cr(),this.name=``,this.source=new ti(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new z(0,0),this.repeat=new z(1,1),this.center=new z(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new V,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ii).x}get height(){return this.source.getSize(ii).y}get depth(){return this.source.getSize(ii).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){I(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case O:e.x-=Math.floor(e.x);break;case k:e.x=e.x<0?0:1;break;case A:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case O:e.y-=Math.floor(e.y);break;case k:e.y=e.y<0?0:1;break;case A:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ai.DEFAULT_IMAGE=null,ai.DEFAULT_MAPPING=300,ai.DEFAULT_ANISOTROPY=1;var oi=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=R(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=R(this.x,e.x,t.x),this.y=R(this.y,e.y,t.y),this.z=R(this.z,e.z,t.z),this.w=R(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=R(this.x,e,t),this.y=R(this.y,e,t),this.z=R(this.z,e,t),this.w=R(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(R(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},si=class extends rr{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:te,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new oi(0,0,e,t),this.scissorTest=!1,this.viewport=new oi(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new ai({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:te,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new ti(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ci=class extends si{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},li=class extends ai{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=j,this.minFilter=j,this.wrapR=k,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},e=class extends ai{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=j,this.minFilter=j,this.wrapR=k,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},H=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/di.setFromMatrixColumn(e,0).length(),i=1/di.setFromMatrixColumn(e,1).length(),a=1/di.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(pi,e,mi)}lookAt(e,t,n){let r=this.elements;return _i.subVectors(e,t),_i.lengthSq()===0&&(_i.z=1),_i.normalize(),hi.crossVectors(n,_i),hi.lengthSq()===0&&(Math.abs(n.z)===1?_i.x+=1e-4:_i.z+=1e-4,_i.normalize(),hi.crossVectors(n,_i)),hi.normalize(),gi.crossVectors(_i,hi),r[0]=hi.x,r[4]=gi.x,r[8]=_i.x,r[1]=hi.y,r[5]=gi.y,r[9]=_i.y,r[2]=hi.z,r[6]=gi.z,r[10]=_i.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],ee=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*ee,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*M+c*re,i[1]=l*x+u*T+d*k+f*ee,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*M+f*re,i[2]=p*x+m*T+h*k+g*ee,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*M+g*re,i[3]=_*x+v*T+y*k+b*ee,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*M+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=di.set(r[0],r[1],r[2]).length(),o=di.set(r[4],r[5],r[6]).length(),s=di.set(r[8],r[9],r[10]).length();i<0&&(a=-a),fi.copy(this);let c=1/a,l=1/o,u=1/s;return fi.elements[0]*=c,fi.elements[1]*=c,fi.elements[2]*=c,fi.elements[4]*=l,fi.elements[5]*=l,fi.elements[6]*=l,fi.elements[8]*=u,fi.elements[9]*=u,fi.elements[10]*=u,t.setFromRotationMatrix(fi),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Cn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Cn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},di=new B,fi=new H,pi=new B(0,0,0),mi=new B(1,1,1),hi=new B,gi=new B,_i=new B,vi=new H,yi=new gr,bi=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(R(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-R(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(R(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-R(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(R(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-R(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:I(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return vi.makeRotationFromQuaternion(e),this.setFromRotationMatrix(vi,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yi.setFromEuler(this),this.setFromQuaternion(yi,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};bi.DEFAULT_ORDER=`XYZ`;var xi=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Si=0,Ci=new B,wi=new gr,Ti=new H,Ei=new B,ea=new B,ta=new B,na=new gr,ra=new B(1,0,0),ia=new B(0,1,0),aa=new B(0,0,1),oa={type:`added`},sa={type:`removed`},ca={type:`childadded`,child:null},la={type:`childremoved`,child:null},ua=!0,da=!0,fa=class e extends rr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Si++}),this.uuid=cr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new B,n=new bi,r=new gr,i=new B(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new H},normalMatrix:{value:new V}}),this.matrix=new H,this.matrixWorld=new H,this.matrixAutoUpdate=ua,this.matrixWorldAutoUpdate=da,this.matrixWorldNeedsUpdate=!1,this.layers=new xi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return wi.setFromAxisAngle(e,t),this.quaternion.multiply(wi),this}rotateOnWorldAxis(e,t){return wi.setFromAxisAngle(e,t),this.quaternion.premultiply(wi),this}rotateX(e){return this.rotateOnAxis(ra,e)}rotateY(e){return this.rotateOnAxis(ia,e)}rotateZ(e){return this.rotateOnAxis(aa,e)}translateOnAxis(e,t){return Ci.copy(e).applyQuaternion(this.quaternion),this.position.add(Ci.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ra,e)}translateY(e){return this.translateOnAxis(ia,e)}translateZ(e){return this.translateOnAxis(aa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ti.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ei.copy(e):Ei.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ea.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ti.lookAt(ea,Ei,this.up):Ti.lookAt(Ei,ea,this.up),this.quaternion.setFromRotationMatrix(Ti),r&&(Ti.extractRotation(r.matrixWorld),wi.setFromRotationMatrix(Ti),this.quaternion.premultiply(wi.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?L(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(oa),ca.child=e,this.dispatchEvent(ca),ca.child=null):L(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(sa),la.child=e,this.dispatchEvent(la),la.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ti.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ti.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ti),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(oa),ca.child=e,this.dispatchEvent(ca),ca.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ea,e,ta),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ea,na,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return tr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ua}static set DEFAULT_MATRIX_AUTO_UPDATE(e){tr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ua=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return tr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),da}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){tr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),da=e}};fa.DEFAULT_UP=new B(0,1,0);var pa=class extends fa{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ma={type:`move`},ha=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ma)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new pa;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ga={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},_a={h:0,s:0,l:0},va={h:0,s:0,l:0};function ya(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=gn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Sr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Sr.workingColorSpace){return this.r=e,this.g=t,this.b=n,Sr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Sr.workingColorSpace){if(e=lr(e,1),t=R(t,0,1),n=R(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=ya(i,r,e+1/3),this.g=ya(i,r,e),this.b=ya(i,r,e-1/3)}return Sr.colorSpaceToWorking(this,r),this}setStyle(e,t=gn){function n(t){t!==void 0&&parseFloat(t)<1&&I(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:I(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);I(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=gn){let n=ga[e.toLowerCase()];return n===void 0?I(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Cr(e.r),this.g=Cr(e.g),this.b=Cr(e.b),this}copyLinearToSRGB(e){return this.r=wr(e.r),this.g=wr(e.g),this.b=wr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=gn){return Sr.workingToColorSpace(ba.copy(this),e),Math.round(R(ba.r*255,0,255))*65536+Math.round(R(ba.g*255,0,255))*256+Math.round(R(ba.b*255,0,255))}getHexString(e=gn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Sr.workingColorSpace){Sr.workingToColorSpace(ba.copy(this),t);let n=ba.r,r=ba.g,i=ba.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Sr.workingColorSpace){return Sr.workingToColorSpace(ba.copy(this),t),e.r=ba.r,e.g=ba.g,e.b=ba.b,e}getStyle(e=gn){Sr.workingToColorSpace(ba.copy(this),e);let t=ba.r,n=ba.g,r=ba.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(_a),this.setHSL(_a.h+e,_a.s+t,_a.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_a),e.getHSL(va),_a.s===0&&(_a.h=va.h),va.s===0&&(va.h=_a.h);let n=ur(_a.h,va.h,t),r=ur(_a.s,va.s,t),i=ur(_a.l,va.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ba=new U;U.NAMES=ga;var xa=class extends fa{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bi,this.environmentIntensity=1,this.environmentRotation=new bi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Sa=new B,Ca=new B,wa=new B,Ta=new B,Ea=new B,eo=new B,to=new B,no=new B,ro=new B,io=new B,ao=new oi,oo=new oi,so=new oi,co=class e{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Sa.subVectors(e,t),r.cross(Sa);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Sa.subVectors(r,t),Ca.subVectors(n,t),wa.subVectors(e,t);let a=Sa.dot(Sa),o=Sa.dot(Ca),s=Sa.dot(wa),c=Ca.dot(Ca),l=Ca.dot(wa),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Ta)!==null&&Ta.x>=0&&Ta.y>=0&&Ta.x+Ta.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Ta)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Ta.x),s.addScaledVector(a,Ta.y),s.addScaledVector(o,Ta.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ao.setScalar(0),oo.setScalar(0),so.setScalar(0),ao.fromBufferAttribute(e,t),oo.fromBufferAttribute(e,n),so.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ao,i.x),a.addScaledVector(oo,i.y),a.addScaledVector(so,i.z),a}static isFrontFacing(e,t,n,r){return Sa.subVectors(n,t),Ca.subVectors(e,t),Sa.cross(Ca).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Sa.subVectors(this.c,this.b),Ca.subVectors(this.a,this.b),Sa.cross(Ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ea.subVectors(r,n),eo.subVectors(i,n),no.subVectors(e,n);let s=Ea.dot(no),c=eo.dot(no);if(s<=0&&c<=0)return t.copy(n);ro.subVectors(e,r);let l=Ea.dot(ro),u=eo.dot(ro);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ea,a);io.subVectors(e,i);let f=Ea.dot(io),p=eo.dot(io);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(eo,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return to.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(to,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ea,a).addScaledVector(eo,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},lo=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(fo.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(fo.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=fo.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,fo):fo.fromBufferAttribute(r,t),fo.applyMatrix4(e.matrixWorld),this.expandByPoint(fo);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),po.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),po.copy(e.boundingBox)),po.applyMatrix4(e.matrixWorld),this.union(po)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,fo),fo.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(bo),xo.subVectors(this.max,bo),mo.subVectors(e.a,bo),ho.subVectors(e.b,bo),go.subVectors(e.c,bo),!To(wo,mo,ho,go,xo)))return!1;_o.subVectors(ho,mo),vo.subVectors(go,ho),yo.subVectors(mo,go);let t=[0,-_o.z,_o.y,0,-vo.z,vo.y,0,-yo.z,yo.y,_o.z,0,-_o.x,vo.z,0,-vo.x,yo.z,0,-yo.x,-_o.y,_o.x,0,-vo.y,vo.x,0,-yo.y,yo.x,0];return To(t,mo,ho,go,xo)?(So.crossVectors(_o,vo),t=[So.x,So.y,So.z],To(t,mo,ho,go,xo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fo).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fo).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(uo[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),uo[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),uo[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),uo[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),uo[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),uo[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),uo[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),uo[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(uo)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},uo=[new B,new B,new B,new B,new B,new B,new B,new B],fo=new B,po=new lo,mo=new B,ho=new B,go=new B,_o=new B,vo=new B,yo=new B,bo=new B,xo=new B,So=new B,Co=new B,wo=[1,0,0,0,1,0,0,0,1];function To(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Co.fromArray(e,a);let o=i.x*Math.abs(Co.x)+i.y*Math.abs(Co.y)+i.z*Math.abs(Co.z),s=t.dot(Co),c=n.dot(Co),l=r.dot(Co);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Eo=new B,es=new z,ts=0,ns=class extends rr{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ts++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=xn,this.updateRanges=[],this.gpuType=ue,this.version=0,this._normalizationScale=e===void 0?void 0:fr(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)es.fromBufferAttribute(this,t),es.applyMatrix3(e),this.setXY(t,es.x,es.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.applyMatrix3(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.applyMatrix4(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.applyNormalMatrix(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.transformDirection(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?pr(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?mr(e,this.array):Math.round(e*t)}},rs=class extends ns{constructor(e,t,n){super(new Uint16Array(e),t,n)}},is=class extends ns{constructor(e,t,n){super(new Uint32Array(e),t,n)}},as=class extends ns{constructor(e,t,n){super(new Float32Array(e),t,n)}},os=new lo,ss=new B,cs=new B,ls=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?os.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ss.subVectors(e,this.center);let t=ss.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ss,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(cs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ss.copy(e.center).add(cs)),this.expandByPoint(ss.copy(e.center).sub(cs)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},us=0,ds=new H,fs=new fa,ps=new B,ms=new lo,hs=new lo,gs=new B,_s=new B,vs=new B,ys=class e extends rr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:us++}),this.uuid=cr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?is:rs)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new V().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ds.makeRotationFromQuaternion(e),this.applyMatrix4(ds),this}rotateX(e){return ds.makeRotationX(e),this.applyMatrix4(ds),this}rotateY(e){return ds.makeRotationY(e),this.applyMatrix4(ds),this}rotateZ(e){return ds.makeRotationZ(e),this.applyMatrix4(ds),this}translate(e,t,n){return ds.makeTranslation(e,t,n),this.applyMatrix4(ds),this}scale(e,t,n){return ds.makeScale(e,t,n),this.applyMatrix4(ds),this}lookAt(e){return fs.lookAt(e),fs.updateMatrix(),this.applyMatrix4(fs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ps).negate(),this.translate(ps.x,ps.y,ps.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new as(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&I(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new lo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ms.setFromBufferAttribute(n),this.morphTargetsRelative?(_s.addVectors(this.boundingBox.min,ms.min),vs.addVectors(this.boundingBox.max,ms.max),this.boundingBox.expandByPoint(_s),this.boundingBox.expandByPoint(vs)):(this.boundingBox.expandByPoint(ms.min),this.boundingBox.expandByPoint(ms.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&L(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ls);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)L(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new B,1/0);else if(e){let n=this.boundingSphere.center;if(ms.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];hs.setFromBufferAttribute(n),this.morphTargetsRelative?(_s.addVectors(ms.min,hs.min),vs.addVectors(ms.max,hs.max),ms.expandByPoint(_s),ms.expandByPoint(vs)):(ms.expandByPoint(hs.min),ms.expandByPoint(hs.max))}ms.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)gs.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(gs));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)gs.fromBufferAttribute(a,t),o&&(ps.fromBufferAttribute(e,t),gs.add(ps)),r=Math.max(r,n.distanceToSquared(gs))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&L(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){L(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new ns(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new B,s[e]=new B;let l=new B,u=new B,d=new B,f=new z,p=new z,m=new z,h=new B,g=new B;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new B,b=new B,x=new B,S=new B;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new ns(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new B,i=new B,a=new B,o=new B,s=new B,c=new B,l=new B,u=new B;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)gs.fromBufferAttribute(e,t),gs.normalize(),e.setXYZ(t,gs.x,gs.y,gs.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new ns(a,r,i)}if(this.index===null)return I(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},bs=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=xn,this.updateRanges=[],this.version=0,this.uuid=cr()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=xs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=xs(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function xs(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=cr()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var Ss=new B,Cs=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:fr(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ss.fromBufferAttribute(this,t),Ss.applyMatrix4(e),this.setXYZ(t,Ss.x,Ss.y,Ss.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ss.fromBufferAttribute(this,t),Ss.applyNormalMatrix(e),this.setXYZ(t,Ss.x,Ss.y,Ss.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ss.fromBufferAttribute(this,t),Ss.transformDirection(e),this.setXYZ(t,Ss.x,Ss.y,Ss.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){En(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new ns(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){En(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?pr(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?mr(e,this.data.array):Math.round(e*t)}},ws=new B,Ts=new B,Es=new V,ec=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ws.subVectors(n,t).cross(Ts.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ws),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Es.getNormalMatrix(e),r=this.coplanarPoint(ws).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},tc=0,nc=class extends rr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tc++}),this.uuid=cr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bn,this.stencilZFail=bn,this.stencilZPass=bn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){I(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?I(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ec().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new z().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new z().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},rc=class extends nc{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ic,ac=new B,oc=new B,sc=new B,cc=new z,lc=new z,uc=new H,dc=new B,fc=new B,pc=new B,mc=new z,hc=new z,gc=new z,_c=class extends fa{constructor(e=new rc){if(super(),this.isSprite=!0,this.type=`Sprite`,ic===void 0){ic=new ys;let e=new bs(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ic.setIndex([0,1,2,0,2,3]),ic.setAttribute(`position`,new Cs(e,3,0,!1)),ic.setAttribute(`uv`,new Cs(e,2,3,!1))}this.geometry=ic,this.material=e,this.center=new z(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&L(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),oc.setFromMatrixScale(this.matrixWorld),uc.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),sc.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&oc.multiplyScalar(-sc.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;vc(dc.set(-.5,-.5,0),sc,a,oc,r,i),vc(fc.set(.5,-.5,0),sc,a,oc,r,i),vc(pc.set(.5,.5,0),sc,a,oc,r,i),mc.set(0,0),hc.set(1,0),gc.set(1,1);let o=e.ray.intersectTriangle(dc,fc,pc,!1,ac);if(o===null&&(vc(fc.set(-.5,.5,0),sc,a,oc,r,i),hc.set(0,1),(o=e.ray.intersectTriangle(dc,pc,fc,!1,ac))===null))return;let s=e.ray.origin.distanceTo(ac);s<e.near||s>e.far||t.push({distance:s,point:ac.clone(),uv:co.getInterpolation(ac,dc,fc,pc,mc,hc,gc,new z),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function vc(e,t,n,r,i,a){cc.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?lc.copy(cc):(lc.x=a*cc.x-i*cc.y,lc.y=i*cc.x+a*cc.y),e.copy(t),e.x+=lc.x,e.y+=lc.y,e.applyMatrix4(uc)}var yc=new B,bc=new B,xc=new B,Sc=new B,Cc=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,yc)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=yc.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(yc.copy(this.origin).addScaledVector(this.direction,t),yc.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){bc.copy(e).add(t).multiplyScalar(.5),xc.copy(t).sub(e).normalize(),Sc.copy(this.origin).sub(bc);let i=e.distanceTo(t)*.5,a=-this.direction.dot(xc),o=Sc.dot(this.direction),s=-Sc.dot(xc),c=Sc.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(bc).addScaledVector(xc,d),f}intersectSphere(e,t){if(e.radius<0)return null;yc.subVectors(e.center,this.origin);let n=yc.dot(this.direction),r=yc.dot(yc)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,yc)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,ee;if(y>=b&&y>=x?(w=s,D=u,A=p,ee=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,ee=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,ee=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let te=S/w,ne=C/w,re=1/w,ie=T-te*D,ae=E-ne*D,oe=O-te*A,se=k-ne*A,ce=j-te*ee,le=M-ne*ee,ue=ce*se-le*oe,de=ie*le-ae*ce,fe=oe*ae-se*ie;if(r){if(ue<0||de<0||fe<0)return null}else if((ue<0||de<0||fe<0)&&(ue>0||de>0||fe>0))return null;let pe=ue+de+fe;if(pe===0)return null;let me=re*(ue*D+de*A+fe*ee);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},wc=class extends nc{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bi,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Tc=new H,Ec=new Cc,el=new ls,tl=new B,nl=new B,rl=new B,il=new B,al=new B,ol=new B,sl=new B,cl=new z,ll=new z,ul=new z,dl=new oi,fl=new oi,pl=new B,ml=new B,hl=class extends fa{constructor(e=new ys,t=new wc){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){fl.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(dl.fromBufferAttribute(a[e],t),o?fl.addScaledVector(dl,r):fl.addScaledVector(dl.sub(n),r))}n.add(fl)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),el.copy(n.boundingSphere),el.applyMatrix4(i),Ec.copy(e.ray).recast(e.near),el.containsPoint(Ec.origin)===!1&&(Ec.intersectSphere(el,tl)===null||Ec.origin.distanceToSquared(tl)>(e.far-e.near)**2)||(Tc.copy(i).invert(),Ec.copy(e.ray).applyMatrix4(Tc),(n.boundingBox===null||Ec.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ec)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=gl(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=gl(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=gl(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=gl(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function gl(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,nl),e.getVertexAttribute(`position`,c,rl),e.getVertexAttribute(`position`,l,il);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;ml.copy(s),ml.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(ml);return c<n.near||c>n.far?null:{distance:c,point:ml.clone(),object:e}}(e,t,n,r,nl,rl,il,pl);if(u){let t=new B;co.getBarycoord(pl,nl,rl,il,t),i&&(e.getVertexAttribute(`uv`,s,cl),e.getVertexAttribute(`uv`,c,ll),e.getVertexAttribute(`uv`,l,ul),u.uv=new z().addScaledVector(cl,t.x).addScaledVector(ll,t.y).addScaledVector(ul,t.z)),a&&(e.getVertexAttribute(`uv1`,s,cl),e.getVertexAttribute(`uv1`,c,ll),e.getVertexAttribute(`uv1`,l,ul),u.uv1=new z().addScaledVector(cl,t.x).addScaledVector(ll,t.y).addScaledVector(ul,t.z)),o&&(e.getVertexAttribute(`normal`,s,al),e.getVertexAttribute(`normal`,c,ol),e.getVertexAttribute(`normal`,l,sl),u.normal=new B().addScaledVector(al,t.x).addScaledVector(ol,t.y).addScaledVector(sl,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new B,materialIndex:0};co.getNormal(nl,rl,il,n.normal),u.face=n,u.barycoord=t}return u}var _l=new oi,vl=new oi,yl=new oi,bl=new oi,xl=new oi,Sl=new B,Cl=new ls,wl=new H,Tl=new Cc,El=class extends hl{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=D,this.bindMatrix=new H,this.bindMatrixInverse=new H,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new lo),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Sl),this.boundingBox.expandByPoint(Sl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ls),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Sl),this.boundingSphere.expandByPoint(Sl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Cl.copy(this.boundingSphere),Cl.applyMatrix4(r),e.ray.intersectsSphere(Cl)!==!1&&(wl.copy(r).invert(),Tl.copy(e.ray).applyMatrix4(wl),this.boundingBox===null||Tl.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,Tl))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(xl.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,xl),n.x=xl.x,n.y=xl.y,n.z=xl.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new oi,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():I(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;vl.fromBufferAttribute(r.attributes.skinIndex,e),yl.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(_l.copy(t),t.set(0,0,0,0)):(_l.set(t.x,t.y,t.z,1),t.set(0,0,0)),_l.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=yl.getComponent(e);if(r!==0){let i=vl.getComponent(e);bl.copy(_l).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(bl,r)}}return t.isVector4&&(t.w=_l.w),t.applyMatrix4(this.bindMatrixInverse)}},eu=class extends fa{constructor(){super(),this.isBone=!0,this.type=`Bone`}},tu=class extends ai{constructor(e=null,t=1,n=1,r,i,a,o,s,c=j,l=j,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},nu=new H,ru=new H,iu=class e{constructor(e=[],t=[]){this.uuid=cr(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){I(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new H)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new H;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:ru;nu.multiplyMatrices(i,t[r]),nu.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new tu(t,e,e,ye,ue);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(I(`Skeleton: No bone found with UUID:`,r),i=new eu),this.bones.push(i),this.boneInverses.push(new H().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},au=class extends ns{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ou=new H,su=new H,cu=[],lu=new lo,uu=new H,du=new hl,fu=new ls,pu=class extends hl{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new au(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,uu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new lo),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ou),lu.copy(e.boundingBox).applyMatrix4(ou),this.boundingBox.union(lu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ls),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ou),fu.copy(e.boundingSphere).applyMatrix4(ou),this.boundingSphere.union(fu)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(du.geometry=this.geometry,du.material=this.material,du.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fu.copy(this.boundingSphere),fu.applyMatrix4(n),e.ray.intersectsSphere(fu)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ou),su.multiplyMatrices(n,ou),du.matrixWorld=su,du.raycast(e,cu);for(let e=0,n=cu.length;e<n;e++){let n=cu[e];n.instanceId=i,n.object=this,t.push(n)}cu.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new au(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new tu(new Float32Array(r*this.count),r,this.count,Se,ue));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},mu=new ls,hu=new z(.5,.5),gu=new B,_u=class{constructor(e=new ec,t=new ec,n=new ec,r=new ec,i=new ec,a=new ec){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Cn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),mu.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),mu.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(mu)}intersectsSprite(e){return mu.center.set(0,0,0),mu.radius=.7071067811865476+hu.distanceTo(e.center),mu.applyMatrix4(e.matrixWorld),this.intersectsSphere(mu)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(gu.x=r.normal.x>0?e.max.x:e.min.x,gu.y=r.normal.y>0?e.max.y:e.min.y,gu.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(gu)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},vu=new H,yu=class e{constructor(){this.coordinateSystem=Cn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];vu.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new _u),n[e].setFromProjectionMatrix(vu,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new _u),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},bu=class extends nc{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},xu=new B,Su=new B,Cu=new H,wu=new Cc,Tu=new ls,Eu=new B,ed=new B,td=class extends fa{constructor(e=new ys,t=new bu){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)xu.fromBufferAttribute(t,e-1),Su.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=xu.distanceTo(Su);e.setAttribute(`lineDistance`,new as(n,1))}else I(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Tu.copy(n.boundingSphere),Tu.applyMatrix4(r),Tu.radius+=i,e.ray.intersectsSphere(Tu)===!1)return;Cu.copy(r).invert(),wu.copy(e.ray).applyMatrix4(Cu);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=nd(this,e,wu,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=nd(this,e,wu,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=nd(this,e,wu,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=nd(this,e,wu,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function nd(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(xu.fromBufferAttribute(s,i),Su.fromBufferAttribute(s,a),n.distanceSqToSegment(xu,Su,Eu,ed)>r)return;Eu.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Eu);if(!(c<t.near||c>t.far))return{distance:c,point:ed.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var rd=new B,id=new B,ad=class extends td{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)rd.fromBufferAttribute(t,e),id.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+rd.distanceTo(id);e.setAttribute(`lineDistance`,new as(n,1))}else I(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},od=class extends td{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},sd=class extends nc{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},cd=new H,ld=new Cc,ud=new ls,dd=new B,fd=class extends fa{constructor(e=new ys,t=new sd){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ud.copy(n.boundingSphere),ud.applyMatrix4(r),ud.radius+=i,e.ray.intersectsSphere(ud)===!1)return;cd.copy(r).invert(),ld.copy(e.ray).applyMatrix4(cd);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);dd.fromBufferAttribute(l,n),pd(dd,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)dd.fromBufferAttribute(l,a),pd(dd,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function pd(e,t,n,r,i,a,o){let s=ld.distanceSqToPoint(e);if(s<n){let n=new B;ld.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var md=class extends ai{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},hd=class extends ai{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},gd=class extends ai{constructor(e,t,n=le,r,i,a,o=j,s=j,c,l=be,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ti(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},_d=class extends gd{constructor(e,t=le,n=301,r,i,a=j,o=j,s,c=be){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},vd=class extends ai{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},yd=class e extends ys{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new as(c,3)),this.setAttribute(`normal`,new as(l,3)),this.setAttribute(`uv`,new as(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new B;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},bd=class e extends ys{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new B,l=new z;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new as(a,3)),this.setAttribute(`normal`,new as(o,3)),this.setAttribute(`uv`,new as(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},xd=class e extends ys{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new B,_=new B,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new as(u,3)),this.setAttribute(`normal`,new as(d,3)),this.setAttribute(`uv`,new as(f,2));function _(n){let i=p,a=new z,m=new B,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Sd=class e extends ys{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new as(p,3)),this.setAttribute(`normal`,new as(m,3)),this.setAttribute(`uv`,new as(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Cd=class e extends ys{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new B,d=new B,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new as(p,3)),this.setAttribute(`normal`,new as(m,3)),this.setAttribute(`uv`,new as(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},wd=class e extends ys{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new B,f=new B,p=new B;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new as(c,3)),this.setAttribute(`normal`,new as(l,3)),this.setAttribute(`uv`,new as(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Td(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ef(i))i.isRenderTargetTexture?(I(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ef(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function t(e){let t={};for(let n=0;n<e.length;n++){let r=Td(e[n]);for(let e in r)t[e]=r[e]}return t}function ef(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function tf(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Sr.workingColorSpace}var nf={clone:Td,merge:t},rf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,af=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,of=class extends nc{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rf,this.fragmentShader=af,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Td(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new z().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new oi().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new H().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},sf=class extends of{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},cf=class extends nc{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},lf=class extends cf{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new z(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new U(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new U(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new U(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return R(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return tr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){tr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},uf=class extends nc{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type=`MeshPhongMaterial`,this.color=new U(0xffffff),this.specular=new U(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new z(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bi,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},df=class extends nc{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=hn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ff=class extends nc{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function pf(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function mf(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function hf(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function gf(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var _f=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},vf=class extends _f{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:dn,endingEnd:dn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case fn:i=e,o=2*t-n;break;case pn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case fn:a=e,s=2*n-t;break;case pn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},yf=class extends _f{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},bf=class extends _f{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},xf=class extends _f{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=wf(n,t,g,y,r);i[p]=Sf(x,o,_,b,m)}return i}};function Sf(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Cf(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function wf(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Sf(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Cf(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Tf=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=pf(t,this.TimeBufferType),this.values=pf(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:pf(e.times,Array),values:pf(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),mf(e.settings)&&(n.settings={inTangents:pf(e.settings.inTangents,Array),outTangents:pf(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new bf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new yf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new vf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new xf(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case sn:t=this.InterpolantFactoryMethodDiscrete;break;case cn:t=this.InterpolantFactoryMethodLinear;break;case ln:t=this.InterpolantFactoryMethodSmooth;break;case un:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return I(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return sn;case this.InterpolantFactoryMethodLinear:return cn;case this.InterpolantFactoryMethodSmooth:return ln;case this.InterpolantFactoryMethodBezier:return un}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;mf(this.settings)&&(Ef(this.settings.inTangents,e),Ef(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;mf(this.settings)&&(ep(this.settings.inTangents,e),ep(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(L(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(L(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){L(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){L(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){L(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ln,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,mf(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Ef(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ep(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Tf.prototype.ValueTypeName=``,Tf.prototype.TimeBufferType=Float32Array,Tf.prototype.ValueBufferType=Float32Array,Tf.prototype.DefaultInterpolation=cn;var tp=class extends Tf{constructor(e,t,n){super(e,t,n)}};tp.prototype.ValueTypeName=`bool`,tp.prototype.ValueBufferType=Array,tp.prototype.DefaultInterpolation=sn,tp.prototype.InterpolantFactoryMethodLinear=void 0,tp.prototype.InterpolantFactoryMethodSmooth=void 0;var np=class extends Tf{constructor(e,t,n,r){super(e,t,n,r)}};np.prototype.ValueTypeName=`color`;var rp=class extends Tf{constructor(e,t,n,r){super(e,t,n,r)}};rp.prototype.ValueTypeName=`number`;var ip=class extends _f{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)gr.slerpFlat(i,0,a,c-o,a,c,s);return i}},ap=class extends Tf{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ip(this.times,this.values,this.getValueSize(),e)}};ap.prototype.ValueTypeName=`quaternion`,ap.prototype.InterpolantFactoryMethodSmooth=void 0;var op=class extends Tf{constructor(e,t,n){super(e,t,n)}};op.prototype.ValueTypeName=`string`,op.prototype.ValueBufferType=Array,op.prototype.DefaultInterpolation=sn,op.prototype.InterpolantFactoryMethodLinear=void 0,op.prototype.InterpolantFactoryMethodSmooth=void 0;var sp=class extends Tf{constructor(e,t,n,r){super(e,t,n,r)}};sp.prototype.ValueTypeName=`vector`;var cp=class{constructor(e=``,t=-1,n=[],r=mn){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=cr(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(lp(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(Tf.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=hf(o);o=gf(o,1,c),s=gf(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new rp(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function lp(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return rp;case`vector`:case`vector2`:case`vector3`:case`vector4`:return sp;case`color`:return np;case`quaternion`:return ap;case`bool`:case`boolean`:return tp;case`string`:return op}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),mf(e.settings)&&(n.settings={inTangents:pf(e.settings.inTangents,Float32Array),outTangents:pf(e.settings.outTangents,Float32Array)}),n}var up={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(dp(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!dp(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function dp(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var fp=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},pp=class{constructor(e){this.manager=e===void 0?fp:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};pp.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var mp={},hp=class extends Error{constructor(e,t){super(e),this.response=t}},gp=class extends pp{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=up.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(mp[e]!==void 0){mp[e].push({onLoad:t,onProgress:n,onError:r});return}mp[e]=[],mp[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&I(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=mp[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new hp(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{up.add(`file:${e}`,t);let n=mp[e];delete mp[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=mp[e];if(n===void 0)throw this.manager.itemError(e),t;delete mp[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},_p=new WeakMap,vp=class extends pp{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=up.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=_p.get(a);e===void 0&&(e=[],_p.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=wn(`img`);function s(){l(),t&&t(this);let n=_p.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}_p.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),up.remove(`image:${e}`);let n=_p.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}_p.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),up.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},yp=class extends pp{constructor(e){super(e)}load(e,t,n,r){let i=new ai,a=new vp(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},bp=class extends fa{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},xp=class extends bp{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(fa.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Sp=new H,Cp=new B,wp=new B,Tp=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new z(512,512),this.mapType=ie,this.map=null,this.mapPass=null,this.matrix=new H,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new _u,this._frameExtents=new z(1,1),this._viewportCount=1,this._viewports=[new oi(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Cp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Cp),wp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(wp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Sp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Sp,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Sp)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ep=new B,em=new gr,tm=new B,nm=class extends fa{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new H,this.projectionMatrix=new H,this.projectionMatrixInverse=new H,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ep,em,tm),tm.x===1&&tm.y===1&&tm.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ep,em,tm.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Ep,em,tm),tm.x===1&&tm.y===1&&tm.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ep,em,tm.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},rm=new B,im=new z,am=new z,om=class extends nm{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=sr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(or*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return sr*2*Math.atan(Math.tan(or*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){rm.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(rm.x,rm.y).multiplyScalar(-e/rm.z),rm.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(rm.x,rm.y).multiplyScalar(-e/rm.z)}getViewSize(e,t){return this.getViewBounds(e,im,am),t.subVectors(am,im)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(or*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},sm=class extends Tp{constructor(){super(new om(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=sr*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},cm=class extends bp{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(fa.DEFAULT_UP),this.updateMatrix(),this.target=new fa,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new sm}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},lm=class extends Tp{constructor(){super(new om(90,1,.5,500)),this.isPointLightShadow=!0}},um=class extends bp{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new lm}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},dm=class extends nm{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},fm=class extends Tp{constructor(){super(new dm(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},pm=class extends bp{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(fa.DEFAULT_UP),this.updateMatrix(),this.target=new fa,this.shadow=new fm}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},mm=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},hm=new WeakMap,gm=class extends pp{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&I(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&I(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=up.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{hm.has(a)===!0?(r&&r(hm.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return up.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),hm.set(s,t),up.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});up.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},_m=-90,vm=1,ym=class extends fa{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new om(_m,vm,e,t);r.layers=this.layers,this.add(r);let i=new om(_m,vm,e,t);i.layers=this.layers,this.add(i);let a=new om(_m,vm,e,t);a.layers=this.layers,this.add(a);let o=new om(_m,vm,e,t);o.layers=this.layers,this.add(o);let s=new om(_m,vm,e,t);s.layers=this.layers,this.add(s);let c=new om(_m,vm,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},bm=class extends om{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},xm=RegExp(`[\\[\\]\\.:\\/]`,`g`),n=`[^\\[\\]\\.:\\/]`,r=`((?:WC+[\\/:])*)`.replace(`WC`,n),wm=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,n),Tm=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,n),Em=RegExp(`^`+r+`([^\\[\\]:\\/]+)?`+wm+Tm+`$`),eh=[`material`,`materials`,`bones`,`map`],th=[`__proto__`,`constructor`,`prototype`],nh=class{constructor(e,t,n){let r=n||rh.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},rh=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(xm,``)}static parseTrackName(e){let t=Em.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);eh.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){I(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(th.includes(r)||th.includes(n.objectIndex)||th.includes(i)||th.includes(a)){L(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){L(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){L(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){L(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){L(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){L(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){L(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){L(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){L(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){L(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};rh.Composite=nh,rh.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},rh.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},rh.prototype.GetterByBindingType=[rh.prototype._getValue_direct,rh.prototype._getValue_array,rh.prototype._getValue_arrayElement,rh.prototype._getValue_toArray],rh.prototype.SetterByBindingTypeAndVersioning=[[rh.prototype._setValue_direct,rh.prototype._setValue_direct_setNeedsUpdate,rh.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rh.prototype._setValue_array,rh.prototype._setValue_array_setNeedsUpdate,rh.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rh.prototype._setValue_arrayElement,rh.prototype._setValue_arrayElement_setNeedsUpdate,rh.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rh.prototype._setValue_fromArray,rh.prototype._setValue_fromArray_setNeedsUpdate,rh.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ih=new H,ah=class{constructor(e,t,n=0,r=1/0){this.ray=new Cc(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new xi,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):L(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return ih.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ih),this}intersectObject(e,t=!0,n=[]){return sh(e,this,n,t),n.sort(oh),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)sh(e[r],this,n,t);return n.sort(oh),n}};function oh(e,t){return e.distance-t.distance}function sh(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)sh(r[e],t,n,!0)}}function ch(e,t,n,r){let i=function(e){switch(e){case ie:case ae:return{byteLength:1,components:1};case se:case oe:case de:return{byteLength:2,components:1};case fe:case pe:return{byteLength:2,components:4};case le:case ce:case ue:return{byteLength:4,components:1};case he:case ge:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case _e:return e*t;case Se:case Ce:return e*t/i.components*i.byteLength;case we:case Te:return e*t*2/i.components*i.byteLength;case ve:return e*t*3/i.components*i.byteLength;case ye:case Ee:return e*t*4/i.components*i.byteLength;case et:case tt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case nt:case rt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case at:case st:return Math.max(e,16)*Math.max(t,8)/4;case it:case ot:return Math.max(e,8)*Math.max(t,8)/2;case ct:case lt:case dt:case ft:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ut:case N:case pt:case mt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ht:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case P:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case gt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case F:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case _t:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case vt:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case yt:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case bt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case xt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case St:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ct:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case wt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Tt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Et:case en:case tn:return Math.ceil(e/4)*Math.ceil(t/4)*16;case nn:case rn:return Math.ceil(e/4)*Math.ceil(t/4)*8;case an:case on:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}}),typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?I(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function lh(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function uh(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var W={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},dh=class extends ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new md(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new yd(5,5,5),i=new of({name:`CubemapFromEquirect`,uniforms:Td(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new hl(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=te),new ym(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},fh=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ym(1,10,null),this._boxMesh=new hl(new yd(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=gh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=hh(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ph(e,t,n){return new dh(e,{minFilter:re,generateMipmaps:t,type:de,colorSpace:_n,depthBuffer:n})}function mh(e,t,n){return new of({name:e,uniforms:t,vertexShader:W.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function hh(e){return mh(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function gh(e){return mh(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var _h=256,vh=256,yh=512,bh=class{constructor(e){this._cubeMapGenerator=new fh(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(dr(6/i),16),_h),o=Math.min(2*a,vh),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=ph(a,!1,!1),n.texture.minFilter=te);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=mh(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(dr(n),vh),yh);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ph(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},G={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new V}},envmap:{envMap:{value:null},envMapRotation:{value:new V},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new V}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new V}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new V},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new V},normalScale:{value:new z(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new V},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new V}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new V}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new V}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0},uvTransform:{value:new V}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new z(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}}},xh={basic:{uniforms:t([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:W.meshbasic_vert,fragmentShader:W.meshbasic_frag},lambert:{uniforms:t([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:W.meshlambert_vert,fragmentShader:W.meshlambert_frag},phong:{uniforms:t([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:W.meshphong_vert,fragmentShader:W.meshphong_frag},standard:{uniforms:t([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag},toon:{uniforms:t([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new U(0)}}]),vertexShader:W.meshtoon_vert,fragmentShader:W.meshtoon_frag},matcap:{uniforms:t([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:W.meshmatcap_vert,fragmentShader:W.meshmatcap_frag},points:{uniforms:t([G.points,G.fog]),vertexShader:W.points_vert,fragmentShader:W.points_frag},dashed:{uniforms:t([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:W.linedashed_vert,fragmentShader:W.linedashed_frag},depth:{uniforms:t([G.common,G.displacementmap]),vertexShader:W.depth_vert,fragmentShader:W.depth_frag},normal:{uniforms:t([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:W.meshnormal_vert,fragmentShader:W.meshnormal_frag},sprite:{uniforms:t([G.sprite,G.fog]),vertexShader:W.sprite_vert,fragmentShader:W.sprite_frag},background:{uniforms:{uvTransform:{value:new V},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:W.background_vert,fragmentShader:W.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new V}},vertexShader:W.backgroundCube_vert,fragmentShader:W.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:W.cube_vert,fragmentShader:W.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:W.equirect_vert,fragmentShader:W.equirect_frag},distance:{uniforms:t([G.common,G.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:W.distance_vert,fragmentShader:W.distance_frag},shadow:{uniforms:t([G.lights,G.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:W.shadow_vert,fragmentShader:W.shadow_frag}};xh.physical={uniforms:t([xh.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new V},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new V},clearcoatNormalScale:{value:new z(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new V},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new V},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new V},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new V},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new V},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new V},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new V},transmissionSamplerSize:{value:new z},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new V},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new V},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new V},anisotropyVector:{value:new z},anisotropyMap:{value:null},anisotropyMapTransform:{value:new V}}]),vertexShader:W.meshphysical_vert,fragmentShader:W.meshphysical_frag};var Sh={r:0,b:0,g:0},Ch=new H,wh=new V;wh.set(-1,0,0,0,1,0,0,0,1);function Th(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new bh(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(Sh,tf(e)),n.buffers.color.setClear(Sh.r,Sh.g,Sh.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new hl(new yd(1,1,1),new of({name:`BackgroundCubeMaterial`,uniforms:Td(xh.backgroundCube.uniforms),vertexShader:xh.backgroundCube.vertexShader,fragmentShader:xh.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ch.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wh),l.material.toneMapped=Sr.getTransfer(i.colorSpace)!==yn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new hl(new Sd(2,2),new of({name:`BackgroundMaterial`,uniforms:Td(xh.background.uniforms),vertexShader:xh.background.vertexShader,fragmentShader:xh.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Sr.getTransfer(i.colorSpace)!==yn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function Eh(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function eg(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function tg(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(I(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&I(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&I(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function ng(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ec,s=new V,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var rg=256,ig=3,ag=20,og=256,sg=16,cg=3,lg=new B,ug=new U,dg=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new fh(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=lg}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(ug));let h=new ym(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(rg,dr(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?rg:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ph(e,!1,!1),n=Math.log2(e)-ig;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ph(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=mh(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${og}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=mh(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:sg}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/sg);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-cg)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(og*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=mh(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${ag}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function fg(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new dg(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new dg(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new dh(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function pg(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&tr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function mg(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?is:rs)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function hg(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function gg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:L(`WebGLInfo: Unknown draw mode:`,r)}}}}function _g(e,t,n){let r=new WeakMap,i=new oi;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new li(h,p,m,u);g.type=ue,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new z(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function vg(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var yg={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function bg(e,t,n,r,i,a){let o=new ci(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ys;u.setAttribute(`position`,new as([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new as([0,2,0,0,2,0],2));let d=new sf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new hl(u,d),p=new dm(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ci(t,n,{type:de,depthBuffer:!1,stencilBuffer:!1}),c=new ci(t,n,{type:de,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new gd(t,n),a===!0&&(l.format=xe,l.type=me)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Sr.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=yg[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var xg=new ai,Sg=new gd(1,1),Cg=new _d(1),wg=new li,Tg=new e,Eg=new md,e_=[],t_=[],n_=new Float32Array(16),r_=new Float32Array(9),i_=new Float32Array(4);function a_(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=e_[i];if(a===void 0&&(a=new Float32Array(i),e_[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function o_(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function s_(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function c_(e,t){let n=t_[t];n===void 0&&(n=new Int32Array(t),t_[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function l_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function u_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(o_(n,t))return;e.uniform2fv(this.addr,t),s_(n,t)}}function d_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(o_(n,t))return;e.uniform3fv(this.addr,t),s_(n,t)}}function f_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(o_(n,t))return;e.uniform4fv(this.addr,t),s_(n,t)}}function p_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(o_(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),s_(n,t)}else{if(o_(n,r))return;i_.set(r),e.uniformMatrix2fv(this.addr,!1,i_),s_(n,r)}}function m_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(o_(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),s_(n,t)}else{if(o_(n,r))return;r_.set(r),e.uniformMatrix3fv(this.addr,!1,r_),s_(n,r)}}function h_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(o_(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),s_(n,t)}else{if(o_(n,r))return;n_.set(r),e.uniformMatrix4fv(this.addr,!1,n_),s_(n,r)}}function g_(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function __(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(o_(n,t))return;e.uniform2iv(this.addr,t),s_(n,t)}}function v_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(o_(n,t))return;e.uniform3iv(this.addr,t),s_(n,t)}}function y_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(o_(n,t))return;e.uniform4iv(this.addr,t),s_(n,t)}}function b_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function x_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(o_(n,t))return;e.uniform2uiv(this.addr,t),s_(n,t)}}function S_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(o_(n,t))return;e.uniform3uiv(this.addr,t),s_(n,t)}}function C_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(o_(n,t))return;e.uniform4uiv(this.addr,t),s_(n,t)}}function w_(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function T_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?w_(Sg):xg,n.setTexture2D(t||a,i)}function E_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Tg,i)}function e1(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?w_(Cg):Eg,n.setTextureCube(t||a,i)}function t1(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||wg,i)}function n1(e,t){e.uniform1fv(this.addr,t)}function r1(e,t){let n=a_(t,this.size,2);e.uniform2fv(this.addr,n)}function i1(e,t){let n=a_(t,this.size,3);e.uniform3fv(this.addr,n)}function a1(e,t){let n=a_(t,this.size,4);e.uniform4fv(this.addr,n)}function o1(e,t){let n=a_(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function s1(e,t){let n=a_(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function c1(e,t){let n=a_(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function l1(e,t){e.uniform1iv(this.addr,t)}function u1(e,t){e.uniform2iv(this.addr,t)}function d1(e,t){e.uniform3iv(this.addr,t)}function f1(e,t){e.uniform4iv(this.addr,t)}function p1(e,t){e.uniform1uiv(this.addr,t)}function m1(e,t){e.uniform2uiv(this.addr,t)}function h1(e,t){e.uniform3uiv(this.addr,t)}function g1(e,t){e.uniform4uiv(this.addr,t)}function _1(e,t,n){let r=this.cache,i=t.length,a=c_(n,i),o;o_(r,a)||(e.uniform1iv(this.addr,a),s_(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?w_(Sg):xg;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function v1(e,t,n){let r=this.cache,i=t.length,a=c_(n,i);o_(r,a)||(e.uniform1iv(this.addr,a),s_(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Tg,a[e])}function y1(e,t,n){let r=this.cache,i=t.length,a=c_(n,i),o;o_(r,a)||(e.uniform1iv(this.addr,a),s_(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?w_(Cg):Eg;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function b1(e,t,n){let r=this.cache,i=t.length,a=c_(n,i);o_(r,a)||(e.uniform1iv(this.addr,a),s_(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||wg,a[e])}var x1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return l_;case 35664:return u_;case 35665:return d_;case 35666:return f_;case 35674:return p_;case 35675:return m_;case 35676:return h_;case 5124:case 35670:return g_;case 35667:case 35671:return __;case 35668:case 35672:return v_;case 35669:case 35673:return y_;case 5125:return b_;case 36294:return x_;case 36295:return S_;case 36296:return C_;case 35678:case 36198:case 36298:case 36306:case 35682:return T_;case 35679:case 36299:case 36307:return E_;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}(t.type)}},S1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return n1;case 35664:return r1;case 35665:return i1;case 35666:return a1;case 35674:return o1;case 35675:return s1;case 35676:return c1;case 5124:case 35670:return l1;case 35667:case 35671:return u1;case 35668:case 35672:return d1;case 35669:case 35673:return f1;case 5125:return p1;case 36294:return m1;case 36295:return h1;case 36296:return g1;case 35678:case 36198:case 36298:case 36306:case 35682:return _1;case 35679:case 36299:case 36307:return v1;case 35680:case 36300:case 36308:case 36293:return y1;case 36289:case 36303:case 36311:case 36292:return b1}}(t.type)}},C1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},w1=/(\w+)(\])?(\[|\.)?/g;function T1(e,t){e.seq.push(t),e.map[t.id]=t}function E1(e,t,n){let r=e.name,i=r.length;for(w1.lastIndex=0;;){let a=w1.exec(r),o=w1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){T1(n,l===void 0?new x1(s,e,t):new S1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new C1(s),T1(n,e)),n=e}}}var e0=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);E1(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function t0(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var n0=37297,r0=0,i0=new V;function a0(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var o0={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},s0=new B;function c0(e){return e!==``}function l0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function u0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var d0=/^[ \t]*#include +<([\w\d./]+)>/gm;function f0(e){return e.replace(d0,p0)}function p0(e,t){let n=W[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return f0(n)}var m0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function h0(e){return e.replace(m0,g0)}function g0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function _0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var v0={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},y0={302:`ENVMAP_MODE_REFRACTION`},b0={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function x0(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return v0[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:y0[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:b0[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(c0).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(c0).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(c0).join(`
`)).length>0&&(g+=`
`)):(h=[_0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(c0).join(`
`),g=[_0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:W.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=o0[t];return n===void 0?(I(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,W.colorspace_pars_fragment,function(e,t){let n=function(e){Sr._getMatrix(i0,Sr.workingColorSpace,e);let t=`mat3( ${i0.elements.map(e=>e.toFixed(4))} )`;switch(Sr.getTransfer(e)){case vn:return[t,`LinearTransferOETF`];case yn:return[t,`sRGBTransferOETF`];default:return I(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(Sr.getLuminanceCoefficients(s0),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${s0.x.toFixed(4)}, ${s0.y.toFixed(4)}, ${s0.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(c0).join(`
`)),o=f0(o),o=l0(o,n),o=u0(o,n),s=f0(s),s=l0(s,n),s=u0(s,n),o=h0(o),s=h0(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=t0(i,i.VERTEX_SHADER,v),x=t0(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=a0(i,b,`vertex`),n=a0(i,x,`fragment`);L(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):I(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new e0(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,n0)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=r0++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var S0=0,C0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new w0(e),t.set(e,n)),n}},w0=class{constructor(e){this.id=S0++,this.code=e,this.usedTimes=0}};function T0(e,t,n,r,i,a){let o=new xi,s=new C0,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&I(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=xh[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,te=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,ie=!!x,ae=ie&&x.isPMREMTexture===!0,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,le=!!i.normalMap,ue=!!i.displacementMap,de=!!i.emissiveMap,fe=!!i.metalnessMap,pe=!!i.roughnessMap,me=i.anisotropy>0,he=i.clearcoat>0,ge=i.diffuseRoughness>0,_e=i.dispersion>0,ve=i.retroreflectivity>0,ye=i.iridescence>0,be=i.sheen>0,xe=i.transmission>0,Se=me&&!!i.anisotropyMap,Ce=he&&!!i.clearcoatMap,we=he&&!!i.clearcoatNormalMap,Te=he&&!!i.clearcoatRoughnessMap,Ee=ge&&!!i.diffuseRoughnessMap,et=ye&&!!i.iridescenceMap,tt=ye&&!!i.iridescenceThicknessMap,nt=be&&!!i.sheenColorMap,rt=be&&!!i.sheenRoughnessMap,it=!!i.specularMap,at=!!i.specularColorMap,ot=!!i.specularIntensityMap,st=xe&&!!i.transmissionMap,ct=xe&&!!i.thicknessMap,lt=!!i.gradientMap,ut=!!i.alphaMap,dt=i.alphaTest>0,ft=!!i.alphaHash,N=!!i.extensions,pt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(pt=e.toneMapping);let mt=ae?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ht={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:te,batchingColor:te&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Sr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:ie,envMapMode:ie&&x.mapping,envMapPMREM:ae,envMapMaxLod:ae?mt.length-1:null,envMapSize:ae?mt[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:le,displacementMap:ue,emissiveMap:de,normalMapObjectSpace:le&&i.normalMapType===1,normalMapTangentSpace:le&&i.normalMapType===0,packedNormalMap:le&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:fe,roughnessMap:pe,anisotropy:me,anisotropyMap:Se,clearcoat:he,clearcoatMap:Ce,clearcoatNormalMap:we,clearcoatRoughnessMap:Te,diffuseRoughness:ge,diffuseRoughnessMap:Ee,dispersion:_e,retroreflection:ve,iridescence:ye,iridescenceMap:et,iridescenceThicknessMap:tt,sheen:be,sheenColorMap:nt,sheenRoughnessMap:rt,specularMap:it,specularColorMap:at,specularIntensityMap:ot,transmission:xe,transmissionMap:st,thicknessMap:ct,gradientMap:lt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ut,alphaTest:dt,alphaHash:ft,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:oe&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:le&&p(i.normalMap.channel),displacementMapUv:ue&&p(i.displacementMap.channel),emissiveMapUv:de&&p(i.emissiveMap.channel),metalnessMapUv:fe&&p(i.metalnessMap.channel),roughnessMapUv:pe&&p(i.roughnessMap.channel),anisotropyMapUv:Se&&p(i.anisotropyMap.channel),clearcoatMapUv:Ce&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:we&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Te&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Ee&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:et&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:tt&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:nt&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:rt&&p(i.sheenRoughnessMap.channel),specularMapUv:it&&p(i.specularMap.channel),specularColorMapUv:at&&p(i.specularColorMap.channel),specularIntensityMapUv:ot&&p(i.specularIntensityMap.channel),transmissionMapUv:st&&p(i.transmissionMap.channel),thicknessMapUv:ct&&p(i.thicknessMap.channel),alphaMapUv:ut&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(le||me),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||ut),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&le===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:pt,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&Sr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:de&&i.emissiveMap.isVideoTexture===!0&&Sr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:N&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(N&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ht.vertexUv1s=c.has(1),ht.vertexUv2s=c.has(2),ht.vertexUv3s=c.has(3),c.clear(),ht},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=xh[t];n=nf.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new x0(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function E0(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function ev(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function tv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function nv(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||ev),r.length>1&&r.sort(t||tv),i.length>1&&i.sort(t||tv)}}}function rv(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new nv,e.set(t,[i])):n>=r.length?(i=new nv,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function iv(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new B,color:new U};break;case`SpotLight`:n={position:new B,direction:new B,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new B,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new B,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new B,halfWidth:new B,halfHeight:new B}}return e[t.id]=n,n}}}var av=0;function ov(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function sv(e){let t=new iv,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new z,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new B,a=new H,o=new H;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(ov);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=av++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function cv(e){let t=new sv(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function lv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new cv(e),t.set(n,[a])):r>=i.length?(a=new cv(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var uv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,fv=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],pv=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],mv=new H,hv=new B,gv=new B;function _v(e,t,n){let r=new _u,i=new z,a=new z,o=new oi,s=new df,c=new ff,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new of({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new z},radius:{value:4}},vertexShader:uv,fragmentShader:dv}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ys;m.setAttribute(`position`,new ns(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new hl(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(I(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){I(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){I(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ci(i.x,i.y,{format:we,type:de,minFilter:te,magFilter:te,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new gd(i.x,i.y,ue),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=be,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=j,d.map.depthTexture.magFilter=j}else l.isPointLight?(d.map=new dh(i.x),d.map.depthTexture=new _d(i.x,le)):(d.map=new ci(i.x,i.y),d.map.depthTexture=new gd(i.x,i.y,le)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=be,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=te,d.map.depthTexture.magFilter=te):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=j,d.map.depthTexture.magFilter=j);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),hv.setFromMatrixPosition(l.matrixWorld),e.position.copy(hv),gv.copy(e.position),gv.add(fv[t]),e.up.copy(pv[t]),e.lookAt(gv),e.updateMatrixWorld(),n.makeTranslation(-hv.x,-hv.y,-hv.z),mv.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(mv,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ci(i.x,i.y,{format:we,type:de}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function vv(e,t){let n=new function(){let t=!1,n=new oi,r=null,i=new oi(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=nr[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let ee=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new oi().fromArray(ne),ae=new oi().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),pe(!1),me(1),ce(e.CULL_FACE),fe(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function le(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ue={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ue[103]=e.MIN,ue[104]=e.MAX;let de={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function fe(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(le(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:L(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:L(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:L(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:L(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ue[n],ue[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(de[r],de[i],de[o],de[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function pe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function me(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function he(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):le(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:le,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:fe,setMaterial:function(t,a){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),pe(o),t.blending===1&&t.transparent===!1?fe(0):fe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),he(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:pe,setCullFace:me,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:he,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),ee!==t&&(e.activeTexture(t),ee=t)},bindTexture:function(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+k-1:ee);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=te[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){L(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){L(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},ee=null,te={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function yv(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new z,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):wn(`canvas`)}function v(e,t,n){let r=1,i=et(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),I(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&I(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];I(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||I(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?vn:Sr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,I(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){ae(e.target)}function ie(e){oe(e.target)}function ae(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&se(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function oe(t){t.removeEventListener(`dispose`,ie),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ae(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function se(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let ce=0;function le(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)I(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)I(`WebGLRenderer: Texture marked for update but image is incomplete`);else{_e(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ue(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=he(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Sr.getPrimaries(Sr.workingColorSpace),r=o.colorSpace===``?null:Sr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Ee(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(me(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===xe,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=et(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let de={[O]:e.REPEAT,[k]:e.CLAMP_TO_EDGE,[A]:e.MIRRORED_REPEAT},fe={[j]:e.NEAREST,[M]:e.NEAREST_MIPMAP_NEAREST,[ee]:e.NEAREST_MIPMAP_LINEAR,[te]:e.LINEAR,[ne]:e.LINEAR_MIPMAP_NEAREST,[re]:e.LINEAR_MIPMAP_LINEAR},pe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function me(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&tr(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=j,s=s!==1003&&s!==1006&&a.mipmaps.length>0?M:j),e.texParameteri(n,e.TEXTURE_WRAP_S,de[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,de[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,de[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,fe[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,fe[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,pe[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function he(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&se(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ge(e,t,n){return Math.floor(Math.floor(e/n)/t)}function _e(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=he(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Sr.getPrimaries(Sr.workingColorSpace),r=o.colorSpace===``?null:Sr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=Ee(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);me(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===xe,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ge(n.start,r.width,4),c=ge(t.start,r.width,4);n.start<=i+1&&a===c&&ge(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=ch(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?I(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=ch(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=et(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=et(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ve(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,we(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ye(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Te(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,we(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,we(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Te(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,we(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,we(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function be(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ue(i.depthTexture,0):le(i.depthTexture,0);let u=c.__webglTexture,d=we(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Te(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Se(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)be(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?be(i.__webglFramebuffer[0],t,0):be(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ye(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ye(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let Ce=[];function we(e){return Math.min(i.maxSamples,e.samples)}function Te(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Ee(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Sr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&I(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):L(`WebGLTextures: Unsupported texture color space:`,n)),t}function et(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ce;return e>=i.maxTextures&&I(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ce+=1,e},this.resetTextureUnits=function(){ce=0},this.getTextureUnits=function(){return ce},this.setTextureUnits=function(e){ce=e},this.setTexture2D=le,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?_e(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?_e(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ue,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ve(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Se(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ie),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Te(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=we(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ye(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),me(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ve(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),me(c,a),ve(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),me(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ve(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ve(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&Se(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(Te(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ce.length=0,Ce.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ce.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ce))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=Te,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?oe(t):ae(t))}m.clear(),d.clear()}}function bv(e,t){return{convert:function(n,r=``){let i,a=Sr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var xv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Cv=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new vd(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new of({vertexShader:xv,fragmentShader:Sv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new hl(new Sd(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},wv=class extends rr{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Cv,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new z,C=null,w=null,T=new om;T.viewport=new oi;let E=new om;E.viewport=new oi;let D=[T,E],O=new bm,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ha,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ha,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ha,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&I(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,ee),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?xe:be,a=_.stencil?me:le);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ci(d.textureWidth,d.textureHeight,{format:ye,type:ie,depthTexture:new gd(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ci(f.framebufferWidth,f.framebufferHeight,{format:ye,type:ie,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;te(O,i);for(let e=0;e<a.length;e++)te(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=sr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null,re=new lh;re.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new om,o.layers.enable(n),o.viewport=new oi,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new vd,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},Tv=new H,Ev=new V;Ev.set(-1,0,0,0,1,0,0,0,1);function ey(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Tv.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Ev),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,tf(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function ty(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?I(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):I(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var ny=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ry=null,iy=class{constructor(e={}){let{canvas:t=function(){let e=wn(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ie}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Ee,Te,Ce]),g=new Set([ie,le,se,me,fe,pe]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,A=null,j=null;this._outputColorSpace=gn;let M=0,ee=0,ne=null,ae=-1,oe=null,ce=new oi,ue=new oi,he=null,ge=new U(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,et=new oi(0,0,ve,ye),tt=new oi(0,0,ve,ye),nt=!1,rt=new _u,it=new yu,at=!1,ot=!1,st=new H,ct=new B,lt=new oi,ut={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},dt=!1;function ft(){return ne===null?be:1}let N=n;function pt(e,n){return t.getContext(e,n)}let mt,ht,P,gt,F,_t,vt,yt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,rn,an,on,sn,cn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,dn,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),N===null){let t=`webgl2`;if((N=pt(t,e))===null)throw pt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ln()}catch(e){throw t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),L(`WebGLRenderer: `+e.message),e}function ln(){mt=new pg(N),mt.init(),on=new bv(N,mt),ht=new tg(N,mt,e,on),P=new vv(N,mt),ht.reversedDepthBuffer&&d&&P.buffers.depth.setReversed(!0),O=N.createFramebuffer(),A=N.createFramebuffer(),j=N.createFramebuffer(),gt=new gg(N),F=new E0,_t=new yv(N,mt,P,F,ht,on,gt),vt=new fg(T),yt=new uh(N),sn=new Eh(N,yt),bt=new mg(N,yt,gt,sn),xt=new vg(N,bt,yt,sn,gt),nn=new _g(N,ht,_t),Et=new ng(F),St=new T0(T,vt,mt,ht,sn,Et),Ct=new ey(T,F),wt=new rv,Tt=new lv(mt),tn=new Th(T,vt,P,xt,p,s),en=new _v(T,xt,ht),cn=new ty(N,gt,ht,P),rn=new eg(N,mt,gt),an=new hg(N,mt,gt),gt.programs=St.programs,T.capabilities=ht,T.extensions=mt,T.properties=F,T.renderLists=wt,T.shadowMap=en,T.state=P,T.info=gt}m!==1009&&(w=new bg(m,t.width,t.height,o,r,i));let un=new wv(T,N);function dn(e){e.preventDefault(),En(`WebGLRenderer: Context Lost.`),E=!0}function fn(){En(`WebGLRenderer: Context Restored.`),E=!1;let e=gt.autoReset,t=en.enabled,n=en.autoUpdate,r=en.needsUpdate,i=en.type;ln(),gt.autoReset=e,en.enabled=t,en.autoUpdate=n,en.needsUpdate=r,en.type=i}function pn(e){L(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=F.get(e).programs;t!==void 0&&(t.forEach(function(e){St.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&St.releaseShaderCache(e)})(e),F.remove(e)}(t)}function hn(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),at===!0&&Et.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,rr(e,t,r),e.side=0,e.needsUpdate=!0,rr(e,t,r),e.side=2):rr(e,t,r)}this.xr=un,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=mt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=mt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&e!==be&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){un.isPresenting?I(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)L(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){I(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ce)},this.getViewport=function(e){return e.copy(et)},this.setViewport=function(e,t,n,r){e.isVector4?et.set(e.x,e.y,e.z,e.w):et.set(e,t,n,r),P.viewport(ce.copy(et).multiplyScalar(ft()).round())},this.getScissor=function(e){return e.copy(tt)},this.setScissor=function(e,t,n,r){e.isVector4?tt.set(e.x,e.y,e.z,e.w):tt.set(e,t,n,r),P.scissor(ue.copy(tt).multiplyScalar(ft()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(e){P.setScissorTest(nt=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(tn.getClearColor())},this.setClearColor=function(){tn.setClearColor(...arguments)},this.getClearAlpha=function(){return tn.getClearAlpha()},this.setClearAlpha=function(){tn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ne!==null){let t=ne.texture.format;e=h.has(t)}if(e){let e=ne.texture.type,t=g.has(e),n=tn.getClearColor(),r=tn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,N.clearBufferuiv(N.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,N.clearBufferiv(N.COLOR,0,v))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),w!==null&&w.dispose(),tn.dispose(),wt.dispose(),Tt.dispose(),_t.dispose(),F.dispose(),vt.dispose(),xt.dispose(),bt.dispose(),sn.dispose(),cn.dispose(),St.dispose(),un.dispose(),un.removeEventListener(`sessionstart`,vn),un.removeEventListener(`sessionend`,yn),bn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ut);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=ut),_t.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=ne===null?T.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:Sr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=vt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=F.get(r),b=x.state.lights;if(at===!0&&(ot===!0||e!==oe)){let t=e===oe&&r.id===ae;Et.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Et.numPlanes||v.numIntersection!==Et.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===nr(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=F.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=rr(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):rr(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,A=!1,j=w.getUniforms(),M=v.uniforms;if(P.useProgram(w.program)&&(A=O=E=!0),r.id!==ae&&(ae=r.id,O=!0),E||oe!==e){P.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),j.setValue(N,`projectionMatrix`,e.projectionMatrix),j.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=j.map.cameraPosition;t!==void 0&&t.setValue(N,ct.setFromMatrixPosition(e.matrixWorld)),ht.logarithmicDepthBuffer&&j.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&j.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),oe!==e&&(oe=e,A=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&j.setValue(N,`sunShadowMap`,b.state.sunShadowMap,_t),b.state.directionalShadowMap.length>0&&j.setValue(N,`directionalShadowMap`,b.state.directionalShadowMap,_t),b.state.spotShadowMap.length>0&&j.setValue(N,`spotShadowMap`,b.state.spotShadowMap,_t),b.state.pointShadowMap.length>0&&j.setValue(N,`pointShadowMap`,b.state.pointShadowMap,_t)),i.isSkinnedMesh){j.setOptional(N,i,`bindMatrix`),j.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),j.setValue(N,`boneTexture`,e.boneTexture,_t))}i.isBatchedMesh&&(j.setOptional(N,i,`batchingTexture`),j.setValue(N,`batchingTexture`,i._matricesTexture,_t),j.setOptional(N,i,`batchingIdTexture`),j.setValue(N,`batchingIdTexture`,i._indirectTexture,_t),j.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&j.setValue(N,`batchingColorTexture`,i._colorsTexture,_t));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&nn.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,j.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(M.envMapIntensity.value=t.environmentIntensity),M.dfgLUT!==void 0&&(M.dfgLUT.value=(ry===null&&(ry=new tu(ny,16,16,we,de),ry.name=`DFG_LUT`,ry.minFilter=te,ry.magFilter=te,ry.wrapS=k,ry.wrapT=k,ry.generateMipmaps=!1,ry.needsUpdate=!0),ry)),O){if(j.setValue(N,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(M,A),a&&r.fog===!0&&Ct.refreshFogUniforms(M,a),Ct.refreshMaterialUniforms(M,r,be,ye,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;M.probesSH.value=e.textures,M.probesMin.value=e.min,M.probesMax.value=e.max,M.probesResolution.value=e.resolution,M.probesIntensity.value=e.intensity}e0.upload(N,ir(v),M,_t)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(e0.upload(N,ir(v),M,_t),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&j.setValue(N,`center`,i.center),j.setValue(N,`modelViewMatrix`,i.modelViewMatrix),j.setValue(N,`normalMatrix`,i.normalMatrix),j.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];cn.update(n,w),cn.bind(n,w)}}return w}(e,t,n,r,i);P.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=bt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;sn.setup(i,r,s,n,c);let h,g=rn;if(c!==null&&(h=yt.get(c),(g=an).setIndex(h)),i.isMesh)r.wireframe===!0?(P.setLineWidth(r.wireframeLinewidth*ft()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),P.setLineWidth(e*ft()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(mt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?yt.get(c).bytesPerElement:1,o=F.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Tt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ot=this.localClippingEnabled,(at=Et.init(this.clippingPlanes,ot))===!0&&Et.setGlobalState(this.clippingPlanes,t),D!==null&&en.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hn(o,n,t,e),r.add(o)}else hn(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=F.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}mt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _n=null;function vn(){bn.stop()}function yn(){bn.start()}let bn=new lh;function xn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?it:rt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&lt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(st);let i=xt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,lt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?it:rt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=xt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),lt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),lt.copy(e.boundingSphere.center)),lt.applyMatrix4(e.matrixWorld).applyMatrix4(st)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,lt.z,s,t)}}else a.visible&&b.push(e,i,a,n,lt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)xn(i[e],t,n,r)}function Sn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),at===!0&&Et.setGlobalState(T.clippingPlanes,n),r&&P.viewport(ce.copy(r)),i.length>0&&er(i,t,n),a.length>0&&er(a,t,n),o.length>0&&er(o,t,n),P.buffers.depth.setTest(!0),P.buffers.depth.setMask(!0),P.buffers.color.setMask(!0),P.setPolygonOffset(!1)}function Tn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=mt.has(`EXT_color_buffer_half_float`)||mt.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ci(1,1,{generateMipmaps:!0,type:e?de:ie,minFilter:re,samples:Math.max(4,ht.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Sr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ce;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ge),(_e=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),dt&&tn.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),at===!0&&Et.setGlobalState(T.clippingPlanes,r),er(e,n,r),_t.updateMultisampleRenderTarget(a),_t.updateRenderTargetMipmap(a),mt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,tr(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(_t.updateMultisampleRenderTarget(a),_t.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ge,_e),d!==void 0&&(r.viewport=d),T.toneMapping=u}function er(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&tr(o,t,n,s,l,c)}}function tr(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function nr(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function rr(e,t,n){t.isScene!==!0&&(t=ut);let r=F.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=St.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=St.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=vt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return ar(e,s),d}else s.uniforms=St.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=St.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Et.uniform),ar(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=nr(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ir(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=e0.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function ar(e,t){let n=F.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function or(e){let t=F.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ht.textureFormatReadable(e.format),t.__typeReadable=ht.textureTypeReadable(e.type)),t}bn.setAnimationLoop(function(e){_n&&_n(e)}),typeof self<`u`&&bn.setContext(self),this.setAnimationLoop=function(e){_n=e,un.setAnimationLoop(e),e===null?bn.stop():bn.start()},un.addEventListener(`sessionstart`,vn),un.addEventListener(`sessionend`,yn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){L(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=un.enabled===!0&&un.isPresenting===!0,r=w!==null&&(ne===null||n)&&w.begin(T,ne);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),un.enabled===!0&&un.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(un.cameraAutoUpdate===!0&&un.updateCamera(t),t=un.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,ne),x=Tt.get(e,C.length),x.init(t),x.state.textureUnits=_t.getTextureUnits(),C.push(x),st.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?it.setFromArrayCamera(t):rt.setFromProjectionMatrix(st,Cn,t.reversedDepth),ot=this.localClippingEnabled,at=Et.init(this.clippingPlanes,ot),b=wt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,un.enabled===!0&&un.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&xn(e,t,-1/0,T.sortObjects)}xn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(xe,Se),(dt=un.enabled===!1||un.isPresenting===!1||un.hasDepthSensing()===!1)&&tn.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),at===!0&&Et.beginShadows();let i=x.state.shadowsArray;if(en.render(i,e,t),at===!0&&Et.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Tn(n,r,e,i[t]);dt&&tn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Sn(b,e,n,n.viewport)}}else r.length>0&&Tn(n,r,e,t),dt&&tn.render(e),Sn(b,e,t)}ne!==null&&ee===0&&(_t.updateMultisampleRenderTarget(ne),_t.updateRenderTargetMipmap(ne)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),sn.resetDefaultState(),ae=-1,oe=null,C.pop(),C.length>0?(x=C[C.length-1],_t.setTextureUnits(x.state.textureUnits),at===!0&&Et.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(e,t,n){let r=F.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),F.get(e.texture).__webglTexture=t,F.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=F.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ne=e,M=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=F.get(e);if(o.__useDefaultFramebuffer!==void 0){P.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),ce.copy(e.viewport),ue.copy(e.scissor),he=e.scissorTest,P.viewport(ce),P.scissor(ue),P.setScissorTest(he),ae=-1;return}if(o.__webglFramebuffer===void 0)_t.setupRenderTarget(e);else if(o.__hasExternalTextures)_t.rebindTextures(e,F.get(e.texture).__webglTexture,F.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&F.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);_t.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=F.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&_t.useMultisampledRTT(e)===!1?F.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ce.copy(e.viewport),ue.copy(e.scissor),he=e.scissorTest}else ce.copy(et).multiplyScalar(be).round(),ue.copy(tt).multiplyScalar(be).round(),he=nt;if(n!==0&&(r=O),P.bindFramebuffer(N.FRAMEBUFFER,r)&&P.drawBuffers(e,r),P.viewport(ce),P.scissor(ue),P.setScissorTest(he),i){let r=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=F.get(e.textures[r]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=F.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}ae=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=P.getBoundFramebuffer(N.READ_FRAMEBUFFER);P.bindFramebuffer(N.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let u=or(o);if(u.__formatReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){L(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,on.convert(c),on.convert(l),a)}finally{P.bindFramebuffer(N.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=F.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=P.getBoundFramebuffer(N.READ_FRAMEBUFFER);P.bindFramebuffer(N.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let f=or(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,on.convert(u),on.convert(d),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),P.bindFramebuffer(N.READ_FRAMEBUFFER,o);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(p),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;_t.setTexture2D(e,0),P.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),P.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=on.convert(t.format),_=on.convert(t.type),v;t.isData3DTexture?(_t.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(_t.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(_t.setTexture2D(t,0),v=N.TEXTURE_2D),P.activeTexture(N.TEXTURE0),P.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),P.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),P.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=P.getParameter(N.UNPACK_ROW_LENGTH),b=P.getParameter(N.UNPACK_IMAGE_HEIGHT),x=P.getParameter(N.UNPACK_SKIP_PIXELS),S=P.getParameter(N.UNPACK_SKIP_ROWS),C=P.getParameter(N.UNPACK_SKIP_IMAGES);P.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),P.pixelStorei(N.UNPACK_SKIP_PIXELS,l),P.pixelStorei(N.UNPACK_SKIP_ROWS,u),P.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=F.get(e),r=F.get(t),h=F.get(n.__renderTarget),g=F.get(r.__renderTarget);P.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,F.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.DEPTH_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||F.has(e)){let n=F.get(e),r=F.get(t);P.bindFramebuffer(N.READ_FRAMEBUFFER,A),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,j);for(let e=0;e<c;e++)w?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),T?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?T?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.COLOR_BUFFER_BIT,N.NEAREST);P.bindFramebuffer(N.READ_FRAMEBUFFER,null),P.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);P.pixelStorei(N.UNPACK_ROW_LENGTH,y),P.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),P.pixelStorei(N.UNPACK_SKIP_PIXELS,x),P.pixelStorei(N.UNPACK_SKIP_ROWS,S),P.pixelStorei(N.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&N.generateMipmap(v),P.unbindTexture()},this.initRenderTarget=function(e){F.get(e).__webglFramebuffer===void 0&&_t.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?_t.setTextureCube(e,0):e.isData3DTexture?_t.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?_t.setTexture2DArray(e,0):_t.setTexture2D(e,0),P.unbindTexture()},this.resetState=function(){M=0,ee=0,ne=null,P.reset(),sn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Sr._getDrawingBufferColorSpace(e),t.unpackColorSpace=Sr._getUnpackColorSpace()}},ay=[[`head`,0,`chin`,`crown`,.112],[`chest`,0,`waist`,`collar`,.174],...[-1,1].flatMap(e=>[[`arm`,e,`arm`+e,`fore`+e,.088],[`arm`,e,`fore`+e,`fingers`+e,.082],[`leg`,e,`hip`+e,`shin`+e,.107],[`leg`,e,`shin`+e,`foot`+e,.089]])],oy=[...new Set([...ay.flatMap(([,,e,t])=>[e,t]),`skull`,`sternum`,`hand-1`,`hand1`,`toe-1`,`toe1`])],sy=new B,cy=new B,ly=new Cc;function uy(e){return e.hp>0?e.rig:e.ragdoll?.falling?e.ragdoll.targets:null}var dy=[...ay,[`chest`,0,`collar`,`chin`,.083],[`chest`,0,`hip-1`,`hip1`,.109],...[-1,1].map(e=>[`leg`,e,`foot`+e,`toe`+e,.073])],fy={head:3,chest:1,leftArm:.45,rightArm:.45,leftLeg:.6,rightLeg:.6};function py(e,t){return e===`arm`?t<0?`leftArm`:`rightArm`:e===`leg`?t<0?`leftLeg`:`rightLeg`:e}var my=new B,hy=new B,gy=new B;function _y(e,t,n,r){my.subVectors(n,t);let i=my.length();my.normalize(),hy.subVectors(e.origin,t);let a=hy.dot(my),o=e.direction.dot(my),s=hy.dot(e.direction),c=hy.lengthSq()-r*r,l=Math.max(0,Math.min(i,a));if(c+l*(l-2*a)<=0)return 0;let u=1-o*o,d=s-a*o,f=c-a*a,p=d*d-u*f;if(u>1e-10&&p>=0){let e=(-d-Math.sqrt(p))/u,t=a+e*o;if(e>=0&&t>=0&&t<=i)return e}let m=1/0;for(let e of[0,i]){let t=s-e*o,n=t*t-(c+e*(e-2*a));t<=0&&n>=0&&(m=Math.min(m,-t-Math.sqrt(n)))}return m}function vy(e,t){if(!t||t.melee)return 0;let n=e.pose,r=Math.hypot(n.vx,n.vz),i=r<.12?1-.35*Math.min(1,n.idle/.48):r<2.85?1.3:r<4.1?1.6:2.5,a=e.grabbedBy?3:Math.max(i,2*(e.turnBlur||0));return t.spread*(t.pellets?1:.52)*a*(1+12*e.climb)}function yy(e,t,n){return{x:t.x+n*e.drift,y:t.y-n*e.climb}}var by=new B,xy=new B,Sy=new B,Cy=new B;function wy(e,t,n){let r=e.rig;function i(t,n,i){ly.origin.copy(t),ly.direction.subVectors(n,t);let a=ly.direction.length();ly.direction.normalize();function o(e,r,o,s,c){let l=ly.distanceSqToSegment(o,s,sy,cy);if(!(l>(i+c)**2)){if(t.distanceToSquared(sy)>a*a){xy.subVectors(s,o);let e=by.subVectors(n,o).dot(xy)/(xy.lengthSq()||1);if(cy.copy(o).addScaledVector(xy,Math.max(0,Math.min(1,e))),sy.copy(n),(l=cy.distanceToSquared(n))>(i+c)**2)return}return{part:e,side:r,region:py(e,r),point:sy.clone().lerp(cy,i/(i+c))}}}if(!r)return Sy.set(e.x,.86,e.z),Cy.set(e.x,1.47,e.z),o(`chest`,0,Sy,Cy,.23);for(let[e,t,n,i,a]of ay){let s=o(e,t,r[n],r[i],a);if(s)return s}}return t.edge&&i(t.tip,t.edge,.105)||i(t.base,t.tip,n)}var Ty=new B,Ey=new B,e2=new B,t2=1/120,n2=330,r2=(e,t,n)=>Math.max(t,Math.min(n,e)),i2=new B(0,1,0),a2=new B,o2=new B,s2=new B,c2=[-1,1],l2=[[`skull`,5,.157],[`sternum`,9,.079],...c2.flatMap(e=>[[`hip`+e,8,.136,e],[`arm`+e,6,.127,e],[`fore`+e,2,.083,e],[`hand`+e,1.3,.08,e],[`shin`+e,4,.094,e],[`foot`+e,2,.105,e]])],u2=l2.reduce((e,[,t])=>e+t,0),d2=new B,f2=.48,p2=e=>1.48+.37*e;function m2(e,t,n=1){let r=t?(2.2+.36*e**2)/n:.22*e;return Math.max(0,e-r*t2)}function h2(e,t){t.set(0,0,0);for(let n of e)t.addScaledVector(n.v,1/n.inv);return t.divideScalar(u2)}function g2(e,t,n,r,i,a){let o=a2.subVectors(t.p,e.p).dot(n),s=o-r2(o,r,i);if(!s)return;let c=a*r2(s,-.022,.022)/(e.inv+t.inv);e.p.addScaledVector(n,c*e.inv),t.p.addScaledVector(n,-c*t.inv)}function _2(e,t,n,r,i,a,o){let s=a2.copy(e.p).lerp(n.p,.5).sub(t.p).dot(r),c=s-r2(s,i,a);if(!c)return;let l=o*r2(c,-.022,.022)/(t.inv+.25*(e.inv+n.inv));e.p.addScaledVector(r,-.5*l*e.inv),t.p.addScaledVector(r,l*t.inv),n.p.addScaledVector(r,-.5*l*n.inv)}function v2(e,t,n){a2.subVectors(t.v,e.v).multiplyScalar(n/(e.inv+t.inv)),e.v.addScaledVector(a2,e.inv),t.v.addScaledVector(a2,-t.inv)}var y2=class{constructor(e,t){this.hit=t,this.rate=p2(t.strength),this.yieldFactor=t.range==null?1:Math.max(r2((t.range-3)/8,0,1),r2((.86-t.power)/.24,0,1)),this.ticks=0,this.elapsed=0,this.landed=!1,this.settled=!1,this.points={},this.nodes=[],this.mass=u2,this.links=[],this.limbs=[];for(let[n,r,i,a=0]of l2){let o=e[n].clone();this.points[n]=o,this.nodes.push({name:n,side:a,p:o,prev:o.clone(),v:new B(t.vx,0,t.vz),kick:new B,inv:1/r,radius:i})}let n=Object.fromEntries(this.nodes.map(e=>[e.name,e]));Ty.copy(e[`arm-1`]).add(e.arm1).sub(e[`hip-1`]).sub(e.hip1).normalize();let r=(e,t,r,i=1,a=!1,o=!1)=>{this.links.push({a:n[e],b:n[t],length:r,stiffness:i,minimum:a,maximum:o})};r(`hip-1`,`hip1`,.188),r(`arm-1`,`arm1`,.414),r(`skull`,`sternum`,.455,.19);for(let t of c2){let i=`hip`+t,a=`arm`+t,o=`fore`+t,s=`hand`+t,c=`shin`+t,l=`foot`+t,u=r2(a2.subVectors(e[o],e[a]).dot(Ty),-.302,.16);this.limbs.push({s:t,start:u,hip:n[i],knee:n[c],ankle:n[l],shoulder:n[a],elbow:n[o],wrist:n[s]}),r(i,a,.493),r(i,`arm`+-t,.567,.48),r(i,`sternum`,.336,.65),r(a,`sternum`,.303,.8),r(a,`skull`,.333,.78),r(i,c,.43),r(c,l,.43),r(a,o,.302),r(o,s,.324),r(i,l,.52,.86,!0),r(a,s,.316,.8,!0),r(a,c,.405,.7,!0),r(`sternum`,o,.194,.65,!0),r(`sternum`,s,.166,.62,!0),r(`skull`,s,.203,.7,!0),r(`skull`,o,.213,.7,!0),r(i,s,.178,.68,!0),r(i,`skull`,.698,.75,!0)}r(`shin-1`,`shin1`,.175,.8,!0),r(`foot-1`,`foot1`,.154,.8,!0),r(`hand-1`,`hand1`,.133,.7,!0),r(`foot-1`,`foot1`,.59,.53,!1,!0),r(`shin-1`,`shin1`,.4,.46,!1,!0),this.targets={...this.points,waist:new B,collar:new B,chin:new B,crown:new B,"fingers-1":new B,fingers1:new B},this.updateTargets();let i=r2((.9-this.targets.waist.y)/.2,0,1);this.supportLimit=.3-this.yieldFactor*(.03+.15*i),this.strike(t)}updateTargets(){let e=this.targets;e.waist.copy(e[`hip-1`]).lerp(e.hip1,.5),e.collar.copy(e[`arm-1`]).lerp(e.arm1,.5),e.chin.copy(e.skull).lerp(e.collar,.17),e.crown.copy(e.skull).lerp(e.collar,-.14);for(let t of c2)e[`fingers`+t].copy(e[`hand`+t]).lerp(e[`fore`+t],-.345)}get falling(){return!this.settled&&this.elapsed<.85&&(!this.landed||this.elapsed-this.contactTime<.23)}strike(e){this.tipping=null;let t=e===this.hit;if(!e.hits||e.hits.length===1)return this.applyContact(e,t,1);for(let n of e.hits)this.applyContact({...e,part:n.part,limb:n.side,point:n.point,angle:n.angle,slope:n.slope},t,n.weight)}applyContact(e,t,n){let r=this.points,i=new B(Math.sin(e.angle),0,Math.cos(e.angle)),a=i.clone().setY(e.slope).normalize(),o=new B;for(let e of this.nodes)o.addScaledVector(e.p,1/e.inv);o.divideScalar(this.mass);let s=r.arm1.clone().sub(r[`arm-1`]).normalize(),c=new B().subVectors(e.point,o).cross(a),l=Math.max(t?2.2:0,3.86*e.power/(.48+e.power)),u=i2.clone().cross(i),d=r2(c.dot(u)*1.64,-1.46,1.46),f=0;if(e.part===`chest`){let{waist:t,collar:n}=this.targets,r=s2.subVectors(n,t);f=r2((.48-a2.subVectors(e.point,t).dot(r)/Math.max(1e-6,r.lengthSq()))/.35,0,1)}let p=d*l;if(t&&(e.part===`leg`&&(p=Math.min(p,-.87*l)),e.part===`arm`&&(p=Math.max(p,.18*l)),e.part===`head`||e.part===`chest`)){let t=Math.max(0,s2.subVectors(this.targets.waist,this.targets.collar).dot(i)),n=(e.part===`head`?1.1:.88)*l+6*t+this.yieldFactor*.4;p=Math.min(4.3,(1.8+.2*this.yieldFactor)*l,Math.max(p,n)),(p+=(-.52*l-p)*f)>0&&this.yieldFactor&&t>.08&&(this.tipping=i)}let m=u.multiplyScalar(p);if(e.part===`arm`){let t=s2.subVectors(r[`arm`+e.limb],o).cross(a);c.y=.32*c.y+1.1*t.y}m.y=r2(c.y*l*3.15,-3.5,3.5),e.part===`arm`&&m.addScaledVector(s2.crossVectors(i2,s),e.limb*l*1.13);let h=new B;for(let n of this.nodes){let{name:r,p:i,kick:c}=n,u=n.side===e.limb;c.crossVectors(m,a2.subVectors(i,o));let d=0;e.part===`head`&&(d=r===`skull`?1.78:r.startsWith(`arm`)?.36:0),e.part===`leg`&&u&&(d=r.startsWith(`shin`)?2.38:r.startsWith(`foot`)?2.1:r.startsWith(`hip`)?.45:0),e.part===`arm`&&u&&(d=r.startsWith(`arm`)?1.53:r.startsWith(`fore`)?1.95:r.startsWith(`hand`)?1.62:0)&&(c.y-=l*.82),e.part===`chest`&&(r===`sternum`&&(d=1.41-.69*f),r.startsWith(`hip`)&&(d=1.45*f),r.startsWith(`arm`)&&(d=.62*(1-f),c.y-=.42*l*f)),d&&(e.part===`arm`||e.part===`leg`)&&(d*=.93+.34*Math.exp(-i.distanceToSquared(e.point)/.054)),c.addScaledVector(a,l*d),e.part===`leg`&&r.startsWith(`hip`)&&(c.y-=.32*l),t&&r.startsWith(`shin`)&&c.addScaledVector(s,(r===`shin1`?1:-1)*(.29+.18*e.strength)),t&&e.gaitX!=null&&(r.startsWith(`shin`)||r.startsWith(`foot`))!==(e.part===`leg`||f>.5)&&(c.x+=e.gaitX,c.z+=e.gaitZ),h.addScaledVector(c,1/n.inv)}h.divideScalar(this.mass);let g=a.multiplyScalar(e.momentum/this.mass).sub(h);for(let e of this.nodes)e.v.addScaledVector(e.kick,n).addScaledVector(g,n)}advance(e){if(this.settled)return;let t=this.ticks;for(;this.ticks<n2;){let t=this.landed?0:r2((this.ticks*t2-this.supportLimit)*6,0,2),n=r2((this.points.skull.y-.38)/.64,0,1),r=this.elapsed+t2/(this.rate*(1+t*n));if(r>e+1e-9)break;if(this.elapsed=r,this.integrate(),this.ticks++,this.ticks>=192&&this.dampingTick!=null&&!this.sliding&&this.nodes.every(e=>e.p.distanceToSquared(e.prev)<.006**2)){this.settled=!0;break}}this.ticks===n2&&(this.settled=!0),this.ticks!==t&&this.updateTargets()}integrate(){let{nodes:e,links:t,points:n,hit:r}=this,i=this.ticks*t2,a=this.dampingTick==null?this.yieldFactor*r2(i/.14,0,1):0,o=this.dampingTick!=null&&i>.69?.952:.993;if(this.tipping&&!this.landed&&i>.075&&i<.49){let e=this.tipping;for(let{hip:t,shoulder:n}of this.limbs){let r=s2.subVectors(n.p,t.p).dot(e),i=r2(1.65-s2.subVectors(n.v,t.v).dot(e),0,24*t2)*r2((.33-r)/.13,0,1)*this.yieldFactor/(t.inv+n.inv);t.v.addScaledVector(e,-i*t.inv),n.v.addScaledVector(e,i*n.inv)}}h2(e,d2),this.ticks===0&&r.range!=null&&r.part!==`leg`&&this.limbs.some(({ankle:e})=>e.p.y<=e.radius+.015)&&function(e,t,n){let r=Math.hypot(n.x,n.z),i=r2((r-2.3)*1.05,0,1.65)*r2(1-2*Math.abs(t.slope),0,1);if(!i)return;let a=1-Math.sqrt(1-(i/r)**2),o=Math.hypot(n.y,i)-Math.abs(n.y),s=s2.copy(n).multiplyScalar(-a).setY(o);for(let t of e)t.v.add(s);n.add(s)}(e,r,d2),d2.y=0;let s=0;for(let t of e)t.prev.copy(t.p),t.v.y-=9.81*t2,s+=t.v.lengthSq()/t.inv,t.p.addScaledVector(t.v,t2);Ty.copy(n[`arm-1`]).add(n.arm1).sub(n[`hip-1`]).sub(n.hip1).normalize(),Ey.subVectors(n.arm1,n[`arm-1`]).add(n.hip1).sub(n[`hip-1`]),e2.crossVectors(Ey,Ty).normalize(),Ey.crossVectors(Ty,e2);let c=(r.part===`arm`?.38:.58)-this.yieldFactor*.2,l=r2(((this.dampingTick??this.ticks)*t2-c)*.67,0,.27),u=.052+.042*Math.min(.6,i)+l;for(let a=0;a<7;a++){for(let{a:e,b:n,length:r,stiffness:i,minimum:a,maximum:o}of t){a2.subVectors(n.p,e.p);let t=a2.length();t<1e-6||a&&t>=r||o&&t<=r||(a2.multiplyScalar((t-r)*i/(t*(e.inv+n.inv))),e.p.addScaledVector(a2,e.inv),n.p.addScaledVector(a2,-n.inv))}let a=.33*Math.min(1,(i+t2)/.115);for(let{s:e,start:t,hip:n,knee:i,ankle:o,shoulder:s,elbow:c,wrist:d}of this.limbs)this.dampingTick==null&&r.part===`arm`&&r.limb===e&&c.p.y<c.radius+.02&&n.p.y<.4&&g2(s,c,i2,-.064,.302,.21),o2.copy(Ey).multiplyScalar(e),g2(n,i,o2,-.024,.105,a),g2(n,o,o2,-.038,.182,a),g2(n,i,Ty,-.43,-.13,a),g2(n,i,e2,-.146,.4,a),_2(n,i,o,o2,-.03,.025,a),_2(n,i,o,e2,-.345,-.008,a),g2(s,c,o2,-.05,.202,a),g2(s,d,o2,-.262,.327,a),g2(s,c,e2,-.154,.303,a),g2(s,d,e2,-.125,.626,a),g2(s,c,Ty,Math.max(-.302,t-u),Math.min(.16+.45*l,t+u),a),_2(s,c,d,e2,-.042,.265,a),_2(s,c,d,o2,-.199,.055,a);if(r.part===`arm`){let e=n[`arm`+r.limb],t=n[`arm`+-r.limb],a=1-.29*r2((i-.5)/.47,0,1),o=r2((1.26-e.y)/.78,0,1)*Math.min(1,i/.31)*a,s=(.312+.072*r.strength)*o,c=Math.max(0,s-(t.y-e.y))*.115;t.y+=c,e.y-=c;let l=n[`hip`+r.limb],u=n[`hip`+-r.limb],d=Math.max(0,o*.118-(u.y-l.y))*.095;l.y-=d,u.y+=d}for(let{p:t,prev:n,radius:i}of e){t.y=Math.max(i,t.y);for(let[e,a,o,s]of r.walls){let r=e-i,c=o+i,l=a-i,u=s+i;if(t.x<=r||t.x>=c||t.z<=l||t.z>=u)continue;let d=Math.min(t.x-r,c-t.x,t.z-l,u-t.z);n.x<=r||d===t.x-r?t.x=r:n.x>=c||d===c-t.x?t.x=c:t.z=n.z<=l||d===t.z-l?l:u,(t.x===r&&d2.x>0||t.x===c&&d2.x<0)&&(d2.x=0),(t.z===l&&d2.z>0||t.z===u&&d2.z<0)&&(d2.z=0)}}}let d=!1,f=!1,p=0;for(let{p:t,prev:n,v:r,radius:i,inv:s}of e){let e=r.y;if(r.subVectors(t,n).multiplyScalar(o/t2),i>.12&&t.y<=i+.01&&(f=!0),t.y<=i+.001){d=!0;let t=r2(1-.72*Math.abs(e)/(Math.hypot(r.x,r.z)+.01),.38,.91),n=t+(1-t)*a*.72;r.x*=n,r.z*=n,r.y=e<-1.6?-e*.087:0}r.clampLength(0,11),p+=r.lengthSq()/s}!this.landed&&d&&(f||this.limbs.every(({hip:e,shoulder:t})=>e.p.y<.26&&t.p.y<.3)||this.limbs.some(({hip:e,shoulder:t,elbow:n})=>e.p.y<.31&&t.p.y<.35&&n.p.y<=n.radius+.001))&&(this.landed=!0,this.contactTick=this.ticks,this.contactTime=this.elapsed),this.landed&&this.dampingTick==null&&(r.part!==`arm`||n[`arm`+r.limb].y<.18||this.elapsed-this.contactTime>.55)&&(this.dampingTick=this.ticks);let m=d2.length(),h=this.landed||d&&i>=f2&&n.sternum.y<.5;m&&d2.multiplyScalar(m2(m,h,this.hit.slide)/m),this.sliding=d2.lengthSq()>4e-4,h2(e,s2).y=0,p=Math.max(0,p-this.mass*s2.lengthSq()),s=Math.max(0,s-this.mass*d2.lengthSq());for(let t of e)t.v.sub(s2);let g=p>s?Math.sqrt(s/p):1;for(let t of e)t.v.multiplyScalar(g).add(d2);let _=this.dampingTick==null?.099-this.yieldFactor*.042*r2(1-i/.28,0,1):.32;for(let{hip:e,knee:t,ankle:n,shoulder:r,elbow:i,wrist:a}of this.limbs)v2(e,t,_*.55),v2(t,n,_),v2(r,i,_*.75),v2(i,a,_)}},b2=class{constructor(e){this.entity=e}contacts(e,t){return function(e,t,n){let r=uy(e);if(!r)return[];let i=[];for(let[a,o,s,c,l]of dy){let u=r[s],d=r[c];if(!d)continue;let f=_y(t,u,s===`waist`&&e.hp>0?gy.copy(d).lerp(u,.23):d,l);if(f>n)continue;let p=t.at(f,new B),m=py(a,o),h=i.findIndex(e=>e.region===m);if(h!==-1&&i[h].depth<=f)continue;let g={a:e,part:a,region:m,side:o,point:p,depth:f};h===-1?i.push(g):i[h]=g}return i.sort((e,t)=>e.depth-t.depth)}(this.entity,e,t)}knockDown(e){let t=this.entity;return t.ragdoll??=new y2(t.rig,e)}strike(e){this.entity.ragdoll.strike(e)}advanceFall(){let e=this.entity,t=e.ragdoll,n=t.landed;t.advance(e.dead);let r=t.points[`hip-1`],i=t.points.hip1;return e.x=(r.x+i.x)*.5,e.z=(r.z+i.z)*.5,!n&&t.landed}},x2={walk:{speed:1.8,step:.78},run:{speed:5.5,step:1.55}};function S2(e,t){return 1-.14*Math.max(0,-e)-.061*Math.abs(t)}function C2(e,t,n,r=v){return(n?r.run:r.walk).speed*S2(e,t)}var w2={forward:x2.walk.step*2,back:1.29,side:1.26,diagonal:1.5,retreat:1.31},T2={forward:x2.run.step*2,back:2.67,side:2.72,diagonal:3,retreat:2.66},E2={shambler:[1.33],runner:[1.56,2.68],limper:[1.23],stalker:[1.52],brute:[1.47],weaver:[1.55]};function e4(e){let t=Math.max(0,Math.min(1,e/.92));return t*t*(3-2*t)}var t4=[[`forward`,`Walk`,`Run`],[`diagonal`,`WalkForwardLeft`,`RunForwardLeft`],[`side`,`WalkLeft`,`RunLeft`],[`retreat`,`WalkBackLeft`,`RunBackLeft`],[`back`,`WalkBack`,`RunBack`],[`retreat`,`WalkBackRight`,`RunBackRight`],[`side`,`WalkRight`,`RunRight`],[`diagonal`,`WalkForwardRight`,`RunForwardRight`]],n4=e=>(8+Math.atan2(e.side,e.front)*4/Math.PI)%8;function r4(e,t){return w2[e]+(T2[e]-w2[e])*t}var i4=(e,t,n)=>Math.max(t,Math.min(n,e)),a4=(e,t,n)=>e+(t-e)*n,o4=e=>e*e*(3-2*e),s4=e=>Math.atan2(Math.sin(e),Math.cos(e));function c4(e,t,n,r,i=!1,a=v){let o=e.pose,s=e.drive??={x:0,z:0},c=Math.hypot(s.x,s.z),l=(s.x*t+s.z*n)/(c||1),u=Math.sin(e.angle)*t+Math.cos(e.angle)*n,d=Math.cos(e.angle)*t-Math.sin(e.angle)*n,f=Math.abs(s4(e.angle-o.aim)),p=c>1&&f>2.09,m=!t&&!n||l<-.48,h=C2(u,d,i,a);m||(s.running=i||s.running&&c>h+.01);let g=s.running?a.run:a.walk;o.stopping=m;let _=m?0:h*(p?.57:1),y=_*t-s.x,b=_*n-s.z,x=m||p||c>_+.01;o.brake=g.brake;let S=x?o.brake:g.acceleration,C=Math.min(1,r*S/(Math.hypot(y,b)||1));if(e.grabbedBy||s.held){let r=e.grabbedBy?1.146:h;s.x=t*r,s.z=n*r,s.held=!!e.grabbedBy}else s.x+=y*C,s.z+=b*C;return s}function l4(e,t,n,r,i=v){let a=e.swing?.heading??e.angle,o=e.pose,s=e.action,c=(s?.kind===`bite`||s?.kind===`hook`)&&!s.cancelled,l=c?0:Math.hypot(t,n)/r,u=l>.045,d=1-Math.exp(-r*19);o.vx=a4(o.vx,c?0:t/r,d),o.vz=a4(o.vz,c?0:n/r,d);let f=Math.hypot(o.vx,o.vz),p=o.vx/Math.max(f,.3),m=o.vz/Math.max(f,.3);if(o.moving=u,e.monster?o.walkWeight=i4((o.walkWeight??0)+(u?9:-9)*r,0,1):(o.stride=o4(i4(l/Math.min(1.4,i.walk.speed*.84),0,1)),o.runWeight=0,o.idle=u||e.swing||e.kick?0:o.idle+r),!u&&!e.monster){o.hips=o.aim=o.gun=s4(a),o.turnRate=0,o.front*=1-d,o.side*=1-d;return}let h=s4(a-o.aim),g=r*(e.monster?8:24),_=s4(o.aim+i4(h*(1-Math.exp(-r*(e.monster?16:65))),-g,g)),y=Math.sin(_)*p+Math.cos(_)*m,b=Math.cos(_)*p-Math.sin(_)*m,x=!e.monster&&o.stopping,S=e.monster?.36+.49*y:0,C=s4(_+(u&&!x?b*S:0)-o.hips),w=o4(i4((Math.abs(C)-.46)/.61,0,1)),T=e.monster?u?13:10:15+10*w,E=i4(x?C/Math.max(r,l/(o.brake??i.walk.brake)):C*T,-9,9);o.turnRate=x?E:a4(o.turnRate,E,1-Math.exp(-r*(e.monster?30:47))),o.hips=s4(o.hips+o.turnRate*r);let D=e.monster?.98:.7;o.aim=s4(o.hips+i4(s4(_-o.hips),-D,D));let O=i4(s4(a-o.gun)*(1-Math.exp(-r*78)),-22*r,22*r),k=e.monster?.46:.29;if(o.gun=s4(o.aim+i4(s4(o.gun+O-o.aim),-k,k)),e.monster)o.front=a4(o.front,u?y:0,d),o.side=a4(o.side,u?b:0,d);else{let r=o.hips,a=f>.045?Math.atan2(o.vx,o.vz):Math.atan2(t,n);o.front=Math.cos(a-r),o.side=Math.sin(a-r);let{walk:s,run:c}=i,u=l/S2(o.front,o.side);o.runWeight=e.grabbedBy?0:i4((u-s.speed)/(c.speed-s.speed),0,1),o.stepScale=a4(s.step/x2.walk.step,c.step/x2.run.step,o.runWeight)}if(!u)return;let A=e.crawling?.7:e.monster?function(e,t){let[n,r=n]=E2[e];return n+(r-n)*t}(e.style.name,e4(e.runBlend))*(e.build??1):function(e){let t=n4(e),n=Math.floor(t),r=r4(t4[n][0],e.runWeight);return(r+(r4(t4[(n+1)%8][0],e.runWeight)-r)*(t-n))*(e.stepScale??1)}(o),j=e.monster?Math.min(1.95,l/A):l/A;o.phase=(o.phase+r*j)%1}var u4={action:`fire`,grip:`rifle`,clip:`RifleAim`,reloadClip:`RifleReload`,tip:[0,.064,.64]},d4={action:`fire`,grip:`pistol`,clip:`PistolAim`,reloadClip:`PistolReload`,tip:[0,.052,.202]},f4={SMG:{...u4,tip:[0,.064,.367],effective:10,range:25,remaining:.35,penetration:.38,muzzle:.79,impulse:.49,capacity:32,delay:.085,spread:.061,damage:37,reload:2.04,auto:!0},Shotgun:{...u4,tip:[0,.064,.735],reloadClip:`ShellLoad`,feed:`shell`,effective:6,range:24,remaining:.25,penetration:.28,muzzle:1.26,impulse:1.18,capacity:6,delay:.59,spread:.17,damage:39,reload:3.08,pellets:9},Revolver:{...d4,tip:[0,.052,.296],reloadClip:`RoundLoad`,feed:`cylinder`,effective:18,range:35,remaining:.55,penetration:.86,muzzle:.926,impulse:.93,capacity:6,delay:.31,spread:.009,damage:140,reload:1.32},Chainsaw:{action:`saw`,clip:`SawIdle`,activeClip:`SawCut`,impulse:.44,capacity:1/0,delay:.115,damage:42,melee:1.78},Bat:{tool:{scale:1.3,radius:.064,stop:.05},timing:{lock:.18,start:.245,end:.486,unlock:.66,release:1},action:`swing`,clip:`BatSwing`,returnToGuard:!0,swingWindow:[.255,.483],impulse:.73,capacity:1/0,delay:.74,spread:.86,damage:115,melee:2.15},Pistol:{...d4,lethalScale:1.4,effective:12,range:28,remaining:.45,penetration:.43,muzzle:.79,impulse:.52,capacity:15,delay:.19,spread:.018,damage:66,reload:1.48},Rifle:{...u4,lethalScale:1.32,effective:25,range:45,remaining:.65,penetration:1,muzzle:.926,impulse:.76,capacity:30,delay:.115,spread:.03,damage:62,reload:2.38,auto:!0},"Fire axe":{tool:{scale:1.32,radius:.054,stop:.051},timing:{lock:.28,start:.285,end:.684,unlock:.684,release:.727},action:`swing`,clip:`AxeSwing`,swingWindow:[.285,.67],impulse:.91,capacity:1/0,delay:.65,spread:1.04,damage:210,melee:2.4},Carbine:{...u4,effective:30,range:50,remaining:.7,penetration:1.15,muzzle:.926,impulse:1.04,capacity:10,delay:.32,spread:.004,damage:174,reload:1.78},LMG:{...u4,setup:.92,effective:22,range:45,remaining:.6,penetration:1.08,muzzle:.926,impulse:.85,capacity:60,delay:.081,spread:.064,damage:51,reload:3.84,auto:!0}};function p4(e,t,n=1.83,r=null){let i={x:e,z:t,hp:100,angle:n,hit:0,kick:0,climb:0,drift:0,aimPitch:0,cool:0,weapon:r,ammo:f4[r]?.capacity??0,loading:0,refill:null,kills:0,dead:0,invincible:0,grabbedBy:null};return i.pose={hips:i.angle,aim:i.angle,gun:i.angle,phase:0,runWeight:0,stepScale:1,vx:0,vz:0,front:0,side:0,turnRate:0,idle:0,moving:!1,stopping:!1},i}var m4=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},h4=(e,t,n,r,i)=>m4((e-t)/(n-t))*(1-m4((e-r)/(i-r)));function g4(e,t){e.state!==t&&(e.state=t,e.stateTime=0)}function _4(e,t){e.memory||={},e.memory.x=t.x,e.memory.z=t.z,e.expires=e.clock+e.tuning.memory,e.alert=!0,e.dormant=!1}function v4(e,t,n){for(let r of e.enemies){if(r.hp<=0||!r.tuning.chase)continue;let i=n*r.tuning.hearing,a=u(r,t);a<i&&(a<i*.56||!e.obstructed(r,t))&&_4(r,t)}}function y4(e,t){let n=(e.phase+.5)%1,r=e.stride??1,i=e.runWeight??0,a=n4(e),o=Math.floor(a),s=a-o,c=0,l=0,u;function d(e,r,i=n){r<1e-4||(c+=r,t(e,i,r/c),r>l&&(l=r,u=e))}d(`Idle`,1-r,0);for(let e=0;e<2;e++){let[,t,n]=t4[(o+e)%8],a=r*(e?s:1-s);d(t,a*(1-i)),d(n,a*i)}return u}var b4={SawIdle:{position:[-.102,1.035,.239,-.102,1.0352616,.239,-.102,1.0355227,.239,-.102,1.0357822,.239,-.102,1.0360396,.239,-.102,1.0362941,.239,-.102,1.036545,.239,-.102,1.0367918,.239,-.102,1.0370337,.239,-.102,1.0372699,.239,-.102,1.0375,.239,-.102,1.0377232,.239,-.102,1.037939,.239,-.102,1.0381466,.239,-.102,1.0383457,.239,-.102,1.0385355,.239,-.102,1.0387157,.239,-.102,1.0388857,.239,-.102,1.0390451,.239,-.102,1.0391934,.239,-.102,1.0393301,.239,-.102,1.0394551,.239,-.102,1.0395677,.239,-.102,1.0396678,.239,-.102,1.0397552,.239,-.102,1.0398296,.239,-.102,1.0398908,.239,-.102,1.0399384,.239,-.102,1.0399727,.239,-.102,1.0399932,.239,-.102,1.04,.239,-.102,1.0399932,.239,-.102,1.0399727,.239,-.102,1.0399384,.239,-.102,1.0398908,.239,-.102,1.0398296,.239,-.102,1.0397552,.239,-.102,1.0396678,.239,-.102,1.0395677,.239,-.102,1.0394551,.239,-.102,1.0393301,.239,-.102,1.0391934,.239,-.102,1.0390451,.239,-.102,1.0388857,.239,-.102,1.0387157,.239,-.102,1.0385355,.239,-.102,1.0383457,.239,-.102,1.0381466,.239,-.102,1.037939,.239,-.102,1.0377232,.239,-.102,1.0375,.239,-.102,1.0372699,.239,-.102,1.0370337,.239,-.102,1.0367918,.239,-.102,1.036545,.239,-.102,1.0362941,.239,-.102,1.0360396,.239,-.102,1.0357822,.239,-.102,1.0355227,.239,-.102,1.0352616,.239,-.102,1.035,.239,-.102,1.0347383,.239,-.102,1.0344774,.239,-.102,1.0342178,.239,-.102,1.0339605,.239,-.102,1.0337059,.239,-.102,1.0334549,.239,-.102,1.0332081,.239,-.102,1.0329664,.239,-.102,1.0327301,.239,-.102,1.0325,.239,-.102,1.0322767,.239,-.102,1.0320611,.239,-.102,1.0318534,.239,-.102,1.0316544,.239,-.102,1.0314645,.239,-.102,1.0312843,.239,-.102,1.0311142,.239,-.102,1.030955,.239,-.102,1.0308067,.239,-.102,1.0306699,.239,-.102,1.030545,.239,-.102,1.0304322,.239,-.102,1.0303321,.239,-.102,1.0302447,.239,-.102,1.0301703,.239,-.102,1.0301093,.239,-.102,1.0300616,.239,-.102,1.0300274,.239,-.102,1.0300069,.239,-.102,1.03,.239,-.102,1.0300069,.239,-.102,1.0300274,.239,-.102,1.0300616,.239,-.102,1.0301093,.239,-.102,1.0301703,.239,-.102,1.0302447,.239,-.102,1.0303321,.239,-.102,1.0304322,.239,-.102,1.030545,.239,-.102,1.0306699,.239,-.102,1.0308067,.239,-.102,1.030955,.239,-.102,1.0311142,.239,-.102,1.0312843,.239,-.102,1.0314645,.239,-.102,1.0316544,.239,-.102,1.0318534,.239,-.102,1.0320611,.239,-.102,1.0322767,.239,-.102,1.0325,.239,-.102,1.0327301,.239,-.102,1.0329664,.239,-.102,1.0332081,.239,-.102,1.0334549,.239,-.102,1.0337059,.239,-.102,1.0339605,.239,-.102,1.0342178,.239,-.102,1.0344774,.239,-.102,1.0347383,.239,-.102,1.035,.239],quaternion:[.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436,.1202388,.2089171,-.0433761,.9695436],duration:2},SawCut:{position:[-.048,1.141,.321,-.048,1.1419188,.321,-.048,1.1428062,.321,-.048,1.1436322,.321,-.048,1.1443685,.321,-.048,1.1449901,.321,-.048,1.1454759,.321,-.048,1.1458092,.321,-.048,1.1459787,.321,-.048,1.1459787,.321,-.048,1.1458092,.321,-.048,1.1454759,.321,-.048,1.1449901,.321,-.048,1.1443685,.321,-.048,1.1436322,.321,-.048,1.1428062,.321,-.048,1.1419188,.321,-.048,1.141,.321,-.048,1.1400813,.321,-.048,1.1391938,.321,-.048,1.1383679,.321,-.048,1.1376315,.321,-.048,1.1370099,.321,-.048,1.1365242,.321,-.048,1.1361909,.321,-.048,1.1360214,.321,-.048,1.1360214,.321,-.048,1.1361909,.321,-.048,1.1365242,.321,-.048,1.1370099,.321,-.048,1.1376315,.321,-.048,1.1383679,.321,-.048,1.1391938,.321,-.048,1.1400813,.321,-.048,1.141,.321],quaternion:[0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469,0,0,-.0174991,.9998469],duration:.5600000023841858},BatSwing:{position:[-.244,1.284,.312,-.2451829,1.2852534,.3099158,-.2484995,1.2887673,.3040723,-.2536014,1.2941729,.2950833,-.2601402,1.301101,.2835625,-.2677676,1.3091824,.2701237,-.2761353,1.3180481,.2553807,-.2848949,1.327329,.2399472,-.293698,1.3366562,.224437,-.3021962,1.3456603,.2094638,-.3100414,1.3539724,.1956414,-.316885,1.3612233,.1835836,-.3223788,1.3670442,.1739041,-.3261743,1.3710656,.1672166,-.3279234,1.3729187,.1641351,-.327391,1.3723547,.165073,-.3248368,1.3696485,.1695995,-.3205652,1.3651227,.1795482,-.314875,1.3590938,.202036,-.3080648,1.3518782,.2360104,-.2957814,1.3417079,.2790352,-.2734518,1.3267165,.3286736,-.2425801,1.3077606,.3824895,-.2046838,1.2857026,.4380462,-.1612803,1.2614052,.4929073,-.1138869,1.2357309,.5446365,-.0640211,1.2095423,.5907972,-.0132004,1.1837018,.6289529,.0370577,1.1590722,.6566674,.0852359,1.1365159,.6715039,.1304677,1.1162057,.6742445,.1729795,1.0971568,.6695529,.2116216,1.0798417,.6583232,.2451754,1.0648067,.6413262,.2724221,1.0525978,.6193327,.2921427,1.0437611,.5936294,.3031188,1.0388429,.5659315,.3047913,1.0380936,.5372318,.3024919,1.0391239,.5085133,.2977719,1.0412388,.4807586,.2907798,1.044372,.4549506,.281664,1.0484565,.4320721,.270573,1.0534263,.4131059,.2576555,1.0592145,.3990347,.2430598,1.0657547,.3908415,.2269346,1.0729802,.3873886,.2094282,1.0808245,.3839862,.1906892,1.0892212,.3804328,.1708662,1.0981036,.3767522,.1501075,1.1074054,.3729684,.1285618,1.1170597,.3691053,.1063775,1.1270002,.3651869,.0837031,1.1371604,.361237,.0606871,1.1474736,.3572797,.0374781,1.1578732,.3533387,.0142246,1.1682928,.3494383,-.008925,1.1786659,.3456021,-.0318222,1.1889257,.3418542,-.0543183,1.1990061,.3382185,-.076265,1.20884,.3347189,-.0975138,1.2183614,.3313794,-.117916,1.2275033,.3282239,-.1373233,1.2361995,.3252763,-.155587,1.2443832,.3225606,-.1725587,1.2519881,.3201008,-.18809,1.2589474,.3179206,-.2020322,1.2651948,.3160442,-.2142369,1.2706635,.3144954,-.2245557,1.2752873,.3132981,-.2328398,1.2789992,.3124763,-.2389409,1.281733,.3120539,-.2427105,1.2834222,.312,-.244,1.284,.312,-.244,1.284,.312,-.244,1.284,.312,-.244,1.284,.312],quaternion:[.0965579,0,.3347861,.9373339,.0930221,0,.334525,.9377846,.0831834,0,.3335942,.9390396,.0682794,0,.3315998,.9409461,.04963,0,.3280765,.9433465,.0285943,0,.3226526,.9460855,.0065102,0,.315166,.9490142,-.015378,0,.3057277,.9519948,-.0359933,0,.2947318,.9549019,-.0544847,0,.2828205,.9576241,-.0702554,0,.2708177,.9600635,-.0829512,0,.2596498,.9621336,-.092406,0,.2502697,.9637563,-.0985476,0,.2435967,.964857,-.1012691,0,.2404732,.9653586,-.100448,0,.241427,.9652063,-.09642,0,.2459652,.964471,-.0893583,0,.2534042,.9632245,-.079327,0,.2629923,.9615312,-.0681445,0,.2811114,.9572527,-.0556478,0,.3128293,.9481778,-.0392216,0,.3550115,.9340388,-.0170673,0,.4041039,.9145539,.011416,0,.4563759,.8897138,.0569741,0,.5071349,.8599815,.1414548,0,.5450284,.8263986,.2613073,0,.5537732,.7906034,.4029149,0,.517671,.754769,.5441435,0,.4282221,.7214802,.6600362,0,.2894274,.6932416,.732973,0,.1145519,.6705434,.7512611,0,-.0834897,.6547032,.7095154,0,-.2796874,.6468098,.6212208,0,-.4533892,.639158,.5023725,0,-.5914695,.6307026,.3724343,0,-.688854,.6219106,.2513312,0,-.7488239,.6132661,.156272,0,-.7805302,.6052698,.1006197,0,-.7948267,.5984364,.0913034,0,-.7997946,.5932893,.1000533,0,-.8009191,.5903541,.1177987,0,-.7988171,.5899277,.1439891,0,-.7940889,.5904998,.1778966,0,-.7863269,.5916441,.2186429,0,-.7747118,.5933101,.2652144,0,-.7583568,.5954463,.3164509,0,-.7363786,.5980011,.3710423,0,-.7079684,.6009229,.42754,0,-.6724583,.6041601,.4836626,0,-.6284457,.6092015,.5361921,0,-.5745125,.618412,.5829239,0,-.5115171,.6313081,.6218404,0,-.4407747,.6473269,.6512201,0,-.3640116,.6658888,.6697615,0,-.2833054,.6864091,.6766854,0,-.2009826,.7083099,.6718012,0,-.1194807,.7310318,.65553,0,-.0411907,.754045,.6288754,0,.0317069,.7768593,.5933449,0,.0973929,.7990347,.5508292,0,.1545289,.8201878,.5034518,0,.2023358,.839998,.4534048,0,.2406219,.8582105,.4027936,0,.2697592,.8746355,.3534986,0,.2906182,.8891456,.3070764,0,.3044661,.9016676,.2647031,0,.3128475,.9121725,.2271473,0,.3174416,.9206709,.1945592,0,.3195322,.9273866,.1670343,0,.3205037,.9324038,.1445895,0,.3217964,.9357035,.1271287,0,.3247024,.9372335,.1141552,0,.3292016,.9373339,.1045672,0,.3323715,.9373339,.0986038,0,.3341892,.9373339,.0965579,0,.3347861,.9373339],duration:1.2400000095367432},AxeSwing:{position:[-.244,1.284,.312,-.2451829,1.2852534,.3099158,-.2484995,1.2887673,.3040723,-.2536014,1.2941729,.2950833,-.2601402,1.301101,.2835625,-.2677676,1.3091824,.2701237,-.2761353,1.3180481,.2553807,-.2848949,1.327329,.2399472,-.293698,1.3366562,.224437,-.3021962,1.3456603,.2094638,-.3100414,1.3539724,.1956414,-.316885,1.3612233,.1835836,-.3223788,1.3670442,.1739041,-.3261743,1.3710656,.1672166,-.3279234,1.3729187,.1641351,-.327391,1.3723547,.165073,-.3248368,1.3649547,.1695995,-.3205652,1.3482189,.1795482,-.314875,1.325434,.202036,-.3080648,1.2998329,.2360104,-.2957814,1.2733216,.2790352,-.2734518,1.248516,.3286736,-.2425801,1.2289443,.3824896,-.2046838,1.2164409,.4380462,-.1612803,1.2108657,.4929073,-.1138868,1.21,.5446365,-.0640212,1.21,.5907972,-.0132004,1.21,.6289529,.0370577,1.21,.6566674,.0852358,1.21,.6715039,.1304677,1.21,.6742445,.1729796,1.21,.6695529,.2116215,1.21,.6583232,.2451754,1.21,.6413262,.2724221,1.21,.6193327,.2921427,1.21,.5936294,.3031188,1.21,.5659315,.3047913,1.21,.5372317,.3024919,1.21,.5085134,.2977719,1.21,.4807586,.2907798,1.21,.4549506,.2816639,1.21,.432072,.270573,1.21,.4131059,.2576555,1.2099262,.3990347,.2430598,1.2082978,.3908415,.2269346,1.2049483,.3873886,.2094282,1.2004315,.3839862,.1906892,1.1952893,.3804328,.1708662,1.1900349,.3767522,.1501075,1.1851379,.3729684,.1285617,1.1810113,.3691053,.1063775,1.1780014,.3651869,.0837031,1.1763793,.361237,.0606871,1.176334,.3572797,.037478,1.1779693,.3533387,.0142246,1.1813015,.3494383,-.008925,1.1862592,.3456021,-.0318222,1.192686,.3418542,-.0543183,1.2003452,.3382185,-.076265,1.208926,.3347189,-.0975138,1.2180531,.3313794,-.1179159,1.2272967,.3282239,-.1373234,1.2361867,.3252763,-.155587,1.2443832,.3225606,-.1725587,1.2519881,.3201008,-.1880901,1.2589474,.3179206,-.2020323,1.2651948,.3160442,-.2142369,1.2706635,.3144954,-.2245557,1.2752873,.3132981,-.2328398,1.2789992,.3124763,-.2389409,1.281733,.3120539,-.2427105,1.2834222,.312,-.244,1.284,.312,-.244,1.284,.312,-.244,1.284,.312,-.244,1.284,.312],quaternion:[.2784323,-.5635237,.209477,.7490233,.2764589,-.5673763,.2100728,.7466754,.2709278,-.5781211,.2116665,.7399807,.262428,-.5944821,.2138972,.7293631,.2515602,-.6151408,.2163673,.7151954,.2389399,-.6387736,.2187009,.6978868,.2251935,-.664089,.2205898,.6779483,.2109484,-.6898633,.2218257,.6560356,.1968187,-.7149727,.2223168,.6329705,.1833893,-.7384174,.2220909,.6097407,.1712043,-.759333,.2212851,.5874822,.160761,-.7769849,.2201245,.5674465,.1525145,-.7907413,.2188907,.5509577,.146893,-.8000246,.217884,.5393603,.1443242,-.8042408,.2173782,.5339607,.1451046,-.8029616,.2175349,.5356079,.1571264,-.7933576,.2303624,.541136,.1860913,-.7727488,.2629442,.546891,.2282407,-.7416149,.3072425,.5509224,.2821396,-.6993746,.3587047,.5500939,.3429019,-.6481174,.4092822,.5430012,.4020226,-.5944821,.4488841,.5324208,.4531253,-.5456047,.472667,.5230476,.4926286,-.5066113,.4804598,.5194424,.5249496,-.4732422,.4692765,.5293857,.5592883,-.4326622,.4326622,.5592883,.5972319,-.3785685,.3785685,.5972319,.6352575,-.3105606,.3105606,.6352575,.6681767,-.2313869,.2313869,.6681767,.6920657,-.145069,.145069,.6920657,.7049835,-.0547564,.0547564,.7049835,.7060243,.039111,-.039111,.7060243,.6946811,.1319779,-.1319779,.6946811,.672263,.2192316,-.2192316,.672263,.6417488,.2969148,-.2969148,.6417488,.6073708,.3620783,-.3620783,.6073708,.5740624,.4128588,-.4128588,.5740624,.5468813,.448242,-.448242,.5468813,.5304694,.4675492,-.4675492,.5304694,.527594,.4707914,-.4707914,.527594,.5300848,.4679852,-.4679852,.5300848,.535231,.4620907,-.4620907,.535231,.5427745,.4532062,-.4532062,.5427745,.5524588,.441368,-.4414338,.5523765,.5648282,.4259702,-.4274832,.5628291,.5797825,.4069993,-.4114524,.5735074,.5967958,.3847823,-.3931027,.584164,.6153038,.3596627,-.3722099,.5945618,.6347137,.3319916,-.3485932,.6044857,.6541291,.3022703,-.3219955,.6140575,.6720746,.2711995,-.2920588,.6240739,.6872915,.2391723,-.2587948,.635179,.6985759,.2063678,-.2224731,.6480045,.7048404,.172737,-.1836223,.6630571,.705179,.1380254,-.1430094,.6806027,.6989316,.10184,-.1016017,.7005714,.6857556,.063749,-.0605065,.7225055,.6657017,.0234007,-.0208942,.7455583,.6392859,-.0193623,.0161056,.7685566,.6075401,-.0644151,.0495301,.7901218,.5720237,-.1113054,.0787179,.8088284,.5347757,-.1592657,.1034416,.8233767,.4981999,-.2072773,.124007,.8327397,.4638315,-.2543392,.1409716,.8368387,.4308074,-.2999042,.1543544,.8370408,.3998652,-.3432748,.1646308,.8337668,.3717649,-.3838055,.1724301,.8274975,.3471525,-.4209378,.1784663,.8188078,.3261437,-.4542933,.1832603,.8084946,.3090245,-.4835197,.1874218,.7972363,.2961996,-.5082822,.1916372,.7856145,.2880308,-.5282804,.1965494,.7741618,.2838842,-.5434819,.2020269,.7636899,.2809268,-.5544916,.2061195,.755734,.2790716,-.5612304,.2086245,.7507432,.2784323,-.5635237,.209477,.7490233],duration:1.2400000095367432},anchors:JSON.parse(`{"Idle":[-0.02085,1.00678,0.00096,-0.02085,1.00678,0.00096],"Walk":[-0.00514,0.98508,0.00151,-0.00289,0.99052,0.00149,-0.00061,0.99408,0.00147,0.00167,0.99659,0.00145,0.00393,0.99846,0.00143,0.00616,1.0004,0.00141,0.00833,1.00419,0.0014,0.01041,1.00896,0.00138,0.01239,1.01296,0.00138,0.01424,1.0164,0.00137,0.01596,1.01938,0.00137,0.01751,1.02183,0.00137,0.01889,1.0237,0.00138,0.02009,1.02494,0.00139,0.02108,1.02553,0.00141,0.02187,1.02543,0.00143,0.02243,1.02464,0.00145,0.02278,1.02317,0.00147,0.02289,1.02103,0.00149,0.02279,1.01823,0.00151,0.02245,1.01477,0.00153,0.02189,1.01068,0.00154,0.02112,1.00596,0.00156,0.02013,1.00073,0.00157,0.01894,0.99699,0.00158,0.01757,0.99499,0.00158,0.01602,0.99392,0.00158,0.01431,0.9927,0.00158,0.01246,0.99038,0.00157,0.01049,0.98691,0.00155,0.00841,0.98383,0.00154,0.00625,0.98387,0.00152,0.00402,0.98895,0.0015,0.00176,0.99318,0.00148,-0.00053,0.99611,0.00146,-0.0028,0.9983,0.00144,-0.00505,0.99995,0.00142,-0.00725,1.00287,0.0014,-0.00938,1.00708,0.00139,-0.01141,1.01109,0.00138,-0.01333,1.01474,0.00137,-0.01512,1.01795,0.00137,-0.01676,1.02067,0.00137,-0.01823,1.02284,0.00138,-0.01951,1.0244,0.00139,-0.02061,1.02532,0.0014,-0.0215,1.02556,0.00142,-0.02218,1.02512,0.00144,-0.02263,1.02399,0.00146,-0.02286,1.02219,0.00148,-0.02287,1.01971,0.0015,-0.02265,1.01658,0.00152,-0.0222,1.01281,0.00154,-0.02153,1.0084,0.00155,-0.02065,1.00335,0.00156,-0.01956,0.99861,0.00157,-0.01828,0.99592,0.00158,-0.01682,0.99499,0.00158,-0.01519,0.9945,0.00158,-0.0134,0.99214,0.00157,-0.01149,0.98809,0.00156,-0.00946,0.98396,0.00155,-0.00734,0.98218,0.00153,-0.00514,0.98508,0.00151],"BatSwing":[-0.00056,0.96697,0.00223,-0.00151,0.96624,0.00158,-0.00409,0.96425,-0.00019,-0.00802,0.96124,-0.00289,-0.013,0.9574,-0.0063,-0.01876,0.95298,-0.01026,-0.02501,0.94817,-0.01455,-0.03147,0.9432,-0.01898,-0.03785,0.9383,-0.02337,-0.04387,0.93366,-0.02751,-0.04925,0.92953,-0.03121,-0.05365,0.9261,-0.03421,-0.05616,0.92361,-0.03564,-0.05605,0.92226,-0.03478,-0.05313,0.92224,-0.03154,-0.04767,0.92345,-0.02612,-0.04004,0.92572,-0.01885,-0.03064,0.92887,-0.01004,-0.01983,0.93269,0,-0.00801,0.93703,0.01096,0.0044,0.94165,0.02246,0.01703,0.94637,0.03418,0.02948,0.95101,0.04577,0.04138,0.95537,0.0569,0.05233,0.95928,0.06722,0.06195,0.96255,0.07638,0.06984,0.96498,0.08404,0.07559,0.96629,0.08983,0.07907,0.96565,0.09359,0.08089,0.96305,0.09569,0.08147,0.95914,0.09637,0.08129,0.95427,0.09616,0.0807,0.9488,0.09547,0.07976,0.94308,0.09438,0.07849,0.93745,0.09291,0.07693,0.93227,0.0911,0.07508,0.92791,0.08896,0.07297,0.92476,0.08652,0.07064,0.92312,0.08381,0.06809,0.92297,0.08086,0.06536,0.92343,0.07769,0.06247,0.92426,0.07434,0.05944,0.92543,0.07082,0.05628,0.9269,0.06716,0.05303,0.92864,0.0634,0.04971,0.93062,0.05955,0.04633,0.9328,0.05564,0.04291,0.93514,0.0517,0.03949,0.93761,0.04775,0.03607,0.94019,0.04381,0.03268,0.94282,0.03991,0.02934,0.94548,0.03608,0.02607,0.94814,0.03234,0.02288,0.95076,0.0287,0.01982,0.95329,0.02521,0.01689,0.95572,0.02188,0.01411,0.95799,0.01873,0.01151,0.96009,0.01579,0.00911,0.96196,0.01308,0.00692,0.96359,0.01062,0.00498,0.96494,0.00843,0.00329,0.96596,0.00653,0.00188,0.96663,0.00496,0.00078,0.96692,0.00372,0,0.96697,0.00285,-0.00044,0.96697,0.00237,-0.00055,0.96697,0.00224,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223],"Run":[0.01144,0.97973,0.00134,0.01351,0.9742,0.00134,0.01513,0.96156,0.00135,0.01624,0.95221,0.00137,0.01679,0.94743,0.0014,0.01677,0.94786,0.00144,0.01618,0.95343,0.00148,0.01504,0.9634,0.00151,0.01338,0.97593,0.00154,0.01127,0.98294,0.00155,0.00878,0.99809,0.00155,0.00599,1.01557,0.00153,0.00299,1.01956,0.0015,-0.00011,1.00173,0.00146,-0.0032,0.97799,0.00142,-0.00619,0.9659,0.00139,-0.00897,0.96964,0.00136,-0.01144,0.97973,0.00134,-0.01351,0.9742,0.00134,-0.01513,0.96156,0.00135,-0.01624,0.95221,0.00137,-0.01679,0.94743,0.0014,-0.01677,0.94786,0.00144,-0.01618,0.95343,0.00148,-0.01504,0.9634,0.00151,-0.01338,0.97593,0.00154,-0.01127,0.98294,0.00155,-0.00878,0.99809,0.00155,-0.00599,1.01557,0.00153,-0.00299,1.01956,0.0015,0.00011,1.00173,0.00146,0.0032,0.97799,0.00142,0.00619,0.9659,0.00139,0.00897,0.96964,0.00136,0.01144,0.97973,0.00134],"WalkForwardLeft":[-0.00257,0.98976,0.0047,-0.00069,0.99487,0.00279,0.00121,0.99809,0.00086,0.00311,1.0005,-0.00107,0.00497,1.00265,-0.00297,0.00679,1.00619,-0.00482,0.00853,1.01065,-0.00657,0.01016,1.01483,-0.00822,0.01167,1.01848,-0.00973,0.01303,1.02146,-0.01109,0.01423,1.02368,-0.01228,0.01525,1.02506,-0.01328,0.01607,1.02553,-0.01407,0.01668,1.02508,-0.01465,0.01707,1.02371,-0.01501,0.01724,1.02143,-0.01514,0.01718,1.01827,-0.01504,0.01689,1.01426,-0.01472,0.01638,1.00942,-0.01418,0.01565,1.00376,-0.01343,0.01471,0.99893,-0.01248,0.01358,0.99676,-0.01135,0.01227,0.99601,-0.01004,0.0108,0.99505,-0.00858,0.00919,0.99266,-0.00698,0.00746,0.98947,-0.00528,0.00564,0.9886,-0.00349,0.00375,0.99313,-0.00163,0.00183,0.99693,0.00026,-0.00011,0.99967,0.00216,-0.00203,1.00203,0.00404,-0.0039,1.00475,0.00589,-0.00571,1.00843,0.00767,-0.00741,1.0128,0.00936,-0.00899,1.01673,0.01093,-0.01043,1.02006,0.01237,-0.01171,1.02268,0.01366,-0.0128,1.02448,0.01476,-0.0137,1.02541,0.01568,-0.01439,1.02542,0.0164,-0.01485,1.02451,0.0169,-0.0151,1.02268,0.01718,-0.01512,1.01996,0.01723,-0.01491,1.01637,0.01706,-0.01448,1.01194,0.01666,-0.01384,1.00669,0.01604,-0.01298,1.00096,0.01521,-0.01194,0.99761,0.01417,-0.01071,0.99675,0.01295,-0.00932,0.99662,0.01155,-0.00779,0.99416,0.01001,-0.00614,0.99015,0.00834,-0.00439,0.98754,0.00656,-0.00257,0.98976,0.0047],"RunForwardLeft":[0.00903,0.98179,-0.00714,0.01046,0.97459,-0.00857,0.0116,0.9622,-0.00969,0.0124,0.95285,-0.01046,0.01284,0.94772,-0.01086,0.0129,0.94747,-0.01087,0.01258,0.95213,-0.0105,0.01189,0.96111,-0.00976,0.01084,0.97326,-0.00868,0.00948,0.98408,-0.00729,0.00783,0.99628,-0.00564,0.00596,1.01242,-0.00379,0.00392,1.02081,-0.00179,0.00179,1.01434,0.0003,-0.00038,0.99446,0.00241,-0.00249,0.97767,0.00448,-0.0045,0.97355,0.00643,-0.00632,0.97932,0.00822,-0.00789,0.98041,0.00978,-0.00918,0.96811,0.01107,-0.01012,0.95706,0.01204,-0.01071,0.9497,0.01266,-0.01091,0.94697,0.01292,-0.01073,0.94921,0.01279,-0.01017,0.95614,0.01228,-0.00926,0.96688,0.01141,-0.00802,0.97948,0.0102,-0.0065,0.98872,0.00869,-0.00474,1.00516,0.00692,-0.0028,1.01712,0.00496,-0.00075,1.02034,0.00286,0.00136,1.00498,0.0007,0.00345,0.98481,-0.00145,0.00547,0.97386,-0.00351,0.00735,0.97592,-0.00543,0.00903,0.98179,-0.00714],"WalkLeft":[0.01695,0.97777,0.0015,0.01891,0.97434,0.00148,0.0205,0.97004,0.00145,0.02169,0.96652,0.00142,0.02246,0.96412,0.00139,0.02279,0.96302,0.00136,0.02268,0.96332,0.00134,0.02213,0.96498,0.00132,0.02115,0.96789,0.00131,0.01975,0.97181,0.0013,0.01798,0.97644,0.00131,0.01585,0.98142,0.00132,0.01341,0.98636,0.00134,0.01071,0.99089,0.00136,0.0078,0.99465,0.00139,0.00474,0.99735,0.00142,0.00159,0.99879,0.00145,-0.00159,0.99884,0.00148,-0.00475,0.99751,0.0015,-0.0078,0.99489,0.00151,-0.01071,0.9912,0.00152,-0.01341,0.98672,0.00152,-0.01584,0.98179,0.0015,-0.01797,0.9768,0.00149,-0.01975,0.97213,0.00146,-0.02115,0.96815,0.00143,-0.02213,0.96516,0.0014,-0.02268,0.9634,0.00138,-0.02279,0.963,0.00135,-0.02246,0.96399,0.00133,-0.02169,0.96629,0.00131,-0.0205,0.96974,0.0013,-0.01891,0.97403,0.0013,-0.01695,0.97765,0.00131,-0.01466,0.98042,0.00133,-0.01209,0.98251,0.00135,-0.00928,0.98374,0.00138,-0.00628,0.99073,0.00141,-0.00317,0.99815,0.00144,0,0.99899,0.00147,0.00318,0.99825,0.00149,0.00629,0.99086,0.00151,0.00928,0.98336,0.00152,0.01209,0.98234,0.00152,0.01466,0.98047,0.00151,0.01695,0.97777,0.0015],"RunLeft":[0.01562,0.95339,0.0015,0.01655,0.94493,0.00146,0.01685,0.94196,0.00142,0.0165,0.94493,0.00138,0.01552,0.95339,0.00135,0.01394,0.96605,0.00134,0.01182,0.98044,0.00134,0.00925,0.99532,0.00136,0.00632,1.00856,0.00138,0.00315,1.01702,0.00142,-0.00014,1.01999,0.00146,-0.00343,1.01702,0.0015,-0.00658,1.00856,0.00153,-0.00948,0.99548,0.00155,-0.01202,0.98052,0.00155,-0.01409,0.96605,0.00153,-0.01562,0.95339,0.0015,-0.01655,0.94493,0.00146,-0.01685,0.94196,0.00142,-0.0165,0.94493,0.00138,-0.01552,0.95339,0.00135,-0.01394,0.95895,0.00134,-0.01182,0.94914,0.00134,-0.00925,0.96145,0.00136,-0.00632,0.99542,0.00138,-0.00315,1.017,0.00142,0.00014,1.01999,0.00146,0.00343,1.01691,0.0015,0.00658,0.99435,0.00153,0.00948,0.96039,0.00155,0.01202,0.94861,0.00155,0.01409,0.95884,0.00153,0.01562,0.95339,0.0015],"WalkBackLeft":[-0.00344,0.9869,-0.00142,-0.00148,0.98335,0.00059,0.0005,0.97635,0.0026,0.00245,0.96923,0.00458,0.00435,0.97326,0.00651,0.00617,0.98291,0.00836,0.00788,0.99455,0.01009,0.00946,1.00402,0.01168,0.01088,1.01053,0.01311,0.01213,1.015,0.01435,0.01318,1.01868,0.01538,0.01402,1.02158,0.0162,0.01463,1.02369,0.01678,0.01501,1.02495,0.01712,0.01514,1.02536,0.01722,0.01503,1.02489,0.01707,0.01468,1.02358,0.01668,0.01408,1.02146,0.01606,0.01326,1.01865,0.01521,0.01221,1.0153,0.01415,0.01096,1.01157,0.01289,0.00953,1.00767,0.01145,0.00793,1.00374,0.00986,0.00619,0.99867,0.00814,0.00434,0.99255,0.00632,0.00241,0.98754,0.00441,0.00042,0.98456,0.00246,-0.00159,0.979,0.00049,-0.00359,0.971,-0.00148,-0.00556,0.96949,-0.00341,-0.00745,0.97707,-0.00527,-0.00924,0.9888,-0.00704,-0.01091,1.00083,-0.00869,-0.01242,1.00812,-0.01019,-0.01375,1.01288,-0.01153,-0.01489,1.01693,-0.01268,-0.01582,1.02023,-0.01363,-0.01652,1.02274,-0.01435,-0.01698,1.02443,-0.01485,-0.0172,1.02527,-0.0151,-0.01718,1.02523,-0.01512,-0.01691,1.02434,-0.01488,-0.0164,1.02261,-0.01441,-0.01566,1.02014,-0.0137,-0.0147,1.01703,-0.01276,-0.01354,1.01347,-0.01161,-0.01219,1.00964,-0.01027,-0.01068,1.0057,-0.00875,-0.00902,1.00176,-0.00707,-0.00724,0.99614,-0.00528,-0.00537,0.9902,-0.00338,-0.00344,0.9869,-0.00142],"RunBackLeft":[0.00714,0.98819,0.00939,0.00859,0.9742,0.01085,0.00971,0.96156,0.01196,0.01047,0.95221,0.01269,0.01085,0.94743,0.01302,0.01082,0.94786,0.01295,0.01039,0.95343,0.01246,0.00957,0.9634,0.01159,0.00839,0.97435,0.01037,0.00687,0.96894,0.00884,0.00508,0.96033,0.00705,0.00307,0.96784,0.00506,0.00091,0.99044,0.00294,-0.00132,1.01373,0.00076,-0.00354,1.00831,-0.00141,-0.00567,0.99672,-0.00349,-0.00765,0.99296,-0.00542,-0.00939,0.98819,-0.00714,-0.01085,0.9742,-0.00859,-0.01196,0.96156,-0.00971,-0.01269,0.95221,-0.01047,-0.01302,0.94743,-0.01085,-0.01295,0.94786,-0.01082,-0.01246,0.95343,-0.01039,-0.01159,0.9634,-0.00957,-0.01037,0.97435,-0.00839,-0.00884,0.96894,-0.00687,-0.00705,0.96033,-0.00508,-0.00506,0.96784,-0.00307,-0.00294,0.99044,-0.00091,-0.00076,1.01439,0.00132,0.00141,1.00831,0.00354,0.00349,0.99672,0.00567,0.00542,0.99296,0.00765,0.00714,0.98819,0.00939],"WalkBack":[-0.00344,0.98817,0.00143,-0.00057,0.9846,0.00146,0.0023,0.97783,0.00148,0.00514,0.97151,0.00151,0.00789,0.97607,0.00153,0.01052,0.98553,0.00155,0.01299,0.99683,0.00156,0.01525,1.00569,0.00157,0.01727,1.01168,0.00157,0.01901,1.01595,0.00157,0.02046,1.01947,0.00155,0.02158,1.0222,0.00154,0.02236,1.02411,0.00151,0.0228,1.02515,0.00149,0.02287,1.02531,0.00146,0.02258,1.02459,0.00144,0.02193,1.023,0.00141,0.02094,1.02062,0.00139,0.01962,1.01757,0.00138,0.01799,1.01403,0.00137,0.01608,1.01018,0.00136,0.01391,1.00624,0.00136,0.01153,1.00218,0.00137,0.00896,0.99671,0.00139,0.00625,0.99104,0.00141,0.00344,0.9873,0.00143,0.00057,0.98343,0.00146,-0.0023,0.97673,0.00148,-0.00514,0.97076,0.00151,-0.00789,0.97522,0.00153,-0.01052,0.98531,0.00155,-0.01299,0.99772,0.00156,-0.01525,1.00666,0.00157,-0.01727,1.01168,0.00157,-0.01901,1.01595,0.00157,-0.02046,1.01947,0.00155,-0.02158,1.0222,0.00154,-0.02236,1.02411,0.00151,-0.0228,1.02515,0.00149,-0.02287,1.02531,0.00146,-0.02258,1.02459,0.00144,-0.02193,1.023,0.00141,-0.02094,1.02062,0.00139,-0.01962,1.01757,0.00138,-0.01799,1.01403,0.00137,-0.01608,1.01018,0.00136,-0.01391,1.00624,0.00136,-0.01153,1.00233,0.00137,-0.00896,0.99725,0.00139,-0.00625,0.99152,0.00141,-0.00344,0.98817,0.00143],"RunBack":[0.01169,0.98814,0.00159,0.01374,0.9742,0.0016,0.01532,0.96156,0.00159,0.01638,0.95221,0.00157,0.01688,0.94743,0.00154,0.01681,0.94786,0.0015,0.01616,0.95343,0.00146,0.01497,0.9634,0.00143,0.01326,0.97428,0.0014,0.01111,0.96853,0.00139,0.00857,0.95958,0.00139,0.00575,0.96699,0.00141,0.00272,0.98965,0.00143,-0.00039,1.01324,0.00147,-0.0035,1.00774,0.00151,-0.00648,0.99609,0.00154,-0.00924,0.99256,0.00157,-0.01169,0.98814,0.00159,-0.01374,0.9742,0.0016,-0.01532,0.96156,0.00159,-0.01638,0.95221,0.00157,-0.01688,0.94743,0.00154,-0.01681,0.94786,0.0015,-0.01616,0.95343,0.00146,-0.01497,0.9634,0.00143,-0.01326,0.97428,0.0014,-0.01111,0.96853,0.00139,-0.00857,0.95958,0.00139,-0.00575,0.96699,0.00141,-0.00272,0.98965,0.00143,0.00039,1.01393,0.00147,0.0035,1.00774,0.00151,0.00648,0.99609,0.00154,0.00924,0.99256,0.00157,0.01169,0.98814,0.00159],"WalkBackRight":[-0.00142,0.9869,0.00344,0.00059,0.98335,0.00148,0.0026,0.97635,-0.0005,0.00458,0.96923,-0.00245,0.00651,0.97326,-0.00435,0.00836,0.98291,-0.00617,0.01009,0.99455,-0.00788,0.01168,1.00402,-0.00946,0.01311,1.01053,-0.01088,0.01435,1.015,-0.01213,0.01538,1.01868,-0.01318,0.0162,1.02158,-0.01402,0.01678,1.02369,-0.01463,0.01712,1.02495,-0.01501,0.01722,1.02536,-0.01514,0.01707,1.02489,-0.01503,0.01668,1.02358,-0.01468,0.01606,1.02146,-0.01408,0.01521,1.01865,-0.01326,0.01415,1.0153,-0.01221,0.01289,1.01157,-0.01096,0.01145,1.00767,-0.00953,0.00986,1.00374,-0.00793,0.00814,0.99867,-0.00619,0.00632,0.99255,-0.00434,0.00441,0.98754,-0.00241,0.00246,0.98456,-0.00042,0.00049,0.979,0.00159,-0.00148,0.971,0.00359,-0.00341,0.96949,0.00556,-0.00527,0.97707,0.00745,-0.00704,0.9888,0.00924,-0.00869,1.00083,0.01091,-0.01019,1.00812,0.01242,-0.01153,1.01288,0.01375,-0.01268,1.01693,0.01489,-0.01363,1.02023,0.01582,-0.01435,1.02274,0.01652,-0.01485,1.02443,0.01698,-0.0151,1.02527,0.0172,-0.01512,1.02523,0.01718,-0.01488,1.02434,0.01691,-0.01441,1.02261,0.0164,-0.0137,1.02014,0.01566,-0.01276,1.01703,0.0147,-0.01161,1.01347,0.01354,-0.01027,1.00964,0.01219,-0.00875,1.0057,0.01068,-0.00707,1.00176,0.00902,-0.00528,0.99614,0.00724,-0.00338,0.9902,0.00537,-0.00142,0.9869,0.00344],"RunBackRight":[0.00939,0.98819,-0.00714,0.01085,0.9742,-0.00859,0.01196,0.96156,-0.00971,0.01269,0.95221,-0.01047,0.01302,0.94743,-0.01085,0.01295,0.94786,-0.01082,0.01246,0.95343,-0.01039,0.01159,0.9634,-0.00957,0.01037,0.97435,-0.00839,0.00884,0.96894,-0.00687,0.00705,0.96033,-0.00508,0.00506,0.96784,-0.00307,0.00294,0.99044,-0.00091,0.00076,1.01373,0.00132,-0.00141,1.00831,0.00354,-0.00349,0.99672,0.00567,-0.00542,0.99296,0.00765,-0.00714,0.98819,0.00939,-0.00859,0.9742,0.01085,-0.00971,0.96156,0.01196,-0.01047,0.95221,0.01269,-0.01085,0.94743,0.01302,-0.01082,0.94786,0.01295,-0.01039,0.95343,0.01246,-0.00957,0.9634,0.01159,-0.00839,0.97435,0.01037,-0.00687,0.96894,0.00884,-0.00508,0.96033,0.00705,-0.00307,0.96784,0.00506,-0.00091,0.99044,0.00294,0.00132,1.01439,0.00076,0.00354,1.00831,-0.00141,0.00567,0.99672,-0.00349,0.00765,0.99296,-0.00542,0.00939,0.98819,-0.00714],"WalkRight":[0.01695,0.97928,0.0015,0.01891,0.9744,0.00148,0.0205,0.97004,0.00145,0.02169,0.96652,0.00142,0.02246,0.96412,0.00139,0.02279,0.96302,0.00136,0.02268,0.96332,0.00134,0.02213,0.96498,0.00132,0.02115,0.96789,0.00131,0.01975,0.97181,0.0013,0.01798,0.97605,0.00131,0.01585,0.97908,0.00132,0.01341,0.98157,0.00134,0.01071,0.98321,0.00136,0.0078,0.98621,0.00139,0.00474,0.99535,0.00142,0.00159,0.99879,0.00145,-0.00159,0.99884,0.00148,-0.00475,0.99551,0.0015,-0.0078,0.98615,0.00151,-0.01071,0.98288,0.00152,-0.01341,0.98153,0.00152,-0.01584,0.9792,0.0015,-0.01797,0.97627,0.00149,-0.01975,0.97213,0.00146,-0.02115,0.96815,0.00143,-0.02213,0.96516,0.0014,-0.02268,0.9634,0.00138,-0.02279,0.963,0.00135,-0.02246,0.96399,0.00133,-0.02169,0.96629,0.00131,-0.0205,0.96974,0.0013,-0.01891,0.97405,0.0013,-0.01695,0.97891,0.00131,-0.01466,0.98392,0.00133,-0.01209,0.9887,0.00135,-0.00928,0.99289,0.00138,-0.00628,0.99615,0.00141,-0.00317,0.99824,0.00144,0,0.99899,0.00147,0.00318,0.99834,0.00149,0.00629,0.99635,0.00151,0.00928,0.99317,0.00152,0.01209,0.98904,0.00152,0.01466,0.98429,0.00151,0.01695,0.97928,0.0015],"RunRight":[0.01562,0.95339,0.0015,0.01655,0.94493,0.00146,0.01685,0.94196,0.00142,0.0165,0.94493,0.00138,0.01552,0.95339,0.00135,0.01394,0.95895,0.00134,0.01182,0.94914,0.00134,0.00925,0.96145,0.00136,0.00632,0.99542,0.00138,0.00315,1.017,0.00142,-0.00014,1.01999,0.00146,-0.00343,1.01691,0.0015,-0.00658,0.99435,0.00153,-0.00948,0.96039,0.00155,-0.01202,0.94861,0.00155,-0.01409,0.95884,0.00153,-0.01562,0.95339,0.0015,-0.01655,0.94493,0.00146,-0.01685,0.94196,0.00142,-0.0165,0.94493,0.00138,-0.01552,0.95339,0.00135,-0.01394,0.96605,0.00134,-0.01182,0.98044,0.00134,-0.00925,0.99532,0.00136,-0.00632,1.00856,0.00138,-0.00315,1.01702,0.00142,0.00014,1.01999,0.00146,0.00343,1.01702,0.0015,0.00658,1.00856,0.00153,0.00948,0.99548,0.00155,0.01202,0.98052,0.00155,0.01409,0.96605,0.00153,0.01562,0.95339,0.0015],"WalkForwardRight":[-0.0047,0.98976,-0.00257,-0.00279,0.99487,-0.00069,-0.00086,0.99809,0.00121,0.00107,1.0005,0.00311,0.00297,1.00265,0.00497,0.00482,1.00619,0.00679,0.00657,1.01065,0.00853,0.00822,1.01483,0.01016,0.00973,1.01848,0.01167,0.01109,1.02146,0.01303,0.01228,1.02368,0.01423,0.01328,1.02506,0.01525,0.01407,1.02553,0.01607,0.01465,1.02508,0.01668,0.01501,1.02371,0.01707,0.01514,1.02143,0.01724,0.01504,1.01827,0.01718,0.01472,1.01426,0.01689,0.01418,1.00942,0.01638,0.01343,1.00376,0.01565,0.01248,0.99893,0.01471,0.01135,0.99676,0.01358,0.01004,0.99601,0.01227,0.00858,0.99505,0.0108,0.00698,0.99266,0.00919,0.00528,0.98947,0.00746,0.00349,0.9886,0.00564,0.00163,0.99313,0.00375,-0.00026,0.99693,0.00183,-0.00216,0.99967,-0.00011,-0.00404,1.00203,-0.00203,-0.00589,1.00475,-0.0039,-0.00767,1.00843,-0.00571,-0.00936,1.0128,-0.00741,-0.01093,1.01673,-0.00899,-0.01237,1.02006,-0.01043,-0.01366,1.02268,-0.01171,-0.01476,1.02448,-0.0128,-0.01568,1.02541,-0.0137,-0.0164,1.02542,-0.01439,-0.0169,1.02451,-0.01485,-0.01718,1.02268,-0.0151,-0.01723,1.01996,-0.01512,-0.01706,1.01637,-0.01491,-0.01666,1.01194,-0.01448,-0.01604,1.00669,-0.01384,-0.01521,1.00096,-0.01298,-0.01417,0.99761,-0.01194,-0.01295,0.99675,-0.01071,-0.01155,0.99662,-0.00932,-0.01001,0.99416,-0.00779,-0.00834,0.99015,-0.00614,-0.00656,0.98754,-0.00439,-0.0047,0.98976,-0.00257],"RunForwardRight":[0.00714,0.98179,0.00903,0.00857,0.97459,0.01046,0.00969,0.9622,0.0116,0.01046,0.95285,0.0124,0.01086,0.94772,0.01284,0.01087,0.94747,0.0129,0.0105,0.95213,0.01258,0.00976,0.96111,0.01189,0.00868,0.97326,0.01084,0.00729,0.98408,0.00948,0.00564,0.99628,0.00783,0.00379,1.01242,0.00596,0.00179,1.02081,0.00392,-0.0003,1.01434,0.00179,-0.00241,0.99446,-0.00038,-0.00448,0.97767,-0.00249,-0.00643,0.97355,-0.0045,-0.00822,0.97932,-0.00632,-0.00978,0.98041,-0.00789,-0.01107,0.96811,-0.00918,-0.01204,0.95706,-0.01012,-0.01266,0.9497,-0.01071,-0.01292,0.94697,-0.01091,-0.01279,0.94921,-0.01073,-0.01228,0.95614,-0.01017,-0.01141,0.96688,-0.00926,-0.0102,0.97948,-0.00802,-0.00869,0.98872,-0.0065,-0.00692,1.00516,-0.00474,-0.00496,1.01712,-0.0028,-0.00286,1.02034,-0.00075,-0.0007,1.00498,0.00136,0.00145,0.98481,0.00345,0.00351,0.97386,0.00547,0.00543,0.97592,0.00735,0.00714,0.98179,0.00903],"SawIdle":[-0.0154,0.96997,0.04284,-0.01518,0.97018,0.04285,-0.01496,0.97038,0.04286,-0.01473,0.97058,0.04287,-0.0145,0.97078,0.04288,-0.01426,0.97098,0.04289,-0.01403,0.97117,0.0429,-0.0138,0.97137,0.04291,-0.01356,0.97155,0.04292,-0.01333,0.97173,0.04293,-0.0131,0.97191,0.04294,-0.01287,0.97208,0.04295,-0.01264,0.97225,0.04296,-0.01242,0.97241,0.04297,-0.0122,0.97256,0.04298,-0.01199,0.97271,0.04299,-0.01178,0.97284,0.043,-0.01157,0.97297,0.04301,-0.01138,0.97309,0.04302,-0.01119,0.97321,0.04303,-0.011,0.97331,0.04304,-0.01083,0.97341,0.04305,-0.01066,0.97349,0.04306,-0.01051,0.97357,0.04306,-0.01036,0.97363,0.04307,-0.01022,0.97369,0.04308,-0.01009,0.97374,0.04309,-0.00997,0.97378,0.04309,-0.00987,0.9738,0.0431,-0.00977,0.97382,0.0431,-0.00969,0.97382,0.04311,-0.00961,0.97382,0.04311,-0.00955,0.97381,0.04312,-0.0095,0.97378,0.04312,-0.00946,0.97375,0.04312,-0.00944,0.9737,0.04312,-0.00942,0.97365,0.04312,-0.00942,0.97358,0.04312,-0.00944,0.97351,0.04312,-0.00946,0.97342,0.04312,-0.00949,0.97333,0.04312,-0.00954,0.97323,0.04312,-0.0096,0.97311,0.04311,-0.00967,0.97299,0.04311,-0.00976,0.97287,0.04311,-0.00985,0.97273,0.0431,-0.00996,0.97258,0.0431,-0.01007,0.97243,0.04309,-0.0102,0.97227,0.04308,-0.01034,0.97211,0.04308,-0.01048,0.97194,0.04307,-0.01064,0.97176,0.04306,-0.01081,0.97158,0.04305,-0.01098,0.97139,0.04305,-0.01116,0.9712,0.04304,-0.01135,0.971,0.04303,-0.01154,0.9708,0.04302,-0.01175,0.9706,0.04301,-0.01196,0.9704,0.043,-0.01217,0.97019,0.04299,-0.01239,0.96999,0.04298,-0.01261,0.96978,0.04297,-0.01283,0.96957,0.04296,-0.01306,0.96937,0.04296,-0.01329,0.96916,0.04295,-0.01353,0.96896,0.04294,-0.01376,0.96876,0.04293,-0.01399,0.96856,0.04292,-0.01423,0.96837,0.04291,-0.01446,0.96818,0.0429,-0.01469,0.968,0.0429,-0.01492,0.96782,0.04289,-0.01515,0.96764,0.04288,-0.01537,0.96748,0.04287,-0.01559,0.96732,0.04287,-0.0158,0.96717,0.04286,-0.01601,0.96702,0.04285,-0.01621,0.96688,0.04285,-0.01641,0.96676,0.04284,-0.0166,0.96664,0.04283,-0.01678,0.96653,0.04283,-0.01696,0.96643,0.04282,-0.01712,0.96634,0.04282,-0.01728,0.96625,0.04281,-0.01743,0.96618,0.04281,-0.01756,0.96612,0.0428,-0.01769,0.96607,0.0428,-0.01781,0.96604,0.0428,-0.01792,0.96601,0.04279,-0.01801,0.96599,0.04279,-0.0181,0.96598,0.04279,-0.01817,0.96599,0.04278,-0.01823,0.96601,0.04278,-0.01828,0.96603,0.04278,-0.01832,0.96607,0.04278,-0.01834,0.96612,0.04278,-0.01836,0.96618,0.04277,-0.01836,0.96625,0.04277,-0.01835,0.96633,0.04277,-0.01832,0.96642,0.04277,-0.01829,0.96652,0.04277,-0.01824,0.96663,0.04277,-0.01818,0.96675,0.04277,-0.01811,0.96687,0.04277,-0.01803,0.96701,0.04277,-0.01793,0.96716,0.04278,-0.01783,0.96731,0.04278,-0.01771,0.96747,0.04278,-0.01759,0.96763,0.04278,-0.01745,0.96781,0.04278,-0.0173,0.96799,0.04279,-0.01715,0.96817,0.04279,-0.01698,0.96836,0.0428,-0.01681,0.96855,0.0428,-0.01663,0.96875,0.04281,-0.01644,0.96895,0.04281,-0.01624,0.96915,0.04282,-0.01604,0.96935,0.04282,-0.01583,0.96956,0.04283,-0.01562,0.96976,0.04284,-0.0154,0.96997,0.04284],"SawCut":[-0.0154,0.96997,0.04284,-0.01461,0.97069,0.04287,-0.01378,0.97138,0.04291,-0.01296,0.97201,0.04294,-0.01218,0.97258,0.04298,-0.01145,0.97305,0.04302,-0.0108,0.97342,0.04305,-0.01026,0.97368,0.04308,-0.00984,0.97381,0.0431,-0.00956,0.97381,0.04312,-0.00943,0.97369,0.04312,-0.00945,0.97344,0.04312,-0.00963,0.97307,0.04311,-0.00994,0.9726,0.0431,-0.0104,0.97204,0.04307,-0.01097,0.9714,0.04305,-0.01164,0.97071,0.04302,-0.01239,0.96999,0.04298,-0.01319,0.96926,0.04295,-0.01401,0.96855,0.04292,-0.01483,0.96789,0.04289,-0.01561,0.9673,0.04286,-0.01634,0.9668,0.04284,-0.01699,0.96641,0.04282,-0.01752,0.96614,0.04281,-0.01794,0.966,0.04279,-0.01822,0.966,0.04278,-0.01835,0.96614,0.04278,-0.01833,0.9664,0.04277,-0.01816,0.96679,0.04277,-0.01784,0.96729,0.04278,-0.01739,0.96788,0.04279,-0.01682,0.96854,0.0428,-0.01615,0.96925,0.04282,-0.0154,0.96997,0.04284],"AxeSwing":[-0.00056,0.96697,0.00223,-0.00138,0.96634,0.00167,-0.00369,0.96456,0.00008,-0.00725,0.96183,-0.00236,-0.0118,0.95832,-0.00548,-0.01712,0.95424,-0.00913,-0.02295,0.94976,-0.01313,-0.02905,0.94506,-0.01732,-0.03518,0.94035,-0.02154,-0.0411,0.93579,-0.0256,-0.04657,0.93159,-0.02936,-0.05133,0.92793,-0.03264,-0.05507,0.92498,-0.03518,-0.05669,0.92295,-0.03586,-0.05581,0.92201,-0.03439,-0.05241,0.9223,-0.03077,-0.0468,0.92366,-0.02527,-0.0393,0.92595,-0.01815,-0.03025,0.92899,-0.00968,-0.01999,0.93264,-0.00015,-0.00884,0.93672,0.01019,0.00289,0.94108,0.02105,0.01485,0.94556,0.03215,0.02673,0.94999,0.04321,0.03821,0.95423,0.05392,0.04894,0.9581,0.064,0.05859,0.96145,0.07315,0.06683,0.96413,0.08107,0.07331,0.96597,0.08745,0.07769,0.96658,0.09201,0.08008,0.96496,0.09475,0.08135,0.96195,0.09623,0.08153,0.95788,0.09643,0.08121,0.95305,0.09606,0.08057,0.94776,0.09532,0.07962,0.94231,0.09422,0.07839,0.937,0.09279,0.07689,0.93213,0.09105,0.07514,0.928,0.08903,0.07316,0.92491,0.08673,0.07097,0.92315,0.0842,0.06859,0.9229,0.08144,0.06605,0.92325,0.07848,0.06335,0.92395,0.07535,0.06052,0.92495,0.07207,0.05757,0.92625,0.06865,0.05453,0.92779,0.06513,0.05141,0.92956,0.06152,0.04823,0.93153,0.05784,0.04501,0.93367,0.05412,0.04177,0.93594,0.05038,0.03853,0.93832,0.04664,0.03529,0.94077,0.04292,0.03209,0.94328,0.03924,0.02894,0.9458,0.03562,0.02585,0.94832,0.03209,0.02284,0.95079,0.02865,0.01994,0.9532,0.02534,0.01715,0.9555,0.02218,0.0145,0.95768,0.01917,0.012,0.9597,0.01635,0.00968,0.96153,0.01372,0.00755,0.96315,0.01132,0.00562,0.96452,0.00915,0.00392,0.96562,0.00725,0.00247,0.96641,0.00562,0.00128,0.96686,0.00428,0.00037,0.96697,0.00327,-0.00024,0.96697,0.00258,-0.00053,0.96697,0.00226,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223,-0.00056,0.96697,0.00223]}`)},x4=e=>b4[e].duration;function S4(e){let t=e.swing;if(!t)return e.reverse?f4[e.weapon].returnToGuard?.54+.46*hr.clamp(1-e.chain/.38,0,1):.54:0;if(t.lift)return 1-.46*t.lift/.38;let n=hr.clamp(t.time/t.duration,0,1),r=t.kind===`backhand`,[i,a]=f4[e.weapon].swingWindow,o=hr.clamp((n-i)/(a-i),0,1),s=r?n<i?.54-.04*n/i:n<a?.5-.19*o:.31*(1-hr.smoothstep(n,a,1)):n<i?.31*n/i:n<a?.31+.19*o:.5+.04*hr.smoothstep(n,a,.9);return t.wall?hr.lerp(s,r?.54:0,hr.smoothstep(t.wall.age,0,.264)):s}var C4=new B(0,1,0),w4=new B,T4=new B,E4=new B;function e3(e,t){let n=b4.anchors[e],r=hr.clamp(t,0,1)*(n.length/3-1),i=Math.floor(r);return w4.fromArray(n,i*3).lerp(T4.fromArray(n,Math.ceil(r)*3),r-i)}function t3(e,t,n,r){let{position:i,quaternion:a}=b4[t],o=hr.clamp(n,0,1)*(i.length/3-1),s=Math.floor(o),c=Math.ceil(o),l=new gr().fromArray(a,4*s).slerp(new gr().fromArray(a,4*c),o-s),u=new B().fromArray(i,3*s).lerp(new B().fromArray(i,3*c),o-s),d=new gr().setFromAxisAngle(C4,r);return e.pose.moving?(E4.set(0,0,0),y4(e.pose,(e,t,n)=>E4.lerp(e3(e,t),n)),u.sub(e3(t,n)).applyQuaternion(d).add(E4.applyAxisAngle(C4,e.pose.hips))):u.applyQuaternion(d),u.add(new B(e.x,0,e.z)),l.premultiply(d),{base:u,q:l,heading:r}}var n3={start:.31,end:1.087,y:-.046,radius:.073},r3=[[0,0,0],[.105,.161,.224]];function i3(e,t,n,r,i){let a=t.saw??={rev:0,phase:0,active:!1,contact:0};if(r&&!a.active&&v4(e,t,14),a.active=r,a.rev+=(Number(r)-a.rev)*(1-Math.exp(-i*(r?27:15))),!r&&a.rev<.004&&(a.rev=0),a.phase=(a.phase+i*a.rev*7.3)%1,a.contact=r?Math.max(0,a.contact-i):0,!r||t.cool>0)return;let{root:o,tip:s,heading:c}=function(e){let t=e.saw?.active?f4[e.weapon].activeClip:f4[e.weapon].clip,n=x4(t),{base:r,q:i,heading:a}=t3(e,t,(e.clock??0)%n/n,e.pose.hips),o=new B(0,n3.y,n3.end).applyQuaternion(i).add(r);return{heading:a,base:r,q:i,root:new B(0,n3.y,n3.start).applyQuaternion(i).add(r),tip:o,handles:r3}}(t),l=Math.sin(c),u=Math.cos(c),d,f,p=1/0;for(let r of e.enemies){let i=r.x-t.x,a=r.z-t.z;if(r.hp<=0||Math.hypot(i,a)>n.melee||i*l+a*u<=0||e.obstructed(t,r))continue;let c=wy(r,{base:o,tip:s},n3.radius+.012);if(!c||e.obstructed(t,c.point)||e.obstructed(o,c.point))continue;let m=(c.point.x-t.x)*l+(c.point.z-t.z)*u;m>=p||(d=r,p=m,f=c)}if(!d)return;let m=(f.point.x-d.x)*u-(f.point.z-d.z)*l;f.slope=-.17,e.damage(d,n.damage,t,c,m,p,f),t.cool=n.delay,a.contact=n.delay,e.events.push({type:`clash`,weapon:t.weapon,kind:`body`})}var a3=(e,t,n)=>Math.max(t,Math.min(e,n));function o3(e,t=0,n=1){let r=a3((e-t)/(n-t),0,1);return r*r*(3-2*r)}var s3=Object.fromEntries(Object.entries(f4).filter(([,e])=>e.tool).map(([e,t])=>[e,t.tool])),c3=.38,l3=.26;function u3(e){let t=e.swing?.heading??e.pose.hips,{q:n,base:r}=t3(e,f4[e.weapon].clip,S4(e),t),i=new B(0,1,0).applyQuaternion(n),a=s3[e.weapon];return{base:r,tip:r.clone().addScaledVector(i,.91*a.scale),edge:f4[e.weapon].returnToGuard?null:new B(0,(e.reverse?.811:.84)*a.scale,e.reverse?-.18:.181).applyQuaternion(n).add(r),q:n,heading:t}}function d3(e,t,n=e.pose.moving?e.pose.aim:e.angle){let r=f4[e.weapon].returnToGuard&&e.reverse&&e.chain>0&&e.chain<=l3;r&&(e.reverse=!1),e.swing={kind:e.reverse?`backhand`:`sweep`,time:0,duration:t.delay,heading:n,hits:new Set,pause:0},r&&(e.swing.lift=e.chain),e.cool=t.delay,e.chain=0}function f3(e,t,n,r,i){let a=t.swing,o=s3[t.weapon],s=a.time/a.duration;if(e.obstructed(t,r.base)||e.obstructed(r.base,r.tip)||r.edge&&e.obstructed(r.tip,r.edge)){a.wall={t:s,age:0},a.pause=o.stop,a.queued=!1,e.events.push({type:`clash`,weapon:t.weapon,kind:`wall`});return}let c=a.heading,l=Math.sin(c),u=Math.cos(c);for(let s of e.enemies){if(s.hp<=0||a.hits.has(s))continue;let d=s.x-t.x,f=s.z-t.z,p=Math.hypot(d,f);if(p>n.melee||d*l+f*u<.04||e.obstructed(t,s))continue;let m=wy(s,r,o.radius);if(!m||e.obstructed(t,m.point))continue;let h=r.edge??r.tip,g=i.edge??i.tip,_=Math.min(1,m.point.distanceTo(r.base)/h.distanceTo(r.base)),v=r.base.clone().lerp(h,_).sub(i.base.clone().lerp(g,_)).normalize(),y=v.x*u-v.z*l,b=.52+Math.max(0,v.x*l+v.z*u),x=c+Math.atan2(y,b);m.slope=a3(v.y/Math.hypot(y,b),-.83,.45);let S=(m.point.x-s.x)*Math.cos(x)-(m.point.z-s.z)*Math.sin(x);e.damage(s,n.damage,t,x,S,p,m),a.hits.size||(a.pause=o.stop,e.events.push({type:`clash`,weapon:t.weapon,kind:`body`})),a.hits.add(s)}}function p3(e,t){let n=Math.min(1,Math.max(0,(t-e.effective)/(e.range-e.effective)));return 1-(1-e.remaining)*n*n*(3-2*n)}var m3={glass:.07,wood:.32,door:.58,car:.79,arm:.36,leg:.5,trunk:.82},h3=new B(0,1,0);function g3(e,t,n){let{origin:r,direction:i}=t,a=e.cover?.contacts(t,n).filter(t=>t.material!==`glass`||!e.brokenGlass.get(t.surface)?.some(e=>e.distanceToSquared(t.point)<.15**2))??[];if(!e.cover)for(let[o,s,c,l]of e.blocks){let e=t.intersectBox(new lo(new B(o,0,s),new B(c,3.6,l)),new B);e&&e.distanceTo(r)<=n&&a.push({point:e,depth:e.distanceTo(r),material:`concrete`,normal:i.clone().negate()})}if(i.y<0){let e=-r.y/i.y;e>=0&&e<=n&&a.push({depth:e,point:t.at(e,new B),material:`ground`,normal:h3})}for(let o of e.enemies){let s=uy(o);if(s)t.distanceSqToPoint(s.waist)<=3&&a.push(...e.character(o).contacts(t,n));else if(o.hp>0){let e=Math.hypot(i.x,i.z),s=o.x-r.x,c=o.z-r.z,l=(s*i.x+c*i.z)/(e*e);if(l<0||l>n||Math.abs(s*i.z-c*i.x)>.43*e)continue;let u=t.at(l,new B);u.y>=0&&u.y<=1.8&&a.push({a:o,point:u,depth:l,part:`chest`,region:`chest`,side:0})}}return a.sort((e,t)=>e.depth-t.depth)}function _3(e,t,n,r,i){let a=i.reduce((e,t)=>e+t.weight,0),o=new B,s=new Map,c=0,l=0,u=0;for(let e of i){e.weight/=a,o.addScaledVector(e.direction,e.weight),l+=e.weight*e.depth,u+=e.transfer/(n.pellets||1);let t=e.part+e.side;s.set(t,(s.get(t)||0)+e.weight),c+=e.damage}let d=i.reduce((e,t)=>s.get(t.part+t.side)>s.get(e.part+e.side)?t:e),f=Math.atan2(o.x,o.z),p=o.y/Math.hypot(o.x,o.z),m=(r.x-d.point.x)*Math.cos(f)-(r.z-d.point.z)*Math.sin(f);e.damage(r,c,t,f,m,l,{...d,slope:p,range:l,hits:i},u);for(let t of i)t!==d&&e.events.push({type:`spray`,point:t.point,angle:t.angle,slope:t.slope})}function v3(e,t,n,r){if(!(t.loading||!n.melee&&t.ammo<=0)){if(n.action===`saw`)return i3(e,t,n,!0,0);if(n.melee)return d3(t,n);t.cool=n.delay,t.ammo--,function(e,t,n,r){let{origin:i,direction:a,first:o}=function(e,t,n,r){let i=e.character(t).barrel(),a=t.angle+(r?0:t.drift*.68),o=r?.slope??(r?0:t.climb*.92),s=i?.direction??new B(Math.sin(a),o,Math.cos(a)).normalize(),c=new B(t.x,1.38,t.z),l=i?.origin??c.clone().addScaledVector(s,n.muzzle/Math.hypot(s.x,s.z)),u=l.clone().sub(c),d=u.length(),f=new Cc(c,u.normalize()),p=g3(e,f,d)[0];return p&&f.at(Math.max(0,p.depth),l),{origin:l,direction:s,first:p}}(e,t,n,r),s=Math.atan2(a.x,a.z),c=Math.asin(a.y);e.events.push({type:`shot`,...i,angle:s,weapon:t.weapon,slope:Math.tan(c)}),v4(e,t,26);let l=vy(t,n),u=new Map,d=[];for(let r=0;r<(n.pellets||1);r++){let r=s+l*(2*e.random()-1),a=c+l*(n.pellets?.69:.76)*(2*e.random()-1),f=Math.tan(Math.max(-1.49,Math.min(1.49,a))),p=Math.sin(r),m=Math.cos(r),h=new Cc(i,new B(p,f,m).normalize()),g=g3(e,h,n.range);if(o){let e=g.findIndex(e=>o.a?o.a===e.a&&o.region===e.region&&o.side===e.side:o.surface?o.surface===e.surface:o.material===e.material);e>=0&&g.splice(e,1),g.unshift({...o,depth:0})}let _=new Map,v=1,y=n.range;for(let t of g){let i=t.material;if(t.a){let e=t.part===`arm`||t.part===`leg`;i=e?t.part:`trunk`,_.has(t.a)||_.set(t.a,new Set);let n=e?i+t.side:i;if(_.get(t.a).has(n))continue;_.get(t.a).add(n)}let a=m3[i]??1/0,o=Math.max(0,v-a/n.penetration);if(t.a){let e=v-o;u.has(t.a)||u.set(t.a,[]);let{a:i,...a}=t;u.get(i).push({...a,angle:r,slope:f,direction:h.direction,damage:n.damage*v*fy[t.region]*p3(n,t.depth),transfer:e,weight:e*Math.exp(-t.depth/9.5)})}else t.material===`glass`&&d.push(t),e.events.push({type:`surface`,...t,direction:h.direction});if((v=o)<=0){y=t.depth;break}}e.events.push({type:`trail`,...i,dx:p,dz:m,slope:f,reach:y/Math.hypot(1,f),weapon:t.weapon})}for(let t of d){let n=e.brokenGlass.get(t.surface);n||e.brokenGlass.set(t.surface,n=[]),n.some(e=>e.distanceToSquared(t.point)<.1**2)||n.push(t.point)}for(let[r,i]of u)_3(e,t,n,r,i)}(e,t,n,r),t.kick=Math.min(1.18,.43+n.impulse*.69),function(e,t){let n=.009+.016*t.impulse;e.climb=Math.min(.067,e.climb+n),e.drift=Math.max(-.024,Math.min(.024,e.drift+n*(.31*Math.sin(e.ammo*1.81)+.13)))}(t,n)}}var y3=e=>Math.max(0,Math.min(1,e)),b3=e=>{let t=y3(e);return t*t*(3-2*t)},x3=.771,S3=9.5,C3=128,w3=7.3;function T3(e,t,n,r,i,a,o=0,s=1,c=1){let l=e.hp<=0,u=l&&!e.ragdoll,d=function(e,t,n,r){if(t==null)return e;if(r<=0)return 0;let i=1.64*e;if(!n)return r*i*Math.exp(-t/S3);let a=.335+.07*e;return a+(Math.max(.86,i)-a)*Math.exp(-t/7.2)*Math.sqrt(r)}(t,n,u,s)*(u?c:1)*(e.tuning?.impulse??1),f=b3((d-.29)/1.38),p=Math.sin(r-e.pose.hips),m=Math.cos(r-e.pose.hips),h=Math.max(-.58,Math.min(.58,i*1.28+p*.13)),g=l?.52-.24*f:.245,_=C3*d,v=l&&!e.rig?function(e,t,n,r){let i=t2/p2(t),a=[0];for(let t=0;t<n2&&e>0;t++)a.push(a[t]+e*t2),e=m2(e,t*i>=n||t*t2>=f2,r);return{dt:i,path:a,duration:(a.length-1)*i}}(_/(u2*Math.hypot(1,o)),f,g*x3,e.tuning?.slide):null,y=v?v.path.at(-1):l?.07+.72*d:0,b=l?a(e.x,e.z,r,y+.06):0,x=Math.max(0,Math.min(y,b-.06));return{angle:r,range:n,strength:f,deflect:l?function(e,t,n,r,i){let a=e.x+n*Math.sin(t),o=e.z+n*Math.cos(t),s=r<0?-1:1;if(i(a,o,t,1.82)>=1.82)return 0;for(let e=1;e<=12;e++)for(let n of[s,-s]){let r=n*e*Math.PI/12;if(i(a,o,t+r,1.82)>=1.82)return r}return 0}(e,r,x,h,a):0,side:p,front:m,power:d,momentum:_,glide:v,spin:h,travel:x,time:0,lethal:l,duration:g,x:e.x,z:e.z}}function E3(e,t){if(e.hits?.length>1){let n={};for(let r of e.hits){let i=r.angle-e.angle,a=E3({...e,hits:null,part:r.part,limb:r.side,spin:Math.max(-.58,Math.min(.58,((e.x-r.point.x)*Math.cos(r.angle)-(e.z-r.point.z)*Math.sin(r.angle))*1.28)),front:e.front*Math.cos(i)-e.side*Math.sin(i),side:e.side*Math.cos(i)+e.front*Math.sin(i)},t);for(let e in a)n[e]=(n[e]||0)+a[e]*r.weight}return n}let n=t*Math.min(1.48,e.power),r=e.front*n,i=e.side*n,a=e.part===`leg`?-.12:.33,o={lean:r*a,twist:.72*e.spin*n,bank:-i*a,nod:(e.part===`head`?.32:.095)*r,tilt:-.19*i};for(let t of[-1,1]){let a=e.part===`arm`&&e.limb===t?.49:.14;o[`armX`+t]=-a*r,o[`armZ`+t]=-a*i;let s=e.part===`leg`&&e.limb===t?n:0;o[`thighX`+t]=-.23*e.front*s,o[`thighZ`+t]=.16*e.side*s,o[`shin`+t]=.16*s}if(e.residual){let t=1-b3(e.time/.085);for(let n in o)o[n]+=t*e.residual[n]}return o}function e6(e){let t=y3(e.time/e.duration),n=e.lethal?.12:.059/e.duration,r=b3(t/n)*(1-b3((t-n)/(e.lethal?.37:1-n)));if(!e.lethal)return{side:e.side,front:e.front,recoil:r,pose:E3(e,r),fall:0,buckle:0,loose:0,tip:0,bounce:0,slide:t6(t,e)};let i=e.strength,a=.13-.094*i,o=y3((t-a)/(x3-a)),s=Math.atan2(e.side,e.front)+e.deflect*b3((t-.128)/.412),c=Math.sin(s),l=Math.cos(s),u=o**(2.12-.85*i),d=y3((t-x3)/.22899999999999998),f=Math.sin(Math.PI*d)*(1-d)*(.36+1.06*i),p=b3((t-.068)/.341)*(1-b3((t-.44)/.31)),m=b3((t-.255+.073*i)/.6),h=t<.63?.135*i*i*Math.sin(Math.PI*t/.63)**2:0,g=t>.08&&t<.74?Math.sin(Math.PI*(t-.08)/.66):0;return{side:c,front:l,recoil:r,fall:o,buckle:p,loose:m,tip:u,bounce:f,slide:t6(t,e),lift:h,sweep:g,t}}function t6(e,t){if(!t.lethal)return 1-(1-e)**2;let n=.51+.31*t.strength;return n*(1-(1-y3(e/(.61-.13*t.strength)))**2.35)+(1-n)*b3((e-.26)/.72)}function n6(e,t){if(!e.glide)return t6(t/e.duration,e)*e.travel;let{dt:n,path:r}=e.glide,i=Math.min(t/n,r.length-1),a=Math.floor(i);return Math.min(e.travel,r[a]+(i-a)*(r[Math.ceil(i)]-r[a]))}function r6(e,t,n){let r=e.impact;if(!r)return;let i=Math.max(r.duration,r.glide?.duration??0);if(r.time>=i)return;if(!r.lethal){let i=r.duration-r.time,a=Math.min(t,i);r.time=Math.min(r.duration,r.time+t);let o=1-a/i,s=.5*a*(1+o),c=r.pushX*s,l=r.pushZ*s,{x:u,z:d}=e;n(c,l),r.pushX=Math.abs(e.x-u-c)<1e-7?r.pushX*o:0,r.pushZ=Math.abs(e.z-d-l)<1e-7?r.pushZ*o:0;return}let a=n6(r,r.time);r.time=Math.min(i,r.time+t);let o=n6(r,r.time)-a;n(o*Math.sin(r.angle),o*Math.cos(r.angle))}function i6(e,t,n,r,i=0,a,o=null,s=1){let{entity:l,game:p}=e;r??=d(n,l),a??=u(n,l);let m=l.hp<=0,h=f4[n.weapon];if(m&&(!l.ragdoll?.falling||h?.melee))return;m||(l.hp-=t);let g=o?.slope??0,_=o?.range??(h?.muzzle==null?null:Math.max(0,a-h.muzzle*Math.cos(r-n.angle))*Math.hypot(1,g)),v=T3(l,h?.impulse??.74,_,r,i,(e,t,n,r)=>f(e,t,Math.sin(n),Math.cos(n),r,p.blocks,.29),g,s,h?.lethalScale);v.part=o?.part??`chest`,v.limb=o?.side??0,v.point=o?.point??{x:l.x,y:1.19,z:l.z},v.slope=g,v.region=o?.region,v.hits=o?.hits,v.hits&&!v.lethal&&function(e,t){e.wounds??={};for(let n of t.hits){if(n.part!==`arm`&&n.part!==`leg`)continue;let r=n.part+n.side;e.wounds[r]=Math.min(1,(e.wounds[r]||0)+n.damage/47),n.part===`leg`&&((e.runBlend>.55||e.action?.kind===`tackle`)&&t.power>.35&&(e.stumble=.9,e.cool=Math.max(1,e.cool)),e.rush=0)}e.limp=Math.max(e.wounds.leg1||0,e.wounds[`leg-1`]||0)}(l,v),m?(e.strike(v),p.events.push({type:`blood`,slope:g,point:v.point,x:v.point.x,z:v.point.z,angle:r,kill:!1,followup:!0})):(v.level=function(e,t){if(t.lethal)return`death`;let n=t.power*(t.part===`leg`?1.23:t.part===`head`?1.14:1)/e.tuning.resistance,r=e.wounds?.leg1>=.8&&e.wounds?.[`leg-1`]>=.8;return e.recovery&&e.recovery.time<1.1?(e.recovery.permanent||=r,`down`):!e.crawling&&(r||n>=1.45)?(e.recovery={time:0,permanent:r},e.stumble=e.rush=e.runBlend=0,`down`):n>=.93||e.stumble?(e.crawling||(e.stumble=.9),`stagger`):n>=.38?`recoil`:`flinch`}(l,v),v.level===`flinch`&&(v.duration=.14),v.slide=l.tuning.slide,function(e,t){let n=e.impact,r=n&&!n.lethal&&n.time<n.duration,i=t.momentum/(u2*Math.hypot(1,t.slope)),a=e.stumble&&!t.lethal?.72:.16;if(t.vx=r?n.pushX:a*e.pose.vx,t.vz=r?n.pushZ:a*e.pose.vz,t.lethal){r||(t.vx=t.gaitX=.42*e.pose.vx,t.vz=t.gaitZ=.42*e.pose.vz);let n=Math.sin(t.angle),a=Math.cos(t.angle),o=Math.min(0,t.vx*n+t.vz*a+.16*i);t.vx-=n*o,t.vz-=a*o}else{t.pushX=t.vx+Math.sin(t.angle)*i,t.pushZ=t.vz+Math.cos(t.angle)*i;let e=Math.hypot(t.pushX,t.pushZ);t.duration=Math.max(t.duration,e/w3),t.travel=.5*e*t.duration,r&&(t.residual=e6(n).pose)}}(l,v),l.impact=v,l.hit=v.level===`flinch`?.1:.205,_4(l,n),l.fall=r,v.lethal&&(v.walls=p.blocks.filter(([e,t,n,r])=>e<l.x+9&&n>l.x-9&&t<l.z+9&&r>l.z-9),l.rig&&e.knockDown(v)),c(l),g4(l,v.lethal?`dead`:l.recovery?`fall`:v.level),l.hp<=0?l.test||n.kills++:l.cool=Math.max(l.cool,v.level===`flinch`?.14:.31),p.events.push({type:`blood`,slope:g,point:v.point,x:l.x,z:l.z,angle:l.fall,kill:l.hp<=0,travel:l.impact.travel,skid:v.lethal&&!!l.ragdoll,deflect:l.impact.deflect}))}function a6(e,t,n){let r=t.action;(function(e,t,n,r){let i=e.action,a=Ed[i.kind],o=i.target;if(i.cancelled){i.weight=Math.max(0,i.weight-t/.24),n.move(e,0,0,t),i.weight||(e.action=null,e.cool=a.cool);return}let c=l(i,a,e.style);i.time+=t*(i.rate??1)*(e.tuning?.attackRate??1);let u=l(i,a,e.style),d=Math.sin(i.angle),f=Math.cos(i.angle),p=Math.hypot(o.x-e.x,o.z-e.z),m=Math.min(i.travel*(u-c),Math.max(0,p-.57));if(n.move(e,m*d,m*f,t),a.grip&&!e.style.hold(e,n,r,d,f))return s(e);let h=a.wind+a.drive;if(!i.resolved&&i.time>=(i.nextBite??h)){a.grip?i.nextBite+=h+a.rest-a.grip:i.resolved=!0;let t=o.x-e.x,c=o.z-e.z,l=Math.hypot(t,c);if(n.events.push({type:`swipe`,kind:i.kind}),o.hp>0&&!o.invincible&&l<a.reach&&t*d+c*f>=l*Math.cos(a.arc)&&r(e,o)){o.hp=Math.max(0,o.hp-Math.round(a.damage*(i.damage??1)*(e.tuning?.damage??1)*(1-.65*(e.wounds?.[`arm`+i.hand]||0)))),!o.hp&&o.grabbedBy&&s(o.grabbedBy),i.connected=!0,o.hit=.55,o.invincible=.82,o.fall=i.angle;let t=i.kind===e.style.attack?e.style.onContact?.(e,i,o):null;n.events.push({type:`hurt`,kind:i.kind,...t})}}i.resolved&&i.time>=h+a.rest&&(i.connected||(e.miss=.34),e.cool=a.cool,e.action=null)})(t,n,e,(t,n)=>f(t.x,t.z,n.x-t.x,n.z-t.z,1,e.blocks,.08)>=1),r.cancelled||r.resolved?g4(t,`recover`):r.target.grabbedBy===t?g4(t,`bite`):g4(t,r.time<Ed[r.kind].wind?`windup`:`attack`)}var o6=ui.map(e=>e.id),s6={survivor:`幸存者`,partner:`蓝衣同伴`,...Object.fromEntries(ui.map(e=>[e.id,e.label]))},c6=Object.fromEntries(ui.map(e=>[e.attack,e.clip]));function l6(e,t=!1){return e.monster?e.style.id:t?`partner`:`survivor`}var u6=new Set(Object.values(f4).flatMap(e=>[e.clip,e.activeClip,e.reloadClip]).filter(Boolean)),d6=[`Idle`,`Hit`,`Resist`,...t4.flatMap(([,e,t])=>[e,t]),...u6],f6=class extends b2{constructor(e,t){super(t),this.game=e,this.behavior=l6(t,t===e.players[1]);let n=e.poses?.library;n&&!n.get(this.behavior)&&n.load(this.behavior).catch(console.error)}syncPose(){this.entity.hp>0&&this.entity.monster&&this.game.poses?.capture(this)}barrel(){return this.game.poses?.barrel(this)}equip(e){(function(e,t){e.swing=e.saw=null,e.reverse=!1,e.chain=0,e.weapon=t,e.climb=e.drift=0,e.ammo=f4[e.weapon].capacity,e.loading=0,e.refill=null,e.cool=.17})(this.entity,e),this.game.events.push({type:`equip`})}revive(){{let e=this.entity;e.hp=55,e.invincible=2,e.dead=0}}moved(e,t,n){let r=this.entity;if(!(r.hp<=0)&&(l4(r,e,t,n,this.game.movement),r.rig&&(e||t)))for(let n in r.rig)r.rig[n].x+=e,r.rig[n].z+=t}shoot(e,t){v3(this.game,this.entity,e,t)}takeDamage(...e){i6(this,...e)}updatePlayer(e,t){(function(e,t,n,r){if(t.tackleHit&&(t.tackleHit.time+=r,t.hit<=r||t.hp<=0)&&(t.tackleHit=null),t.hp<=0){t.swing=t.saw=t.drive=null,t.dead+=r;return}t.clock=e.elapsed,n.use&&e.use(t),t.cool=Math.max(0,t.cool-r),t.hit=Math.max(0,t.hit-r),t.invincible=Math.max(0,t.invincible-r),t.kick=Math.max(0,t.kick-r*6);let i=Math.exp(-r*5.7);t.climb*=i,t.drift*=i;let a=n.dx||0,o=n.dz||0,s=t.angle;n.angle==null?(a||o)&&(t.angle=Math.atan2(a,o)):t.angle=n.angle;let c=Math.abs(Math.atan2(Math.sin(t.angle-s),Math.cos(t.angle-s)));t.turnBlur=Math.max((t.turnBlur||0)*Math.exp(-r*10),Math.min(1,c/(r*8))),t.aimPoint=n.sight?.focus?.point,t.aimPitch+=(Math.atan(n.sight?.slope??0)-t.aimPitch)*(1-Math.exp(-r*23));let l=c4(t,a,o,r,n.run,e.movement),u=t.x,d=t.z;e.move(t,l.x*r,l.z*r,r),t.x===u&&(l.x=0),t.z===d&&(l.z=0);let f=f4[t.weapon];if(f){if(f.action===`saw`)return i3(e,t,f,!!(n.pressed||n.fire),r);if(f.melee)return function(e,t,n,r,i){let a=f4[t.weapon].returnToGuard;t.chain=Math.max(0,(t.chain??0)-i),a&&!t.swing&&!t.chain&&(t.reverse=!1);let o=t.swing;if(o?.lift){let e=Math.min(i,o.lift);o.lift-=e,i-=e}if(r&&(!t.swing&&!t.cool?d3(t,n):t.swing&&!t.swing.wall&&(a||t.swing.time>=.32*t.swing.duration)&&(t.swing.queued=!0)),!(o=t.swing)||o.lift)return;let{lock:s,start:c,end:l,unlock:u,release:d}=n.timing,f;for(;i>1e-8;){if(o.pause>0){let e=Math.min(i,o.pause);i-=e,o.pause-=e;continue}if(o.wall){o.wall.age+=i,o.wall.age>=.264&&(a&&t.reverse&&(t.chain=c3),t.swing=null,t.cool=0);return}let r=Math.min(i,a&&!t.reverse?1/720:1/480),p=(o.time+r)/o.duration,m=p>=c&&p<=l;if(m&&!f&&(f=u3(t)),o.time+=r,i-=r,p<s||p>u){let e=s4(t.angle-o.heading),n=r*(a&&p>u?18*o3(p,u,.8):p<s?15:23);o.heading+=a3(e,-n,n)}if(m){o.started||(o.started=!0,e.events.push({type:`shot`,weapon:t.weapon,x:t.x,z:t.z,angle:o.heading}),v4(e,t,6));let r=u3(t);f3(e,t,n,r,f),f=r}if(o.queued&&p>=d||p>=1){if(t.reverse=!t.reverse,t.swing=null,t.chain=a?.52:.39,t.cool=0,!o.queued||(d3(t,n,o.heading),!a))return;o=t.swing,f=null}}}(e,t,f,n.pressed,r);t.loading>0?function(e,t,n,r){let{total:i,initial:a,missing:o,individual:s,open:c,interval:l}=e.refill,u=e.loading;e.loading=Math.max(0,e.loading-n),e.loading<1e-8&&(e.loading=0);let d=i-e.loading,f=s?Math.floor((d-c)/l+.16):d>=.73*i?o:0,p=a+Math.min(o,Math.max(0,f));p>e.ammo&&r.push({type:`reload`,kind:s?`round`:`seat`,weapon:e.weapon}),e.ammo=p;let m=s?.18:.15*i;u>m&&e.loading<=m&&r.push({type:`reload`,kind:`latch`,weapon:e.weapon}),e.loading||(e.ammo=t.capacity,e.refill=null)}(t,f,r,e.events):(n.reload||!t.ammo&&!t.cool)&&t.ammo<f.capacity?function(e,t,n){if(e.loading||t.melee||e.ammo>=t.capacity)return;let r=t.capacity-e.ammo,i=t.setup??.62,a=(t.reload-i)/t.capacity,o=i+r*a,s=!!t.feed;e.loading=o,e.refill={total:o,missing:r,initial:e.ammo,interval:a,individual:s,open:i*.5},n.push({type:`reload`,kind:`open`,weapon:e.weapon})}(t,f,e.events):!t.cool&&t.ammo>0&&(n.pressed||n.fire&&f.auto)&&v3(e,t,f,n.sight)}})(this.game,this.entity,e,t)}updateInfected(e,t){(function(e,t,n,r){if(t.hp<=0)return g4(t,`dead`),function(e,t,n){let{entity:r,game:i}=e;if(r.dead+=n,r.ragdoll){let n=r.ragdoll;e.advanceFall()&&(i.events.push({type:`skid`,x:r.x,z:r.z,angle:r.impact.angle,waist:n.targets.waist}),t.some(e=>u(r,e)<10)&&i.events.push({type:`land`,strength:r.impact.strength}));return}let a=r.impact?.duration*x3;r.dead-n<a&&r.dead>=a&&t.some(e=>u(r,e)<10)&&i.events.push({type:`land`,strength:r.impact.strength}),r6(r,n,(e,t)=>i.move(r,e,t,n))}(e.character(t),n,r);if(t.clock+=r,t.stateTime+=r,t.stumble=Math.max(0,(t.stumble||0)-r),t.cool=Math.max(0,t.cool-r),t.kick=Math.max(0,t.kick-r*3),t.action){if(t.tuning.attack&&!e.holdTargets)return a6(e,t,r);c(t),t.interrupted=null}let i=function(e,t){let n=e.recovery;if(!n)return!1;if(n.time+=t,n.time<.46)g4(e,`fall`);else if(n.permanent)e.crawling=!0,g4(e,`crawl`),e.recovery=null;else if(n.time<1.1)g4(e,`down`);else if(n.time<2.32)g4(e,`rise`);else return e.recovery=null,!1;return!0}(t,r);if(function(e,t,n){return t.impact&&t.impact.time<t.impact.duration?(t.interrupted&&(t.interrupted.weight=Math.max(0,t.interrupted.weight-n/t.impact.duration),t.interrupted.weight||(t.interrupted=null)),t.hit=Math.max(0,t.hit-n),r6(t,n,(r,i)=>e.move(t,r,i,n)),!0):(t.impact=null,t.interrupted=null,!1)}(e,t,r)){i||g4(t,t.impact.level);return}if(t.hit=Math.max(0,t.hit-r),i)return e.move(t,0,0,r);if(t.stumble||t.miss)return g4(t,t.stumble?`stagger`:`miss`),t.miss=Math.max(0,(t.miss||0)-r),e.move(t,0,0,r);if(e.holdTargets||!t.tuning.chase&&!t.tuning.attack)return t.roar=t.rush=t.runBlend=0,g4(t,`idle`),e.move(t,0,0,r);if(t.encounter&&!t.alert&&!n.some(e=>u(t,e)<=8||u(t.encounter,e)<=4.5))return;t.encounter=!1;let a=function(e,t,n){let r=t.tuning,i,a,o=1/0,s=1/0;for(let c of n){let n=u(t,c),l=Math.cos(d(t,c)-t.pose.aim),f=n<=r.vision&&(n<1.6||l>=Math.cos(r.angle*Math.PI/360)),p=Math.hypot(c.pose.vx,c.pose.vz),m=r.hearing*(p>2.45?10:p>.3?4:0);if(!t.initialAlert&&!f&&n>m)continue;let h=!e.obstructed(t,c);(f||t.initialAlert)&&h&&n<o?(i=c,o=n):(t.initialAlert||n<m*(h?1:.56))&&n<s&&(a=c,s=n)}t.initialAlert=!1;let c=t.alert;return(i||a)&&_4(t,i??a),!c&&t.alert&&(t.notice=.38),t.memory&&t.clock>=t.expires&&(t.memory=null,t.alert=!1),i}(e,t,n),o=a??t.memory;if(!o)return t.rush=t.roar=t.runBlend=0,t.tuning.chase?function(e,t,n){if(t.crawling||t.clock<t.restUntil)return g4(t,t.crawling?`crawl`:`idle`),e.move(t,0,0,n);if(!t.wander){let e=t.clock*1.73+t.index;t.wander={x:t.home.x+1.6*Math.sin(e),z:t.home.z+1.6*Math.cos(e)},t.wanderUntil=t.clock+4}if(u(t,t.wander)<.25||t.clock>=t.wanderUntil||e.obstructed(t,t.wander))return t.wander=null,t.restUntil=t.clock+3+t.index%5,e.move(t,0,0,n);g4(t,`wander`),t.angle=d(t,t.wander);let r=.43*t.pace*t.tuning.speed*n;e.move(t,r*Math.sin(t.angle),r*Math.cos(t.angle),n)}(e,t,r):(g4(t,`idle`),e.move(t,0,0,r));let s=u(t,o);if(!a&&s<.75)return g4(t,`search`),t.angle+=Math.sin(t.stateTime*2.4)*r*1.8,e.move(t,0,0,r);let l=e.navigation(t,o);if(!l)return g4(t,`search`),e.move(t,0,0,r);let{target:f,clear:p}=l;if(t.angle=d(t,f),t.notice>0)return g4(t,`alert`),t.notice-=r,e.move(t,0,0,r);if(a&&function(e,t,n,r){if(e.tuning?.attack===!1||e.stumble||!r||e.hit||e.cool||e.roar||e.action)return;let i=e.wounds?.[`arm-1`]||0,a=e.wounds?.arm1||0,o=Math.max(i,a)>.52;o&&(e.hand=i>a?1:-1);let s=e.crawling||o?`hook`:e.style.choose?.(e,n)??e.style.attack;if(n>(e.crawling?.94:Ed[s].start)||Math.cos(e.angle-e.pose.aim)<.74)return;let c=Ed[s].grip?.68:.57,l=Math.min(Ed[s].travel,Math.max(0,n-c)),u=Math.max(.57,n-l);if(e.action={kind:s,time:0,angle:e.angle,target:t,hand:e.hand,span:u,travel:l},e.crawling)Object.assign(e.action,{clip:`GroundStrike`,damage:.55,travel:0});else if(s===e.style.attack){let t=e.attackCount++%(e.style.variants.length+1);t&&Object.assign(e.action,e.style.variants[t-1])}s===e.style.attack&&e.style.begin?.(e),e.hand*=-1}(t,a,s,p),t.action)return a6(e,t,r);if(!t.tuning.chase)return g4(t,`idle`),e.move(t,0,0,r);if(Math.cos(t.angle-t.pose.aim)<-.1)return g4(t,`turn`),e.move(t,0,0,r);let{dx:m,dz:h}=function(e,t,n,r,i){let a=e.pose.phase*2*Math.PI;e.roar=Math.max(0,e.roar-r),e.rush=Math.max(0,e.rush-r),e.style.prepare?.(e,t,n,i);let o=e.rush>2.35&&n&&!e.roar;if(e.runBlend+=(Number(o)-e.runBlend)*(1-Math.exp(-r*10)),e.stumble||e.hit||e.roar||t<.71)return{dx:0,dz:0};let{v:s,side:c}=e.style.stride(e,a,t,n);s*=e.tuning?.speed??1,c*=e.tuning?.speed??1,e.limp&&(s*=1-e.limp*(.48+.24*Math.sin(a))),e.crawling&&(s=.42*e.tuning.speed,c=0);let l=Math.sin(e.angle),u=Math.cos(e.angle);return{dx:l*s+u*c,dz:u*s-l*c}}(t,s,!!a&&p,r,e.events);g4(t,t.crawling?`crawl`:t.roar?`roar`:t.runBlend>.55?`charge`:a?`chase`:`investigate`),t.roar||({dx:m,dz:h}=e.grid.steer(t,m,h,s)),e.move(t,r*m,r*h,r)})(this.game,this.entity,e,t),this.syncPose()}},p6=[[`pelvis`,null,0,0,0],[`chest`,`pelvis`,0,.092,0],[`head`,`chest`,0,.489,.044],[`jaw`,`head`,0,.093,.034],...[-1,1].flatMap(e=>[[`thigh`+e,`pelvis`,e*.094,0,0],[`shin`+e,`thigh`+e,0,-.43,0],[`foot`+e,`shin`+e,0,-.43,0],[`arm`+e,`chest`,e*.207,.388,0],[`fore`+e,`arm`+e,0,-.302,0],[`hand`+e,`fore`+e,0,-.324,0],[`knuckles`+e,`hand`+e,0,-.064,0]])],m6=p6.map(e=>e[0]);function h6(e,t){let n={};for(let r of t.bones){let t=n[r.name]=r.clone(!1);(r.parent?.isBone?n[r.parent.name]:e).add(t)}let r=new iu(m6.map(e=>n[e]),t.boneInverses.map(e=>e.clone()));return r.pose(),{...function(e){let{pelvis:t,chest:n,head:r,jaw:i}=e;return{pelvis:t,body:n,head:r,jaw:i,limbs:[-1,1].map(t=>({s:t,...Object.fromEntries([`thigh`,`shin`,`foot`,`arm`,`fore`,`hand`,`knuckles`].map(n=>[n,e[n+t]]))}))}}(n),bones:n,skeleton:r}}function g6(e,{material:t,geometry:n,skeleton:r}){let i=new El(n(!1),t),a=h6(i,r);return i.updateMatrixWorld(!0),i.bind(a.skeleton,new H),i.boundingSphere=new ls(new B(0,.85,0),1.65),e.add(i),{...a,model:i,geometry:n}}function _6(e,t=`GLB`){let n=e=>{throw Error(t+` · `+e)},r=[];e.scene.traverse(e=>{e.isMesh&&r.push(e)}),r.length===1&&r[0].isSkinnedMesh||n(`需要单个蒙皮网格`);let i=r[0],{geometry:a,skeleton:o}=i,{position:s,skinWeight:c,skinIndex:l,normal:u,uv:d}=a.attributes;a.index&&s&&u&&d&&c&&l&&c.itemSize===4&&l.itemSize===4&&![u,d,c,l].some(e=>e.count!==s.count)||n(`缺少顶点属性或蒙皮信息`),(!s.count||s.itemSize!==3||u.itemSize!==3||d.itemSize!==2||!a.index.count||a.index.count%3||a.index.array.some(e=>e>=s.count))&&n(`网格索引或属性不兼容`);for(let e of[s,u,d])for(let t=0;t<e.count;t++)for(let r=0;r<e.itemSize;r++)Number.isFinite(e.getComponent(t,r))||n(`网格数据无效`);o.bones.length!==p6.length&&n(`需要 18 根骨骼`);let f={};for(let[e,[t,r,i,a,s]]of p6.entries()){let c=o.bones[e];(c.name!==t||(r?c.parent!==o.bones[m6.indexOf(r)]:c.parent?.isBone))&&n(`关节顺序或父级不兼容 `+t);let l=f[t]=new B(i,a,s);r&&l.add(f[r]),new H().makeTranslation(-l.x,-l.y,-l.z).elements.every((t,n)=>Math.abs(t-o.boneInverses[e].elements[n])<1e-4)||n(`绑定姿势或单位不兼容 `+t)}for(let e=0;e<s.count;e++){let t=0;for(let r=0;r<4;r++){let i=c.getComponent(e,r),a=l.getComponent(e,r);(!Number.isInteger(a)||a<0||a>=p6.length||!(i>=0&&i<=1))&&n(`蒙皮索引或权重越界`),t+=i}Math.abs(t-1)>.001&&n(`权重和不为 1`)}for(let t of e.animations){t.duration>0&&t.validate()||n(`无效动作 `+t.name);for(let e of t.tracks){let[t,r]=e.name.split(`.`);r===`position`&&t!==`pelvis`&&t!==`weaponSocket`&&n(`仅支持骨盆和挂点的平移`),[...m6,`weaponSocket`].includes(t)&&[`position`,`quaternion`].includes(r)&&e.getValueSize()===(r===`position`?3:4)&&e.times.every(Number.isFinite)&&e.values.every(Number.isFinite)||n(`不兼容的轨道 `+e.name)}}return i}var v6=new B,y6=new B,b6=new B,x6=new gr,S6=new gr,C6=new gr,w6=new B(1,0,0);function T6({pelvis:e,limbs:t},n){let r=n.stepScale??1;if(r!==1){v6.set(n.side,0,n.front).applyQuaternion(S6.copy(e.quaternion).invert());for(let{thigh:e,shin:n,foot:i}of t){let t=-n.position.y-i.position.y,a=n.rotation.x/2;x6.copy(e.quaternion).multiply(S6.setFromAxisAngle(w6,a)),y6.set(0,-t*Math.cos(a),0).applyQuaternion(x6);let o=y6.dot(v6),s=Math.sqrt(Math.max(0,(t-.002)**2-y6.lengthSq()+o*o)),c=Math.sign(o)*Math.min(s,Math.abs(o)*r);b6.copy(y6).addScaledVector(v6,c-o);let l=Math.acos(Math.min(1,b6.length()/t));C6.copy(e.quaternion).multiply(n.quaternion).multiply(i.quaternion),x6.premultiply(S6.setFromUnitVectors(y6.normalize(),b6.normalize())),e.quaternion.copy(x6).multiply(S6.setFromAxisAngle(w6,-l)),n.quaternion.setFromAxisAngle(w6,2*l),i.quaternion.copy(e.quaternion).multiply(n.quaternion).invert().multiply(C6)}}}function E6(e,t,n=!1){return{clip:e,phase:t,mirror:n}}function eb(e,t){return E6(e,t%e.duration/e.duration)}function tb(e){let{wind:t,drive:n,grip:r,rest:i}=Ed.bite,a=t+n-r,o=Math.max(0,e-r)%(a+i);return o<a?.47*o/a:.47+.53*(o-a)/i}var nb=new WeakMap;function rb(e){return nb.has(e)||nb.set(e,e.tracks.map(e=>{let[t,n]=e.name.split(`.`);return{name:t,opposite:t.endsWith(`-1`)?t.slice(0,-2)+`1`:t.endsWith(`1`)?t.slice(0,-1)+`-1`:t,property:n,read:e.createInterpolant()}})),nb.get(e)}function ib(e,t,n,r=!1){let i=hr.clamp(n,0,1)*t.duration;for(let{name:n,opposite:a,property:o,read:s}of rb(t)){let t=e[r?a:n][o];t.fromArray(s.evaluate(i)),o===`quaternion`&&t.normalize(),r&&(o===`position`?t.x*=-1:(t.y*=-1,t.z*=-1))}}function ab(e,t,n,r=!1){e.motion=t.name,e.motionPhase=n,e.mirrored=r,ib(e.nodes,t,n,r)}function ob(e,t,n,r){if(r===1)return ib(e.nodes,t,n);for(let i of rb(t)){let a=i.read.evaluate(n*t.duration),o=e.nodes[i.name];i.property===`position`?o.position.lerp(fb.fromArray(a),r):o.quaternion.slerp(pb.fromArray(a).normalize(),r)}}var sb=new B(0,1,0),cb=new gr,lb=new B,ub=new gr;function db(e,t,n,{swing:r,pose:i}){cb.setFromAxisAngle(sb,r?r.heading-i.hips:0),lb.copy(e.pelvis.position),ub.copy(e.pelvis.quaternion).invert().multiply(cb);for(let r of rb(t)){if(/^(thigh|shin|foot)/.test(r.name))continue;let i=r.read.evaluate(n*t.duration);r.name===`pelvis`?r.property===`position`?lb.sub(fb.fromArray(i).applyQuaternion(cb)):ub.multiply(pb.fromArray(i)):e.nodes[r.name][r.property].fromArray(i)}lb.add(fb.copy(e.body.position).applyQuaternion(ub).sub(e.body.position).applyQuaternion(e.pelvis.quaternion).negate()),e.body.quaternion.premultiply(ub),e.grip.position.applyQuaternion(cb).add(lb),e.grip.quaternion.premultiply(cb),e.equipmentMotion=t.name}var fb=new B,pb=new gr;function mb(e,t,n){e.root.position.set(t.x,0,t.z),e.root.rotation.y=t.pose.moving?t.pose.hips:t.swing?.heading??t.pose.hips,e.pivot.scale.setScalar(t.build??1),e.pivot.position.set(0,0,0),e.pivot.quaternion.identity();let r=(e.library.get(e.behavior)??e.library.get(t.monster?`biter`:`survivor`)).clips;e.equipmentMotion=null;let i=function(e,t,n,r){let i=e.action??e.interrupted;if(i?.kind){let t=function(e,t,n){let r=Ed[e.kind];if(e.kind===`bite`)return e.time<r.grip?E6(t.get(`Grab`),e.time/r.grip):E6(t.get(e.clip)??t.get(`Bite`),tb(e.time));let i=e.clip??c6[e.kind],a=t.get(i)??n.get(`Claw`),o=a===n.get(`Claw`)||i===`GroundStrike`,s=r.wind+r.drive;return E6(a,o?e.time<s?.435*e.time/s:.435+.565*(e.time-s)/r.rest:e.time/(s+r.rest),e.hand===(o?1:-1))}(i,n,r);return i.weight<1&&(t.release=e.crawling?E6(n.get(`Crawl`),e.pose.phase):e.recovery?E6(n.get(`Fall`),Math.min(1,e.recovery.time/.46)):eb(n.get(e.idleClip??`Idle`),e.clock),t.release.weight=1-i.weight),t}let a=e.pose;if(!e.monster){let r=function(e,t,n){let r=f4[e.weapon];if(e.loading&&e.refill&&r?.reloadClip)return E6(t.get(r.reloadClip),function(e){let{individual:t,open:n,total:r,interval:i,missing:a}=e.refill,o=r-e.loading;if(!t)return o/r;if(o<n)return o/1.05;let s=(o-n)/i;return s<a?(n+s%1*.43)/1.05:1-e.loading/1.05}(e));if(e.swing&&r?.action===`swing`)return E6(t.get(r.clip),S4(e));if(r?.activeClip&&e.saw?.active)return eb(t.get(r.activeClip),n);if(e.grabbedBy?.action)return E6(t.get(`Resist`),tb(e.grabbedBy.action.time));if(e.hit)return E6(t.get(`Hit`),1-e.hit/.55);if(!r)return null;let i=t.get(r.clip);return r.action===`swing`?E6(i,S4(e)):eb(i,n)}(e,n,t);return a.moving?{gait:a,upper:r}:r??eb(n.get(`Idle`),t)}if(e.recovery){let t=e.recovery.time;return t<1.1?E6(n.get(`Fall`),Math.min(1,t/.46)):E6(n.get(`Rise`),Math.min(1,(t-1.1)/1.22))}if(e.crawling)return E6(n.get(`Crawl`),a.phase);if(e.state===`alert`)return E6(n.get(`Alert`),Math.min(1,e.stateTime/.38));if(e.state===`search`)return eb(n.get(`Search`),e.clock);if(e.state===`turn`)return E6(n.get(`Turn`),Math.min(1,e.stateTime/.58));if(e.miss)return E6(n.get(`Miss`),1-e.miss/.34);if(e.roar&&n.has(`Tackle`))return E6(n.get(`Tackle`),.15*Math.sin(Math.PI*e.roar/.53));if(e.stumble)return E6(n.get(`Stumble`),1-e.stumble/.9);if(a.moving||a.walkWeight){let t=(a.phase+.5)%1,r=n.has(`Run`)?e4(e.runBlend):0,i=E6(n.get(r>.5?`Run`:e.walkClip??`Walk`),t);return r>.001&&r<.999&&(i.mix=E6(n.get(r>.5?e.walkClip??`Walk`:`Run`),t),i.mix.weight=Math.min(r,1-r)),a.walkWeight<1&&(i.release=eb(n.get(e.idleClip??`Idle`),e.clock),i.release.weight=1-a.walkWeight),i}return eb(n.get(e.idleClip??`Idle`),e.clock)}(t,n,r,e.library.get(`biter`).clips);i.gait?(e.motion=y4(i.gait,(t,n,i)=>ob(e,r.get(t),n,i)),T6(e,i.gait),e.motionPhase=(i.gait.phase+.5)%1,e.mirrored=!1,i.upper&&db(e,i.upper.clip,i.upper.phase,t)):(ab(e,i.clip,i.phase,i.mirror),i.mix&&ob(e,i.mix.clip,i.mix.phase,i.mix.weight),i.release&&ob(e,i.release.clip,i.release.phase,i.release.weight))}function hb(e,t){if(t.monster&&t.hp>0&&t.wounds&&!t.crawling&&!t.recovery)for(let{s:n,arm:r,fore:i}of e.limbs){let a=t.wounds[`arm`+n]||0;r.rotateX(a*.34),i.rotateX(a*.12),e.body.rotateZ(n*(t.wounds[`leg`+n]||0)*.09)}if(t.impact){let n=e6(t.impact).pose;if(!n)return;e.body.rotateX(n.lean).rotateY(n.twist).rotateZ(n.bank),e.head.rotateX(n.nod).rotateZ(n.tilt);for(let{s:t,arm:r,thigh:i,shin:a}of e.limbs)r.rotateX(n[`armX`+t]).rotateZ(n[`armZ`+t]),i.rotateX(n[`thighX`+t]).rotateZ(n[`thighZ`+t]),a.rotateX(n[`shin`+t])}else if(!t.monster&&t.hp<=0){let n=Math.min(1,t.dead*3.5);e.root.rotation.y=t.fall,e.pivot.rotation.x=n*Math.PI/2,e.pivot.position.y=.17*n}else if(!t.monster&&t.hit){let n=t.fall-t.pose.hips,r=.17*(t.hit/.55)**2*(1+(t.tackleHit?.strength??0));e.pivot.rotation.set(r*Math.cos(n),0,-r*Math.sin(n))}}function gb(e,t){let{grip:n}=e,r=e.equipmentMotion??e.motion;if(t.weapon&&(r===`Hit`||r===`Resist`)){if(e.pivot.worldToLocal(e.limbs[0].knuckles.getWorldPosition(n.position)),n.quaternion.identity(),!e.muzzle){n.rotation.x=.72;return}n.rotation.set(-t.aimPitch,s4(t.pose.gun-e.root.rotation.y),0,`YXZ`);return}if(!e.muzzle||t.loading)return;let i=n.getWorldPosition(new B),a=s4(t.pose.gun-e.root.rotation.y),o=t.aimPitch??0;if(t.aimPoint){let n=t.aimPoint.x-i.x,r=t.aimPoint.z-i.z,s=t.aimPoint.y-i.y,c=Math.hypot(n,r);c>.08&&(a+=hr.clamp(s4(Math.atan2(n,r)-t.angle),-.48,.48),o=Math.atan2(s,c)-Math.asin(Math.min(1,e.muzzle.position.y/Math.hypot(c,s))))}if(!t.aimPoint&&!o&&!a&&!t.kick)return;let s=new gr().setFromEuler(n.rotation.clone().set(-hr.clamp(o,-1.17,.82)-.22*t.kick**3,a,0,`YXZ`)).multiply(n.quaternion.clone().invert()),c=e.pelvis.quaternion.clone().multiply(e.body.quaternion),l=new B(0,.388,0).applyQuaternion(c).add(e.body.position.clone().applyQuaternion(e.pelvis.quaternion)).add(e.pelvis.position);n.position.sub(l).applyQuaternion(s).add(l),n.quaternion.premultiply(s);let u=c.clone().invert().multiply(s).multiply(c);for(let{arm:t}of e.limbs)t.quaternion.premultiply(u)}var _b=class{constructor(e){this.library=e,this.root=new pa,this.pivot=new pa,this.grip=new pa,this.muzzle=new pa,this.root.add(this.pivot),this.pivot.add(this.grip),this.grip.add(this.muzzle),Object.assign(this,h6(this.pivot,e.get(`survivor`).skeleton)),this.nodes={...this.bones,weaponSocket:this.grip}}sample({entity:e,behavior:t,game:n}){this.behavior=t,mb(this,e,n.elapsed)}capture(e){this.sample(e);let t=e.entity;hb(this,t),t.rig=function(e,t){t??=Object.fromEntries(oy.map(e=>[e,new B])),e.root.updateMatrixWorld(!0);let{pelvis:n,body:r,head:i,limbs:a}=e;function o(e,n,r=0,i=0){t[e].set(0,r,i).applyMatrix4(n.matrixWorld)}o(`waist`,n,.04),o(`collar`,r,.398),o(`sternum`,r,.205,.123),o(`skull`,i,.154),o(`chin`,i,.107),o(`crown`,i,.193);for(let e of a){o(`hip`+e.s,e.thigh);for(let t of[`arm`,`fore`,`hand`,`shin`,`foot`])o(t+e.s,e[t]);o(`toe`+e.s,e.foot,-.045,.144),o(`fingers`+e.s,e.hand,-.112)}return t}(this,t.rig)}barrel(e){let t=e.entity,n=f4[t.weapon]?.tip;if(n)return this.sample(e),this.muzzle.position.fromArray(n),gb(this,t),hb(this,t),{origin:this.muzzle.getWorldPosition(new B),direction:this.muzzle.getWorldDirection(new B)}}},vb=Math.max(...Object.values(f4).map(e=>e.range||0)),yb={x:13.65,z:4.25},bb={shambler:{approach:{x:18.5,z:9},positions:[[20.45,14.2],[16.7,15.9],[23.3,16.3],[19,18.4],[22.1,19.7]]},limper:{approach:{x:27,z:21.5},positions:[[29.8,20.5],[32.2,22.3],[33.6,19.6],[36,21.5],[37.6,18.8]]},runner:{approach:{x:41.5,z:21.5},positions:[[44,21.8],[45.4,17.5],[47.2,21.7],[48.7,18.2],[50.9,21.6]]},brute:{approach:{x:55,z:19.2},positions:[[58,16],[60,21.2],[61.7,17],[64.5,20.3],[65.8,14.5]]},stalker:{approach:{x:65.8,z:10},positions:[[67.6,6.6],[61.7,5.2],[66.1,3.5],[63.4,.8],[69.2,2.4]]},weaver:{approach:{x:65.8,z:-5},positions:[[65.6,-8.8],[62.4,-10.3],[69.2,-12.1],[66.3,-14.2],[62.5,-17.6]]}},xb={shambler:[15.48,4.78,0],runner:[18.38,4.11,1],limper:[16.05,2.22,2],stalker:[17.93,6.36,3],brute:[16.89,3.23,4],weaver:[16.08,6.25,5]},Sb={x:66.2,z:-20},Cb={x:11.11,z:.934,width:2.02,depth:1.17},wb=[[`SMG`,9.32,1.06,.95],[`Shotgun`,7.14,1.02,.95],[`Revolver`,4.86,5.82,.96],[`Bat`,4.16,1,.95],[`Chainsaw`,Cb.x,Cb.z,1.06],[`Pistol`,14.8,7.6,.78],[`Rifle`,32,18.8,.78],[`Fire axe`,47.1,15.25,.78],[`Carbine`,58.8,19.6,.78],[`LMG`,68.8,.1,.78]].map(([e,t,n,r])=>({name:e,x:t,z:n,y:r})),Tb=wb.filter(e=>e.x>yb.x),Eb=[[56,21.86],[58.8,27.6],[63.6,6],[68.7,-8],[63.6,-14]],e8={x:55.63,z:17.41},t8={x:28,z:24.6,length:23.6},n8=[13.53,3.29,13.89,5.21],r8=[[-1,-1,.3,8.5],[0,-1,14,.3],[0,8.02,14,9],[13.5,-8,14,3.3],[13.5,5.2,14,13.8],[.4,0,5.28,1.57],[6.06,0,Cb.x+Cb.width/2,1.52],[3.69,5.56,5.55,6.69],[0,5,1.7,8.1],[12.6,0,13.8,2.5],[7.6,7.15,10.45,8.3],[11.6,7,13.8,8.32],[-1,8.3,14,20.4],[-1,-9,25,-7.4],[25,-24,60,13.8],[25.8,13.7,42.8,17.25],[45.1,19.84,50.69,20.37],[e8.x-.54,e8.z-.21,e8.x+.54,e8.z+.21],[14.1,-4,16.9,-2.6],[22.9,-2,25,-.65],[23.5,4.6,25,5.9],[t8.x,t8.z-1.3,t8.x+t8.length,t8.z+1.3],[13.3,30.7,75,33],[12,13,13.3,31],[71.6,-27,75,31],[60,-26,72,-24],[67.1,-24,69.7,-16],...Eb.map(([e,t],n)=>n<2?[e-2,t-.94,e+2,t+.94]:[e-.94,t-2,e+.94,t+2]),...Tb.map(({x:e,z:t})=>[e-.54,t-.36,e+.54,t+.36])],i8=2*Math.PI;function a8(e,t,n,[r,i,a,o]){return e>r-n&&e<a+n&&t>i-n&&t<o+n}var o8=154,s8=19096,c8=(e,t)=>Math.round(e*2)+(Math.round(t*2)+56)*o8,l8=e=>({x:e%o8/2,z:(Math.floor(e/o8)-56)/2}),u8=class{constructor(e=Math.random,t={}){let{rangeTest:n=!1,rangeWeapon:r,fullGame:a=t.biteOnly===!1}=t;this.movement=b(t.movement),this.controllers=new WeakMap,this.poses=t.library?new _b(t.library):null,this.cover=t.cover,this.random=e,this.enemyHealth=t.enemyHealth??500,this.zombieSettings=i(t.zombies,t.enemyHealth),this.grid=new E,this.fullGame=a&&!n,this.rangeTest=n,this.holdTargets=n,this.brokenGlass=new WeakMap;let o=Object.hasOwn(f4,r)?r:`Revolver`;if(this.players=[n?p4(yb.x+1,yb.z,Math.PI/4,o):p4(8.76,2.56)],this.character(this.players[0]),this.enemies=[],this.events=[],this.time=900,this.elapsed=0,this.nextWave=6,this.spawnCount=0,this.started=n,this.end=``,this.setDoor(n),n){let e=this.players[0],t=[[o===`Chainsaw`?1.18:2,8],[6,-14],[12,48],[18,60]];for(let[n,[r,i]]of t.entries()){let t=i*Math.PI/180,a=e.x+r*Math.cos(t),o=e.z+r*Math.sin(t);this.spawn(a,o,!0,0,n,d({x:a,z:o},e))}}}setDoor(e){this.open=e,this.blocks=e?r8:[...r8,n8],this.blocked=new Uint8Array(s8);for(let e=0;e<s8;e++){let{x:t,z:n}=l8(e);this.blocked[e]=t<.5||t>71.5||n<-24||n>31||this.solid(t,n,.31)}this.fields=new Map}solid(e,t,n=.29){return this.blocks.some(r=>a8(e,t,n,r))}join(){if(this.players.length!==1||this.end)return;let e=this.players[0];for(let t=0;t<16;t++){let n=e.x+Math.sin(t)*1.2,r=e.z+Math.cos(t)*1.2;if(this.solid(n,r)||!this.open&&n>14!=e.x>14)continue;let i=p4(n,r,void 0,this.started?`Pistol`:null);this.players.push(i),this.character(i);break}}interaction(e){if(e.hp<=0||e.grabbedBy)return;let t=this.players.find(t=>t.hp<=0&&u(t,e)<1.55);return t?{...t,name:`救起同伴`,target:t,y:1}:!this.rangeTest&&u(e,yb)<2.05?{...yb,name:this.open?`关门`:`开门`,y:2.65}:this.started&&u(e,Sb)<2.5?{...Sb,name:`登上 310 路电车`,board:!0,y:2}:wb.filter(t=>u(t,e)<2.12&&!this.players.some(e=>e.weapon===t.name)).sort((t,n)=>u(e,t)-u(e,n))[0]}use(e){let t=this.interaction(e);if(t){if(t.target)this.character(t.target).revive();else if(t.board)this.end=`escaped`;else if(f4[t.name])this.character(e).equip(t.name);else{if(this.open&&[...this.players,...this.enemies].some(e=>e.hp>0&&a8(e.x,e.z,.3,n8)))return;if(this.setDoor(!this.open),this.events.push({type:`door`}),!this.started){if(this.started=!0,!this.fullGame){for(let[e,{name:t}]of ui.entries()){let{approach:n,positions:r}=bb[t];for(let[t,[i,a]]of r.entries()){let r=this.spawn(i,a,!1,e,(e+t)%6,d({x:i,z:a},n));r&&(r.encounter=n)}}return}for(let[e,t]of ui.entries()){let[n,r,i]=xb[t.name];this.spawn(n,r,!0,e,i,d({x:n,z:r},yb))}for(let[e,t]of[[20.7,8.7],[24.8,15.5],[26,18.9],[31,19.3],[37,20],[38,18.4],[43,19],[43.9,15],[47,18],[48,22],[51.8,17],[54,19],[55.5,21],[53,26.5],[59,17],[60,20.5],[62,14],[67,14],[63,9],[66,8],[66,2],[62,1],[68,-4],[65,-7],[62,-9],[65,-15],[70,-19]])this.spawn(e,t)}}}}spawn(e,t,n=!1,r=this.spawnCount%ui.length,i,a){if(this.solid(e,t,.32))return;let o=function(e,t,n,r,i,a,o,s,c){let l=p4(e,t,a??o()*(2*Math.PI));return l.monster=!0,l.hp=s,l.variant=i??Math.floor(o()*6),l.style=ui[r],l.pace=l.style.speed*(.91+o()*.18),l.hand=l.variant%2?-1:1,l.clock=c*1.37,l.roar=0,l.rush=0,l.runBlend=0,l.alert=l.initialAlert=n,l.index=c,l.build=c===0?1:.965+c*17%11*.007,l.home={x:e,z:t},l.restUntil=l.clock+3+c%6,l.flank=c%2?1:-1,l.attackCount=l.pending=l.stateTime=0,l.state=n?`chase`:`idle`,l.idleClip=[`Idle`,`IdleSway`,`IdleHang`,`IdleTwitch`][c%4],l.walkClip=[`Walk`,`WalkDrag`,`WalkReach`,`WalkSlack`][c*3%4],l}(e,t,n,r,i,a,this.random,this.enemyHealth,this.spawnCount++);return o.tuning=this.zombieSettings[o.style.id],o.hp=o.tuning.health,this.character(o).syncPose(),this.enemies.push(o),o}move(e,t,n,r){let i=e.x,a=e.z;if(!e.monster&&this.players.length===2){let r=this.players.find(t=>t!==e),o=u(e,r);o>13&&u({x:i+t,z:a+n},r)>o&&(n=t=0)}this.solid(i+t,a)||(e.x+=t),this.solid(e.x,a+n)||(e.z+=n),this.character(e).moved(e.x-i,e.z-a,r)}obstructed(e,t){return f(e.x,e.z,t.x-e.x,t.z-e.z,1,this.blocks,.044)<1}navigation(e,t){let n=t,r=f(e.x,e.z,t.x-e.x,t.z-e.z,1,this.blocks,.28)>=1;if(!r){let r=c8(t.x,t.z),i=this.fields.get(r);i||(this.fields.size>=16&&this.fields.delete(this.fields.keys().next().value),i=function(e,t){let n=new Int32Array(s8),r=new Int32Array(s8),i=c8(e.x,e.z);if(t[i]){let n=1/0;for(let r=0;r<s8;r++)if(!t[r]){let t=u(l8(r),e);t<n&&(n=t,i=r)}}n[i]=i;let a=1;r[0]=i;for(let e=0;e<a;e++){let i=r[e];for(let e of[i+1,i-1,i+o8,i-o8])!t[e]&&!n[e]&&(n[e]=i,r[a++]=e)}return n}(t,this.blocked),this.fields.set(r,i));let a=c8(e.x,e.z);if(i[a]||(a=[a+1,a-1,a-o8,a+o8].find(e=>i[e])),!a)return;let o=i[a];n=l8(o);for(let t=o,r=0;r<5&&i[t]!==t;r++){t=i[t];let r=l8(t);if(f(e.x,e.z,r.x-e.x,r.z-e.z,1,this.blocks,.29)<1)break;n=r}}return{target:n,clear:r}}character(e){return this.controllers.has(e)||this.controllers.set(e,new f6(this,e)),this.controllers.get(e)}player(e,t,n){this.character(e).updatePlayer(t,n)}shoot(e,t,n){this.character(e).shoot(t,n)}damage(e,...t){this.character(e).takeDamage(...t)}pursue(e,t,n){this.character(e).updateInfected(t,n)}tick(e,t=[]){if(this.end||e<=0||(this.elapsed+=e,this.players.forEach((n,r)=>this.player(n,t[r]||{},e)),this.end||!this.started&&!this.enemies.some(e=>e.test)))return;if(this.started&&!this.rangeTest&&(this.time=Math.max(0,this.time-e)),!this.time){this.end=`missed`;return}let n=this.players.filter(e=>e.hp>0);if(function(e,t,n){if(t.length){e.grid.rebuild(e.enemies);for(let r of e.enemies){if(r.hp<=0){r.ragdoll?.settled?r.dead+=n:e.pursue(r,t,n);continue}let i=1/0;for(let e of t)i=Math.min(i,u(r,e));let a=r.action||r.impact||r.recovery||r.stumble||r.roar||r.miss;if(r.dormant=!a&&i>80,r.dormant){r.pending=0,r.clock+=n,r.memory&&r.clock>=r.expires&&(r.memory=null,r.alert=!1);continue}let o=a||i<10?0:i<25?1/30:i<50?1/12:.25;if(r.pending+=n,r.pending+1e-8<o)continue;let s=a?n:r.pending;r.pending=0,e.pursue(r,t,s)}}}(this,n,e),this.players.every(e=>e.hp<=0)&&(this.end=`fallen`),this.enemies=this.enemies.filter(e=>e.dead<30),this.started&&this.fullGame&&(this.nextWave-=e,this.nextWave<=0&&n.length)){this.nextWave=Math.max(3.5,7-this.elapsed*.009);for(let e of n)if(!(e.x<14||this.enemies.length>50))for(let t=0;t<18;t++){let t=this.random()*i8,r=e.x+Math.sin(t)*13,i=e.z+Math.cos(t)*13;if(r>14&&r<71&&i>-23&&i<30&&!this.solid(r,i,.33)&&n.every(e=>u(e,{x:r,z:i})>11)){this.spawn(r,i,!0);break}}}}},d8=new URL(`basement-qfVJkYiE.webp`,import.meta.url).href,f8=new URL(`bottles-M3YrJH6J.webp`,import.meta.url).href,p8=new URL(`entry-AOQ8BsrA.webp`,import.meta.url).href,m8=new URL(`loft-DOyFMPVv.webp`,import.meta.url).href,h8=new URL(`market-DQSn_VRg.webp`,import.meta.url).href,g8=new URL(`poster-BOeW4EuW.webp`,import.meta.url).href,_8=new URL(`pub-D7vq3vb3.webp`,import.meta.url).href,v8=new URL(`safehouse-BT8zhOPq.webp`,import.meta.url).href,y8=new URL(`window-e6P8j9J1.webp`,import.meta.url).href,b8=new URL(`workbench-5-ySIETA.webp`,import.meta.url).href,x8=new URL(`partner-jhRl-J5Z.glb`,import.meta.url).href,S8=new URL(`survivor-DY_kIPlE.glb`,import.meta.url).href,C8=new URL(`biter-CvUgaane.glb`,import.meta.url).href,w8=new URL(`brute-BL1dQKE8.glb`,import.meta.url).href,T8=new URL(`limper-DwiXIamj.glb`,import.meta.url).href,E8=new URL(`runner-F_yxtJg_.glb`,import.meta.url).href,ex=new URL(`stalker-D3Le8vAg.glb`,import.meta.url).href,tx=new URL(`weaver-BPJ4vBQB.glb`,import.meta.url).href,nx=`
#define USE_SKINNING
attribute vec4 skinIndex;
attribute vec4 skinWeight;
const mat4 bindMatrix=mat4(1.0);
const mat4 bindMatrixInverse=mat4(1.0);
uniform highp sampler2D crowdBones;
mat4 getBoneMatrix(const in float i) {
 int x=int(i)*4;
 int y=gl_InstanceID;
 return mat4(texelFetch(crowdBones,ivec2(x,y),0),
             texelFetch(crowdBones,ivec2(x+1,y),0),
             texelFetch(crowdBones,ivec2(x+2,y),0),
             texelFetch(crowdBones,ivec2(x+3,y),0));
}
`,rx=new H,ix=new H,ax=class{constructor(e,t,n){this.ids=new Int32Array(hr.ceilPowerOfTwo(n)).fill(-1),this.versions=new Float64Array(this.ids.length),this.capacity=hr.ceilPowerOfTwo(n);let r=m6.length*4;this.palette=new tu(new Float32Array(this.capacity*r*4),r,this.capacity,ye,ue);let i=t.material.clone();i.onBeforeCompile=e=>{e.uniforms.crowdBones={value:this.palette},e.vertexShader=e.vertexShader.replace(`#include <skinning_pars_vertex>`,nx)},i.customProgramCacheKey=()=>`human-palette-v1`,this.mesh=new pu(t.geometry,i,this.capacity),this.mesh.instanceMatrix.setUsage(Sn),this.mesh.frustumCulled=!1,e.add(this.mesh)}draw(e){this.mesh.visible=!0,this.mesh.count=e.length;let t=!1;e.forEach((e,n)=>{e.visible=!1,this.mesh.setMatrixAt(n,e.matrixWorld);let r=e.userData.poseVersion;if(this.ids[n]===e.id&&this.versions[n]===r)return;this.ids[n]=e.id,this.versions[n]=r,t=!0,ix.copy(e.matrixWorld).invert();let{bones:i,boneInverses:a}=e.skeleton;for(let e=0;e<i.length;e++)rx.multiplyMatrices(ix,i[e].matrixWorld).multiply(a[e]),rx.toArray(this.palette.image.data,(n*i.length+e)*16)}),this.mesh.instanceMatrix.needsUpdate=!0,t&&(this.palette.needsUpdate=!0)}dispose(){this.mesh.removeFromParent(),this.mesh.dispose(),this.mesh.material.dispose(),this.palette.dispose()}},ox=class{constructor(e){this.scene=e,this.groups=new Map,this.frustum=new _u,this.bounds=new ls(new B,1.65),this.projection=new H}draw(e,t){this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse));for(let e of this.groups.values())e.models.length=0;for(let t of e.values()){let e=t.model;if(e.visible=!0,!t.root.visible||!t.distant||e.material.transparent||t.skin.startsWith(`local-`)||(this.bounds.copy(e.boundingSphere).applyMatrix4(e.matrixWorld),!this.frustum.intersectsSphere(this.bounds)))continue;let n=this.groups.get(e.geometry);n||this.groups.set(e.geometry,n={models:[]}),n.models.push(e)}this.stats={batches:0,instances:0};for(let e of this.groups.values()){let{models:t,batch:n}=e;t.length<2?n&&(n.mesh.visible=!1):((!n||n.capacity<t.length)&&(n?.dispose(),e.batch=new ax(this.scene,t[0],t.length)),e.batch.draw(t),this.stats.batches++,this.stats.instances+=t.length)}}},sx=(function(){var e=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!=`object`)return{supported:!1};var t,n=WebAssembly.instantiate(function(t){for(var n=new Uint8Array(44901),r=0;r<44901;++r){var i=t.charCodeAt(r);n[r]=i>96?i-97:i>64?i-39:i+4}for(var a=0,r=0;r<44901;++r)n[a++]=n[r]<60?e[n[r]]:(n[r]-60)*64+n[++r];return n.buffer.slice(0,a)}(`b9H79Tebbbe;veC9Geueu9Geub9Gbb9Gsuuuuuuuuuuuu99uueu9Gvuuuuub9Gruuuuuuub9Gouuuuuue999Gvuuuuueu9Gzuuuuuuuuuuu99uuuub9Gquuuuuuu99uueu9GPuuuuuuuuuuu99uueu9Gquuuuuuuu99ueu9Gruuuuuu99eu9Gwuuuuuu99ueu9Giuuue999GDuuuuuuuuueu9Gkuuuuuuuu99uub9Gluuuueu9Gluuuub9Giuuueui3EdilvorlwDiqkrxmPszdHObAAbeAlve9Weiiviebeoweuecj:Gdkr:Sdmo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bbz9TW79O9V9Wt9F79P9T9W29P9M95bw8E9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9OcttV9P9I91tW7bD8A9TW79O9V9Wt9F79P9T9W29P9M959x9Pt9O9v9W9K9HtWbqQ9TW79O9V9Wt9F79P9T9W29P9M959t29V9W9W95bkX9TW79O9V9Wt9F79P9T9W29P9M959qV919UWbmQ9TW79O9V9Wt9F79P9T9W29P9M959q9V9P9Ut7bPX9TW79O9V9Wt9F79P9T9W29P9M959t9J9H2WbsP9TW79O9V9Wt9FVW9TW79Obza9TW79O9V9Wt9F9V9Wt9P9T9P96W9wWVtW94SWt9J9O9sW9T9H9WbA59TW79O9V9Wt9F9NW9UWV9HtW9q9V79Pt9P9V9U9sW9T9H9WbCl79IV9RbXDwebcekdKYq:p:1dElbzOk:Q:tekYue99iuQ99eui99Due99xue9:w998Jjjjjbcj;sb9Rgs8Kjjjjbcbhzasc:Cefcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkdnamcdGTmbalcrfci4cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egecdtfaHBdbasaecefBd;8ecbhlcbhednadTmbabheadhOinaHaeydbci4fcb86bbaeclfheaOcufgOmbkcbhlabheadhOinaHaeydbgAci4fgCaCRbbgCceaAcrGgAtV86bbaCcu7aA4ceGalfhlaeclfheaOcufgOmbkcualcdtalcFFFFi0Ehekaecbyd;y:L:cjbHjjjjbbhzasc:Cefasyd;8egecdtfazBdbasaecefBd;8ealcd4alfhOcehHinaHgecethHaeaO6mbkcbhXcuaecdtgOaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egAcdtfaHBdbasaAcefBd;8eaHcFeaOz:xjjjbhQdnadTmbaecufhLcbhKindndnaQabaKcdtfgYydbgAc:v;t;h;Ev2aLGgOcdtfgCydbgHcuSmbceheinazaHcdtfydbaASmdaOaefhHaecefheaQaHaLGgOcdtfgCydbgHcu9hmbkkazaXcdtfaABdbaCaXBdbaXhHaXcefhXkaYaHBdbaKcefgKad9hmbkkaQcbyd;C:L:cjbH:bjjjbbasasyd;8ecufBd;8ekcbh8AcualcefgecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbhKasc:Cefasyd;8egecdtfaKBdbasaKBdNeasaecefBd;8ecuadcitadcFFFFe0Ecbyd;y:L:cjbHjjjjbbhEasc:Cefasyd;8egecdtfaEBdbasaEBd:yeasaecefBd;8eascNefabadalcbz:cjjjbcualcdtgealcFFFFi0Eg3cbyd;y:L:cjbHjjjjbbhHasc:Cefasyd;8egOcdtfaHBdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhXasc:Cefasyd;8egOcdtfaXBdbasaOcefBd;8eaHaXaialavazasc:Cefz:djjjbalcbyd;y:L:cjbHjjjjbbh5asc:Cefasyd;8egOcdtfa5BdbasaOcefBd;8ea3cbyd;y:L:cjbHjjjjbbhOasc:Cefasyd;8egAcdtfaOBdbasaAcefBd;8ea3cbyd;y:L:cjbHjjjjbbhAasc:Cefasyd;8egCcdtfaABdbasaCcefBd;8eaOcFeaez:xjjjbh8EaAcFeaez:xjjjbh8FdnalTmbindnaKa8AgAcefg8AcdtfydbgCaKaAcdtgefydbgOSmbaCaO9RhYaEaOcitfhaa8Faefhha8EaefhLcbhCindndnaaaCcitfydbgQaA9hmbaLaABdbahaABdbxekdnaKaQcdtggfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheinaeydbaASmdaecwfheaOcufgOmbkka8FagfgeaAaQaeydbcuSEBdbaLaQaAaLydbcuSEBdbkaCcefgCaY9hmbkka8Aal9hmbkaHhOaXhAa8EhQa8FhCcbheindndnaeaOydbgL9hmbdnaeaAydbgL9hmbaQydbhLdnaCydbgYcu9hmbaLcu9hmba5aefcb86bbxikdnaYcuSmbaLcuSmbaeaYSmbaHaYcdtfydbaHaLcdtfydb9hmba5aefcd86bbxika5aefhadnaeaYSmbaeaLSmbaace86bbxikaacv86bbxdkdnaeaXaLcdtgYfydb9hmbdnaCydbgacuSmbaeaaSmbaQydbggcuSmbaeagSmba8FaYfydbghcuSmbahaLSmba8EaYfydbgYcuSmbaYaLSmbaHaacdtfydbgLaHaYcdtfydb9hmbaLaHagcdtfydbgYSmbaYaHahcdtfydb9hmba5aefcd86bbxika5aefcv86bbxdka5aefcv86bbxeka5aefa5aLfRbb86bbkaOclfhOaAclfhAaQclfhQaCclfhCalaecefge9hmbkdnamcaGTmbcbh8Jindndna5a8Jfg8KRbbg8Lc9:fPlbeebekdndndnaHa8Jcdtfydbgea8J9hmbcbhYcbh8MaqTmednazTmbcbh8Ma8JheinaqazaecdtgefydbfRbbce4a8MVceGh8MaXaefydbgea8J9hmbxikkcbh8Ma8JheinaqaefRbbce4a8MVceGh8MaXaecdtfydbgea8J9hmbxdkka5aefRbbhexeka8JheindnaKaecdtg8AfgeclfydbgOaeydbgeSmbaOae9RhgaEaecitfhhaHa8AfhacbhLinahaLcitfydbgQhednindnaKaecdtgCfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheaaydbhAdninaHaeydbcdtfydbaASmeaecwfheaOcufgOTmdxbkkcbhexdkaXaCfydbgeaQ9hmbkcehekaYaeVhYaLcefgLag9hmbkkaXa8Afydbgea8J9hmbka8LclciaYceGEa8MEheka8Kae86bbka8Jcefg8Jal9hmbkkdnaqTmbdndnazTmbazheaHhOalhAindnaqaeydbfRbbceGTmba5aOydbfcv86bbkaeclfheaOclfhOaAcufgAmbxdkkaqheaHhOalhAindnaeRbbceGTmba5aOydbfcv86bbkaecefheaOclfhOaAcufgAmbkkaHhealhAa5hOindna5aeydbfRbbcv9hmbaOcv86bbkaeclfheaOcefhOaAcufgAmbkkamceGTmba5healhOindndnaeRbbcufPlbeebekaecv86bbkaecefheaOcufgOmbkkcbh8Ncualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh8Kasc:Cefasyd;8egecdtfa8KBdbasaecefBd;8eascbBd:qeas9cb83i1ea8Kaialavazasc1efz:ejjjbhydndnaDmbcbh8PcbhaxekcbhaawhecbhOindnaeIdbJbbbb9ETmbasaacdtfaOBdbaacefhakaeclfheaDaOcefgO9hmbkcuaaal2gecdtaecFFFFi0Ecbyd;y:L:cjbHjjjjbbh8Pasc:Cefasyd;8egecdtfa8PBdbasaecefBd;8ealTmbdnaambcbhaxekarcd4hgdnazTmbaacdthhcbhLa8PhYinaoazaLcdtfydbag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbxdkkaacdthhcbhLa8PhYinaoaLag2cdtfhQasheaYhOaahAinaOaQaeydbcdtgCfIdbawaCfIdbNUdbaeclfheaOclfhOaAcufgAmbkaYahfhYaLcefgLal9hmbkkcualc8S2gOalc;D;O;f8U0EgCcbyd;y:L:cjbHjjjjbbheasc:Cefasyd;8egAcdtfaeBdbasaAcefBd;8eaecbaOz:xjjjbhIcbh8RcbhgdnaaTmbcbh8NaCcbyd;y:L:cjbHjjjjbbhgasc:Cefasyd;8egecdtfagBdbasaecefBd;8eagcbaOz:xjjjb8Acuaaal2gecltgOaecFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Rasc:Cefasyd;8egecdtfa8RBdbasaecefBd;8ea8RcbaOz:xjjjb8AamcjjjjdGTmbcualcltgealcFFFFb0Ecbyd;y:L:cjbHjjjjbbh8Nasc:Cefasyd;8egOcdtfa8NBdbasaOcefBd;8ea8Ncbaez:xjjjb8AkdnadTmbcbhQabhOina8KaOclfydbgLcx2fgeIdba8KaOydbgYcx2fgAIdbg8S:tgRa8KaOcwfydbghcx2fgCIdlaAIdlg8U:tg8VNaeIdla8U:tg8WaCIdba8S:tg8XN:tg8Ya8YNa8WaCIdwaAIdwg8Z:tg80NaeIdwa8Z:tg8Wa8VN:tg81a81Na8Wa8XNaRa80N:tg80a80NMMg8V:rhBa8Yh8Xa80h8Wa81hRdna8VJbbbb9EgATmba8YaB:vh8Xa80aB:vh8Wa81aB:vhRkaIaHaYcdtfydbgCc8S2fgeaRaB:rg8VaRNNg83aeIdbMUdbaea8Wa8Va8WNgUNg85aeIdlMUdlaea8Xa8Va8XNg86Ng87aeIdwMUdwaeaRaUNgUaeIdxMUdxaea86aRNg88aeIdzMUdzaea8Wa86Ng89aeIdCMUdCaeaRa8Va8Xa8ZNaRa8SNa8Ua8WNMM:mg8:Ng86NgRaeIdKMUdKaea8Wa86Ng8WaeId3MUd3aea8Xa86Ng8XaeIdaMUdaaea86a8:Ng86aeId8KMUd8Kaea8VaeIdyMUdyaIaHaLcdtfydbgLc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdyaIaHahcdtfydbgYc8S2fgea83aeIdbMUdbaea85aeIdlMUdlaea87aeIdwMUdwaeaUaeIdxMUdxaea88aeIdzMUdzaea89aeIdCMUdCaeaRaeIdKMUdKaea8WaeId3MUd3aea8XaeIdaMUdaaea86aeId8KMUd8Kaea8VaeIdyMUdydna8NTmbdnaATmba8YaB:vh8Ya80aB:vh80a81aB:vh81ka8NaCcltfgeaBJbbbZNgRa80Ng8VaeIdlMUdlaeaRa8YNg8WaeIdwMUdwaeaRa81Ng8XaeIdbMUdbaeaRa8S:ma81Na8Ua80N:ta8Za8YN:tNgRaeIdxMUdxa8NaLcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxa8NaYcltfgea8VaeIdlMUdlaea8WaeIdwMUdwaea8XaeIdbMUdbaeaRaeIdxMUdxkaOcxfhOaQcifgQad6mbkkdnalTmbJq;x8J88J;n;m;m89J:v:;;w8ZamczGEamc;abGEh80cbhOaHhCazhQaIhea8KhAindnaOaCydb9hmbaOhLdnazTmbaQydbhLka80hRdnaqTmbJbbjZa80aqaLfRbbclGEhRkaecxfgLaLIdbJbbbbMUdbaeczfgLaLIdbJbbbbMUdbaecCfgLaLIdbJbbbbMUdbaeaRaecyfgLIdbg8YNgRaeIdbMUdbaeclfgYaRaYIdbMUdbaecwfgYaRaYIdbMUdbaecKfgYaYIdbaAIdbg8WaRN:tUdbaAcwfIdbh8Vaec3fgYaYIdbaRaAclfIdbg8XN:tUdbaecafgYaYIdbaRa8VN:tUdbaec8KfgYIdbh81aLa8YaRMUdbaYa81aRa8Va8VNa8Wa8WNa8Xa8XNMMNMUdbkaCclfhCaQclfhQaec8SfheaAcxfhAalaOcefgO9hmbkkdnadTmbcbh8AabhLinaba8AcdtfhYcbheindna5aLaefydbgCfRbbgOTmba5aYaec:G:G:cjbfydbcdtfydbgQfRbbcFeGgATmbdnaOclSghmbaOci6mbaAclSmbaAcd0mekdnaOcd0mba8EaCcdtfydbaQ9hmekdnaAcd0mba8FaQcdtfydbaC9hmekdndnahmbaAcl9hmekaOciSmeaAciSmekJbbbZJbbbZJbbacaAcdSEaOcdSEhUdna8KaYaec:K:G:cjbfydbcdtfydbcx2fgOIdwa8KaCcx2fgAIdwg86:tg8Sa8KaQcx2fghIdwa86:tg8Xa8XNahIdbaAIdbg8U:tg80a80NahIdlaAIdlg8Z:tg8Va8VNMMg81Na8Xa8Sa8XNaOIdba8U:tg83a80Na8VaOIdla8Z:tg85NMMg8WN:tg8Ya8YNa83a81Na80a8WN:tgRaRNa85a81Na8Va8WN:tg8Wa8WNMMgBJbbbb9ETmba8YaB:rgB:vh8Ya8WaB:vh8WaRaB:vhRkaUa81:rNgBa8Ya86NaRa8UNa8Za8WNMM:mg81Ng87a81Nh88a80a85Na8Va83N:tg81a81Na8Va8SNa8Xa85N:tg8Va8VNa8Xa83Na80a8SN:tg8Xa8XNMMg83:rh80a8Ya87Nh85a8Wa87Nh89aRa87Nh87a8WaBa8YNg8SNh8:a8SaRNhZaRaBa8WNgnNhca8Ya8SNh8Ya8WanNh8WaRaBaRNNh8Sdna83Jbbbb9ETmba81a80:vh81a8Xa80:vh8Xa8Va80:vh8VkaIaHaCcdtfydbc8S2fgOaOIdba8Sa8VaUa80:rNgRa8VNNMg80MUdbaOa8Wa8XaRa8XNg8SNMg83aOIdlMUdlaOa8Ya81aRa81Ng8WNMg8YaOIdwMUdwaOaca8Va8SNMg8SaOIdxMUdxaOaZa8Wa8VNMgUaOIdzMUdzaOa8:a8Xa8WNMg8WaOIdCMUdCaOa87a8VaRa81a86Na8Va8UNa8Za8XNMMg86:mNgRNMg8VaOIdKMUdKaOa89a8XaRNMg8XaOId3MUd3aOa85a81aRNMg81aOIdaMUdaaOa88a86aRN:tgRaOId8KMUd8KaOaBaOIdyMUdyaIaHaQcdtfydbc8S2fgOa80aOIdbMUdbaOa83aOIdlMUdlaOa8YaOIdwMUdwaOa8SaOIdxMUdxaOaUaOIdzMUdzaOa8WaOIdCMUdCaOa8VaOIdKMUdKaOa8XaOId3MUd3aOa81aOIdaMUdaaOaRaOId8KMUd8KaOaBaOIdyMUdykaeclfgecx9hmbkaLcxfhLa8Acifg8Aad6mbkkdnamcjeGTmbalTmbcbh9cindnaKa9cgecdtgOfydbghaKaecefg9ccdtfydbg8M9pmba8Kaecx2fhDaIaHaOfydbgCc8S2fh8AindnaHaEahcitfgeydbgLcdtfydbg8JaC0mbaeydlh8LcuhAaLheindnaKaecdtgYfgeclfydbgOaeydbgeSmbaOae9RhOaEaecitfheindnaHaeydbcdtfydbaC9hmbaAcu9hhQaLhAaQmbaeclfydbhAkaecwfheaOcufgOmbkkaXaYfydbgeaL9hmbkaAaLSmbaAcuSmba8KaLcx2fgeIdbaDIdbg81:tgRa8Ka8Lcx2fgOIdlaDIdlg80:tg8XNaeIdla80:tg8VaOIdba81:tg8YN:tg86a8KaAcx2fgAIdba81:tg8Za8VNaAIdla80:tg83aRN:tg8SNa8VaOIdwaDIdwgB:tg8UNaeIdwaB:tg8Wa8XN:tg85a83a8WNaAIdwaB:tg87a8VN:tgUNa8Wa8YNaRa8UN:tg88a87aRNa8Za8WN:tg89NMMa86a86Na85a85Na88a88NMM:rJ:A:z9z:;Na8Sa8SNaUaUNa89a89NMM:rN9Gmbdna8Ua8Wa8WNaRaRNa8Va8VNMMg8SNa8Wa8Ua8WNa8YaRNa8Va8XNMMg86N:tg8Ua8UNa8Ya8SNaRa86N:tg8Ya8YNa8Xa8SNa8Va86N:tg86a86NMMg8XJbbbb9ETmba8Ua8X:rg8X:vh8Ua86a8X:vh86a8Ya8X:vh8Yka8S:rg8Xa8UaBNa8Ya81Na80a86NMM:mgUNg85aUNhUa8Ua85Nh88a86a85Nh89a8Ya85Nh8:a86a8Xa8UNg85NhZa85a8YNhna8Ya8Xa86NgcNhJa8Ua85Nh8Ua86acNh86a8Ya8Xa8YNNh85dna87a8SNa8Wa87a8WNa8ZaRNa8Va83NMMg8YN:tg8Wa8WNa8Za8SNaRa8YN:tgRaRNa83a8SNa8Va8YN:tg8Va8VNMMg8YJbbbb9ETmba8Wa8Y:rg8Y:vh8Wa8Va8Y:vh8VaRa8Y:vhRka8Aa8AIdba85aRa8XaRNNMg8SMUdba8Aa86a8Va8Xa8VNg8ZNMg86a8AIdlMUdla8Aa8Ua8Wa8Xa8WNg8YNMg8Ua8AIdwMUdwa8AaJaRa8ZNMg8Za8AIdxMUdxa8Aana8YaRNMg83a8AIdzMUdza8AaZa8Va8YNMg85a8AIdCMUdCa8Aa8:aRa8Xa8WaBNaRa81Na80a8VNMMg81:mNg8YNMgRa8AIdKMUdKa8Aa89a8Va8YNMg8Va8AId3MUd3a8Aa88a8Wa8YNMg8Wa8AIdaMUdaa8AaUa81a8YN:tg8Ya8AId8KMUd8Ka8Aa8Xa8XMg8Xa8AIdyMUdyaIa8Jc8S2fgea8SaeIdbMUdbaea86aeIdlMUdlaea8UaeIdwMUdwaea8ZaeIdxMUdxaea83aeIdzMUdzaea85aeIdCMUdCaeaRaeIdKMUdKaea8VaeId3MUd3aea8WaeIdaMUdaaea8YaeId8KMUd8Kaea8XaeIdyMUdykahcefgha8M9hmbkka9cal9hmbkkdnadTmbaaTmbcbhYinJbbbbh80a8KabaYcdtfgeclfydbgLcx2fgOIdwa8Kaeydbghcx2fgAIdwg8Z:tg8Va8VNaOIdbaAIdbg83:tg8Wa8WNaOIdlaAIdlg85:tg8Xa8XNMMg8Sa8Kaecwfydbg8Acx2fgeIdwa8Z:tg8YNa8Va8YNa8WaeIdba83:tg81Na8XaeIdla85:tgBNMMgRa8VN:tJbbbbJbbjZa8Sa8Ya8YNa81a81NaBaBNMMg8UNaRaRN:tg86:va86Jbbbb9BEg86Nh88a8Ua8VNaRa8YN:ta86Nh89a8SaBNaRa8XN:ta86Nh8:a8Ua8XNaRaBN:ta86NhZa8Sa81NaRa8WN:ta86Nhna8Ua8WNaRa81N:ta86Nhca8WaBNa8Xa81N:tgRaRNa8Xa8YNa8VaBN:tgRaRNa8Va81Na8Wa8YN:tgRaRNMM:rJbbbZNhRa8Pahaa2g8JcdtfhOa8Pa8Aaa2g8McdtfhAa8PaLaa2gDcdtfhCa8Z:mhJa85:mh9ea83:mhTascjdfheaahQJbbbbhBJbbbbh86Jbbbbh8SJbbbbh8UJbbbbh8ZJbbbbh83Jbbbbh85Jbbbbh87JbbbbhUinaecwfaRa89aCIdbaOIdbg8Y:tg8XNa88aAIdba8Y:tg81NMg8VNUdbaeclfaRaZa8XNa8:a81NMg8WNUdbaeaRaca8XNana81NMg8XNUdbaecxfaRaJa8VNa9ea8WNa8YaTa8XNMMMg8YNUdbaRa8Va8WNNa8ZMh8ZaRa8Va8XNNa8UMh8UaRa8Wa8XNNa8SMh8SaRa8Ya8YNNaUMhUaRa8Va8YNNa87Mh87aRa8Wa8YNNa85Mh85aRa8Xa8YNNa83Mh83aRa8Va8VNNa86Mh86aRa8Wa8WNNaBMhBaRa8Xa8XNNa80Mh80aOclfhOaCclfhCaAclfhAaeczfheaQcufgQmbkagahc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyagaLc8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdyaga8Ac8S2fgea80aeIdbMUdbaeaBaeIdlMUdlaea86aeIdwMUdwaea8SaeIdxMUdxaea8UaeIdzMUdzaea8ZaeIdCMUdCaea83aeIdKMUdKaea85aeId3MUd3aea87aeIdaMUdaaeaUaeId8KMUd8KaeaRaeIdyMUdya8Ra8JcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8RaDcltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8Ra8McltfhLcbhOaahCinaLaOfgeascjdfaOfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbkaYcifgYad6mbkkcbhAdndnamcwGgSmbJbbbbh86cbh9hcbh9icbh6xekcbh9ha3cbyd;y:L:cjbHjjjjbbh6asc:Cefasyd;8egecdtfa6BdbasaecefBd;8ecua6alabadaHz:fjjjbgCcltaCcjjjjiGEcbyd;y:L:cjbHjjjjbbh9iasc:Cefasyd;8egecdtfa9iBdbasaecefBd;8ea9iaCa6a8Kalz:gjjjbJFFuuh86aCTmba9iheaChOinaeIdbgRa86a86aR9EEh86aeclfheaOcufgOmbkaCh9hkdnalTmbaKclfheaKydbhCa5hOalhQcbhAincbaeydbgLaC9RaORbbcpeGEaAfhAaOcefhOaeclfheaLhCaQcufgQmbkaAce4hAkcuadaA9Rcifg9kcx2a9kc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbh0asc:Cefasyd;8egecdtfa0BdbasaecefBd;8ecua9kcdta9kcFFFFi0Ecbyd;y:L:cjbHjjjjbbh9masc:Cefasyd;8egecdtfa9mBdbasaecefBd;8ea3cbyd;y:L:cjbHjjjjbbh9nasc:Cefasyd;8egecdtfa9nBdbasaecefBd;8ealcbyd;y:L:cjbHjjjjbbh9oasc:Cefasyd;8egecdtfa9oBdbasaecefBd;8eaxaxNayJbbjZamclGEg9pa9pN:vh87JbbbbhUdnadak9nmbdna9kci6mbamcjdGh9qaaclth9ra0cwfh9sJbbbbh85JbbbbhUinascNefabadalaHz:cjjjbabh8Acbh3cbh9tinaba9tcdtfh8McbheindnaHa8AaefydbgAcdtghfydbgCaHa8Maec:W:G:cjbfydbcdtfydbgOcdtg8JfydbgQSmba5aOfRbbgYco2a5aAfRbbgLfRb;a:G:cjbg8LaLco2aYfgDRb;a:G:cjbg9cVcFeGTmbdnaQaC9nmbaDRb;W:G:cjbcFeGmekdnaLcufcFeGce0mbaYTmba8EahfydbaO9hmekdnaLTmbaYcufcFeGce0mba8Fa8JfydbaA9hmeka0a3cx2fgCaOaAa9ccFeGgQEBdlaCaAaOaQEBdbaCaQa8LGcb9hBdwa3cefh3kaeclfgecx9hmbkdna9tcifg9tad9pmba8Acxfh8Aa3cifa9k9nmekka3TmdcbhDinaIaHa0aDcx2fghydbgLcdtgCfydbg8Jc8S2fgeIdwa8KahydlgYcx2fgOIdwg8WNaeIdzaOIdbg8XNaeIdaMgRaRMMa8WNaeIdlaOIdlg8YNaeIdCa8WNaeId3MgRaRMMa8YNaeIdba8XNaeIdxa8YNaeIdKMgRaRMMa8XNaeId8KMMM:lhRJbbbbJbbjZaeIdyg8V:va8VJbbbb9BEh8Vdndnahydwg8MmbJFFuuhBxekJbbbbJbbjZaIaHaYcdtfydbc8S2fgeIdyg81:va81Jbbbb9BEaeIdwa8KaLcx2fgOIdwg81NaeIdzaOIdbg80NaeIdaMgBaBMMa81NaeIdlaOIdlgBNaeIdCa81NaeId3Mg81a81MMaBNaeIdba80NaeIdxaBNaeIdKMg81a81MMa80NaeId8KMMM:lNhBka8VaRNh80dnaaTmbagaLc8S2fgAIdwa8WNaAIdza8XNaAIdaMgRaRMMa8WNaAIdla8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaYaa2gQcdtfhOa8RaLaa2g8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaYc8S2fgAIdwa8KaLcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8AcdtfhOa8RaQcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBdndndna5aLfRbbc9:fPibeedkdna8Fa8Ea8EaCfydbaYSEaXaCfydbgQcdtfydbgCcu9hmbaXaYcdtfydbhCkagaQc8S2fgAIdwa8KaCcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8PaCaa2g8AcdtfhOa8RaQaa2g8JcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEh8Sdndna8MmbJbbbbhRxekagaCc8S2fgAIdwa8KaQcx2fgeIdwg8WNaAIdzaeIdbg8XNaAIdaMgRaRMMa8WNaAIdlaeIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Pa8JcdtfhOa8Ra8AcltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaR:lgRa81aRa819DEaRa9qEhRka80a8SMh80aBaRMhBxdkaXaCfydbgCaLSmbaHaYcdtfydbh8Aindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8ASmekdna8FaQfydbgecuSmbaHaecdtfydba8ASmekaYhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbka80aR:lgRa81aRa819DEaRa9qEMh80aXaQfydbgCaL9hmbkkdna5aYfRbbgeciSmbaecl9hmeka8MTmbaXaYcdtfydbgCaYSmbindndna8EaCcdtgQfydbgecuSmbaHaecdtfydba8JSmekdna8FaQfydbgecuSmbaHaecdtfydba8JSmekaLhekagaCc8S2fgAIdwa8Kaecx2fgOIdwg8WNaAIdzaOIdbg8XNaAIdaMgRaRMMa8WNaAIdlaOIdlg8YNaAIdCa8WNaAId3MgRaRMMa8YNaAIdba8XNaAIdxa8YNaAIdKMgRaRMMa8XNaAId8KMMMhRa8Paeaa2cdtfhOa8RaCaa2cltfheaAIdyh81aahAinaOIdbg8Va8Va81NaecxfIdba8WaecwfIdbNa8XaeIdbNa8YaeclfIdbNMMMg8Va8VM:tNaRMhRaOclfhOaeczfheaAcufgAmbkaBaR:lgRa81aRa819DEaRa9qEMhBaXaQfydbgCaY9hmbkkahaBa80aBa809DgeEUdwahaLaYaea8Mcb9hGgeEBdlahaYaLaeEBdbaDcefgDa39hmbkascjdfcbcj;qbz:xjjjb8Aa9shea3hOinascjdfaeydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbcefBdbaecxfheaOcufgOmbkcbhecbhOinascjdfaefgAydbhCaAaOBdbaCaOfhOaeclfgecj;qb9hmbkcbhea9shOinascjdfaOydbcA4cF8FGgAcFAaAcFA6EcdtfgAaAydbgAcefBdba9maAcdtfaeBdbaOcxfhOa3aecefge9hmbkadak9RgAci9Uh9udnalTmbcbhea9nhOinaOaeBdbaOclfhOalaecefge9hmbkkcbh9va9ocbalz:xjjjbh9caAcO9Uh9wa9uce4h9tcbh8Lcbh8Mdnina0a9ma8Mcdtfydbcx2fg8JIdwgRa879Emea8La9u9pmeJFFuuh8Vdna9ta39pmba0a9ma9tcdtfydbcx2fIdwJbb;aZNh8VkdnaRa8V9ETmbaRaU9ETmba8La9w0mdkdna9caHa8JydlgDcdtg9xfg8AydbgAfg9yRbba9caHa8Jydbghcdtg9zfydbgefg9ARbbVmba5ahfRbbh9BdndnaKaecdtfgOclfydbgCaOydbgOSmbaCaO9RhCa8KaAcx2fhLa8Kaecx2fhYaEaOcitfheindna9naeydbcdtfydbgOaASmba9naeclfydbcdtfydbgQaASmbaOaQSmba8KaQcx2fgQIdba8KaOcx2fgOIdbg8W:tgRaYIdlaOIdlg8X:tg80NaQIdla8X:tg8VaYIdba8W:tgBN:tg8YaRaLIdla8X:tg8SNa8VaLIdba8W:tg8UN:tg8XNa8VaYIdwaOIdwg81:tg8ZNaQIdwa81:tg8Wa80N:tg80a8VaLIdwa81:tg83Na8Wa8SN:tg8VNa8WaBNaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmikaecwfheaCcufgCmbkkdndna9Bc99fcFeGce0mba9na9zfaDBdbaXa9zfydbgeahSmeina8AydbhAdndna8EaecdtgOfydbgecuSmbaHaecdtfydbaASmekdna8FaOfydbgecuSmbaHaecdtfydbaASmekaDheka9naOfaeBdbaXaOfydbgeah9hmbxdkkdndna9BcFeGcdSmbaDhexekdna8Fa8Ea8Ea9zfydbaDSEaXa9zfydbghcdtfydbgecu9hmbaXa9xfydbheka9na9zfaDBdbka9nahcdtfaeBdbka9Ace86bba9yce86bba8JIdwgRaUaUaR9DEhUa9vcefh9vcecda9BcFeGceSEa8Lfh8Lxeka9tcefh9tka8Mcefg8Ma39hmbkka9vTmddnalTmbcbhLcbhhindna9nahcdtgefydbgAahSmbaHaAcdtfydbh8AdnahaHaefydb9hg8JmbaIa8Ac8S2fgeaIahc8S2fgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya8NTmba8Na8Acltfgea8NahcltfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxkaaTmbagaAc8S2fgeagahc8S2g8MfgOIdbaeIdbMUdbaeaOIdlaeIdlMUdlaeaOIdwaeIdwMUdwaeaOIdxaeIdxMUdxaeaOIdzaeIdzMUdzaeaOIdCaeIdCMUdCaeaOIdKaeIdKMUdKaeaOId3aeId3MUd3aeaOIdaaeIdaMUdaaeaOId8KaeId8KMUd8KaeaOIdyaeIdyMUdya9raA2hYa8RhOaahCinaOaYfgeaOaLfgAIdbaeIdbMUdbaeclfgQaAclfIdbaQIdbMUdbaecwfgQaAcwfIdbaQIdbMUdbaecxfgeaAcxfIdbaeIdbMUdbaOczfhOaCcufgCmbka8JmbJbbbbJbbjZaIa8MfgeIdygR:vaRJbbbb9BEaeIdwa8Ka8Acx2fgOIdwgRNaeIdzaOIdbg8VNaeIdaMg8Wa8WMMaRNaeIdlaOIdlg8WNaeIdCaRNaeId3MgRaRMMa8WNaeIdba8VNaeIdxa8WNaeIdKMgRaRMMa8VNaeId8KMMM:lNgRa85a85aR9DEh85kaLa9rfhLahcefghal9hmbkcbhOa8EheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8EaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkcbhOa8FheindnaeydbgAcuSmbdnaOa9naAcdtgCfydbgA9hmbcuhAa8FaCfydbgCcuSmba9naCcdtfydbhAkaeaABdbkaeclfhealaOcefgO9hmbkka85aUaaEh85cbhOabhecbhAindnaHa9naeydbcdtfydbgLcdtfydbgCaHa9naeclfydbcdtfydbgYcdtfydbgQSmbaCaHa9naecwfydbcdtfydbg8AcdtfydbghSmbaQahSmbabaOcdtfgCaLBdbaCcwfa8ABdbaCclfaYBdbaOcifhOkaecxfheaAcifgAad6mbkdndnaSmbaOhdxekdnaOak0mbaOhdxekdna86a859FmbaOhdxekJFFuuh86cbhdabhecbhAindna9ia6aeydbgCcdtfydbcdtfIdbgRa859ETmbaeclf8Pdbh9CabadcdtfgQaCBdbaQclfa9C83dbaRa86a86aR9EEh86adcifhdkaecxfheaAcifgAaO6mbkkadak0mbxdkkascNefabadalaHz:cjjjbkdndnadak0mbadhYxekdnaSmbadhYxekdna86a879FmbadhYxekcehQina86Jbb;aZNgRa87aRa879DEh8WJbbbbhRdna9hTmba9ihea9hhOinaeIdbg8VaRa8Va8W9FEaRa8VaR9EEhRaeclfheaOcufgOmbkkJFFuuh86cbhYabhecbhOindna9ia6aeydbgAcdtfydbcdtfIdbg8Va8W9ETmbaeclf8Pdbh9CabaYcdtfgCaABdbaCclfa9C83dba8Va86a86a8V9EEh86aYcifhYkaecxfheaOcifgOad6mbkdnaQaYad9hVceGmbadhYxdkaRaUaUaR9DEhUaYak9nmecbhQaYhda86a879FmbkkdnamcjjjjdGTmba9ocbalz:xjjjbh8AdnaYTmbabheaYhOina8AaeydbgAfce86bba8AaHaAcdtfydbfce86bbaeclfheaOcufgOmbkkascNefabaYalaHz:cjjjbdndnalTmbcbhCindna8AaCfRbbTmbdna5aCfRbbPlbeebekdnaHaCcdtgLfydbgeaCSmba8KaCcx2fgOa8Kaecx2fgeydwBdwaOae8Pdb83dbxekaIaCc8S2fgQIdygnanJL:3;rUNgRMh87aQIdwgxaRMh8SaQIdlg9DaRMh8UaQIdbg9EaRMh81aQIdag9FaRa8KaCcx2fg8JIdwg88N:th8ZaQId3g9GaRa8JIdlg89N:th83aQIdKg9Ha8JIdbg8:aRN:th80JbbbbhZaQIdCg9IJbbbbMh85aQIdzg9JJbbbbMhBaQIdxg9KJbbbbMh86dndnaaTmbaChAinJbbbba87agaAc8S2fgOIdygR:vaRJbbbb9BEhRa8RaAaa2cltfheaOIdaa87Na8ZMh8ZaOId3a87Na83Mh83aOIdKa87Na80Mh80aOIdCa87Na85Mh85aOIdza87NaBMhBaOIdxa87Na86Mh86aOIdwa87Na8SMh8SaOIdla87Na8UMh8UaOIdba87Na81Mh81aahOina8ZaecwfIdbg8VaecxfIdbg8YNaRN:th8Za83aeclfIdbg8Wa8YNaRN:th83a85a8Wa8VNaRN:th85a81aeIdbg8Xa8XNaRN:th81a80a8Xa8YNaRN:th80aBa8Xa8VNaRN:thBa86a8Xa8WNaRN:th86a8Sa8Va8VNaRN:th8Sa8Ua8Wa8WNaRN:th8UaeczfheaOcufgOmbkaXaAcdtfydbgAaC9hmbka8NTmba8NaCcltfgeIdxhTaeIdwhcaeIdlhJaeIdbhRxekJbbbbhTJbbbbhcJbbbbhJJbbbbhRkaBa81:vg8Wa80Na8Z:ta85aBa86a81:vg8VN:tg8Za8Ua86a8VN:tg8Y:vg8Xa8Va80Na83:tg8UN:th83acaRa8WN:taJaRa8VN:tg86a8XN:tg85a8SaBa8WN:ta8Za8XN:tgB:vg8S:mh8Za86a8Y:vgc:mhJdnJbbbbaRaRa81:vg9eN:ta86acN:ta85a8SN:tg86:la87J:983:g81NgR9ETmba8Za83NaJa8UNa9ea80NaT:tMMa86:vhZka81:laR9ETmba8Y:laR9ETmbaB:laR9ETmba9e:maZNa8W:ma8ZaZNa83aB:vMgBNa8V:maJaZNa8X:maBNa8Ua8Y:vMMg85Na80:ma81:vMMMh87aKaLfgeclfydbgOaeydbge9RhhaEaecitfhLJbbbbhRdnaOaeSg8MmbJbbbbhRaLheahhAina8Kaeclfydbcx2fgOIdwa88:tg8Va8VNaOIdba8::tg8Va8VNaOIdla89:tg8Va8VNMMg8Va8Kaeydbcx2fgOIdwa88:tg8Wa8WNaOIdba8::tg8Wa8WNaOIdla89:tg8Wa8WNMMg8WaRaRa8W9DEgRaRa8V9DEhRaecwfheaAcufgAmbkaR:rgRaRNhRkaBa88:tg8Va8VNa87a8::tg8Va8VNa85a89:tg8Va8VNMMaR9EmbaQId8KhZdna8Mmbina8KaLclfydbcx2fgeIdba8KaLydbcx2fgOIdbg8W:tgRa89aOIdlg8X:tg80NaeIdla8X:tg8Va8:a8W:tg86N:tg8YaRa85a8X:tg8SNa8Va87a8W:tg8UN:tg8XNa8Va88aOIdwg81:tg8ZNaeIdwa81:tg8Wa80N:tg80a8VaBa81:tg83Na8Wa8SN:tg8VNa8Wa86NaRa8ZN:tg81a8Wa8UNaRa83N:tgRNMMa8Ya8YNa80a80Na81a81NMMa8Xa8XNa8Va8VNaRaRNMMN:rJbbj8:N9FmdaLcwfhLahcufghmbkkJbbbbJbbjZan:vanJbbbb9BEgRaxaBNa9Ja87Na9FMg8Va8VMMaBNa9Da85Na9IaBNa9GMg8Va8VMMa85Na9Ea87Na9Ka85Na9HMg8Va8VMMa87NaZMMM:lNaRaxa88Na9Ja8:Na9FMg8Va8VMMa88Na9Da89Na9Ia88Na9GMg8Va8VMMa89Na9Ea8:Na9Ka89Na9HMg8Va8VMMa8:NaZMMM:lNJbb;aZNJ:983:g81M9Emba8JaBUdwa8Ja85Udla8Ja87UdbkaCcefgCal9hmbkdnaambcbhaxdkcbhQindna8AaQfRbbTmbaHaQcdtgefydbaQ9hmba5aQfhhaXaefh8Ja8KaQcx2fhAa8PaQaa2cdtfh8McbhEincuhCdnahRbbc99fcFeGce0mbaQhCa8JydbgeaQSmba8PaEcdtgOfhLa8MaOfIdbhRaQhCinaChOcuhCdnaLaeaa2cdtfIdbaR9CmbaOcuSmbaOhCagaec8S2fIdyagaOc8S2fIdy9ETmbaehCkaXaecdtfydbgeaQ9hmbkka8PaEcdtfhLa8RaEcltfhKaQheinaLaeaa2cdtfJbbbbJbbjZagaeaCaCcuSEgOc8S2fIdygR:vaRJbbbb9BEaKaOaa2cltfgOIdwaAIdwNaOIdbaAIdbNaOIdlaAIdlNMMaOIdxMNUdbaXaecdtfydbgeaQ9hmbkaEcefgEaa9hmbkkaQcefgQal9hmbxdkkaambcbhakaiavaoarawaaala8Ka8Pazasayasc1efa5a8Aaqz:hjjjbkdnamcjjjjlGTmbazmbaYTmbabhecbhLina5aeydbgAfRbbc3thQaecwfgXydbhHcjjjj94hCdna8EaAcdtgEfydbaeclfgKydbgOSmbcjjjj94cba8FaOcdtfydbaASEhCkaeaQaCVaAVBdba5aOfRbbc3thacjjjj94hCcjjjj94hQdna8EaOcdtfydbaHSmbcjjjj94cba8FaHcdtfydbaOSEhQkaKaaaQVaOVBdba5aHfRbbc3thOdna8EaHcdtfydbaASmbcjjjj94cba8FaEfydbaHSEhCkaXaOaCVaHVBdbaecxfheaLcifgLaY6mbkkdnazTmbaYTmbaYheinabazabydbcdtfydbBdbabclfhbaecufgembkkdnaPTmbaPa9paU:rNUdbkdnasyd;8egHTmbaHcdtasc:Ceffc98fheinaeydbcbyd;C:L:cjbH:bjjjbbaec98fheaHcufgHmbkkascj;sbf8KjjjjbaYk;Yieouabydlhvabydbclfcbaicdtz:xjjjbhoadci9UhrdnadTmbdnalTmbaehwadhDinaoalawydbcdtfydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbxdkkaehwadhDinaoawydbcdtfgqaqydbcefBdbawclfhwaDcufgDmbkkdnaiTmbcbhDaohwinawydbhqawaDBdbawclfhwaqaDfhDaicufgimbkkdnadci6mbinaecwfydbhwaeclfydbhDaeydbhidnalTmbalawcdtfydbhwalaDcdtfydbhDalaicdtfydbhikavaoaicdtfgqydbcitfaDBdbavaqydbcitfawBdlaqaqydbcefBdbavaoaDcdtfgqydbcitfawBdbavaqydbcitfaiBdlaqaqydbcefBdbavaoawcdtfgwydbcitfaiBdbavawydbcitfaDBdlawawydbcefBdbaecxfhearcufgrmbkkabydbcbBdbk:todDue99aicd4aifhrcehwinawgDcethwaDar6mbkcuaDcdtgraDcFFFFi0Ecbyd;y:L:cjbHjjjjbbhwaoaoyd9GgqcefBd9GaoaqcdtfawBdbawcFearz:xjjjbhkdnaiTmbalcd4hlaDcufhxcbhminamhDdnavTmbavamcdtfydbhDkcbadaDal2cdtfgDydlgwawcjjjj94SEgwcH4aw7c:F:b:DD2cbaDydbgwawcjjjj94SEgwcH4aw7c;D;O:B8J27cbaDydwgDaDcjjjj94SEgDcH4aD7c:3F;N8N27axGhwamcdthPdndndnavTmbakawcdtfgrydbgDcuSmeadavaPfydbal2cdtfgsIdbhzcehqinaqhrdnadavaDcdtfydbal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmlkarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbxdkkakawcdtfgrydbgDcuSmbadamal2cdtfgsIdbhzcehqinaqhrdnadaDal2cdtfgqIdbaz9CmbaqIdlasIdl9CmbaqIdwasIdw9BmikarcefhqakawarfaxGgwcdtfgrydbgDcu9hmbkkaramBdbamhDkabaPfaDBdbamcefgmai9hmbkkakcbyd;C:L:cjbH:bjjjbbaoaoyd9GcufBd9GdnaeTmbaiTmbcbhDaehwinawaDBdbawclfhwaiaDcefgD9hmbkcbhDaehwindnaDabydbgrSmbawaearcdtfgrydbBdbaraDBdbkabclfhbawclfhwaiaDcefgD9hmbkkk;:odvuv998Jjjjjbca9Rgocbyd1:G:cjbBdKaocb8Pdj:G:cjb83izaocbydN:G:cjbBdwaocb8Pd:m:G:cjb83ibdnadTmbaicd4hrdnabmbdnalTmbcbhwinaealawcdtfydbar2cdtfhDcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxikkarcdthwcbhDincbhiinaoczfaifgqaeaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaeawfheaDcefgDad9hmbxdkkdnalTmbcbhwinabawcx2fgiaealawcdtfydbar2cdtfgDIdbUdbaiaDIdlUdlaiaDIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkawcefgwad9hmbxdkkarcdthlcbhwaehDinabawcx2fgiaeawar2cdtfgqIdbUdbaiaqIdlUdlaiaqIdwUdwcbhiinaoczfaifgqaDaifIdbgkaqIdbgxaxak9EEUdbaoaifgqakaqIdbgxaxak9DEUdbaiclfgicx9hmbkaDalfhDawcefgwad9hmbkkJbbbbaoIdbaoIdzgx:tgkakJbbbb9DEgkaoIdlaoIdCgm:tgPaPak9DEgkaoIdwaoIdKgP:tgsasak9DEhsdnabTmbadTmbJbbbbJbbjZas:vasJbbbb9BEhkinabakabIdbax:tNUdbabclfgoakaoIdbam:tNUdbabcwfgoakaoIdbaP:tNUdbabcxfhbadcufgdmbkkdnavTmbavaPUdwavamUdlavaxUdbkask:WlewudnaeTmbcbhvabhoinaoavBdbaoclfhoaeavcefgv9hmbkkdnaiTmbcbhrinadarcdtfhwcbhDinalawaDcdtgvyd:G:G:cjbcdtfydbcdtfydbhodnalawavfydbcdtfydbgqabaqcdtfgkydbgvSmbinakabavgqcdtfgxydbgvBdbaxhkaqav9hmbkkdnaoabaocdtfgkydbgvSmbinakabavgocdtfgxydbgvBdbaxhkaoav9hmbkkdnaqaoSmbabaqaoaqao0Ecdtfaqaoaqao6EBdbkaDcefgDci9hmbkarcifgrai6mbkkdnaembcbskcbhxindnalaxcdtgvfydbax9hmbaxhodnaxabavfgDydbgvSmbaDhqinaqabavgocdtfgkydbgvBdbakhqaoav9hmbkkaDaoBdbkaxcefgxae9hmbkcbhkabhvcbhoindndnaoalydbgq9hmbdnaoavydbgq9hmbavakBdbakcefhkxdkavabaqcdtfydbBdbxekavabaqcdtfydbBdbkalclfhlavclfhvaeaocefgo9hmbkakk;jiilud99euabcbaecltz:xjjjbhvdnalTmbadhoaihralhwinarcwfIdbhDarclfIdbhqavaoydbcltfgkarIdbakIdbMUdbakaqakIdlMUdlakaDakIdwMUdwakakIdxJbbjZMUdxaoclfhoarcxfhrawcufgwmbkkdnaeTmbavhkaehrinakcxfgoIdbhDaocbBdbakakIdbJbbbbJbbjZaD:vaDJbbbb9BEgDNUdbakclfgoaDaoIdbNUdbakcwfgoaDaoIdbNUdbakczfhkarcufgrmbkkdnalTmbinavadydbcltfgkaicwfIdbakIdw:tgDaDNaiIdbakIdb:tgDaDNaiclfIdbakIdl:tgDaDNMMgDakIdxgqaqaD9DEUdxadclfhdaicxfhialcufglmbkkdnaeTmbavcxfhkinabakIdbUdbakczfhkabclfhbaecufgembkkk:moerudnaoTmbaecd4hzdnavTmbaicd4hHavcdthOcbhAindnaPaAfRbbTmbaAhednaDTmbaDaAcdtfydbhekdnasTmbasaefRbbceGmekdnamaAfRbbcvSmbabaeaz2cdtfgiaraAcx2fgCIdbakNaxIdbMUdbaiaCIdlakNaxIdlMUdlaiaCIdwakNaxIdwMUdwkadaeaH2cdtfhXaqheawhiavhCinaXaeydbcdtgQfaiIdbalaQfIdb:vUdbaeclfheaiclfhiaCcufgCmbkkawaOfhwaAcefgAao9hmbxdkkdnasmbcbheaDhiindnaPaefRbbTmbaehCdnaDTmbaiydbhCkamaefRbbcvSmbabaCaz2cdtfgCarIdbakNaxIdbMUdbaCarclfIdbakNaxIdlMUdlaCarcwfIdbakNaxIdwMUdwkaiclfhiarcxfhraoaecefge9hmbxdkkdnaDTmbindnaPRbbTmbasaDydbgefRbbceGmbamRbbcvSmbabaeaz2cdtfgearIdbakNaxIdbMUdbaearclfIdbakNaxIdlMUdlaearcwfIdbakNaxIdwMUdwkaPcefhPaDclfhDamcefhmarcxfhraocufgombxdkkazcdthicbheindnaPaefRbbTmbasaefRbbceGmbamaefRbbcvSmbabarIdbakNaxIdbMUdbabclfarclfIdbakNaxIdlMUdbabcwfarcwfIdbakNaxIdwMUdbkarcxfhrabaifhbaoaecefge9hmbkkk8MbabaeadaialavcbcbcbcbcbaoarawaDz:bjjjbk8MbabaeadaialavaoarawaDaqakaxamaPz:bjjjbkRbababaeadaialavaoarawaDaqakaxcjjjjdVamz:bjjjbk:vgoque99due99duq998Jjjjjbc;Wb9Rgq8Kjjjjbcbhkaqcxfcbc;Kbz:xjjjb8Aaqcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgxBdxaqceBd2axaialavcbcbz:ejjjb8AaqcualcdtalcFFFFi0Egmcbyd;y:L:cjbHjjjjbbgiBdzaqcdBd2dndnJFF959eJbbjZawJbbjZawJbbjZ9DE:vawJ9VO:d869DEgw:lJbbb9p9DTmbaw:OhPxekcjjjj94hPkadci9Uhsarco9UhzdndnaombaPcd9imekdnalTmbaPcuf:YhwdnaoTmbcbhvaihHaxhOindndnaoavfRbbceGTmbavcjjjjlVhAxekdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHaOcxfhOalavcefgv9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkadTmbcbhkaehvcbhOinakaiavclfydbcdtfydbgHaiavcwfydbcdtfydbgA9haiavydbcdtfydbgXaH9haXaA9hGGfhkavcxfhvaOcifgOad6mbkkarci9UhQdndnaz:Z:rJbbbZMgw:lJbbb9p9DTmbaw:Ohvxekcjjjj94hvkaQ:ZhLcbhKc:bwhzdninakaQ9pmeazaP9Rcd9imeavazcufgOavaO9iEaPcefavaP9kEhYdnalTmbaYcuf:YhwdnaoTmbcbhOaihHaxhvindndnaoaOfRbbceGTmbaOcjjjjlVhAxekdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcqthAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXVhAdndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaAaXcCtVhAkaHaABdbaHclfhHavcxfhvalaOcefgO9hmbxdkkaxhvaihOalhHindndnavIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhAxekcjjjj94hAkaAcCthAdndnavclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqtaAVhAdndnavcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaOaAaXVBdbavcxfhvaOclfhOaHcufgHmbkkcbhOdnadTmbaehvcbhHinaOaiavclfydbcdtfydbgAaiavcwfydbcdtfydbgX9haiavydbcdtfydbgraA9haraX9hGGfhOavcxfhvaHcifgHad6mbkkdnas:ZgCaL:taY:Ygwaz:Y:tg8ANak:ZgEaO:Zg3:tNaEaL:tawaP:Y:tg5Na3aC:tNMg8EJbbbb9BmbaCaE:ta5a8Aa3aL:tNNNa8E:vawMhwkdndnaOaQ0mbaOhkaYhPxekaOhsaYhzkdndnaKcl0mbdnawJbbbZMgw:lJbbb9p9DTmbaw:Ohvxdkcjjjj94hvxekaPazfcd9ThvkaKcefgKcs9hmbkkdndndnakmbJbbjZhwcbhOcdhvaDmexdkalcd4alfhHcehOinaOgvcethOavaH6mbkaqcuavcdtavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgYBdCaqciBd2aqamcbyd;y:L:cjbHjjjjbbgzBdKaqclBd2dnalTmbaPcuf:YhwdnaoTmbcbhOaihAaxhHindndnaoaOfRbbceGTmbaOcjjjjlVhXxekdndnaHclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcqthXdndnaHcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarVhXdndnaHIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaXarcCtVhXkaAaXBdbaAclfhAaHcxfhHalaOcefgO9hmbxdkkaxhOaihHalhAindndnaOIdbawNJbbbZMgC:lJbbb9p9DTmbaC:OhXxekcjjjj94hXkaXcCthXdndnaOclfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkarcqtaXVhXdndnaOcwfIdbawNJbbbZMgC:lJbbb9p9DTmbaC:Ohrxekcjjjj94hrkaHaXarVBdbaOcxfhOaHclfhHaAcufgAmbkkaqcuaYavazaialz:mjjjbgXc8S2gvaXc;D;O;f8U0Ecbyd;y:L:cjbHjjjjbbgiBd3aqcvBd2aicbavz:xjjjbhOdnadTmbcbhraehiinaxaiclfydbgocx2fgvIdbaxaiydbgPcx2fgHIdbg3:tgCaxaicwfydbgYcx2fgAIdlaHIdlg8A:tgwNavIdla8A:tgEaAIdba3:tg8EN:tgLaLNaEaAIdwaHIdwg5:tg8FNavIdwa5:tgEawN:tgwawNaEa8ENaCa8FN:tgCaCNMMg8E:rhEJbbnnJbbjZazaPcdtfydbgvazaocdtfydbgASavazaYcdtfydbgoSGgHEh8Fdna8EJbbbb9ETmbaLaE:vhLaCaE:vhCawaE:vhwkaOavc8S2fgvavIdbawa8FaE:rNgEawNNg8FMUdbavaCaEaCNgaNghavIdlMUdlavaLaEaLNg8ENggavIdwMUdwavawaaNgaavIdxMUdxava8EawNg8JavIdzMUdzavaCa8ENg8EavIdCMUdCavawaEaLa5Nawa3Na8AaCNMM:mg8ANg3NgwavIdKMUdKavaCa3NgCavId3MUd3avaLa3NgLavIdaMUdaava3a8ANg3avId8KMUd8KavaEavIdyMUdydnaHmbaOaAc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdyaOaoc8S2fgva8FavIdbMUdbavahavIdlMUdlavagavIdwMUdwavaaavIdxMUdxava8JavIdzMUdzava8EavIdCMUdCavawavIdKMUdKavaCavId3MUd3avaLavIdaMUdaava3avId8KMUd8KavaEavIdyMUdykaicxfhiarcifgrad6mbkkcbhAaqcuaXcdtgvaXcFFFFi0Egicbyd;y:L:cjbHjjjjbbgHBdaaqcoBd2aqaicbyd;y:L:cjbHjjjjbbgiBd8KaqcrBd2aHcFeavz:xjjjbhPdnalTmbazhHinJbbbbJbbjZaOaHydbgrc8S2fgvIdygw:vawJbbbb9BEavIdwaxcwfIdbgwNavIdzaxIdbgCNavIdaMgLaLMMawNavIdlaxclfIdbgLNavIdCawNavId3MgwawMMaLNavIdbaCNavIdxaLNavIdKMgwawMMaCNavId8KMMM:lNhwdndnaParcdtgvfgrydbcuSmbaiavfIdbaw9ETmekaraABdbaiavfawUdbkaHclfhHaxcxfhxalaAcefgA9hmbkkdndnaXmbJbbbbhwxekJbbbbhwinaiIdbgCawawaC9DEhwaiclfhiaXcufgXmbkaw:rhwkakcd4akfhOcehiinaigvcethiavaO6mbkcbhOaqcuavcdtgiavcFFFFi0Ecbyd;y:L:cjbHjjjjbbgHBdyaHcFeaiz:xjjjbhXdnadTmbavcufhrcbhkcbhxindnazaeaxcdtfgvydbcdtfydbgiazavclfydbcdtfydbgOSmbaiazavcwfydbcdtfydbgvSmbaOavSmbaPavcdtfydbhAdndnaPaOcdtfydbgvaPaicdtfydbgi9pmbavaA9pmbaAhlaihoavhAxekdnaAai9pmbaAav9pmbaihlavhoxekavhlaAhoaihAkabakcx2fgvaABdbavcwfaoBdbavclfalBdbdnaXaoc:3F;N8N2alc:F:b:DD27aAc;D;O:B8J27arGgOcdtfgvydbgicuSmbcehHinaHhvdnabaicx2fgiydbaA9hmbaiydlal9hmbaiydwaoSmikavcefhHaXaOavfarGgOcdtfgvydbgicu9hmbkkavakBdbakcefhkkaxcifgxad6mbkakci2hOkcwhvaDTmekaDawUdbkavcdthvaqcxfc98fhiinaiavfydbcbyd;C:L:cjbH:bjjjbbavc98fgvmbkaqc;Wbf8KjjjjbaOk:0iewuabcFeaecdtz:xjjjbhbdnalmbcbskaecufhvdndnaiTmbcbhocbhrindndndnabaiarcdtgwfydbgDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbceheinaiaxcdtgxfydbaDSmdaqaefhxaecefheabaxavGgqcdtfgkydbgxcu9hmbkkakarBdbaoheaocefhoxekadaxfydbhekadawfaeBdbarcefgral9hmbxdkkcbhocbhDindnabaDcm4aD7c:v;t;h;Ev2gecs4ae7avGgqcdtfgkydbgxcuSmbaxaDSmbceheinabaqaefavGgqcdtfgkydbgxcuSmeaecefheaxaD9hmbkkdndnaxcu9hmbakaDBdbaoheaocefhoxekadaxcdtfydbhekadaDcdtfaeBdbaDcefgDal9hmbkkaok:3ldrue9:8Jjjjjbc;Wb9Rgr8Kjjjjbcbhwarcxfcbc;Kbz:xjjjb8AdnabaeSmbabaeadcdtz:wjjjb8AkarcualcdtalcFFFFi0EgDcbyd;y:L:cjbHjjjjbbgqBdxarceBd2aqcbaialavcbarcxfz:djjjbcualcx2alc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbhkarcxfaryd2gxcdtfakBdbaraxcefgmBd2akaialavcbcbz:ejjjb8AarcxfamcdtfaDcbyd;y:L:cjbHjjjjbbgiBdbaraxcdfgvBd2arcxfavcdtfcuaialaeadaqz:fjjjbgecltaecjjjjiGEcbyd;y:L:cjbHjjjjbbgqBdbaqaeaiakalz:gjjjbaxcifhkdnadTmbaoaoNhocbhwabhlcbheindnaqaialydbgvcdtfydbcdtfIdbao9ETmbalclf8PdbhPabawcdtfgDavBdbaDclfaP83dbawcifhwkalcxfhlaecifgead6mbkkdnakTmbaxcdtarcxffcwfhlinalydbcbyd;C:L:cjbH:bjjjbbalc98fhlakcufgkmbkkarc;Wbf8Kjjjjbawk;lOoDud99oue99vuv998Jjjjjbc;Wb9Rgw8KjjjjbdndnarmbcbhDxekawcxfcbc;Kbz:xjjjb8Aawcuadcx2adc;v:Q;v:Qe0Ecbyd;y:L:cjbHjjjjbbgqBdxawceBd2aqaeadaicbcbz:ejjjb8AawcuadcdtadcFFFFi0Egkcbyd;y:L:cjbHjjjjbbgxBdzawcdBd2adcd4adfhecehiinaigmcethiamae6mbkcbhPawcuamcdtgsamcFFFFi0Ecbyd;y:L:cjbHjjjjbbgzBdCawciBd2dndnar:ZgH:rJbbbZMgO:lJbbb9p9DTmbaO:Ohixekcjjjj94hikamcufhAc:bwhCcbhXadhQcbhLinaiaCcufgeaiae9iEaPcefaiaP9kEhDdndnadTmbaDcuf:YhOaqhiaxheadhKindndnaiIdbaONJbbbZMgY:lJbbb9p9DTmbaY:Oh8Axekcjjjj94h8Aka8AcCth8AdndnaiclfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaEcqta8AVh8AdndnaicwfIdbaONJbbbZMgY:lJbbb9p9DTmbaY:OhExekcjjjj94hEkaea8AaEVBdbaicxfhiaeclfheaKcufgKmbkazcFeasz:xjjjbh3cbh5cbh8Eindna3axa8Ecdtfydbg8Acm4a8A7c:v;t;h;Ev2gics4ai7aAGgKcdtfgEydbgecuSmbaea8ASmbcehiina3aKaifaAGgKcdtfgEydbgecuSmeaicefhiaea8A9hmbkkaEa8ABdba5aecuSfh5a8Ecefg8Ead9hmbxdkkazcFeasz:xjjjb8Acbh5kdnaQ:ZgYaH:taD:YgOaC:Y:tg8FNaX:Zgaa5:Zgh:tNaaaH:taOaP:Y:tggNahaY:tNMg8JJbbbb9BmbaYaa:taga8FahaH:tNNNa8J:vaOMhOkaPaDa5ar0geEhPaXa5aeEhXdna5arSmbaDaCaeEgCaP9Rcd9imbdndnaLcl0mbdnaOJbbbZMgO:lJbbb9p9DTmbaO:Ohixdkcjjjj94hixekaPaCfcd9Thika5aQaeEhQaLcefgLcs9hmekkdndnaXmbcihicbhDxekawakcbyd;y:L:cjbHjjjjbbg8ABdKawclBd2aPcuf:YhYdnadTmbaqhiaxheadhKindndnaiIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:OhExekcjjjj94hEkaEcCthEdndnaiclfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3ka3cqtaEVhEdndnaicwfIdbaYNJbbbZMgO:lJbbb9p9DTmbaO:Oh3xekcjjjj94h3kaeaEa3VBdbaicxfhiaeclfheaKcufgKmbkkawcuazama8Aaxadz:mjjjbgDc32giaDc;j:KM;jb0Ecbyd;y:L:cjbHjjjjbbgeBd3awcvBd2aecbaiz:xjjjbh3avcd4hxdnadTmbdnalTmbaxcdth8Ea8AhEaqhealhKadhAina3aEydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaKIdbaiIdxMUdxaiaKclfIdbaiIdzMUdzaiaKcwfIdbaiIdCMUdCaiaiIdKJbbjZMUdKaEclfhEaecxfheaKa8EfhKaAcufgAmbxdkka8AhKaqheadhEina3aKydbc32fgiaeIdbaiIdbMUdbaiaeclfIdbaiIdlMUdlaiaecwfIdbaiIdwMUdwaiaiIdxJbbbbMUdxaiaiIdzJbbbbMUdzaiaiIdCJbbbbMUdCaiaiIdKJbbjZMUdKaKclfhKaecxfheaEcufgEmbkkdnaDTmba3hiaDheinaiaiIdbJbbbbJbbjZaicKfIdbgO:vaOJbbbb9BEgONUdbaiclfgKaOaKIdbNUdbaicwfgKaOaKIdbNUdbaicxfgKaOaKIdbNUdbaiczfgKaOaKIdbNUdbaicCfgKaOaKIdbNUdbaic3fhiaecufgembkkcbhEawcuaDcdtgCaDcFFFFi0Egicbyd;y:L:cjbHjjjjbbgeBdaawcoBd2awaicbyd;y:L:cjbHjjjjbbg8EBd8KaecFeaCz:xjjjbh5dnadTmbaoJbbjZJbbjZaY:vaPceSENgOaONhYaxcdthxalheinaYaecN:H:cjbalEgKIdwa3a8AydbgAc32fgiIdC:tgOaONaKIdbaiIdx:tgOaONaKIdlaiIdz:tgOaONMMNaqcwfIdbaiIdw:tgOaONaqIdbaiIdb:tgOaONaqclfIdbaiIdl:tgOaONMMMhOdndna5aAcdtgifgKydbcuSmba8EaifIdbaO9ETmekaKaEBdba8EaifaOUdbka8Aclfh8AaqcxfhqaeaxfheadaEcefgE9hmbkkaba5aCz:wjjjb8Acrhikaicdthiawcxfc98fheinaeaifydbcbyd;C:L:cjbH:bjjjbbaic98fgimbkkawc;Wbf8KjjjjbaDk:Pdidui99ducbhi8Jjjjjbca9Rglcbyd1:G:cjbBdKalcb8Pdj:G:cjb83izalcbydN:G:cjbBdwalcb8Pd:m:G:cjb83ibdndnaembJbbjFhvJbbjFhoJbbjFhrxekadcd4cdthwincbhdinalczfadfgDabadfIdbgvaDIdbgoaoav9EEUdbaladfgDavaDIdbgoaoav9DEUdbadclfgdcx9hmbkabawfhbaicefgiae9hmbkalIdwalIdK:thralIdlalIdC:thoalIdbalIdz:thvkJbbbbavavJbbbb9DEgvaoaoav9DEgvararav9DEk:H8Modui99lud99Aus998Jjjjjbcji9RgD8KjjjjbcbhqaDcxfcbc;Kbz:xjjjb8AaDcbBdwaD9cb83ibaDcbyd;i:L:cjbBd1eaDcb8Pd;a:L:cjb83ijeaDcbyd;u:L:cjbBd94aDcb8Pd;m:L:cjb83i9WdndnavmbJbbjFhkJbbjFhxJbbjFhmxekaocd4cdthPalhsincbhzinaDcjefazfgHasazfIdbgkaHIdbgxaxak9EEUdbaDc;WbfazfgHakaHIdbgxaxak9DEUdbazclfgzcx9hmbkasaPfhsaqcefgqav9hmbkaDId94aDId1e:thmaDIdtaDId:ee:thxaDId9WaDIdje:thkkJbbbbhOdnar:YgAJq;x8J88MaA:vJbbbbakakJbbbb9DEgkaxaxak9DEgkamamak9DENgxJbbbb9Bmbarc9:f:Yax:vhOkaDcCfhCaDcxfcxfhXcbhzinaDazfaDcjefazfIdbgkaxaDc;WbfazfIdbak:t:tJbbb:;NMUdbazclfgzcx9hmbkcbhQaDarar2gLar2gzcbyd;y:L:cjbHjjjjbbgHBdxaDceBd2aHcbazz:xjjjbgKcbcbadaialaoaraOaDawz:rjjjbcdhYaDcuaLcdtaLcFFFFi0Eg8Acbyd;y:L:cjbHjjjjbbgEBdzaDcdBd2aDcjefcbarz:xjjjb8Acbh3dnaLTmbdnarcb9kmbaKhzaEhHaLhsincbh3aHcbcuazaDcjefarz:AjjjbEBdbazarfhzaHclfhHascufgsmbxdkkaKhPcbh3cbhvindndnaKavar2faDcjefarz:AjjjbTmbcbhHaPhzarhsinazaHazRbbgqfgHcbaqE86bbazcefhzascufgsmbkaEavcdtfa3BdbaHa3fh3xekaEavcdtfcuBdbkaParfhPavcefgvaL9hmbkkdnabTmbaDcua3cotgza3cFFF8F0Ecbyd;y:L:cjbHjjjjbbgQBdCcihYaDciBd2aQcbazz:xjjjb8AaXhCkdnawceGmbaCa8Acbyd;y:L:cjbHjjjjbbg5BdbaDaYcefgzBd2aDcxfazcdtfaLcbyd;y:L:cjbHjjjjbbgzBdbaDaYcdfgYBd2azcbaLz:xjjjbh8EarcufhXdnarci9imbarc9:fhCararcef2aKfcefh8Aceh8Fina8Far2hPa8AhvcehqindnaEaqaPfcdtfydbcuSmbavhzaChHinazazRbbgscuasE86bbazcefhzaHcufgHmbkkavarfhvaqcefgqaX9hmbka8AaLfh8Aa8Fcefg8FaX9hmbkkarce9imbcbh8Acbhqcbhvina8EaqfhscbhzindnasazfgHRbbmbaHce86bba5a8AcdtfaqazfBdba8Acefh8Akarazcefgz9hmbkaqarfhqavcefgvar9hmbka8ATmbaKcefhaaKc9:fhharc9:fhgarci9ih8Jina8Ea5a8Acufg8Acdtfydbgvfcb86bbavar2hPdna8JmbaEavcdtfydbcuSmbaKaPfhHaghqindnaHcefgzRbbgscFe9hmbaHRbbmbcbhskazas86bbazhHaqcufgqmbkaharavcef2fhzaXhsindnazRbbgHcFe9hmbazcefRbbmbcbhHkazaH86bbazcufhzascufgsce9kmbkkaaaPfh8Kavavar9Ug8Lar29Rh8FcbhCindnaCceScuaCEa8Ffgzce9imbazaX9ombcuaCciSaCcdSEa8LfgHce9imbaHaX9ombaEaHar2azfg8McdtfydbcuSmba8Jmbaaa8Mar2fhzcbhqa8KhsaghvinazazRbbgHcbaHaHcFeSEasRbbEgP86bbascefhsazcefhzaPaH7aqVhqavcufgvmbkaqcFeGTmba8Ea8MfgzRbbmbazce86bba5a8Acdtfa8MBdba8Acefh8AkaCcefgCcl9hmbka8AmbkkdnaQTmbaKaEaQadaialaoaraOaDawz:rjjjba3TmbJbbjZaO:vhkawcjjjjlGhPdnawcdGTmbJbbnnaOaON:vh8NakJbbbZNhyaQhzinazczfgsIdbg8PazcCfIdbgx:vhmazcxfgqIdbgIax:vhAazcwfgvIdbg8Rax:vh8SakazydbgHcFrG:ZNhRakaHcq4cFrG:ZNh8UakaHcC4cFrG:ZNh8VdnaxJ:p;c;188Ng8WazcKfIdbMg8X:laxJ:983:g81Ngx9ETmba8Wazc3fIdbMazc8KfIdbg8Ya8Ya8X:vg8YN:tg8Z:lax9ETmba8WazcafIdbMazcyfIdbg8Wa8Wa8X:vg80N:tazc8SfIdba8Wa8YN:tg8Wa8Wa8Z:vg8WN:tg81:lax9ETmba8PJ:p;c;188NazcUfIdb:ta80a8RJ:p;c;188Nazc8WfIdb:tg8PN:ta8WaIJ:p;c;188Nazc80fIdb:ta8Ya8PN:tgIN:ta81:vgxam:tg8Ra8RNa8Pa8X:va8YaIa8Z:va8WaxN:tg8XN:ta80axN:tg8Wa8S:tg8Ya8YNa8XaA:tg8Ya8YNMMa8N9DTmbaxaRaxaR9EEgxakaRMgmaxam9DEhma8Xa8Ua8Xa8U9EEgxaka8UMgAaxaA9DEhAa8Wa8Va8Wa8V9EEgxaka8VMg8Saxa8S9DEh8SkdnaPTmbayaRMhmaya8UMhAaya8VMh8SkasamUdbaqaAUdbava8SUdbazc;abfhza3cufg3mbxdkkdnaPTmbakJbbbZNhxaQhzinazczfaxakazydbgHcFrG:ZNMUdbazcxfaxakaHcq4cFrG:ZNMUdbazcwfaxakaHcC4cFrG:ZNMUdbazc;abfhza3cufg3mbxdkkaQcCfhzinazc98fgHaHIdbazIdbgk:vUdbazc94fgHaHIdbak:vUdbazctfgHaHIdbak:vUdbazc;abfhza3cufg3mbkkcbhsdndnarcd9imbarcufh3aEarcdtfhadnabmbaKcefg8Mararcefgz2fh8JaKazfhba8MaLfh8Ecbhscbh8Kina8Kar2h8La8Mheabh8Aa8Eh8Fa8Jh5cbhXindnaEaXa8LfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbclcbaKaqar2fgzarfRbbEazRbbcb9hVczcbazaLfgzRbbEVc;abcbazarfRbbEVhPaehza8AhHa8Fhqa5hva3hQindnaPclcbaHRbbEazRbbcb9hVczcbaqRbbEVc;abcbavRbbEVgPcetVgCTmbaCcFeSmbasaCRb;W;p:cjbfhskazcefhzaHcefhHaqcefhqavcefhvaQcufgQmbkkaearfhea8Aarfh8Aa8Farfh8Fa5arfh5aXcefgXa39hmbka8MaLfh8MabaLfhba8EaLfh8Ea8JaLfh8Ja8Kcefg8Ka39hmbxdkkJbbjZaO:vgkakJk;x8J88NNh8RawcdGh8EaDIdwhkaDIdlhxaDIdbhmcbhscbhPinaPar2h8KcbhvindnaEava8KfgqcdtgzfgHclfydbaHydbGaaazfgzydbGazclfydbGcuSmbcbh8AclcbaKaqar2fgYarfRbbEaYRbbcb9hVczcbaYaLfg8JRbbEVc;abcba8JarfRbbEVh8Lindna8LclcbaYa8Ag8Mcefg8AfgzarfRbbEazRbbcb9hVczcba8Ja8AfgzRbbEVc;abcbazarfRbbEVg8LcetVgCTmbaCcFeSmbcbhqdndndnaCRb;W;n:cjbcufPdebdka8ETmeaCcC2gz8Ve;W:L:cjbcltaz8Ve;Y:L:cjbcsGVh8FaKa8Mfh5cxhzaDcjefhHinaHaQaEa8Faz4gqce4ceGavfaqcd4ceGaPfar2fgXcdtfydbcotfa5aqceGfaXar2fRbbcotfcnfBdbaHclfhHazc98fgzc989hmbkaDydjegzIdyaDyd:megHIdyMaDyd:eegqIdyaDyd1egXIdyMMg8XaqIdwaXIdwMJbbbZNgANazIdUaHIdUMaqIdUaXIdUMMg8WMg8Sa8SMazIdaaHIdaMaqIdaaXIdaMMg8YaqIdzaXIdzMJbbbZNg8SNMa8SNazId8SaHId8SMaqId8SaXId8SMMgRa8SNazId80aHId80MaqId80aXId80MMg8UMg8Sa8SMazId3aHId3MaqId3aXId3MMg8VaqIdxaXIdxMJbbbZNg8SNMa8SNazId8KaHId8KMaqId8KaXId8KMMg8Za8SNazId8WaHId8WMaqId8WaXId8WMMg80Mg8Sa8SMazIdKaHIdKMaqIdKaXIdKMMgyaANMaANazId88aHId88MaqId88aXId88MMg8PMMM:lgIa8RazIdCaHIdCMaqIdCaXIdCMMN9Ea8XazIdwaHIdwMJbbbZNgANa8WMg8Sa8SMa8YazIdzaHIdzMJbbbZNg8SNMa8SNaRa8SNa8UMg8Sa8SMa8VazIdxaHIdxMJbbbZNg8SNMa8SNa8Za8SNa80Mg8Sa8SMayaANMaANa8PMMM:laIJ;d;1UZN9DGhqxekaKa8Mfh8FcbhzcrhHindnaCaz4ceGTmba8FazceGfazce4ceGavfazcd4aPfar2fgqar2fRbbgXcFeSmbaQaEaqcdtfydbcotfaXcotfc9efRbbaH4ceGTmbcbhqxdkaHcufhHcehqazcefgzcw9hmbkkaCcC2aqcq2fgH8Ve;W:L:cjbgzTmbaHc;Y:L:cjbfhqaKa8MfhCabasc8K2fhHindnasae9pmbaHaQaEazcD4ceGavfazcq4ceGaPfar2fgXcdtfydbcotfaCazcw4ceGfaXar2fRbbcotfgXc9ifIdbamMUdbaHclfaXc9mfIdbaxMUdbaHcwfaXc9qfIdbakMUdbaHcxfamaQaEazcv4ceGavfazco4ceGaPfar2fgXcdtfydbcotfaCazcl4ceGfaXar2fRbbcotfgXc9ifIdbMUdbaHczfaxaXc9mfIdbMUdbaHcCfakaXc9qfIdbMUdbaHcKfamaQaEazce4ceGavfazcd4ceGaPfar2fgXcdtfydbcotfaCazceGfaXar2fRbbcotfgzc9ifIdbMUdbaHc3faxazc9mfIdbMUdbaHcafakazc9qfIdbMUdbkaHc8KfhHascefhsaq8Vebhzaqcdfhqazmbkka8Aa39hmbkkavcefgva39hmbkaPcefgPa39hmbkaDyd2gYTmekaYcdtaDcxffc98fhzinazydbcbyd;C:L:cjbH:bjjjbbazc98fhzaYcufgYmbkkaDcjif8Kjjjjbask;Kxmiue99due99euz99eui99eud99dud99oudnalTmbaocd4hkaqcdGhxarc99fhqarcethmawawMhPcbhsindndnawavaiascdtfgoclfydbak2cdtfgzIdwgHavaoydbak2cdtfgOIdwgA:tgCaCNazIdbgXaOIdbgQ:tgLaLNazIdlgKaOIdlgY:tg8Aa8ANMMgEavaocwfydbak2cdtfgoIdwg3aA:tg5a5NaoIdbg8EaQ:tg8Fa8FNaoIdlgaaY:tghahNMMggaEag9EEgEa3aH:tgHaHNa8EaX:tgHaHNaaaK:tgHaHNMMgHaEaH9EE:rNgHaHMgH:lJbbb9p9DTmbaH:Ohoxekcjjjj94hokdnaLahNa8Aa8FN:tgHaHNa8Aa5NaCahN:tgXaXNaCa8FNaLa5N:tgKaKNMMg3Jbbbb9BmbJbbjZhEdnaoceaoce9kEgoamaoam9iEg8Jcd9imbJbbjZa8J:Z:vhEkarcb9imbaAaDIdw:th8KaYaDIdl:th8LaQaDIdb:th8Ma8Jcba8Jcb9kEh8NdnadTmbaHJbbjZa3:rgA:vgQNg3aAa8Jcefa8Jcdf2:Y:vgANh8EaKaQNgKaANhyaXaQNgXaXaANNh8PcbhIina8Jcba8Jcb9kEcefh8RaEaI:ZNgQaCNa8KMhgaQa8ANa8LMh8SaQaLNa8MMhRcbhzindndnaPaEaz:ZNgQahNa8SMgYNgH:lJbbb9p9DTmbaH:OhOxekcjjjj94hOkaOce91goaqaoaq6Eh8UdndnaPaQa5NagMgHNga:lJbbb9p9DTmbaa:Oh8Vxekcjjjj94h8Vka8Ua8Vce91goaqaoaq6Eg8Wcefar2fcefgoar2h8XdndnaPaQa8FNaRMgQNga:lJbbb9p9DTmbaa:Oh8Yxekcjjjj94h8Ykadaeaocdtfydbcotfaba8Yce91goaqaoaq6Eg8Zfa8XfcefRbbcotfgocnfa8Ucqta8ZcCtVa8WVBdbaoc9efg8Ua8URbbcea8YceGaOcetcdGVa8VcdtclGVtV86bbaoc9ifgOaQaANaOIdbMUdbaoc9mfgOaYaANaOIdbMUdbaoc9qfgOaHaANaOIdbMUdbaoc9ufgOaAaOIdbMUdbdnaxTmbaoc9yfgOa8PaOIdbMUdbaoc9CfgOaKayNaOIdbMUdbaoc9GfgOa3a8ENaOIdbMUdbaoc9KfgOaXayNaOIdbMUdbaoc9OfgOaXa8ENaOIdbMUdbaoc2fgOaKa8ENaOIdbMUdbaoc9WfgOaXaAa3aHNaXaQNaKaYNMMgY:mNgQNaOIdbMUdbaoctfgOaKaQNaOIdbMUdbaoc94fgOa3aQNaOIdbMUdbaoc98fgoaoIdbaYaQN:tUdbka8Razcefgz9hmbka8Jcufh8JaIa8NShoaIcefhIaoTmbxdkkcbh8Vina8Jcba8Jcb9kEcefh8UaEa8V:ZNgAaCNa8KMhYaAa8ANa8LMhHaAaLNa8MMhXcbhoindndnaPaEao:ZNgAahNaHMNgQ:lJbbb9p9DTmbaQ:Ohzxekcjjjj94hzkazce91gzaqazaq6EhzdndnaPaAa5NaYMNgQ:lJbbb9p9DTmbaQ:OhOxekcjjjj94hOkazaOce91gOaqaOaq6Ecefar2fcefar2hzdndnaPaAa8FNaXMNgA:lJbbb9p9DTmbaA:OhOxekcjjjj94hOkabaOce91gOaqaOaq6Efazfcefce86bba8Uaocefgo9hmbka8Jcufh8Ja8Va8NShoa8Vcefh8VaoTmbkkascifgsal6mbkkk:Nvezu8Jjjjjbcjd9Rgb8Kjjjjbcbheabcbcjdz:xjjjbhdc:W:H:cjbhbinabRbbgicC2glabcqf8Veb87e;4:L:cjbalabcdfgv8Peb83e;W:L:cjbaiabcefRbb86b;W;n:cjbadaifce86bbalavabcxfceaetc:F:d;avGEgi8Peb83e;6:L:cjbalai8Vew87e:c:M:cjbabcQfhbaecefgecK9hmbkcbhoinc;Y:L:cjbhrcbhvindnadavfgwRbbce9hmbavcC2c;W:L:cjbfhDcbhbcehqavc;W;n:cjbfhkinabcitc:G:H:cjbfhlcbhbcbheinaeavab4ceGalabfRbbtVheabcefgbcw9hmbkdnadaecFeGgxfgmRbbmbaxcC2c;W:L:cjbfhPcbhbcehsindnaDabcq2gif8VebgbTmbaraifheaPaifhiinaialabcl4csGfRbbcltalabcw4csGfRbbcwtValabcsGfRbbV87ebaicdfhiae8VebhbaecdfheabmbkkcehbasceGhecbhsaembkamce86bbaxakRbb86b;W;n:cjbkcehbaqceGhlcbhqalmbkawcd86bbkarcCfhravcefgvcjd9hmbkaocefgoci9hmbkcbhic;W:L:cjbhvincuhlavhbinalcefhlab8Vebheabcdfhbaembkaial86b;W;p:cjbavcCfhvaicefgicjd9hmbkadcjdf8Kjjjjbk9DeeuabcFeaicdtz:xjjjbhlcbhbdnadTmbindnalaeydbcdtfgiydbcu9hmbaiabBdbabcefhbkaeclfheadcufgdmbkkabk;Bidqui998Jjjjjbc;Wb9Rgl8Kjjjjbalcxfcbc;Kbz:xjjjb8Aadcd4adfhvcehoinaogrcethoarav6mbkalcuarcdtgoarcFFFFi0Ecbyd;y:L:cjbHjjjjbbgvBdxavcFeaoz:xjjjbhwdnadTmbaicd4hDarcufhqcbhkindndnawcbaeakaD2cdtfgrydlgiaicjjjj94SEgocH4ao7c:F:b:DD2cbarydbgxaxcjjjj94SEgocH4ao7c;D;O:B8J27cbarydwgmamcjjjj94SEgrcH4ar7c:3F;N8N27aqGgvcdtfgrydbgocuSmbam::hPai::hsax::hzcehiinaihrdnaeaoaD2cdtfgiIdbaz9CmbaiIdlas9CmbaiIdwaP9BmikarcefhiawavarfaqGgvcdtfgrydbgocu9hmbkkarakBdbakhokabakcdtfaoBdbakcefgkad9hmbkkalydxcbyd;C:L:cjbH:bjjjbbalc;Wbf8Kjjjjbk9teiucbcbyd;G:L:cjbgeabcifc98GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabk9teiucbcbyd;G:L:cjbgeabcrfc94GfgbBd;G:L:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikTeeucbabcbyd;G:L:cjbge9Rcifc98GaefgbBd;G:L:cjbdnabZbcztge9nmbabae9RcFFifcz4nb8Akk6eiucbhidnadTmbdninabRbbglaeRbbgv9hmeaecefheabcefhbadcufgdmbxdkkalav9Rhikaikk;0vdbcj:Gdk;yvFFuuFFuuFFuuFFuFFFuFFFuFbbbbbbbbebbbdbbbbbbbebbbebbbdbbbbbbbbbbbeeeeeebebbeebbebbebbbeeebbbbebbbbbbbbbbbbbbbbbbbeeeeeeebebbbeeebbeebbbbbebbbbbebebbbbbbbbbbbbbbbdiorbelvlbodveribbbbbbbbbbbbbbbbbbbbbbebbbbbbbbbbbbbbbbbbbbbibbbbbbbbbbbbbbbbbbbbbobbbbbbbbbbbbbbbbbbbbbrbaebbbbbbbbbbbbbbbbbbsd8We8YbbbbbbbhiaebbbbbbQe8Ke9cebbbbbbbbbbbbbbbbLb8KebbbbbbbbbbbbbbbbbbKbbbbbbbbbbbbbbbbbbbbbYeJbilbbbbbbbbbbbbbbbbEe80e8WlbbbbbbzlAbbbbbbb5eJdnibbbbbbai8Kbbbbbbb8Ee9ce8Ylcibbbb8Yebbbbbbbb8FdOlAdbbbbbb80e8Ylbbbbbb88eTi8KiJv8Jlbbbbbbbbbbbb89e9td8Kv9qibbbbndlvaibbbbZd8Li8KvbbbbbbJdTibbbbbb9Pe81b9GvoiBvbbbbbbbbbbbb9Re9JbvoWibbbbvibbbbbbbb9VeWi9Gvbbbbbb8WvBbbbbbbb9:b9ceBvbbbbbbbbbbbbbbbbubWibbbbbbbbbbbbbbbbbb;Wd9hvSrbbbbbbWl9NvbbbbbbFbbbbbbbbbbbbbbbbbbbbbFFuuFFuuFFuuFFuFFFuFFFuFbc;y:Ldkxebbbdbbb;W:Obb`),{}).then(function(e){(t=e.instance).exports.__wasm_call_ctors()});function r(e){if(!e)throw Error(`Assertion failed`)}function i(e){return new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}function a(e,n,r,a,o,s,c,l){var u=t.exports.sbrk,d=u(l*4),f=u(r*a),p=o?u(r*s):0,m=new Uint8Array(t.exports.memory.buffer);m.set(i(n),f),o&&m.set(i(o),p);var h=e(d,f,r,a,p,s,c,l);m=new Uint8Array(t.exports.memory.buffer);var g=new Uint32Array(h);return i(g).set(m.subarray(d,d+h*4)),u(d-u(0)),g}var o={LockBorder:1,Sparse:2,ErrorAbsolute:4,Prune:8,Regularize:16,Permissive:32,RegularizeLight:64,PreserveFolds:128,ErrorClamped:256,_InternalDebug:1<<30},s={Shell:1,Solve:2,Thicken:0,_InternalDebug:1<<30};return{ready:n,supported:!0,compactMesh:function(e){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0);var n=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),a=function(e,n,r){var a=t.exports.sbrk,o=a(n.length*4),s=a(r*4),c=new Uint8Array(t.exports.memory.buffer),l=i(n);c.set(l,o);var u=e(s,o,n.length,r);c=new Uint8Array(t.exports.memory.buffer);var d=new Uint32Array(r);new Uint8Array(d.buffer).set(c.subarray(s,s+r*4)),a(o-a(0));for(var f=0;f<n.length;++f)n[f]=d[n[f]];return[d,u]}(t.exports.meshopt_optimizeVertexFetchRemap,n,function(e){for(var t=0,n=0;n<e.length;++n){var r=e[n];t=t<r?r:t}return t}(e)+1);if(e!==n)for(var o=0;o<n.length;++o)e[o]=n[o];return a},generatePositionRemap:function(e,n){return r(e instanceof Float32Array),r(e.length%n==0),r(n>=3),function(e,n,r,a){var o=t.exports.sbrk,s=o(r*4),c=o(r*a*4),l=new Uint8Array(t.exports.memory.buffer);l.set(i(n),c),e(s,c,r,a*4),l=new Uint8Array(t.exports.memory.buffer);var u=new Uint32Array(r);return new Uint8Array(u.buffer).set(l.subarray(s,s+r*4)),o(s-o(0)),u}(t.exports.meshopt_generatePositionRemap,e,e.length/n,n)},simplify:function(e,n,a,s,c,l){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(s>=0&&s<=e.length),r(s%3==0),r(c>=0);for(var u=0,d=0;d<(l?l.length:0);++d)r(l[d]in o),u|=o[l[d]];var f=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),p=function(e,n,r,a,o,s,c,l,u){var d=t.exports.sbrk,f=d(4),p=d(r*4),m=d(o*s),h=d(r*4),g=new Uint8Array(t.exports.memory.buffer);g.set(i(a),m),g.set(i(n),h);var _=e(p,h,r,m,o,s,c,l,u,f);g=new Uint8Array(t.exports.memory.buffer);var v=new Uint32Array(_);i(v).set(g.subarray(p,p+_*4));var y=new Float32Array(1);return i(y).set(g.subarray(f,f+4)),d(f-d(0)),[v,y[0]]}(t.exports.meshopt_simplify,f,e.length,n,n.length/a,a*4,s,c,u);return p[0]=e instanceof Uint32Array?p[0]:new e.constructor(p[0]),p},simplifyWithAttributes:function(e,n,a,s,c,l,u,d,f,p){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(s instanceof Float32Array),r(s.length==c*(n.length/a)),r(c>=0),r(u==null||u instanceof Uint8Array),r(u==null||u.length==n.length/a),r(d>=0&&d<=e.length),r(d%3==0),r(f>=0),r(Array.isArray(l)),r(c>=l.length),r(l.length<=32);for(var m=0;m<l.length;++m)r(l[m]>=0);for(var h=0,m=0;m<(p?p.length:0);++m)r(p[m]in o),h|=o[p[m]];var g=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),_=function(e,n,r,a,o,s,c,l,u,d,f,p,m){var h=t.exports.sbrk,g=h(4),_=h(r*4),v=h(o*s),y=h(o*l),b=h(u.length*4),x=h(r*4),S=d?h(o):0,C=new Uint8Array(t.exports.memory.buffer);C.set(i(a),v),C.set(i(c),y),C.set(i(u),b),C.set(i(n),x),d&&C.set(i(d),S);var w=e(_,x,r,v,o,s,y,l,b,u.length,S,f,p,m,g);C=new Uint8Array(t.exports.memory.buffer);var T=new Uint32Array(w);i(T).set(C.subarray(_,_+w*4));var E=new Float32Array(1);return i(E).set(C.subarray(g,g+4)),h(g-h(0)),[T,E[0]]}(t.exports.meshopt_simplifyWithAttributes,g,e.length,n,n.length/a,a*4,s,c*4,new Float32Array(l),u,d,f,h);return _[0]=e instanceof Uint32Array?_[0]:new e.constructor(_[0]),_},simplifyWithUpdate:function(e,n,a,s,c,l,u,d,f,p){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(s instanceof Float32Array),r(s.length==c*(n.length/a)),r(c>=0),r(u==null||u instanceof Uint8Array),r(u==null||u.length==n.length/a),r(d>=0&&d<=e.length),r(d%3==0),r(f>=0),r(Array.isArray(l)),r(c>=l.length),r(l.length<=32);for(var m=0;m<l.length;++m)r(l[m]>=0);for(var h=0,m=0;m<(p?p.length:0);++m)r(p[m]in o),h|=o[p[m]];var g=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),_=function(e,n,r,a,o,s,c,l,u,d,f,p,m){var h=t.exports.sbrk,g=h(4),_=h(o*s),v=h(o*l),y=h(u.length*4),b=h(r*4),x=d?h(o):0,S=new Uint8Array(t.exports.memory.buffer);S.set(i(a),_),S.set(i(c),v),S.set(i(u),y),S.set(i(n),b),d&&S.set(i(d),x);var C=e(b,r,_,o,s,v,l,y,u.length,x,f,p,m,g);S=new Uint8Array(t.exports.memory.buffer),i(n).set(S.subarray(b,b+C*4)),i(a).set(S.subarray(_,_+o*s)),i(c).set(S.subarray(v,v+o*l));var w=new Float32Array(1);return i(w).set(S.subarray(g,g+4)),h(g-h(0)),[C,w[0]]}(t.exports.meshopt_simplifyWithUpdate,g,e.length,n,n.length/a,a*4,s,c*4,new Float32Array(l),u,d,f,h);if(e!==g)for(var m=0;m<_[0];++m)e[m]=g[m];return _},getScale:function(e,n){return r(e instanceof Float32Array),r(e.length%n==0),r(n>=3),function(e,n,r,a){var o=t.exports.sbrk,s=o(r*a);new Uint8Array(t.exports.memory.buffer).set(i(n),s);var c=e(s,r,a);return o(s-o(0)),c}(t.exports.meshopt_simplifyScale,e,e.length/n,n*4)},simplifyPoints:function(e,n,i,o,s,c){return r(e instanceof Float32Array),r(e.length%n==0),r(n>=3),r(i>=0&&i<=e.length/n),o?(r(o instanceof Float32Array),r(o.length%s==0),r(s>=3),r(e.length/n==o.length/s),a(t.exports.meshopt_simplifyPoints,e,e.length/n,n*4,o,s*4,c||0,i)):a(t.exports.meshopt_simplifyPoints,e,e.length/n,n*4,void 0,0,0,i)},simplifySloppy:function(e,n,a,o,s,c){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(o==null||o instanceof Uint8Array),r(o==null||o.length==n.length/a),r(s>=0&&s<=e.length),r(s%3==0),r(c>=0);var l=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),u=function(e,n,r,a,o,s,c,l,u){var d=t.exports.sbrk,f=d(4),p=d(r*4),m=d(o*s),h=d(r*4),g=c?d(o):0,_=new Uint8Array(t.exports.memory.buffer);_.set(i(a),m),_.set(i(n),h),c&&_.set(i(c),g);var v=e(p,h,r,m,o,s,g,l,u,f);_=new Uint8Array(t.exports.memory.buffer);var y=new Uint32Array(v);i(y).set(_.subarray(p,p+v*4));var b=new Float32Array(1);return i(b).set(_.subarray(f,f+4)),d(f-d(0)),[y,b[0]]}(t.exports.meshopt_simplifySloppy,l,e.length,n,n.length/a,a*4,o,s,c);return u[0]=e instanceof Uint32Array?u[0]:new e.constructor(u[0]),u},simplifyPrune:function(e,n,a,o){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(o>=0);var s=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e),c=function(e,n,r,a,o,s,c){var l=t.exports.sbrk,u=l(r*4),d=l(o*s),f=l(r*4),p=new Uint8Array(t.exports.memory.buffer);p.set(i(a),d),p.set(i(n),f);var m=e(u,f,r,d,o,s,c);p=new Uint8Array(t.exports.memory.buffer);var h=new Uint32Array(m);return i(h).set(p.subarray(u,u+m*4)),l(u-l(0)),h}(t.exports.meshopt_simplifyPrune,s,e.length,n,n.length/a,a*4,o);return c=e instanceof Uint32Array?c:new e.constructor(c)},remesh:function(e,n,a,o,c){r(e instanceof Uint32Array||e instanceof Int32Array||e instanceof Uint16Array||e instanceof Int16Array),r(e.length%3==0),r(n instanceof Float32Array),r(n.length%a==0),r(a>=3),r(o>=4&&o<=256);for(var l=0,u=0;u<(c?c.length:0);++u)r(c[u]in s),l|=s[c[u]];var d=e.BYTES_PER_ELEMENT==4?e:new Uint32Array(e);return function(e,n,a,o,s,c){var l=t.exports.sbrk,u=l(a.byteLength),d=l(n.byteLength),f=new Uint8Array(t.exports.memory.buffer);f.set(i(a),u),f.set(i(n),d);var p=a.byteLength/o,m=e(0,0,d,n.length,u,p,o,s,c),h=l(m*9*4),g=e(h,m,d,n.length,u,p,o,s,c);r(g<=m),f=new Uint8Array(t.exports.memory.buffer);var _=new Float32Array(g*9);return i(_).set(f.subarray(h,h+_.byteLength)),l(u-l(0)),_}(t.exports.meshopt_remesh,d,n,a*4,o,l)}}})();function cx(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ys;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=lx(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=lx(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function lx(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?ue:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new ns(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function ux(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function dx(e){let t=new Map,n=new Map,r=e.clone();return fx(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function fx(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)fx(e.children[r],t.children[r],n)}var px=class extends pp{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new yx(e)}),this.register(function(e){return new bx(e)}),this.register(function(e){return new xx(e)}),this.register(function(e){return new r5(e)}),this.register(function(e){return new i5(e)}),this.register(function(e){return new a5(e)}),this.register(function(e){return new Cx(e)}),this.register(function(e){return new wx(e)}),this.register(function(e){return new Tx(e)}),this.register(function(e){return new Ex(e)}),this.register(function(e){return new vx(e)}),this.register(function(e){return new e5(e)}),this.register(function(e){return new Sx(e)}),this.register(function(e){return new n5(e)}),this.register(function(e){return new t5(e)}),this.register(function(e){return new gx(e)}),this.register(function(e){return new o5(e,K.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new o5(e,K.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new s5(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=mm.extractUrlBase(e);a=mm.resolveURL(t,this.path)}else a=mm.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new gp(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===c5){try{a[K.KHR_BINARY_GLTF]=new d5(e)}catch(e){r&&r(e);return}i=JSON.parse(a[K.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new c7(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case K.KHR_MATERIALS_UNLIT:a[t]=new _x;break;case K.KHR_DRACO_MESH_COMPRESSION:a[t]=new f5(i,this.dracoLoader);break;case K.KHR_TEXTURE_TRANSFORM:a[t]=new p5;break;case K.KHR_MESH_QUANTIZATION:a[t]=new m5;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function mx(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function hx(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var K={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},gx=class{constructor(e){this.parser=e,this.name=K.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new U(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],_n);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new pm(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new um(s),o.distance=c;break;case`spot`:o=new cm(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),n7(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},_x=class{constructor(){this.name=K.KHR_MATERIALS_UNLIT}getMaterialType(){return wc}extendParams(e,t,n){let r=[];e.color=new U(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],_n),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,gn))}return Promise.all(r)}},vx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},yx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new z(e,e)}return Promise.all(r)}},bx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},xx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_DISPERSION}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},Sx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},Cx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_SHEEN}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new U(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],_n)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,gn)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},wx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},Tx=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_VOLUME}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new U().setRGB(i[0],i[1],i[2],_n),Promise.all(r)}},Ex=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_IOR}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},e5=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_SPECULAR}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new U().setRGB(i[0],i[1],i[2],_n),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,gn)),Promise.all(r)}},t5=class{constructor(e){this.parser=e,this.name=K.EXT_MATERIALS_BUMP}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},n5=class{constructor(e){this.parser=e,this.name=K.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return hx(this.parser,e,this.name)===null?null:lf}extendMaterialParams(e,t){let n=hx(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},r5=class{constructor(e){this.parser=e,this.name=K.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},i5=class{constructor(e){this.parser=e,this.name=K.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},a5=class{constructor(e){this.parser=e,this.name=K.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},o5=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},s5=class{constructor(e){this.name=K.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==v5.TRIANGLES&&e.mode!==v5.TRIANGLE_STRIP&&e.mode!==v5.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new H,n=new B,a=new gr,s=new B(1,1,1),c=new pu(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new au(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new ys,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new au(t.array,t.itemSize,t.normalized))}fa.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},c5=`glTF`,l5=12,u5={JSON:0x4e4f534a,BIN:5130562},d5=class{constructor(e){this.name=K.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,l5),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==c5)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-l5,i=new DataView(e,l5),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===u5.JSON){let r=new Uint8Array(e,l5+a,t);this.content=n.decode(r)}else if(r===u5.BIN){let n=l5+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},f5=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=K.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=C5[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=C5[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=y5[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,_n,n)})})}},p5=class{constructor(){this.name=K.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},m5=class{constructor(){this.name=K.KHR_MESH_QUANTIZATION}},h5=class extends _f{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},g5=new gr,_5=class extends h5{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return g5.fromArray(i).normalize().toArray(i),i}},v5={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},y5={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},b5={9728:j,9729:te,9984:M,9985:ne,9986:ee,9987:re},x5={33071:k,33648:A,10497:O},S5={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},C5={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},w5={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},T5={CUBICSPLINE:void 0,LINEAR:cn,STEP:sn},E5={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function e7(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new cf({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function t7(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function n7(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function r7(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function i7(e){let t,n=e.extensions&&e.extensions[K.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+a7(n.attributes):e.indices+`:`+a7(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+a7(e.targets[n]);return t}function a7(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function o7(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var s7=new H,c7=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new mx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new yp(this.options.manager):new gm(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new gp(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return t7(i,a,r),n7(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[K.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(mm.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=S5[r.type],t=y5[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new ns(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=S5[r.type],o=y5[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new bs(f,u/s),t.cache.add(n,c)),p=new Cs(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new ns(f,a,d);if(r.sparse!==void 0){let t=S5.SCALAR,n=y5[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new ns(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=b5[n.magFilter]||1006,t.minFilter=b5[n.minFilter]||1008,t.wrapS=x5[n.wrapS]||1e3,t.wrapT=x5[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new ai(e);t.needsUpdate=!0,n(t)}),t.load(mm.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),n7(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[K.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[K.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[K.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new sd,nc.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new bu,nc.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return cf}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[K.KHR_MATERIALS_UNLIT]){let e=r[K.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new U(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],_n),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,gn)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||E5.OPAQUE;if(l===E5.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===E5.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==wc&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new z(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==wc&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==wc){let e=i.emissiveFactor;o.emissive=new U().setRGB(e[0],e[1],e[2],_n)}return i.emissiveTexture!==void 0&&a!==wc&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,gn)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),n7(n,i),t.associations.set(n,{materials:e}),i.extensions&&t7(r,n,i),n})}createUniqueName(e){let t=rh.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[K.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return l7(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=i7(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[K.KHR_DRACO_MESH_COMPRESSION]?i(o):l7(new ys,o,t),o.mode===v5.TRIANGLE_STRIP?e=e.then(e=>ux(e,1)):o.mode===v5.TRIANGLE_FAN&&(e=e.then(e=>ux(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?e7(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===v5.TRIANGLES||u.mode===v5.TRIANGLE_STRIP||u.mode===v5.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new El(l,f):new hl(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===v5.LINES)d=new ad(l,f);else if(u.mode===v5.LINE_STRIP)d=new td(l,f);else if(u.mode===v5.LINE_LOOP)d=new od(l,f);else if(u.mode===v5.POINTS)d=new fd(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&r7(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),n7(d,i),u.extensions&&t7(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&t7(r,c[0],i),c[0];let l=new pa;i.extensions&&t7(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new om(hr.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new dm(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),n7(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new H;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new iu(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new cp(i,void 0,l);return n7(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,s7)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new B().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new eu:t.length>1?new pa:t.length===1?t[0]:new fa)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),n7(o,i),i.extensions&&t7(n,o,i),i.matrix!==void 0){let e=new H;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new pa;n.name&&(i.name=r.createUniqueName(n.name)),n7(i,n),n.extensions&&t7(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(dx(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof nc||e instanceof ai)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(w5[i.path]===w5.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),w5[i.path]){case w5.weights:c=rp;break;case w5.rotation:c=ap;break;case w5.translation:case w5.scale:c=sp;break;default:c=n.itemSize===1?rp:sp}let u=r.interpolation===void 0?cn:T5[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+w5[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=o7(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof ap?_5:h5)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function l7(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=C5[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return Sr.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Sr.workingColorSpace}" not supported.`),n7(e,t),function(e,t,n){let r=t.attributes,i=new lo;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new B(t[0],t[1],t[2]),new B(a[0],a[1],a[2])),e.normalized){let t=o7(y5[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new B,t=new B;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=o7(y5[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new ls;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var u7=class{constructor(e,t=new px){this.urls=new Map(Object.entries(e).map(([e,t])=>[e.split(`/`).pop().split(`.`)[0],t])),this.loader=t,this.loaded=new Map,this.pending=new Map}get(e){return this.loaded.get(e)}async importSkin(e){let t=await e.arrayBuffer(),n=new DataView(t);if(t.byteLength<20||n.getUint32(8,!0)!==t.byteLength||n.getUint32(16,!0)!==0x4e4f534a||n.getUint32(0,!0)!==0x46546c67||n.getUint32(4,!0)!==2)throw Error(`请使用 GLB 2.0 文件`);let r=JSON.parse(new TextDecoder().decode(new Uint8Array(t,20,n.getUint32(12,!0))));if([...r.images??[],...r.buffers??[]].some(e=>e.uri&&!e.uri.startsWith(`data:`)))throw Error(`请将资源内嵌到 GLB 文件`);let i=_6(await this.loader.parseAsync(t,``),e.name);if(!i.material.isMeshStandardMaterial)throw Error(`需要标准 PBR 材质`);let a=`local-`+this.loaded.size;return this.loaded.set(a,{id:a,geometry:()=>i.geometry,material:i.material}),a}async load(e){if(this.loaded.has(e))return this.get(e);if(!this.urls.has(e))throw Error(`未知皮肤 `+e);if(!this.pending.has(e)){let t=Promise.all([this.loader.loadAsync(this.urls.get(e)),sx.ready]).then(([t])=>{let n=function(e,t){let n=_6(e,t),r=new Map(e.animations.map(e=>[e.name,e]));if(r.size!==e.animations.length)throw Error(t+` · 动作重名`);for(let e of r.values()){let n=new Set(e.tracks.map(e=>e.name)),r=[`pelvis.position`,...m6.map(e=>e+`.quaternion`)];u6.has(e.name)&&r.push(`weaponSocket.position`,`weaponSocket.quaternion`);for(let i of r)if(!n.has(i))throw Error(t+` · `+e.name+` 缺少 `+i);if(n.size!==e.tracks.length)throw Error(t+` · 动作轨道重复 `+e.name)}let i=o6.indexOf(t),a=i<0?d6:i===0?[`Claw`,`Grab`,`Bite`]:[c6[ui[i].attack]];i>=0&&a.push(...Object.keys(Sm),...ui[i].variants.map(e=>e.clip)),i===1&&a.push(`Run`);for(let e of i<0?a:[`Idle`,`Walk`,...a])if(!r.has(e))throw Error(t+` · 缺少动作 `+e);if(!e.scene.getObjectByName(`weaponSocket`))throw Error(t+` · 缺少武器挂点`);return{id:t,gltf:e,clips:r,skeleton:n.skeleton,geometry:function(e){let t;return n=>{if(!n||!sx.supported)return e;if(!t){let[n]=sx.simplify(new Uint32Array(e.index.array),e.attributes.position.array,3,3*Math.floor(e.index.count*.38/3),.012,[`Prune`]);t=new ys;for(let[n,r]of Object.entries(e.attributes))t.setAttribute(n,r);t.setIndex(new ns(n,1))}return t}}(n.geometry),material:n.material}}(t,e);return this.loaded.set(e,n),n}).finally(()=>this.pending.delete(e));this.pending.set(e,t)}return this.pending.get(e)}},d7={steel:[1,.27,.8],chrome:[1,.16,.96],brass:[1,.29,.7],enamel:[2,.19,.4],glass:[3,.12,.35],rubber:[4,.82,0],shell:[5,.47,0],canvas:[5,.79,0],knit:[6,.91,0],leather:[7,.46,.03],skin:[8,.58,0],dead:[9,.51,0],stained:[10,.64,0],wood:[11,.51,0],masonry:[12,.86,0],brick:[13,.78,0],plastic:[14,.27,0],paint:[15,.49,.13]},f7=new Map;function q(e,t){let n=e+`:`+t;if(!f7.has(n)){let r=new uf({color:t});r.userData.surface=d7[e],f7.set(n,r)}return f7.get(n)}var p7=function(){let e=new Float32Array(262144),t=new Uint8Array(1048576),n=171,r=()=>((n=Math.imul(1664525,n)+0x3c6ef35f)>>>0)/4294967296;for(let t=64;t>=1;t/=2){let n=512/t,i=Float32Array.from({length:n*n},r),a=t**.29;for(let r=0;r<512;r++){let o=r/t,s=Math.floor(o),c=(s+1)%n,l=o-s;l=l*l*(3-2*l);for(let o=0;o<512;o++){let u=o/t,d=Math.floor(u),f=(d+1)%n,p=u-d;p=p*p*(3-2*p);let m=i[s*n+d]*(1-p)+i[s*n+f]*p,h=i[c*n+d]*(1-p)+i[c*n+f]*p;e[r*512+o]+=(m*(1-l)+h*l-.5)*a}}}let i=e=>Math.min(255,Math.max(0,Math.round(128+e)));for(let n=0;n<512;n++)for(let a=0;a<512;a++){let o=n*512+a;t[4*o]=i(e[o]*32),t[4*o+1]=i((e[o]-e[n*512+(a+1)%512])*103),t[4*o+2]=i((e[o]-e[(n+1)%512*512+a])*103),t[4*o+3]=r()*256}let a=new tu(t,512,512);return a.wrapS=a.wrapT=O,a.magFilter=te,a.minFilter=re,a.generateMipmaps=!0,a.needsUpdate=!0,a}(),m7=[[16.7,1.55,3.9,.94],[23,.65,4.7,-1.02],[23.1,9.2,3.45,-.83],[25.1,21.2,5.4,1.04],[33.4,15.3,4.6,.92],[39,21.6,4.1,-.68],[44.55,15.46,5.26,-1.62],[58.78,23.88,5.5,1.09],[61,14,4.5,-.41],[69,6,5,1],[61,-2,4,-.72],[70,-10,4,-.97],[66,-19,5,1],[29,29,4,-.56],[53.54,21.98,2.47,1.11],[58.41,21.86,2.27,.88],[55.8,29.4,4,.84]].map(e=>new oi(...e)),h7=m7.length,g7=`
attribute vec3 surface;
varying vec3 finish,localPos,worldPos;
varying vec3 lightTint, lightAxis;
uniform vec4 lamps[${h7}];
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
    for(int i=0;i<${h7};i++){
      vec4 l=lamps[i];
      vec3 delta=vec3(l.x,i==14||i==15?.8:4.8,l.y)-p;
      float amp=max(0.,1.-dot(delta.xz,delta.xz)/(l.z*l.z*1.55));
      amp*=amp*abs(l.w);
      lightTint+=mix(vec3(1.,.89,.77),vec3(1.,.50,.155),step(0.,l.w))*amp;
      lightAxis+=delta*amp;
    }
  }
}
`,_7=`
varying vec3 finish,localPos,worldPos;
varying vec3 lightTint,lightAxis;
uniform sampler2D gritMap;
vec2 planar(vec3 p){
  return vec2(p.x+.67*p.z,p.y+.71*p.z-.23*p.x);
}
`,v7=`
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
`,y7=new uf({vertexColors:!0,shininess:26,specular:1513504});y7.onBeforeCompile=e=>{e.uniforms.lamps={value:m7},e.uniforms.gritMap={value:p7},e.vertexShader=g7+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
getLighting(position);`),e.fragmentShader=_7+e.fragmentShader.replace(`#include <opaque_fragment>`,v7+`
#include <opaque_fragment>`)};var b7=new B;function x7(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;b7.copy(t),b7[r]=0,b7.normalize();let l=.5*o/(o+s),u=1-b7.angleTo(e)/c;return Math.sign(b7[n])===1?u*l:s/(o+s)+l+l*(1-u)}var S7=class e extends yd{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new B,c=new B,l=new B(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new B,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=x7(m,c,`z`,`y`,i,n),f[a+1]=1-x7(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-x7(m,c,`z`,`y`,i,n),f[a+1]=1-x7(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-x7(m,c,`x`,`z`,i,e),f[a+1]=x7(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-x7(m,c,`x`,`z`,i,e),f[a+1]=1-x7(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-x7(m,c,`x`,`y`,i,e),f[a+1]=1-x7(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=x7(m,c,`x`,`y`,i,e),f[a+1]=1-x7(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},C7=new Map,w7=new Map,J=Math.PI;function T7(e,t=0,n=0,r=0){let i=new pa;return i.position.set(t,n,r),e.add(i),i}function E7(e){return new wc({color:e})}function e9(e,t,n,r=0,i=0,a=0){let o=new hl(t,n.isMaterial?n:(C7.has(n)||C7.set(n,new uf({color:n,shininess:18,specular:1184538})),C7.get(n)));return o.position.set(r,i,a),e.add(o),o}function t9(e,t){return w7.has(e)||w7.set(e,t()),w7.get(e)}function n9(e,t,n,r){return e.scale.set(t,n,r),e}function Y(e,t,n,r,i,a,o,s,c=0){return c?e9(e,t9([a,o,s,c].join(),()=>new S7(a,o,s,1,c)),t,n,r,i):n9(e9(e,t9(`box`,()=>new yd),t,n,r,i),a,o,s)}function r9(e,t,n,r,i,a,o,s){return n9(e9(e,t9(`oval`,()=>new Cd(1,10,7)),t,n,r,i),a,o,s)}function X(e,t,n,r,i,a,o,s=a){return n9(e9(e,t9(`c`+s/a,()=>new xd(s/a,1,1,10)),t,n,r,i),a,o,a)}var i9=new B(0,1,0);function Z(e,t,n,r,i,a=i){let o=new B().fromArray(r).sub(new B().fromArray(n)),s=o.clone().multiplyScalar(.5).add(new B().fromArray(n)),c=X(e,t,s.x,s.y,s.z,i,o.length(),a);return c.quaternion.setFromUnitVectors(i9,o.normalize()),c}function a9(e,t,n,r,i,a,o,s=0){let c=n9(e9(e,t9(`plane`,()=>new Sd),t,n,r,i),a,o,1);return c.rotation.y=s,c}function o9(e,t,n){let r=document.createElement(`canvas`);r.width=e,r.height=t,n(r.getContext(`2d`),e,t);let i=new hd(r);return i.colorSpace=gn,i}function s9(e,t,n,r,i,a,o,s=`#1a1d28`,c=`#eee5d5`,l=`"Microsoft YaHei", "PingFang SC", sans-serif`){return a9(e,new wc({map:o9(Math.round(128*i/a),128,(e,t,n)=>{e.fillStyle=s,e.fillRect(0,0,t,n),e.fillStyle=c,e.textAlign=`center`,e.textBaseline=`middle`,e.font=`bold `+Math.min(87,Math.floor(t*.94/o.length))+`px `+l,e.fillText(o,t/2,n*.53,t*.94)})}),t,n,r,i,a)}function c9(e){return o9(128,128,t=>{let n=t.createRadialGradient(64,64,0,64,64,64);for(let[t,r]of e)n.addColorStop(t,`rgba(255,255,255,`+r+`)`);t.fillStyle=n,t.fillRect(0,0,128,128)})}var l9=c9([[0,1],[.08,.72],[.28,.34],[.53,.125],[.84,.02],[1,0]]),u9=c9([[0,1],[.28,.75],[.63,.31],[1,0]]);function d9(e,t,n,r,i,a,o,s,c=l9){let l=new _c(new rc({map:c,color:o,blending:2,depthWrite:!1,opacity:s}));return l.position.set(t,n,r),l.scale.set(i,a,1),e.add(l),l}function f9(e,t,n,r,i,a,o,s,c=1){let l=a9(e,new wc({map:t,color:n,transparent:!0,depthWrite:!1,opacity:c}),r,i,a,o,s);return l.rotation.x=-J/2,l}var p9=new wc({vertexColors:!0});function m9(e,t=!1){e.updateWorldMatrix(!0,!0);let n=e.matrixWorld.clone().invert(),r=new Map,i=[];e.traverse(e=>{if(!e.isMesh||e.material.transparent||e.material.map||e.material.isShaderMaterial)return;let a=e.material.isMeshBasicMaterial?p9:y7,o=e.geometry.clone();o.index||o.setIndex(Array.from({length:o.attributes.position.count},(e,t)=>t)),o.applyMatrix4(new H().multiplyMatrices(n,e.matrixWorld));let s=o.attributes.position.count,c=new Float32Array(s*3);for(let t=0;t<s;t++)e.material.color.toArray(c,t*3);if(a===y7){let n=function(e,t){return e.userData.surface||(t?d7.paint:d7.canvas)}(e.material,t),r=new Float32Array(s*3);for(let e=0;e<s;e++)r.set(n,e*3);o.setAttribute(`surface`,new ns(r,3))}o.setAttribute(`color`,new ns(c,3));let l=e.matrixWorld.elements,u=t?[a.id,Math.floor(l[12]/7),Math.floor(l[14]/7)].join():a.id;r.has(u)||r.set(u,{key:a,geometries:[]}),r.get(u).geometries.push(o),i.push(e)});for(let e of i)e.removeFromParent();for(let{key:t,geometries:n}of r.values())e9(e,cx(n),t);return e}function h9(e,t,n,{sides:r=16,power:i=1,fold:a=0,phase:o=0}={}){let s=[],c=[],l=[],u=e=>Math.sign(e)*Math.abs(e)**i;for(let e=0;e<n.length;e++){let[t,i,d,f=0,p=0]=n[e];for(let m=0;m<r;m++){let h=2*J*m/r,g=o+e*1.83,_=a*(.53*Math.sin(5*h+g)+.39*Math.cos(3*h-g*.7)+.4*Math.sin(8*h+o)),v=a*Math.sin(h*2+g*.21)*Math.min(i,d)*1.25;if(s.push(p+u(Math.sin(h))*i*(1+_),t+v,f+u(Math.cos(h))*d*(1+_)),c.push(m/r,e/n.length),e){let t=(e-1)*r+m,n=(e-1)*r+(m+1)%r;l.push(t,n,t+r,n,n+r,t+r)}}}let d=(n.length-1)*r;for(let e=1;e<r-1;e++)l.push(0,e+1,e,d,d+e,d+e+1);let f=new ys;return f.setAttribute(`position`,new as(s,3)),f.setAttribute(`uv`,new as(c,2)),f.setIndex(l),f.computeVertexNormals(),e9(e,f,t)}function g9(e,t,n,r,i,a,o,s=24){return e9(e,t9(`ring`+a+`:`+o+`:`+s,()=>new wd(a,o,5,s)),t,n,r,i)}var _9=q(`enamel`,0xed5516),v9=q(`plastic`,0xffad26),y9=q(`rubber`,1579292),b9=q(`plastic`,3355704),x9=q(`steel`,6381930),S9=q(`chrome`,0xc8c7bc),C9=n3.end-n3.start,w9=J*n3.radius,T9=new H;function E9(e,t){if(e.userData.phase!==t){e.userData.phase=t;for(let n=0;n<e.count;n++){let r=(n+t)/e.count*2*(C9+w9),i=r>=C9+w9,a=i?r-C9-w9:r,o=Math.max(0,a-C9)/n3.radius+(i?J:0),s=(i?n3.end:n3.start)+(i?-1:1)*Math.min(a,C9)+Math.sin(o)*n3.radius;T9.makeRotationX(o),T9.setPosition(n%2?.004:-.004,n3.y+Math.cos(o)*n3.radius,s),e.setMatrixAt(n,T9)}e.instanceMatrix.needsUpdate=!0}}var eS=q(`steel`,4343376),tS=q(`steel`,2303282),nS=q(`chrome`,9999767),rS=q(`rubber`,2170657),iS=q(`wood`,9324331),aS=q(`brass`,0xcd9853),oS=new Map;function sS(e,t){if(!oS.has(t)){let n=T7(e),r=T7(n);r.removeFromParent(),t===`Chainsaw`?function(e){{Y(e,b9,0,-.052,.214,.242,.152,.307,.034),Y(e,_9,0,.027,.205,.244,.162,.246,.041),Y(e,_9,0,.084,.153,.195,.087,.154,.026),Y(e,y9,0,.122,.143,.113,.015,.081,.006);for(let t=-2;t<=2;t++)Y(e,b9,t*.021,.131,.143,.011,.006,.078);for(let t of[-1,1]){let n=T7(e,.12*t,-.02,.203);n.rotation.z=-t*J/2,X(n,_9,0,.009,0,.096,.029),X(n,y9,0,.026,0,.073,.009);for(let e=0;e<12;e++){let t=e*J/6;Y(n,b9,Math.sin(t)*.052,.031,Math.cos(t)*.052,.01,.008,.044).rotation.y=t}X(n,x9,0,.032,0,.033,.012),X(n,S9,0,.041,0,.011,.008);for(let r=0;r<3;r++)X(n,S9,.076*t,.018,.088-r*.077,.005,.011),Y(e,y9,t*.088,.109,.249+.013*r,.039,.004,.007)}X(e,y9,-.072,.112,.248,.026,.022),Y(e,v9,-.072,.124,.248,.039,.005,.007);let[[t,n,r],[i,a,o]]=r3;Z(e,y9,[t,n,r-.088],[t,n,r+.095],.023),Z(e,b9,[0,0,-.088],[0,-.105,-.062],.019),Y(e,_9,0,-.109,.016,.068,.036,.187,.011),Y(e,v9,0,-.032,.024,.017,.036,.029,.006),Z(e,y9,[-.14,a,o],[i+.047,a,o],.019);for(let t of[-1,1])Z(e,y9,[.145*t,a,o],[.168*t,.111,.227],.019),Z(e,y9,[.168*t,.111,.227],[.153*t,-.105,.266],.018),Z(e,b9,[t*.105,.022,.302],[.102*t,.164,.35],.013);Y(e,b9,0,.143,.352,.267,.081,.021,.009).rotation.x=.19,Y(e,v9,0,.176,.35,.165,.011,.024)}let{start:t,end:n,y:r,radius:i}=n3;for(let[a,o,s]of[[y9,.021,i],[S9,.023,i-.012]])Y(e,a,0,r,(t+n)/2,o,s*2,C9),X(e,a,0,r,n,s,o).rotation.z=J/2;for(let t of[-1,1]){Y(e,x9,.012*t,r+.036,.736,.002,.004,.636);for(let n=0;n<3;n++)Y(e,_9,.013*t,r-.004,.542+.031*n,.003,.062,.019).rotation.x=-.42,Z(e,x9,[0,r,.397+.043*n],[t*.017,r,.397+.043*n],.009);Z(e,x9,[0,r,n],[t*.015,r,n],.014)}m9(e);let a=new pu(new yd(.026,.017,.017),x9,54);a.name=`chain`,E9(a,0),e.add(a)}(n):f4[t].melee?function(e,t){if(h9(e,t?q(`wood`,0xd19b62):iS,[[-.137,.034,.033],[-.119,.035,.034],[-.097,.022,.023],[.19,.024,.025],[.45,.031,.034],[.63,t?.048:.029,.044],[.883,t?.047:.028,.043],[.91,.037,.034]]),t)for(let t of[.51,.54,.78])X(e,iS,0,t,0,t>.7?.049:.04,.013);else h9(e,q(`enamel`,0x9e271a),[[-.18,.004,.008],[-.058,.035,.074],[.036,.053,.069],[.12,.031,.093],[.181,.012,.127]],{power:.22}).rotation.x=J/2,e.children.at(-1).position.y=.811,Z(e,nS,[0,.684,.181],[0,.942,.181],.013);for(let t=0;t<12;t++)X(e,rS,0,-.088+t*.021,0,.027,.019)}(n,t===`Bat`):f4[t].grip===`pistol`?function(e,t,n){let r=f4[t].feed===`cylinder`,i=f4[t].tip[2];if(Y(e,r?iS:rS,0,-.051,-.007,.052,.154,.071,.013).rotation.x=.24,Y(e,tS,0,.029,.042,.067,.065,.177,.011),g9(e,tS,0,-.012,.066,.039,.007,14).rotation.y=J/2,Z(e,eS,[0,.052,.072],[0,.052,i],.024),r){Z(n,nS,[0,.044,-.007],[0,.044,.096],.056);for(let e=0;e<6;e++){let t=e*J/3;Z(n,eS,[Math.cos(t)*.048,.044+Math.sin(t)*.048,.003],[Math.cos(t)*.048,.044+Math.sin(t)*.048,.076],.014)}Y(e,eS,0,.083,.151,.031,.018,.27),Z(e,eS,[0,.026,.074],[0,.026,.235],.013),Z(e,tS,[0,.061,-.034],[0,.095,-.074],.011)}else{Y(n,eS,0,-.082,-.012,.036,.134,.053,.005).rotation.x=.24,Y(n,tS,0,-.141,-.027,.057,.014,.069,.004),Y(e,eS,0,.055,.066,.062,.058,.259,.009);for(let t=0;t<6;t++)Y(e,tS,0,.056,t*.009-.053,.064,.046,.005)}Y(e,tS,0,.092,i-.018,.01,.029,.019),T7(e,...f4[t].tip).name=`muzzle`,g9(e,nS,0,.052,i,.018,.005,12)}(n,t,r):function(e,t,n){let r=t===`Shotgun`,i=t===`SMG`,a=t===`Carbine`,o=t===`LMG`,s=f4[t].tip[2],c=r||a?iS:rS;Y(e,rS,0,-.067,-.009,.053,.176,.068,.012).rotation.x=.25,g9(e,eS,0,-.021,.069,.038,.007,12).rotation.y=J/2,Y(e,tS,0,.042,.068,.072,.111,.33,.014),Y(e,eS,0,.095,.063,.057,.024,.306,.009),Y(e,nS,-.037,.06,.099,.006,.025,.083),Z(e,eS,[0,.064,.201],[0,.064,s],r?.024:.018),Z(e,tS,[0,.064,s-.082],[0,.064,s],.027),T7(e,...f4[t].tip).name=`muzzle`,g9(e,nS,0,.064,s,.022,.004,12),Y(e,tS,0,.103,s-.056,.013,.057,.021);let l=h9(e,c,[[-.352,.038,.089,.019],[-.317,.039,.081,.021],[-.188,.034,.048,.001],[-.081,.027,.04,-.025]],{power:.54,sides:12});if(l.rotation.x=J/2,i&&(l.scale.y=.66),Y(e,rS,0,-.017,i?-.231:-.355,.081,.18,.017),r)Z(e,tS,[0,.013,.206],[0,.013,.623],.021),Z(n,q(`enamel`,0xa33222),[0,0,-.034],[0,0,.038],.014),Z(n,aS,[0,0,-.04],[0,0,-.022],.015),n.visible=!1;else if(o)Y(n,q(`enamel`,5526080),0,-.085,.141,.195,.21,.152,.023);else{Y(n,tS,0,-.095,.139,.047,.238,.073,.008).rotation.x=-.193;for(let e=0;e<3;e++)Y(n,eS,0,-.112,.13+e*.018,.049,.167,.006).rotation.x=-.193}let u=i?.275:r?.428:.452;Z(e,c,[0,.023,.196],[0,.032,u],.052,.043);for(let t=0;t<9;t++){let n=.196+(u-.196)*t/9;Z(e,r?iS:eS,[0,.026,n],[0,.026,n+.005],.056-t*.001)}if(a){for(let t of[0,.118])Y(e,eS,0,.129,t,.044,.051,.035);Z(e,rS,[0,.169,-.107],[0,.169,.183],.034),Z(e,tS,[0,.169,.183],[0,.169,.232],.035,.057),g9(e,nS,0,.169,.234,.053,.006),X(e,eS,0,.21,.051,.022,.031)}else{for(let t=0;t<9;t++)Y(e,eS,0,.113,t*.016-.052,.06,.012,.008);Y(e,tS,0,.125,-.064,.057,.046,.021),r&&Y(e,aS,.037,.046,.103,.007,.022,.099)}}(n,t,r),t!==`Chainsaw`&&m9(n),r.children.length&&(r.name=`feed`,m9(r),n.add(r)),n.removeFromParent(),oS.set(t,n)}let n=oS.get(t).clone();return e.add(n),n}var cS=o9(96,192,e=>{e.filter=`blur(5px)`,e.fillStyle=`#fff`;for(let[t,n,r,i]of[[48,34,13,15],[48,76,21,36],[23,74,7,24],[70,77,8,26],[38,129,7,53],[59,131,8,51]])e.beginPath(),e.ellipse(t,n,r,i,0,0,2*J),e.fill()});function lS(e,t,n){let r=0,i=0,a=0;for(let e of m7){let n=t.x-e.x,o=t.z-e.y,s=Math.max(0,1-(n*n+o*o)/(e.z*e.z))*Math.abs(e.w);i+=n*s*s,a+=o*s*s,r+=s*s}t.x<14&&t.z<8&&(i=t.x-8,a=t.z-1,r=.61);let o=Math.min(3.8,1+Math.hypot(i,a)/(r+.2)),s=Math.atan2(i,a)-e.root.rotation.y,c=e.cast;c.rotation.set(-J/2,s+J,0,`YXZ`),c.position.set(Math.sin(s)*o*.39,.014,Math.cos(s)*o*.39),c.scale.set(1.29,o,1),c.material.opacity=Math.min(.72,r*.72+.13)*(1-n)}var uS=new B(0,1,0),dS=new B(0,-1,0),fS=new B,pS=new B,mS=new B,hS=new B,gS=new B,_S=new B,vS=new B,yS=new B,bS=new H,xS=new gr,SS=new gr,CS=new gr;function wS(e,t,n){vS.subVectors(n,t).normalize(),yS.crossVectors(vS,_S).normalize(),vS.crossVectors(_S,yS),e.setFromRotationMatrix(bS.makeBasis(vS,_S,yS))}var TS=new gr;function ES(e,t,n,r,i=dS,a,o){return pS.subVectors(n,t).normalize().applyQuaternion(CS.copy(r).invert()),a&&o<1?(CS.copy(a).slerp(TS,o),mS.copy(i).applyQuaternion(CS),e.quaternion.setFromUnitVectors(mS,pS).multiply(CS)):e.quaternion.setFromUnitVectors(i,pS),SS.copy(r).multiply(e.quaternion)}async function eC(e,t){let n=++e.request,r=await e.library.load(t);if(n!==e.request||e.disposed)return!1;let i=r.geometry(e.distant);return e.geometry=r.geometry,e.model.geometry=i,e.model.material=r.material,e.skin=r.id,e.nextPose=0,!0}var tC=class{constructor(e,t,n,r,i){this.entity=t,this.library=r,this.behavior=l6(t,n),this.request=0,this.root=T7(e),function(e){e.shadow=f9(e.root,u9,197128,0,.015,0,1.31,.86,.83),e.cast=f9(e.root,cS,460044,0,.013,0,1,1,.7)}(this),this.pivot=T7(this.root),function(e,t){let{library:n,behavior:r,pivot:i,entity:a}=e,o=n.get(t)??n.get(a.monster?`biter`:`survivor`);Object.assign(e,g6(i,o)),e.skin=o.id,o.id!==t&&e.setSkin(t).catch(console.error),t!==r&&n.load(r).then(()=>{e.nextPose=0}).catch(console.error)}(this,i??this.behavior),this.grip=T7(this.pivot),this.grip.name=`weaponSocket`,this.nodes={...this.bones,weaponSocket:this.grip}}setSkin(e){return eC(this,e)}barrel(){if(this.muzzle)return{origin:this.muzzle.getWorldPosition(new B),direction:this.muzzle.getWorldDirection(new B)}}recycle(e){this.entity=e,this.initialPose=this.frozen=null,this.nextPose=0,this.model.visible=!0,this.shadow.position.set(0,.015,0),this.shadow.rotation.set(-Math.PI/2,0,0),this.shadow.scale.y=.86,this.head.position.z=.044}dispose(){this.disposed=!0,this.chain?.dispose(),this.root.removeFromParent(),this.shadow.material.dispose(),this.cast.material.dispose(),this.model.skeleton.dispose()}advance(e,t){let n=this.entity,r=!!(n.monster&&t>5.5&&n.hp>0&&!n.action&&!n.recovery&&!n.miss&&!n.interrupted&&!n.impact&&!n.stumble&&!n.roar&&!n.tackleHit);if(this.model.geometry=this.geometry(r),this.distant=r,n.ragdoll?.settled&&this.frozen===n.ragdoll)return;n.ragdoll?.settled&&(this.frozen=n.ragdoll);let i=n.pose.moving||n.pose.walkWeight,a=r&&(!i||t>18);if(a&&e<this.nextPose){this.root.position.set(n.x,0,n.z),this.root.updateMatrixWorld(!0);return}let o=i?t>32?15:30:t>32?6:t>12?12:24;this.nextPose=a?e+1/o:0,this.update(n,e)}update(e,t){if(this.model.userData.poseVersion=(this.model.userData.poseVersion??0)+1,e.ragdoll){{let t=this,n=e.ragdoll,r=n.points,{model:i,body:a,head:o,pelvis:s,limbs:c,root:l,pivot:u,shadow:d}=t;hS.copy(r[`hip-1`]).lerp(r.hip1,.5),gS.copy(r[`arm-1`]).lerp(r.arm1,.5),_S.subVectors(gS,hS).normalize(),l.position.set(e.x,0,e.z),l.rotation.y=e.pose.hips,u.position.set(0,0,0),u.quaternion.copy(l.quaternion).invert(),u.scale.setScalar(e.build??1),i.position.subVectors(hS,l.position).divideScalar(e.build??1),s.position.set(0,0,0),wS(s.quaternion,r[`hip-1`],r.hip1),wS(xS,r[`arm-1`],r.arm1),a.quaternion.copy(s.quaternion).invert().multiply(xS);let f=Math.min(1,n.ticks/30);t.initialPose||={z:o.position.z,jaw:t.jaw.rotation.x,curl:c.map(e=>e.knuckles.rotation.z),limbs:c.map(({arm:e,thigh:t,hand:n,foot:r})=>({arm:e.quaternion.clone(),thigh:t.quaternion.clone(),hand:n.quaternion.clone(),foot:r.quaternion.clone()}))},o.position.z=t.initialPose.z*(1-f)+.044*f,t.jaw.rotation.x=t.initialPose.jaw*(1-f)+.127*f;for(let[e,n]of c.entries())n.knuckles.rotation.z=t.initialPose.curl[e]*(1-f)-n.s*.31*f;ES(o,mS.copy(o.position).applyQuaternion(xS).add(hS).add(fS.copy(a.position).applyQuaternion(s.quaternion)),r.skull,xS,uS);let p=2*Math.acos(((e,t,n)=>Math.max(t,Math.min(n,e)))(o.quaternion.w,-1,1));p>.68&&o.quaternion.slerp(CS.identity(),1-.68/p);for(let[e,{s:n,thigh:i,shin:a,foot:o,arm:l,fore:u,hand:d}]of c.entries()){let c=t.initialPose.limbs[e];ES(i,r[`hip`+n],r[`shin`+n],s.quaternion,dS,c.thigh,f),ES(a,r[`shin`+n],r[`foot`+n],SS);let p=pS.set(0,0,1).applyQuaternion(SS).y;o.rotation.set(.1+Math.max(0,-p)*.63,n*.19,0),o.quaternion.slerp(c.foot,1-f),ES(l,r[`arm`+n],r[`fore`+n],xS,dS,c.arm,f),ES(u,r[`fore`+n],r[`hand`+n],SS),d.rotation.set(.13,n*.09,0),d.quaternion.slerp(c.hand,1-f)}let m=mS.copy(r[`foot-1`]).lerp(r.foot1,.5);fS.subVectors(r.skull,m);let h=Math.hypot(fS.x,fS.z);d.position.copy(m).lerp(r.skull,.5).sub(l.position).applyQuaternion(u.quaternion),d.position.y=.015,d.scale.y=1.28+h*1.29,d.rotation.set(-Math.PI/2,Math.atan2(fS.x,fS.z)-l.rotation.y,0,`YXZ`)}let t=e.ragdoll.targets.collar.y;lS(this,e,hr.clamp((1.22-t)/.94,0,1))}else this.model.position.set(0,0,0),mb(this,e,t),function(e,t){let{grip:n}=e,r=f4[t.weapon],i=r?.action===`saw`,a=!!s3[t.weapon],o=!!t.weapon;if(t.weapon!==e.weapon){e.chain?.dispose(),n.clear();let r=o?sS(n,t.weapon):null;a&&!i&&(r.scale.y=s3[t.weapon].scale),e.chain=i?r.getObjectByName(`chain`):null,e.feed=r?.getObjectByName(`feed`),e.muzzle=r?.getObjectByName(`muzzle`),e.weapon=t.weapon}if(e.chain&&E9(e.chain,t.saw?.phase??0),e.feed){let i=function(e){if(!e.loading||!e.refill)return null;let{total:t,open:n,interval:r,missing:i,individual:a}=e.refill,o=t-e.loading,s=o/t;if(a){let a=Math.min(i,Math.max(0,(o-n)/r)),s=a%1,c=f4[e.weapon].feed===`shell`,l=h4(s,0,.32,.42,.84);return{raise:h4(o,0,.27,t-.23,t),assist:h4(o,.07,.31,t-.28,t-.054),belt:c?l:0,slide:c?0:l*.07,shell:c&&s>.31&&s<.84,cylinder:c?0:h4(o,.11,.29,t-.27,t-.125),rotation:a*Math.PI/3,rack:h4(e.loading,.08,.153,.159,.26)}}return{raise:h4(s,0,.23,.8,1),assist:h4(s,.08,.25,.747,.96),belt:h4(s,.345,.478,.526,.687),slide:h4(s,.25,.397,.605,.734)*.16,rack:h4(s,.742,.816,.849,.916)}}(t),a=e.feed;if(a.position.set(0,0,0),a.rotation.z=0,a.visible=r.feed!==`shell`||!!i?.shell,i){if(r.feed===`cylinder`)a.rotation.z=i.rotation,a.position.x=.11*i.cylinder;else{let e=r.feed===`shell`,t=e?new B(0,-.031,.119):new B(0,-.132,r.grip===`pistol`?-.02:.139),o=new B(.245,.96,.13).sub(n.position).applyQuaternion(n.quaternion.clone().invert());a.position.copy(t),a.position.y-=i.slide,a.position.lerp(o,i.belt),e||a.position.sub(t)}}}gb(e,t)}(this,e),hb(this,e),this.distant&&this.root.updateMatrixWorld(!0),lS(this,e,Math.min(1,e.dead*3.5))}},nC=2472.883,rC=40.772,iC=Math.sin(.83727656),aC=Math.cos(.83727656);rC*aC-4.141*iC;var oC=(rC*iC+4.141*aC-1.1)/iC;function sC(e,t,n,r=1){e.position.set(t-oC*aC*Math.SQRT1_2*r,1.1+oC*iC*r,n+oC*aC*Math.SQRT1_2*r),e.lookAt(t,1.1,n),e.updateMatrixWorld()}function cC(e,t=!1){let n=e.attributes.position,r=e.attributes.uv;for(let e=0;e<n.count;e++){let i=n.getX(e),a=n.getY(e),o=n.getZ(e),s=(o-i)*Math.SQRT1_2,c=(o+i)*Math.SQRT1_2,l=nC/(rC-s*aC-a*iC),u=(725+(c-8.386)*l)*2304/1450,d=(478+(s*iC-a*aC+4.141)*l)*2304/1450;r.setXY(e,t?(u-775)/385:u/2304,1-(t?(d-625)/260:d/1740))}return e}var lC=q(`masonry`,4342089),uC=q(`masonry`,6315872),dC=q(`brick`,3354163),fC=q(`rubber`,1316123),pC=q(`steel`,3421248),mC=q(`steel`,6578794),hC=q(`chrome`,9079172),gC=q(`enamel`,9056300),_C=q(`plastic`,1644835);function vC(e,t=0xffffff){return new wc({map:e,color:t})}function yC(e,t,n,r,i,a=.78){return f9(e,u9,328715,t,.012,n,r,i,a)}function bC(e,t,n,r){let i=T7(e,t,0,n);i.rotation.y=r*2.37,i.scale.setScalar(.71+.23*Math.cos(r*6.8)),h9(i,_C,[[.01,.211,.172],[.073,.298,.256],[.221,.329,.271,.013],[.335,.293,.239],[.47,.156,.138,.045],[.542,.039,.051,.057],[.578,.054,.049,.058],[.636,.11,.086,.063,.028]],{fold:.227,sides:19,phase:r*5}),X(i,pC,0,.549,.055,.059,.016),yC(i,0,0,1.22,1.06)}function xC(e,t,n,r,i,a,o=!1){Y(e,lC,n,r,-.033,i+.15,a+.2,.23),a9(e,vC(o?t.loft:t.basement,o?0xb8b3b0:9868967),n,r,.097,i,a),Y(e,uC,n,r-a*.5-.06,.065,i+.22,.105,.354),Y(e,lC,n,r+a*.5+.062,.041,i+.174,.133,.198);for(let t of[-1,1])Y(e,pC,n+t*i*.48,r,.121,.052,a,.068);if(!o){for(let t of[-.147,.174])Y(e,pC,n+t*i,r,.119,.052,a,.064);Y(e,pC,n,r+.119*a,.112,i,.057,.072)}}function SC(e,t){let n=T7(e,t,0,20.584);for(let e of[0,.934]){let t=T7(n,0,.338,e);t.rotation.y=J/2,g9(t,fC,0,0,0,.301,.035),g9(t,mC,0,0,0,.271,.014),Z(t,mC,[0,0,-.05],[0,0,.05],.051);for(let e=0;e<8;e++){let n=.27*Math.cos(e*J/8),r=.27*Math.sin(e*J/8);Z(t,mC,[-n,-r,0],[n,r,0],.005)}for(let e=0;e<9;e++){let n=e=>[.355*Math.cos(.34+e*.26),.355*Math.sin(.34+e*.26),0];Z(t,gC,n(e),n(e+1),.027)}}for(let e of[-1,1])Z(n,pC,[e*.056,.339,0],[e*.042,.747,.097],.021),Z(n,pC,[e*.053,.34,.934],[0,.761,.62],.017),Z(n,pC,[e*.054,.337,.934],[0,.308,.547],.019),Z(n,mC,[e*.194,1.036,.046],[e*.21,1.04,.19],.017),Z(n,fC,[e*.104,1.036,.162],[e*.234,1.04,.214],.022),Y(n,fC,e*.104,.288+.12*e,.517,.106,.029,.08);Z(n,gC,[0,.681,.106],[0,.318,.534],.059),Z(n,gC,[0,.293,.539],[0,.805,.646],.039),Z(n,mC,[0,.749,.634],[0,.933,.694],.024),r9(n,fC,0,.937,.708,.106,.046,.134),Z(n,mC,[0,.65,.094],[0,1.04,.07],.024),Z(n,mC,[-.198,1.035,.05],[.199,1.035,.05],.018),Y(n,pC,0,.811,.008,.347,.139,.205,.027),yC(n,0,.52,1.2,2.45)}var CC=E7(0xd23618),wC=q(`glass`,921624),TC=q(`rubber`,1249815),EC=q(`steel`,6712693),ew=q(`chrome`,0xa09e98),tw=q(`rubber`,2105124),nw=q(`steel`,2369073),rw=q(`steel`,4211532),iw=q(`enamel`,0x9e9fa4),aw=q(`enamel`,5443617),ow=E7(0xffb043),sw=E7(0xeb3022),cw=E7(0xffeab5),lw={power:.31,sides:36};function uw(e,t,n,r){let i=T7(e,t,.344,n*r),a=(e,t,n,a)=>{X(i,e,0,0,a*r,t,n).rotation.x=J/2};a(TC,.354,.201,0),g9(i,TC,0,0,r*.066,.293,.055),a(nw,.237,.032,.098),g9(i,EC,0,0,r*.12,.209,.018),a(ew,.074,.026,.118);for(let e=0;e<5;e++){let t=e*J*.4;Y(i,EC,.122*Math.cos(t),.122*Math.sin(t),r*.121,.169,.052,.019).rotation.z=t}}function dw(e,t,n,r,i,a=!1){let o=T7(e,t,0,n);o.rotation.y=r;let s=q(`enamel`,[3280925,2697267,4406326,2173998,3553607][i]),c=i===1&&!a;if(c&&(o.rotation.x=J,o.position.y=1.465),h9(o,s,[[.22,1.89,.763],[.27,2.04,.864],[.379,2.08,.892],[.55,2.09,.927],[.691,2.068,.929],[.766,2,.918],[.829,1.714,.87,0,.185],[.858,1.375,.828,0,.27]],lw).userData.cover=`car`,Y(o,TC,0,.237,0,3.64,.14,1.39),!a){for(let e of[-1,1])Z(o,tw,[-1.951,.786,e*.64],[-1.14,.853,e*.676],.008),Z(o,tw,[-1.135,.868,e*.362],[-1.069,.936,e*.32-.147],.013),Z(o,tw,[-1.069,.944,e*.327-.361],[-1.064,.943,e*.327+.055],.014);for(let e=0;e<4;e++)Y(o,EC,-2.112,.574+e*.029,0,.009,.01,.615)}h9(o,wC,[[.819,1.34,.845,0,.214],[.86,1.311,.841,0,.216],[1.302,.876,.723,0,.247],[1.357,.806,.697,0,.254]],lw),h9(o,s,[[1.307,.906,.739,0,.258],[1.365,.804,.732,0,.25],[1.41,.63,.58,0,.244],[1.437,.37,.35,0,.247]],lw);for(let e of[-1,1]){for(let t of[-1.34,1.32]){uw(o,t,.862,e);for(let n=0;n<8;n++){let r=n=>[t+.382*Math.cos(n*J/8),.325+.389*Math.sin(n*J/8),.928*e];Z(o,tw,r(n),r(n+1),.025)}}for(let[t,n]of[[-1.01,-.565],[.267,.278],[1.422,1.045]])Z(o,s,[t,.832,e*.788],[n,1.345,e*.699],.044);a||(Y(o,tw,-.934,.608,.932*e,.009,.4,.016),Y(o,tw,.991,.618,.932*e,.009,.387,.016),Z(o,EC,[-1.107,.398,.93*e],[1.12,.398,.93*e],.006)),Z(o,rw,[-1.096,.849,.829*e],[1.453,.849,.829*e],.014),Y(o,tw,0,.424,.928*e,3.56,.045,.025),Y(o,tw,.225,.61,.93*e,.012,.446,.012);for(let t of[.021,.93])Y(o,EC,t,.747,.932*e,.14,.031,.03);r9(o,s,-.828,.91,e*.941,.097,.061,.115),Y(o,tw,e*2.05,.439,0,.078,.144,1.555,.037),Y(o,nw,e*2.087,.61,0,.041,.159,.751),Y(o,iw,e*2.117,.475,0,.009,.117,.317);for(let t of[-1,1]){let n=i===0&&!a;Y(o,tw,t*2.012,.621,.58*e,.095,.185,.425,.043),Y(o,n?ow:t<0?iw:sw,t*2.057,.628,.58*e,.064,.117,.306,.029),n&&(d9(o,t*2.117,.64,.603*e,1.69,1.51,0xff5816,1.29),d9(o,t*2.131,.64,.603*e,.781,.692,0xff992d,1.13),d9(o,t*2.16,.653,.612*e,.37,.343,0xffc658,1.34))}}if(c){Y(o,nw,0,.127,0,3.92,.205,1.21,.043);for(let e of[-1.34,1.32])Z(o,rw,[e,.093,-.81],[e,.093,.81],.069);Z(o,EC,[-1.47,0,.4],[2,0,.4],.04);for(let e of[-1,1])Y(o,TC,0,.011,e*.54,2.221,.099,.067),Z(o,rw,[-1.4,.056,e*.45],[-.847,-.021,e*.147],.063),Y(o,rw,0,.003,e*.166,1.414,.064,.276,.024);for(let e=0;e<7;e++)Y(o,nw,-.653+e*.209,-.037,0,.041,.042,1.017);Z(o,rw,[-.24,-.086,0],[1.33,-.063,0],.083)}f9(e,u9,328457,t,.013,n,6.7,3.59,.92).rotation.set(-J/2,0,r)}function fw(e,t,n,r,i){let a=T7(e,t,0,0);a.rotation.y=n;let o={sides:48,power:.72};h9(a,iw,[[.196,.98,1.04],[.26,1.034,1.164],[.405,1.076,1.251],[.634,1.067,1.295]],o),h9(a,aw,[[.484,1.092,1.275],[.782,1.105,1.298]],o),h9(a,wC,[[.667,1.114,1.293],[1.35,1.115,1.302],[2.14,1.001,1.295],[2.49,.89,1.28]],o),h9(a,aw,[[2.364,.941,1.283],[2.723,.829,1.29],[3.096,.665,1.245],[3.274,.48,1.057],[3.315,.37,.84]],o);let s=i(a,-1.007,2.175,0,1.62,.205,r,`#0d0b0b`,`#ffcf87`);s.rotation.y=-J/2,s.rotation.z=0,s.rotation.x=-.13;for(let e of[-1,1])Z(a,nw,[-1.097,.815,e*.25],[-.995,1.982,e*.48],.013),Y(a,cw,-1.017,.587,e*.66,.08,.052,.146),r9(a,cw,-.664,2.392,.954*e,.042,.038,.039),Y(a,tw,.35,1.66,e*1.283,.048,1.42,.018)}function pw(e,t,n){let r=T7(e,t,3.247,0);n&&(r.rotation.y=J),Y(r,tw,0,.056,0,4.33,.126,1.934,.055),Y(r,rw,0,.131,0,4.188,.075,1.842,.031),Y(r,nw,.656,.184,0,2.68,.076,1.68,.035);for(let e of[-.415,.415]){X(r,TC,-1.363,.197,e,.353,.063),g9(r,EC,-1.363,.232,e,.337,.014).rotation.x=J/2;for(let t=0;t<9;t++){let n=t*J*2/9;Y(r,rw,-1.363+.176*Math.cos(n),.236,e+.176*Math.sin(n),.291,.016,.073).rotation.y=-n+.29}X(r,nw,-1.363,.241,e,.08,.044);for(let t=0;t<16;t++)Y(r,rw,1.728-t*.116,.227,e,.052,.016,.735);Y(r,EC,.023,.251,e*2.116,3.98,.026,.033)}}function mw(e,t,n,r,i,a){let o=T7(e,t,0,n);o.rotation.y=r;let s=i>15?`504 国王街往登打士西站`:`310 士巴丹拿线`,c=i>15?4:1,l=(i-2.2)/c;for(let e=0;e<c;e++){let t=T7(o,1.1+(e+.5)*l,0,0);f9(t,u9,197641,0,.012,0,l*2.04,5.6,.96),Y(t,tw,0,.337,0,l,.557,2.425,.107),Y(t,iw,0,1.274,0,l-.065,2.066,2.564,.073),Y(t,aw,0,2.714,0,l-.035,1.184,2.59,.338);for(let e of[-1,1]){Y(t,wC,0,1.692,1.287*e,l-.084,1.386,.047),Y(t,aw,0,.656,1.28*e,l-.061,.19,.032);for(let n=0;n<4;n++){let r=(n-1.5)*l*.25;Y(t,nw,r,2.028,e*1.315,l*.236,.018,.012),Y(t,tw,r+l*.118,1.69,e*1.315,.041,1.39,.019),n===1&&(Y(t,tw,r,1.36,e*1.318,.026,2.015,.014),Y(t,tw,r,.71,e*1.317,l*.241,.573,.012),Y(t,iw,r,.72,e*1.327,l*.21,.518,.011))}Z(t,EC,[-l/2,3.289,e*.992],[l/2,3.289,e*.992],.021)}if(e===c-1&&c>1){Y(t,nw,0,3.308,0,4.837,.112,1.864,.046),Y(t,q(`steel`,4739684),0,3.373,0,4.625,.025,1.68);for(let e of[-.713,.713])Y(t,EC,0,3.394,e,4.421,.028,.029)}else pw(t,0,e%2==1);if(e)for(let e of[-.11,-.055,0,.055,.11])Y(t,tw,-l/2+e,1.772,0,.045,3.086,2.65,.019)}fw(o,1.102,0,s,a),fw(o,i-1.102,J,s,a)}var hw=q(`steel`,1908262),gw=q(`steel`,4804184),_w=E7(0xffda95),vw=E7(0xfff5d9);function yw(e,t,n,r,i,a=.78){return f9(e,u9,328715,t,.009,n,r,i,a)}function bw(e,t,n,r,i,a,o,s){let c=T7(e,n,0,r);c.rotation.y=i,Y(c,q(`brick`,2564906),0,4.85,-1.22,a,9.7,2.4),Y(c,q(`brick`,2696493),0,5.88,-.12,a,.64,.3);for(let e of[.08,3.8,6.38,9.44])Y(c,3420474,0,e,.064,a,.115,.25);if(a9(c,new wc({map:o===`west`?t.market:t[o]}),0,1.87,.026,a-.16,3.52).userData.cover=`glass`,Y(c,q(`steel`,2499891),0,3.725,.134,a,.097,.429),o===`west`){Y(c,vw,0,.105,.064,a*.84,.09,.076);for(let e=-12;e<=12;e++)Y(c,hw,e*a/28,2.921,.082,.027,.256,.103)}o===`west`&&(s=`国王西街 620 号`),o===`pub`&&(s=`国王街酒馆`),s&&s9(c,0,3.202,.222,a-.15,.86,s);for(let e=0;e<=4;e++)Y(c,hw,-a/2+e*a/4,1.55,.064,.054,3.1,.075);for(let e of[-a/2+.08,a/2-.08]){Y(c,q(`masonry`,3552062),e,4.74,0,.23,9.47,.44),X(c,gw,e,1.895,.22,.105,3.79);for(let t of[.28,3.54])X(c,5591130,e,t,.22,.142,.13)}for(let n of[5.13,7.91])for(let r of[-1,1]){let i=a*.24*r,o=Math.round(e.children.length+i+n)%3==0;Y(c,2960182,i,n,0,a*.383,2.14,.126),a9(c,new wc({map:o?t.loft:t.basement,color:o?0xb8b2ac:7829642}),i,n,.082,a*.367,1.98),Y(c,gw,i,n-1.06,.06,a*.39,.065,.205)}yw(c,0,.16,a*1.49,1.33)}function xw(e,t,n,r=0,i=!1){let a=T7(e,t,0,n);a.rotation.y=r;let o=i?0xe4eeff:0xffaf56;X(a,gw,0,2.54,0,.091,5.08,.058),X(a,3684166,0,.22,0,.184,.44,.13);for(let e of[.08,.48,3.5,4.81])X(a,8946300,0,e,0,e<1?.174:.107,.051);Z(a,gw,[0,4.85,0],[0,5.35,.68],.051),Z(a,gw,[0,5.35,.68],[0,5.35,1.74],.05),Z(a,gw,[0,4.43,0],[0,5.36,1.28],.027),r9(a,hw,0,5.28,1.93,.247,.147,.474),r9(a,vw,0,5.186,1.93,.195,.066,.382),d9(a,0,4.82,1.95,3.4,3.1,o,.77),d9(a,0,3.66,1.94,5,5.2,o,.49,u9),yw(a,0,0,1.7,1.7)}var Sw=o9(256,384,e=>{for(let t=0;t<432;t++){let n=Math.random()*2*J,r=Math.random()**.7,i=128+Math.sin(n)*r*119,a=196+Math.cos(n)*r*171,o=.66+Math.random()**3*(1-r)**1.7*41;e.fillStyle=t%3?`#390814`:`#490b17`,e.beginPath(),e.ellipse(i,a,o*.74,o*(.74+Math.random()*.96),-.44*Math.sin(n),0,2*J),e.fill(),o>5&&(e.strokeStyle=`rgba(205,178,162,.39)`,e.lineWidth=1.25,e.beginPath(),e.arc(i,a,o*.687,-1.74,-1.4+Math.random()*.89),e.stroke())}}),Cw=o9(64,64,e=>{let t=e.createRadialGradient(32,32,2,32,32,32);t.addColorStop(0,`#050307`),t.addColorStop(.34,`#151114`),t.addColorStop(.41,`#a39684`),t.addColorStop(.52,`#544c45`),t.addColorStop(1,`rgba(23,17,13,0)`),e.fillStyle=t,e.fillRect(0,0,64,64)}),ww=o9(128,128,e=>{e.drawImage(Cw.image,43,43,42,42),e.translate(64,64),e.strokeStyle=`rgba(201,227,255,0.83)`;for(let t=0;t<13;t++)e.rotate(2*Math.PI/13),e.beginPath(),e.moveTo(6,0),e.lineTo(18,4),e.lineTo(28,-3),e.lineTo(34+26*Math.random(),5),e.moveTo(18,4),e.lineTo(25,14),e.stroke()}),Tw=E7(9734007),Ew=E7(0xa3cae7),eT=E7(0xb48351),tT=E7(0xd7924e),nT=E7(0xffcf8c),rT=E7(5245460),iT=class{constructor(e,t){this.root=T7(e),this.ground=t,this.light=new um(0xffb35f,0,4,1.8),e.add(this.light),this.active=[],this.bits=[],this.debris=new pu(new yd,new wc,1400),this.debris.frustumCulled=!1,this.debris.instanceMatrix.setUsage(Sn),this.debris.count=0,this.root.add(this.debris),this.shake=0}add(e,t,n){this.active.push({o:e,life:t,animate:n,left:t})}bit(e,t,n,r){this.bits.length>=this.debris.instanceMatrix.count&&this.bits.shift(),this.bits.push({o:e,material:t,life:n,age:0,animate:r})}event(e){let t=this.root;if(e.type===`hurt`&&e.kind===`tackle`&&(this.shake=Math.max(this.shake,.14*e.strength)),e.type===`clash`&&(this.shake=Math.max(this.shake,e.weapon===`Chainsaw`?.019:e.weapon===`Bat`?.069:.072)),e.type===`shot`&&!f4[e.weapon].melee){let n=Math.sin(e.angle),r=Math.cos(e.angle),{x:i,y:a,z:o}=e;this.shake=e.weapon===`Shotgun`?.121:.057,this.light.position.set(i,a,o),this.light.intensity=11,this.ground.uniforms.flash.value.set(i,o,1);for(let[e,s,c]of[[3.3,2.63,0xff8727],[1.62,.921,0xffc861],[.712,.331,0xfff7bd]]){let l=d9(t,i,a,o,e,s,c,1.7,l9);l.material.rotation=Math.atan2((n-r)*.74,n+r),this.add(l,.103,e=>l.material.opacity=2.2*e)}let s=new fa;s.scale.set(.027,.09,.027),this.bit(s,tT,6,t=>{let i=Math.min(.61,t);s.position.set(e.x-r*i*1.69,Math.max(.026,1.28+i*2.71-i*i*8.38),e.z+n*i*1.69),s.rotation.z=i>=.61?J/2:i*21,s.rotation.y=e.angle+i*13});for(let e=0;e<5;e++){let s=d9(t,i,a,o,.5,.5,0xb5bdcc,.19,u9);this.add(s,.33+Math.random()*.33,(t,c)=>{let l=(1-t)*.926+.234;s.scale.set(l,l,1),s.position.set(i+n*c*(1+e*.5),a+c*.8,o+r*c*(1+e*.5)),s.material.opacity=.17*t})}}if(e.type===`surface`&&this.surface(e),e.type===`spray`&&this.particles(e.point.x,e.point.z,e.angle,e.point.y,e.slope,3),e.type===`trail`&&e.reach>.01){let n=e.reach,r=f4[e.weapon],i=r.pellets?.006:.006+.008*r.impulse,a=Y(t,new wc({color:0xffde99,transparent:!0,depthWrite:!1}),e.x+e.dx*n/2,e.y+e.slope*n/2,e.z+e.dz*n/2,i,i,n*Math.hypot(1,e.slope));a.rotation.set(-Math.atan(e.slope),Math.atan2(e.dx,e.dz),0,`YXZ`);let o=r.pellets?.29:.33+.26*r.impulse;a.material.opacity=o,this.add(a,r.pellets?.047:.038+.024*r.impulse,e=>a.material.opacity=o*e)}if(e.type===`skid`){let n=f9(t,Sw,0xffffff,e.x,.023,e.z,1.48,2.1,.92);n.rotation.order=`YXZ`,n.rotation.y=e.angle,this.add(n,44,(t,r)=>{if(n.material.opacity=Math.min(.96,t*7),r>=2)return;let i=e.waist.x-e.x,a=e.waist.z-e.z,o=Math.hypot(i,a);n.position.set(e.x+i*.5,.023,e.z+a*.5),o>.1&&(n.rotation.y=Math.atan2(i,a)),n.scale.y=2.1+o})}if(e.type===`blood`){if(this.particles(e.point.x,e.point.z,e.angle,e.point.y,e.slope),e.followup||e.skid)return;let n=e.kill?3.23:1.49,r=e.kill?.72*e.travel:0,i=e.angle+e.deflect,a=f9(t,Sw,0xffffff,e.x+Math.sin(e.angle)*r+Math.sin(i)*.48,.023,e.z+Math.cos(e.angle)*r+Math.cos(i)*.48,n*.56,n,.92);a.rotation.order=`YXZ`,a.rotation.y=i,this.add(a,44,e=>a.material.opacity=Math.min(.96,e*7))}}surface({material:e,point:t,normal:n,direction:r,mesh:i}){let a=e===`metal`||e===`car`,o=e===`glass`,s=e===`wood`||e===`door`,c=e===`ground`,l=a?nT:o?Ew:s?eT:Tw,u=t.clone().addScaledVector(n,.009),d=o?.31:.089,f=f9(this.root,o?ww:Cw,0xffffff,u.x,u.y,u.z,d,d);f.quaternion.setFromUnitVectors(new B(0,0,1),n),i&&i.attach(f);let p=this.active.filter(e=>e.o.userData.hole&&e.left>0);if(p.length>=72&&(p[0].left=0),f.userData.hole=!0,this.add(f,32,e=>f.material.opacity=Math.min(1,e*8)),!o&&!a){let e=d9(this.root,u.x,u.y,u.z,.33,.33,s?0xb58862:0x9e9690,.35,u9);this.add(e,.32,(t,i)=>{e.position.copy(u).addScaledVector(c?r:n,.7*i),e.position.y=Math.max(.03,u.y+i*.48),e.scale.setScalar(.25+1.9*i),e.material.opacity=.38*t})}for(let e=0;e<(o?11:6);e++){let e=r.clone().reflect(n).multiplyScalar(c?2.6:1.2);e.addScaledVector(n,Math.random()*2),e.x+=Math.random()*2-1,e.z+=Math.random()*2-1,e.y+=Math.random()*2,a&&e.multiplyScalar(1.75);let t=new fa;t.scale.set(.012,o?.035:.014,a?.09:.044),t.quaternion.setFromUnitVectors(new B(0,0,1),e.clone().normalize()),this.bit(t,l,a?.14:.48,n=>{t.position.copy(u).addScaledVector(e,n),t.position.y-=8*n*n,t.position.y<0&&t.scale.setScalar(0)})}}particles(e,t,n,r=1.33,i=0,a=20){for(let o=0;o<a;o++){let a=Math.random()*4+1.2,o=n+(Math.random()-.5)*1.49,s=.056*Math.random()+.009,c=new fa;c.position.set(e,r,t),c.scale.set(s,s,2.1*s),c.rotation.y=o;let l=Math.random()*3+Math.max(-3,Math.min(3,i*a));this.bit(c,rT,6,n=>{c.position.y>.031&&(c.position.set(e+a*n*Math.sin(o),Math.max(.029,r+l*n-11*n*n),t+a*n*Math.cos(o)),c.position.y<.031?c.scale.y=.012:c.rotation.x=n*7)})}}update(e){this.shake*=Math.exp(-e*29),this.light.intensity*=Math.exp(-e*34),this.ground.uniforms.flash.value.z*=Math.exp(-e*28),this.bits=this.bits.filter(t=>(t.age+=e)<t.life),this.debris.count=this.bits.length,this.bits.forEach(({o:e,material:t,age:n,animate:r},i)=>{r(n),e.updateMatrix(),this.debris.setMatrixAt(i,e.matrix),this.debris.setColorAt(i,t.color)}),this.bits.length&&(this.debris.instanceMatrix.needsUpdate=!0,this.debris.instanceColor.needsUpdate=!0),this.active=this.active.filter(t=>(t.left-=e,t.left<=0?(t.o.removeFromParent(),t.o.material.transparent&&t.o.material.dispose(),!1):(t.animate(t.left/t.life,t.life-t.left),!0)))}},aT=class{start(){if(this.ctx){this.ctx.state===`suspended`&&this.ctx.resume();return}if(!window.AudioContext)return;let e=this.ctx=new AudioContext;this.master=e.createGain(),this.master.connect(e.destination);let t=this.buffer=e.createBuffer(1,e.sampleRate*2,e.sampleRate),n=t.getChannelData(0);for(let e=0;e<n.length;e++)n[e]=Math.random()*2-1;let r=e.createBufferSource();r.buffer=t,r.loop=!0,this.rain=e.createGain(),this.rain.gain.value=0;let i=e.createBiquadFilter();i.frequency.value=1800,r.connect(i).connect(this.rain).connect(this.master),r.start()}noise(e,t,n,r=0){let i=this.ctx;if(!i)return;let a=i.currentTime+r,o=i.createBufferSource(),s=i.createBiquadFilter(),c=i.createGain();o.buffer=this.buffer,s.frequency.value=e,s.frequency.exponentialRampToValueAtTime(65,a+n),c.gain.setValueAtTime(t,a),c.gain.exponentialRampToValueAtTime(1e-4,a+n),o.connect(s).connect(c).connect(this.master),o.start(a,Math.random()),o.stop(a+n)}roar(e){let t=this.ctx;if(!t||t.currentTime<(this.nextRoar??0))return;this.nextRoar=t.currentTime+.43;let n=t.currentTime,r=t.createBuffer(1,Math.ceil(t.sampleRate*.74),t.sampleRate),i=r.getChannelData(0),a=0,o=0;for(let e=0;e<i.length;e++){let n=e/i.length;a+=(69+68*Math.sin(Math.PI*n)+9*Math.sin(49*n)+Math.random()*14)/t.sampleRate,o=o*.69+.31*(Math.random()*2-1);let r=2*Math.exp(a%1*-10)-.2;i[e]=(r*(.67+.28*Math.sin(a*Math.PI))+.95*o)*Math.min(1,n*14)*(1-n**2)}let s=t.createBufferSource();s.buffer=r;for(let[r,i,a]of[[246,516,.95],[692,1070,.66],[1730,2080,.37]]){let o=t.createBiquadFilter(),c=t.createGain();o.type=`bandpass`,o.Q.value=2.9,o.frequency.setValueAtTime(r,n),o.frequency.linearRampToValueAtTime(i,n+.274),o.frequency.linearRampToValueAtTime(r,n+.74),c.gain.value=a*e*.91,s.connect(o).connect(c).connect(this.master)}s.start()}play({type:e,weapon:t,kind:n,strength:r}){if(e===`roar`)return this.roar(r);if(e===`reload`)return n===`round`?this.noise(t===`Revolver`?4760:2630,.163,.064):n===`open`?this.noise(1530,.24,.13):(this.noise(n===`seat`?761:3250,.37,.102),this.noise(4370,.215,.08,.064));if(e===`grab`)return this.noise(480,.22,.078),this.noise(1240,.11,.068,.031);if(e===`swipe`)return n===`bite`?(this.noise(630,.29,.092),this.noise(2130,.189,.053,.026)):this.noise(n===`hammer`?388:n===`tackle`?536:1420,.24,.153);if(e===`land`)return this.noise(268-60*r,.32+.44*r,.14+.09*r);if(e===`clash`)return t===`Chainsaw`?this.noise(1880,.22,.088):n===`wall`?this.noise(t===`Bat`?760:3100,.5,.114):t===`Bat`?(this.noise(1670,.33,.044),this.noise(215,1.04,.215,.008)):(this.noise(183,.7,.16),this.noise(1220,.26,.071));if(e===`shot`){if(f4[t].melee)return this.noise(t===`Bat`?950:660,.29,.154);this.noise(4800,.56,.19),this.noise(340,1.9,t===`Shotgun`?.72:.49),this.noise(1500,.13,.45,.076),t===`Shotgun`&&this.noise(4100,.27,.135,.37)}if(e===`hurt`&&n===`tackle`)return this.noise(195,1.1*r,.2),this.noise(2450,.33*r,.053,.018),this.noise(660,.46*r,.1,.04);(e===`door`||e===`hurt`)&&this.noise(375,.85,.64),e===`equip`&&(this.noise(3200,.27,.122),this.noise(4700,.25,.153,.25)),e===`blood`&&this.noise(980,.2,.31)}motor(e,t){let n=this.ctx;if(!this.engine){if(!e)return;let t=n.createOscillator(),r=n.createBiquadFilter(),i=n.createGain();t.type=`sawtooth`,i.gain.value=0,t.connect(r).connect(i).connect(this.master),t.start(),this.engine={source:t,filter:r,gain:i}}let{source:r,filter:i,gain:a}=this.engine,o=n.currentTime;r.frequency.setTargetAtTime(52+e*(t?70:114)+5*Math.sin(o*29),o,.025),i.frequency.setTargetAtTime(t?1280:600+e*1150,o,.021),a.gain.setTargetAtTime(e*(t?.21:.122),o,.018)}update(e,t,n=[]){if(!this.ctx)return;let r=n.find(e=>e.hp>0&&e.weapon===`Chainsaw`)?.saw;this.motor(r?.rev??0,r?.contact>0),this.master.gain.setTargetAtTime(e?0:.68,this.ctx.currentTime,.04),this.rain.gain.setTargetAtTime(t?.068:.009,this.ctx.currentTime,.2)}};function oT(e){let t=new lo;for(let n of e)t.union(n.box);if(e.length<=6)return{box:t,items:e};let n=t.max.x-t.min.x>t.max.z-t.min.z?`x`:`z`;e.sort((e,t)=>e.box.min[n]+e.box.max[n]-t.box.min[n]-t.box.max[n]);let r=e.length>>1;return{box:t,left:oT(e.slice(0,r)),right:oT(e.slice(r))}}var sT=new hl(void 0,new wc({side:2})),cT=new ah,lT=new B,uT=new V,dT=class{items=[];moving=[];add(e,t,n=!1){e.updateWorldMatrix(!0,!1);let r=e.geometry;r.boundingBox||r.computeBoundingBox();let i=n?e.matrixWorld:e.matrixWorld.clone(),a={geometry:r,matrix:i,material:t,box:r.boundingBox.clone().applyMatrix4(i)};n?this.moving.push({...a,mesh:e}):this.items.push(a),this.root=null}collect(e){e.traverse(e=>{if(!e.isMesh||e.material.transparent)return;let t=e.material.userData.surface?.[0],n=e.userData.cover??{1:`metal`,2:`metal`,3:`glass`,11:`wood`,12:`concrete`,13:`concrete`}[t];this.add(e,n??(e.material.map?`concrete`:`metal`))})}contacts(e,t){this.root??=oT(this.items);let n=[];cT.ray.copy(e),cT.far=t;let r=n=>n.containsPoint(e.origin)||e.intersectBox(n,lT)&&lT.distanceToSquared(e.origin)<=t*t;function i(t){if(!r(t.box))return;sT.geometry=t.geometry,sT.matrixWorld.copy(t.matrix);let i=[];if(sT.raycast(cT,i),!i.length)return;let a=i.reduce((e,t)=>e.distance<t.distance?e:t),o=a.face.normal.clone().applyNormalMatrix(uT.getNormalMatrix(t.matrix));o.dot(e.direction)>0&&o.negate(),n.push({surface:t,point:a.point,depth:a.distance,material:t.material,normal:o,mesh:t.mesh})}function a(e){r(e.box)&&(e.items?e.items.forEach(i):(a(e.left),a(e.right)))}this.items.length&&a(this.root);for(let e of this.moving)e.mesh.updateWorldMatrix(!0,!1),e.box.copy(e.geometry.boundingBox).applyMatrix4(e.matrix),i(e);return n}};async function fT(){let e=new yp,t=Object.assign({"../assets/basement.webp":d8,"../assets/bottles.webp":f8,"../assets/entry.webp":p8,"../assets/loft.webp":m8,"../assets/market.webp":h8,"../assets/poster.webp":g8,"../assets/pub.webp":_8,"../assets/safehouse.webp":v8,"../assets/window.webp":y8,"../assets/workbench.webp":b8}),n=new u7(Object.assign({"../models/player/partner.glb":x8,"../models/player/survivor.glb":S8,"../models/zombies/biter.glb":C8,"../models/zombies/brute.glb":w8,"../models/zombies/limper.glb":T8,"../models/zombies/runner.glb":E8,"../models/zombies/stalker.glb":ex,"../models/zombies/weaver.glb":tx})),[r]=await Promise.all([Promise.all(Object.entries(t).map(async([t,n])=>{let r=t.split(`/`).pop().split(`.`)[0],i=await e.loadAsync(n);return i.colorSpace=gn,i.anisotropy=4,[r,i]})),n.load(`survivor`),n.load(`biter`)]);return{...Object.fromEntries(r),library:n}}var pT=class{constructor(e,t){this.renderer=new iy({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.camera=new om(20,1,1,145);let n=this.scene=new xa;n.background=new U(723731);let r=this.street=new xa;n.add(r);let i=this.ground=function(e,t){let n=new ci(768,512);n.texture.colorSpace=gn;let r={reflected:{value:n.texture},grain:{value:p7},time:{value:0},lamps:{value:m7},flash:{value:new B}},i=new of({uniforms:r,vertexShader:`
    varying vec3 world;
    varying vec4 clip;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      clip=projectionMatrix*viewMatrix*vec4(world,1.);
      gl_Position=clip;
    }`,fragmentShader:`
    uniform sampler2D reflected,grain;
    uniform vec4 lamps[${h7}];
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
      for(int i=0;i<${h7};i++){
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
    }`}),a=e9(e,new Sd(64,58).rotateX(-Math.PI/2),i,42,-.012,3),o=new U(394768);return{floor:a,reflect:function(e,r){let i=t.background;t.background=o,t.scale.y=-1,e.setRenderTarget(n),e.render(t,r),e.setRenderTarget(null),t.scale.y=1,t.background=i},uniforms:r}}(n,r);this.cover=new dT,this.house=function(e,t,n){let r=T7(e),i=new wc({map:t.safehouse,side:2}),a=new wc({map:t.workbench,side:2});function o(e,t,n,o,s,c,l=i){let u=new yd(o-e,s-t,c-n,Math.ceil(o-e)*2,Math.ceil(s-t)*2,Math.ceil(c-n)*2);return u.translate((e+o)/2,(t+s)/2,(n+c)/2),e9(r,cC(u,l===a),l)}o(0,-.046,0,14,0,8.32),o(0,0,0,14,3.6,.23);let s=i.clone();s.transparent=!0,o(13.63,0,.23,14,3.6,3.3,s),o(13.63,0,5.2,14,3.6,8.32,s),o(13.63,2.61,3.3,14,3.6,5.2,s),o(13.65,0,.23,14,.29,3.3),o(13.65,0,5.2,14,.29,8.32),o(12.83,.015,.27,13.62,2.65,2.54),o(.46,.012,.334,5.25,.94,1.52),o(6.06,.012,.334,10.08,.94,1.517),o(3.67,.01,5.56,5.54,.94,6.665),o(11.71,.01,7.28,13.47,.58,8.31);let c=s9(r,13.612,2.99,4.45,1.13,.46,`出 口`,`#213a33`,`#e7eed6`);c.rotation.y=-J/2,c.material.transparent=!0;let l=o(13.66,0,3.3,13.78,2.61,5.2,s);l.geometry.translate(-yb.x,0,-3.3),l.position.set(yb.x,0,3.3),o(8.75,.941,.59,9.95,.946,1.408,a),o(6.32,.941,.5,7.88,.946,1.48,a);let u=e9(r,new Sd(1.51,.432).rotateX(-J/2),E7(0xc6b18b),4.06,.949,.868);u.rotation.y=.116;let d=e9(r,new Sd(.66,.448).rotateX(-J/2),E7(8743251),4.84,.951,5.971);d.rotation.y=-.551;let f=T7(r),p=q(`brass`,0xc68e4d),m=q(`steel`,3486522);for(let e=0;e<4;e++){let t=8.131+.046*e,n=1.12+.047*Math.sin(e*4);X(f,p,t,.973,n,.017,.062),X(f,m,t,1.005,n,.014,.011,.005)}for(let[e,t]of[[4.165,6.506],[2.896,1.166]]){X(f,m,e,.975,t,.093,.064,.083),X(f,E7(0xffde99),e,1.101,t,.054,.181,.049),X(f,m,e,1.202,t,.077,.062,.057);for(let n of[-1,1])Z(f,m,[e+n*.074,1,t],[e+n*.063,1.198,t],.009);d9(f,e,1.089,t,.683,.749,0xffc46b,.279)}for(let e of r.children){if(!e.isMesh||e.geometry.type!==`BoxGeometry`||e===l)continue;e.geometry.computeBoundingBox();let t=e.geometry.boundingBox;t.max.y>.05&&n.add(e,t.max.y<1?`wood`:`concrete`)}n.add(l,`door`,!0),n.collect(f),m9(f);let h=[[`SMG`,9.239,1.032,.567,.228],[`Shotgun`,6.954,.998,1.123,-.133],[`Bat`,3.693,.907,1.022,.116],[`Revolver`,4.747,5.91,.414,-.55]].map(([e,t,n,i,a])=>{let o=T7(r,t,.956,n);o.rotation.y=a;let s=sS(o,e),c=e===`Bat`;return s.position.y=c?.043:.056,s.rotation.set(0,c?0:J/2,-J/2,`YXZ`),e===`SMG`&&s.scale.setScalar(1.1),f9(o,u9,2234644,c?.365:.091,0,.041,i*1.469,.311,.69),{anchor:o,name:e}});h.push(function(e,t){let{x:n,z:r,width:i,depth:a}=Cb,o=T7(e,n,0,r),s=q(`steel`,3748663),c=q(`enamel`,7942952),l=q(`brass`,0xb9935c);Y(o,s,0,.467,0,i-.084,.89,a-.106,.022);for(let e of[-1,1])for(let t=0;t<4;t++)Y(o,c,.471*e,.188+t*.198,.536,.915,.18,.024,.009),Y(o,s,.471*e,.235+t*.198,.559,.53,.045,.019),Y(o,l,.471*e,.251+t*.198,.574,.491,.014,.018);Y(o,q(`wood`,0xc09163),0,.903,0,i,.076,a,.012),Y(o,q(`rubber`,4799541),0,.947,.026,1.64,.012,.756,.005);for(let e of[-1,1])Y(o,l,0,.954,.026+e*.349,1.58,.003,.009),Y(o,l,e*.79,.954,.026,.009,.003,.707);Z(o,s,[.84,.944,-.47],[.84,1.64,-.47],.019),Z(o,s,[.84,1.64,-.47],[.34,1.94,-.39],.019),X(o,s,.34,1.889,-.39,.144,.124,.063),X(o,E7(0xffe4ad),.34,1.82,-.39,.135,.022),d9(o,.34,1.82,-.39,.77,.63,0xffbb71,.28),f9(o,u9,1642254,0,.009,.05,3.28,2.19,.93),t.collect(o),m9(o);let u=T7(o,0,.956,.034),d=sS(u,`Chainsaw`);return d.rotation.set(0,J/2-.103,-J/2,`YXZ`),d.position.set(-.506,.18,-.049),f9(u,u9,1183243,-.304,0,0,1.11,.595,.93),f9(u,u9,1183243,.239,0,.04,1.29,.326,.86),{anchor:u,name:`Chainsaw`}}(r,n));let g=d9(r,13.4,2.7,5.48,2.4,2.4,0xffb45b,.13),_=d9(r,4.15,1.12,6.51,1.3,1.3,0xff9642,.1);return(e,t)=>{let n=e.open?J*.476:0;e.elapsed===0&&(l.rotation.y=0),l.rotation.y+=(n-l.rotation.y)*(1-Math.exp(-t*11));let i=e.players.every(e=>e.x>13.35)?1:Math.min(1,l.rotation.y);s.opacity=i<.001?1:1-.86*i,c.material.opacity=1-i,s.depthWrite=s.opacity===1;for(let{anchor:t,name:n}of h)t.visible=!e.players.some(e=>e.weapon===n);g.material.opacity=.14+.013*Math.sin(e.elapsed*18),_.material.opacity=.074+.023*Math.sin(e.elapsed*12),r.visible=e.players.some(e=>e.x<35)}}(n,t,this.cover),this.loot=function(e,t,n){let r=T7(e);bw(r,t,25,.1,-J/2,8.3,`west`),bw(r,t,25,9.03,-J/2,9.54,`market`),bw(r,t,28.26,13.8,0,6.52,`bottles`,`国王街·波特兰中心`),bw(r,t,34.26,13.8,0,5.48,`market`),bw(r,t,39.89,13.8,0,5.78,`pub`),bw(r,t,45.01,13.8,0,4.46,`west`);let i=T7(e);(function(e,t){let n=T7(e,0,0,13.78);Y(n,dC,54.7,4.92,-1.32,10.6,9.84,2.66),Y(n,lC,54.7,.603,.008,10.6,1.206,.091);for(let e of[.178,1.197,3.55,6.61,9.65])Y(n,lC,54.7,e,.061,10.61,.13,.235);for(let e of[51.17,57.93]){xC(n,t,e,1.74,2.89,1.67);for(let r of[4.68,7.7])xC(n,t,e,r,2.915,1.98,e===57.93&&r>7);Y(n,uC,e,.335,.066,2.87,.12,.179)}for(let e of[4.83,7.78])xC(n,t,54.52,e,2.35,2.22);let r=54.52;a9(n,vC(t.entry),r,1.655,.139,2.884,3.31),Y(n,uC,r,3.277,.18,3.05,.191,.379);for(let e of[-1,1])Y(n,uC,r+e*1.12,1.602,.154,.46,3.19,.12),Y(n,lC,r+e*1.12,.16,.201,.527,.311,.199),Y(n,pC,r+e*.652,1.344,.2,.051,2.621,.083);for(let e of[.204,.829,2.327])Y(n,pC,r,e,.219,1.33,.053,.072);for(let e=-3;e<=3;e++)Y(n,pC,r+e*.175,.513,.203,.019,.622,.031);Y(n,lC,r,.074,.205,1.744,.144,.42);for(let e of[49.61,59.78]){X(n,pC,e,4.89,.18,.079,9.78);for(let t of[.33,2.7,5.7,8.7])X(n,mC,e,t,.181,.093,.059);Z(n,pC,[e,.27,.18],[e,.05,.41],.082)}Y(n,fC,48.32,4.2,-2.3,2.18,8.4,.27);for(let e=0;e<=14;e++)X(n,pC,47.24+e*.154,.781,.022,.023,1.56);for(let e of[.123,1.47])Y(n,pC,48.32,e,.034,2.17,.075,.067);yC(n,53.44,.36,19,2.12);let i=T7(e,48.246,0,15.457);i.rotation.y=-1.06;for(let e of[-1,1]){let t=T7(i,0,.462,e*.136);t.rotation.x=-e*.254,Y(t,q(`wood`,7690305),0,0,0,.597,.929,.047),Y(t,fC,0,.027,e*.025,.494,.788,.018);for(let n=0;n<6;n++)Y(t,uC,0,.286-n*.101,e*.035,n%3?.31:.397,n%3?.013:.037,.009)}yC(i,0,0,1.29,.94)})(i,t),function(e,t,n,r){let i=T7(e,n,0,r);Y(i,pC,0,1.248,0,1.08,2.496,.418,.048),Y(i,mC,0,.224,0,1.111,.45,.436),a9(i,vC(t.poster),0,1.28,.216,.983,1.575),s9(i,0,.665,.22,.984,.345,`夜间出行　注意安全`,`#3b262c`,`#f6e7dc`),Y(i,lC,0,2.29,.201,1.02,.445,.041),Y(i,fC,0,2.243,.225,.158,.09,.022),Y(i,pC,0,2.54,0,1.128,.077,.463),Y(i,E7(0xeed2bc),0,2.066,.225,.934,.018,.022),d9(i,0,1.99,.349,1.51,1.7,0xfecea6,.217,u9),yC(i,0,0,2.5,1.44);for(let e=0;e<4;e++)bC(i,.838+.25*Math.sin(1.5*e),.35*Math.cos(e*1.5),e)}(r,t,e8.x,e8.z),function(e){for(let[t,n,r]of[[60.78,19.85,-J/2],[60.46,30.27,J],[69.8,19.92,0]]){let i=T7(e,t,0,n);i.rotation.y=r,X(i,mC,0,2.36,0,.074,4.72,.051),X(i,pC,0,.24,0,.148,.49,.115);for(let e of[.06,.483,1.21,4.5])X(i,hC,0,e,0,e<1?.161:.09,.045);for(let e of[-1,1]){Y(i,q(`enamel`,0xad7625),e*.204,3.817,0,.316,.876,.267,.032);for(let t=0;t<3;t++){let n=4.083-t*.267;Z(i,fC,[e*.204,n,.122],[e*.204,n,.237],.123),Z(i,t?pC:CC,[e*.204,n,.236],[e*.204,n,.241],.09)}}d9(i,0,4.077,.29,1.8,1.02,0xfc4a24,.315),yC(i,0,0,1.41,1.094),Y(i,pC,0,2.592,.191,.499,.452,.246)}let t=o9(256,256,e=>{e.fillStyle=`#17161b`,e.fillRect(0,0,256,256),e.strokeStyle=`#484348`;for(let t of[95,103,116,126])e.lineWidth=t===116?4:2,e.beginPath(),e.arc(128,128,t,0,2*J),e.stroke();for(let t=-5;t<=5;t++)for(let n=-5;n<=5;n++)t*t+n*n<29&&(e.fillStyle=`#312e35`,e.fillRect(121+16*t,125+16*n,12,5))}),n=new bd(.372,32);for(let[r,i]of[[55.73,26.66],[32.2,22.27],[66.26,-8.31]]){let a=new hl(n,vC(t));a.rotation.x=-J/2,a.position.set(r,.006,i),e.add(a)}}(r);for(let e=0;e<5;e++)bw(r,t,71.6,9.8-e*8,-J/2,8,[`west`,`bottles`,`market`,`window`,`pub`][e]);bw(r,t,71.6,17.8,-J/2,8,`market`),bw(r,t,71.6,25.8,-J/2,8,`window`),bw(r,t,65.8,-24,0,11.6,`market`,`皇后街·士巴丹拿`),Y(r,hw,59.7,.45,-5.1,.6,.9,37.8),Y(r,gw,59.7,.94,-5.1,.68,.08,37.8),Y(r,hw,43,.32,31,58,.65,.51),Y(r,gw,43,.66,31,58,.025,.53);for(let e=0;e<8;e++)dw(r,18+e*6.65,32.72,0,e%5,!0);for(let[e,t,n,i]of[[7,14.38,13.9,11.98],[42.5,-5.14,35,37.8]]){Y(r,1316129,e,.07,t,n,.1,i);for(let a=0;a<6;a++){let o=e+n*(.31-a*.12),s=t+i*(.23-a%3*.09);Y(r,2303797,o,.473,s,1.67,.72,1.65),X(r,gw,o,.878,s,.638,.093);for(let e=0;e<7;e++)Y(r,hw,o,.952,s,.068,.037,1.175).rotation.y=e*J/7}}for(let e of[15,17,19,21,23])Y(r,2368557,e,1,-7.47,2.03,2,.34);for(let[e,t,n,i]of[[15.2,1.62,1.57],[25.06,19.46,0],[38.9,19.8,0,!0],[59.89,19.65,0],[61.25,14,1.57,!0],[69.7,6,-1.57],[61,-2,1.57,!0],[70,-10,-1.57,!0],[65,-22,0]])xw(r,e,t,n,i);for(let[e,t,n,i]of[[22.93,1,2,0xffe0bd],[23.9,9.35,3.17,0xffd6a3],[33,14.5,2.36,0xffbb70],[36,14.5,2.36,0xffbd89],[44.57,14.6,1.93,0xfff3ea]])d9(r,e,n,t,5.35,5.35,i,.4,u9),d9(r,e,n,t,2.12,2.12,i,.48);for(let[e,t,n,i,a,o,s]of[[47,2.62,21.47,6.28,4.7,0xc8daf5,.192],[51,.82,16.93,12.76,3.87,9082807,.103],[56.19,1.33,23.2,6.5,4.63,0xffaf66,.092],[37,1.35,23.49,9.2,3.912,0xba7d63,.127],[64,.95,.53,9,4.83,9937612,.132]])d9(r,e,t,n,i,a,o,s,u9);(function(e){for(let t=0;t<16;t++){let n=26.32+t*1.06;Y(e,2631729,n,.21,17,1.035,.4,.46),Y(e,4473396,n,.52,17,1.04,.45,.45,.085)}for(let t of[26,42.5])for(let n of[14.6,15.56,16.48])Y(e,3488049,t,.36,n,.46,.72,.93,.084);for(let t=0;t<5;t++){let n=27.53+t*3.33,r=15.47;yw(e,n,r,2.75,1.63),X(e,2892838,n,.36,r,.044,.72),X(e,q(`wood`,t?8733481:7745575),n,.76,r,.47,.077),t%2&&X(e,hw,n,1.52,r,.021,1.72),t===3&&X(e,8796971,n,2.34,r,1.185,.43,.046);for(let t of[-1,1]){let i=T7(e,n+t*.848,0,r+.23*t);i.rotation.y=.99+t*J/2-1.36;for(let e of[-.18,.18])for(let t of[-.18,.18])X(i,gw,e,t>0?.41:.214,t,.014,t>0?.82:.44);Y(i,8081724,0,.439,0,.44,.049,.44).userData.cover=`wood`;for(let e of[.654,.76,.865])Y(i,8079668,0,e,.196,.427,.08,.041).userData.cover=`wood`}}})(r),function(e){Y(e,pC,47.86,.036,20.109,5.77,.073,.584);for(let t=0;t<8;t++){let n=45.23+t*.628;Y(e,mC,n,.375,20.09,.208,.766,.364,.024),Y(e,pC,n,.744,20.09,.222,.108,.369),Y(e,fC,n,.513,20.272,.11,.291,.03),Y(e,E7(t%3?9778240:6142616),n,.617,20.294,.027,.086,.014),(t%3==0||t===4)&&SC(e,n)}let t=T7(e,50.312,0,20.114);Y(t,q(`enamel`,2900027),0,.824,0,.67,1.634,.327,.052),Y(t,uC,0,1.065,.168,.576,.992,.038),Y(t,fC,0,1.302,.19,.415,.316,.024);for(let e=0;e<6;e++)Y(t,pC,0,.734+.061*e,.19,.22+e%3*.09,.022,.012);X(t,pC,0,1.812,0,.063,.63);let n=T7(t,0,2.145,0);n.rotation.x=.52,Y(n,mC,0,0,0,1.313,.061,.72);for(let e of[-1,1])Y(n,q(`glass`,922658),e*.32,.035,0,.61,.026,.664);yC(t,0,0,1.82,1.03)}(r),mw(r,t8.x,t8.z,0,t8.length,s9),mw(r,68.4,-16.15,J/2,7.34,s9),Eb.forEach(([e,t],n)=>dw(r,e,t,n<2?0:J/2,n));for(let e of[24.55,27.92]){Z(r,1052181,[15,5.2,e],[61,5.2,e],.014);for(let e of[25,39,59.09])Z(r,1446427,[e,5.18,19.39],[e,5.18,31],.013)}for(let[e,t]of[[15.5,-3],[16.6,-3],[24.28,5.16],[24,-1.25]]){Y(r,q(`enamel`,2503990),e,.68,t,1.21,1.26,1.27,.052),Y(r,1578784,e,1.34,t,1.24,.124,1.32);for(let n of[.19,1.05])Y(r,gw,e,n,t,1.246,.036,1.3);for(let n=-3;n<=3;n++)Y(r,q(`rubber`,2499627),e+n*.156,1.421,t,.054,.048,1.227),Y(r,q(`steel`,3555651),e+n*.158,.644,t+.633,.024,.738,.026);Y(r,gw,e,.964,t+.66,.27,.106,.014),yw(r,e,t,2.97,2)}for(let e=0;e<7;e++)bC(r,21.25+Math.sin(e)*.683,.03+Math.cos(e)*.55,e);for(let e=0;e<190;e++){let t=23.57+Math.random()*34,n=20+Math.random()*.84;Y(r,e%4?3682089:7562846,t,.018,n,.04+Math.random()*.14,.01,.093).rotation.y=e}for(let{x:e,z:t}of Tb){let n=q(`enamel`,4999483);Y(r,n,e,.352,t,1.08,.689,.724,.048),Y(r,hw,e,.665,t,1.089,.026,.73),Y(r,n,e,.715,t,1.096,.099,.741,.024);for(let n of[-1,1]){for(let i of[.123,.667])Y(r,gw,e+.487*n,i,t,.108,.084,.758);Y(r,q(`brass`,8550996),e+.314*n,.645,t+.378,.099,.142,.052),Y(r,hw,e+.314*n,.638,t+.411,.064,.064,.016)}Y(r,hw,e,.425,t+.386,.35,.048,.056),yw(r,e,t,2.42,1.67);for(let n of[-1,1])Y(r,2171172,e+.34*n,.378,t,.083,.76,.734);Y(r,0xcfa96b,e,.54,t+.369,.21,.092,.014),d9(r,e,.961,t,1.8,1.21,0xffcc89,.24)}let a=T7(r,Sb.x,0,Sb.z);X(a,gw,.6,1.8,0,.066,3.6),s9(a,.6,3.19,.08,2.37,.67,`310　士巴丹拿线`,`#b2242d`,`#ffffff`),s9(a,.6,2.67,.08,2.37,.369,`皇后西街`);for(let e of[0,1.62,-1.62])Y(a,_w,.8,.024,e,.118,.039,1.33);d9(a,0,1.8,0,4,4,0xffb862,.34),n.collect(r),n.collect(i),m9(r,!0),m9(i,!0);let o=Tb.map(t=>{let n=sS(e,t.name),r=t.name===`Fire axe`;return n.position.set(t.x-(r?.36:.121),t.name===`LMG`?.872:.831,t.z),n.rotation.set(0,r?-.085:J/2+.12,-J/2,`YXZ`),{m:n,r:t}});return e=>{i.visible=!e.some(e=>e.x>=60&&e.z<13.8),o.forEach(({m:t,r:n})=>{t.visible=!e.some(e=>e.weapon===n.name)})}}(r,t,this.cover),this.rain=function(e){let t=1590,n=new Float32Array(t*6),r=[],i=new ys;for(let e=0;e<t;e++)r.push([Math.random()*31-15.5,Math.random()*11,Math.random()*31-15.5,.06+Math.random()*.23]);let a=new Float32Array(t*6);for(let e=0;e<t;e++){let t=.31+.96*Math.random();a.fill(t,e*6,e*6+3),a.fill(.048,e*6+3,e*6+6)}i.setAttribute(`color`,new ns(a,3)),i.setAttribute(`position`,new ns(n,3).setUsage(Sn));let o=new ad(i,new bu({color:0xe2eafa,opacity:.46,vertexColors:!0,transparent:!0,depthWrite:!1,blending:2}));return o.frustumCulled=!1,e.add(o),function(e,a,s){if(o.visible=!!s,s){for(let i=0;i<t;i++){let t=r[i];t[1]-=s*(10+16*t[3]),t[0]-=s*2.14,t[1]<0&&(t[1]+=11,t[0]=Math.random()*31-15.5,t[2]=Math.random()*31-15.5);let o=t[0]+e,c=t[2]+a,l=o<14&&c<20?0:t[3],u=i*6;n[u]=o,n[u+1]=t[1],n[u+2]=c,n[u+3]=o+.174*l,n[u+4]=t[1]+l,n[u+5]=c+.005*l}i.attributes.position.needsUpdate=!0}}}(n),this.fx=new iT(n,i),this.actors=new Map,this.spares=[],this.library=t.library,this.crowd=new ox(n),this.focus=new B,this.ray=new ah,this.plane=new ec(new B(0,1,0),-1.19),n.add(new xp(0xfff4ea,6642800,1.22));let a=new pm(0xffddbb,1.25);a.position.set(1,5,-3),n.add(a);let o=new pm(0xbccfff,2.75);o.position.set(3,1,-1),n.add(o),r.add(new xp(0xd3ddff,9143193,.86));let s=this.hero=new um(0xffd3a2,2.2,4,1.4);n.add(s),this.playerZoom=1,this.quality=1,this.slowFrames=0,this.resize(),window.addEventListener(`resize`,()=>this.resize())}resize(){this.renderer.setPixelRatio(Math.min(devicePixelRatio*this.quality,1.75,Math.sqrt(32e5/innerWidth/innerHeight))),this.renderer.setSize(innerWidth,innerHeight,!1),this.reflectionAt=null,function(e,t){e.aspect=t,e.fov=2*Math.atan(Math.max(856,1080/t)/2/nC)*180/J,e.updateProjectionMatrix()}(this.camera,innerWidth/innerHeight)}screen({x:e,y:t,z:n},r=0){let i=new B(e,(t||0)+r,n).project(this.camera);return{x:(.5+i.x*.5)*innerWidth,y:(.5-i.y*.5)*innerHeight}}zoomAt(e,t,n){e.rangeTest&&this.playerZoom===1&&n<1&&(this.rangeFocus=this.aimPoint(t)),this.playerZoom=Math.max(.36,Math.min(1,this.playerZoom*n))}aimPoint(e){return this.ray.setFromCamera({x:e.x*2/innerWidth-1,y:1-e.y*2/innerHeight},this.camera),this.ray.ray.intersectPlane(this.plane,new B)}aim(e,t){let n=this.aimPoint(t);return!n||Math.hypot(n.x-e.x,n.z-e.z)<.125*this.zoom?e.angle:Math.atan2(n.x-e.x,n.z-e.z)}sight(e,t,n){let r=this.aim(e,t),i=function(e,t){let n,r=1/0;for(let i of t){let t=uy(i);if(!(!t||e.distanceSqToPoint(t.waist)>3))for(let a of dy){let[o,,s,c,l]=a;if(!t[c])continue;let u=e.distanceSqToSegment(t[s],t[c],sy,cy);if(u>(l+(s===`waist`?.035:0))**2)continue;let d=(i.hp>0?0:2)+u/(l*l)+1e-4*e.origin.distanceTo(sy);d<r&&(r=d,n={a:i,zone:a,point:sy.clone()})}}return n}(this.ray.ray,n);if(!i)return{angle:r};let{x:a,y:o,z:s}=i.point,c=Math.max(.18,Math.hypot(a-e.x,s-e.z));return{angle:Math.atan2(a-e.x,s-e.z),slope:(o-1.38)/c,focus:i}}draw(e,t,n=[]){let{scene:r,street:i,actors:a,camera:o,renderer:s,ground:c}=this,l=e.players[0],d=e.players[1]||l,f=e.started;f&&t>.034&&this.quality>.61?(this.slowFrames++,this.slowFrames>36&&(this.quality-=.2,this.slowFrames=0,this.resize())):t<.029&&(this.slowFrames=Math.max(0,this.slowFrames-2));let p=new Set([...e.players,...e.enemies]);for(let[e,t]of a)p.has(e)||(e.monster&&t.skin===t.behavior&&this.spares.length<24?(t.request++,t.root.removeFromParent(),t.entity=null,t.initialPose=t.frozen=null,this.spares.push(t)):t.dispose(),a.delete(e));for(let t of p){if(!a.has(t)){let n=e.rangeTest&&t.monster?o6[t.variant]:void 0,i=t.monster&&(!n||n===t.style.id)?this.spares.findIndex(e=>e.behavior===t.style.id):-1;if(i>=0){let[e]=this.spares.splice(i,1);e.recycle(t),r.add(e.root),a.set(t,e)}else a.set(t,new tC(r,t,t===e.players[1],this.library,n))}let n=a.get(t);n.root.visible=!t.monster||!!t.ragdoll?.falling||e.players.some(e=>u(t,e)<vb+4),n.root.visible&&n.advance(e.elapsed,t.monster?Math.min(...e.players.map(e=>u(e,t))):0)}this.house(e,t),this.fx.update(t);for(let e of n)this.fx.event(e);let m=this.fx.shake,h=new B((l.x+d.x)/2+(f?.24:.44),0,(l.z+d.z)/2+.1),g=l===d?this.playerZoom:Math.max(1,.72+u(l,d)/13);e.rangeTest&&l===d&&(g*=Math.max(1,Math.min(1.24,1.6/o.aspect)),h.x+=6.05,h.z+=6.45,this.rangeFocus&&h.lerp(this.rangeFocus,1-this.playerZoom)),e.elapsed===0&&(this.focus.copy(h),this.zoom=g),this.focus.lerp(h,1-Math.exp(-t*9)),this.zoom+=(g-this.zoom)*(1-Math.exp(-t*6));let _=this.focus.x,v=this.focus.z;sC(o,_+m*(Math.random()-.5),v+m*(Math.random()-.5),this.zoom),this.crowd.draw(a,o),this.hero.position.set(l.x-.3,2.7,l.z-.86),i.visible=f,c.floor.visible=f,f?(this.loot(e.players),c.uniforms.time.value=e.elapsed,(!this.reflectionAt||this.reflectionAt.distanceTo(o.position)>.017)&&(c.reflect(s,o),this.reflectionAt=o.position.clone()),this.rain(_,v,t)):this.rain(0,0,0),s.render(r,o)}reset(){this.fx.update(100),this.rangeFocus=null,this.playerZoom=1}},Q=e=>document.getElementById(e),mT=new aT,hT=new Set,gT=new Set,_T={x:innerWidth*.61,y:innerHeight*.46,active:!1,down:!1},vT=new URLSearchParams(location.search).get(`range`),$,yT,bT=!1,xT=!1,ST=0,CT=!1,wT=[0,0],TT=[0,0],ET=function(e,t,n){let r=g(`zombies`),a=g(`pauseMenu`),o=g(`zType`),s=g(`zStatus`),l=[];for(let e of ui)o.add(new Option(e.label,e.id));function u(){let t=e(),n=t.zombieSettings[o.value];for(let{key:e,input:t,output:r,unit:i,step:a}of l)t.value=n[e],r.value=n[e].toFixed(a<1?2:0)+` `+i,t.setAttribute(`aria-valuetext`,r.value);g(`zAttack`).checked=n.attack,g(`zChase`).checked=n.chase,g(`zInfo`).checked=!!t.zombieInfo,g(`zCount`).textContent=`场上测试丧尸 `+t.enemies.filter(e=>e.test&&e.hp>0).length+` 只`,g(`zHint`).textContent=t.holdTargets?`靶场已暂停追击，返回游戏后按 G 启动。`:`修改对同类丧尸立即生效。生成的测试丧尸会攻击玩家，不计入击杀。`}function d(t){let n=e();(function(e,t,n){let r=e.zombieSettings[t],a=i({[t]:{...r,...n}})[t];if(a.health!==r.health)for(let t of e.enemies)t.hp>0&&t.tuning===r&&(t.hp=Math.max(1,Math.round(t.hp*a.health/r.health)));Object.assign(r,a)})(n,o.value,t),u();try{localStorage.setItem(h,JSON.stringify(n.zombieSettings)),s.textContent=`已保存到本机`}catch{s.textContent=`仅本次生效`}}for(let[e,[t,n,r,i,a,o]]of Object.entries(Cm)){let s=g([`health`,`speed`,`damage`,`attackRate`].includes(e)?`zBattle`:[`impulse`,`slide`,`resistance`].includes(e)?`zImpact`:`zSense`),c=document.createElement(`label`),u=document.createElement(`input`),f=document.createElement(`output`);Object.assign(u,{id:`z-`+e,type:`range`,min:r,max:i,step:a,value:n}),c.textContent=t,c.htmlFor=u.id,f.htmlFor.add(u.id),s.append(c,f,u),l.push({key:e,input:u,output:f,unit:o,step:a}),u.oninput=()=>d({[e]:u.valueAsNumber})}o.onchange=()=>{u(),s.textContent=``},g(`zAttack`).onchange=e=>d({attack:e.target.checked}),g(`zChase`).onchange=e=>d({chase:e.target.checked}),g(`zInfo`).onchange=t=>e().zombieInfo=t.target.checked,g(`zReset`).onclick=()=>d(i()[o.value]),g(`zClear`).onclick=()=>{(function(e){e.enemies=e.enemies.filter(e=>!e.test||(c(e),!1))})(e()),u(),s.textContent=`已清除测试丧尸`};for(let[t,n]of[[`zOne`,1],[`zFive`,5],[`zAll`,6]])g(t).onclick=()=>{let r=p(e(),t===`zAll`?null:o.selectedIndex,n);u(),s.textContent=`已生成 `+r+` 只`+(r<n?`，附近空间不足`:``)};function f(){r.hidden=!0,a.hidden=!1}return g(`openZombies`).onclick=()=>{s.textContent=``,u(),a.hidden=!0,r.hidden=!1,o.focus()},g(`zBack`).onclick=()=>{f(),n(),g(`openZombies`).focus()},g(`zResume`).onclick=t,f}(()=>$,()=>tE(!1),()=>{yT.draw($,0),tE(!0)}),eE=function(e,t){let n=document.getElementById(`pauseMenu`),r=document.getElementById(`movement`),i=document.getElementById(`openMovement`),a=document.getElementById(`movementStatus`),o=[];function s(){let t=e().movement;for(let{mode:e,key:n,input:r,output:i}of o){let a=t[e][n],[,o,s]=S[n];r.value=a,i.value=a.toFixed(s)+` `+o,r.setAttribute(`aria-valuetext`,i.value)}for(let e of[`walk`,`run`]){let{speed:n,step:r}=t[e];document.getElementById(e+`Cadence`).textContent=(n/r).toFixed(2)+` 步/秒`}}function c(){s();try{localStorage.setItem(x,JSON.stringify(e().movement)),a.textContent=`已保存到本机`}catch{a.textContent=`本机存储不可用，设置仅在本次打开期间有效`}}for(let[t,n]of Object.entries(y)){let r=document.getElementById(t+`Controls`);for(let[i,[a,s,l]]of Object.entries(n)){let n=document.createElement(`label`),u=document.createElement(`input`),d=document.createElement(`output`),f=t+`-`+i;Object.assign(u,{type:`range`,min:a,max:s,step:l,id:f}),n.htmlFor=f,n.textContent=S[i][0],d.setAttribute(`for`,f),r.append(n,d,u),o.push({mode:t,key:i,input:u,output:d}),u.oninput=()=>{e().movement[t][i]=u.valueAsNumber,c()}}}function l(){r.hidden=!0,n.hidden=!1}return i.onclick=()=>{s(),n.hidden=!0,r.hidden=!1,o[0].input.focus()},document.getElementById(`movementReset`).onclick=()=>{e().movement=b(),c()},document.getElementById(`movementBack`).onclick=()=>{l(),i.focus()},document.getElementById(`movementResume`).onclick=t,l}(()=>$,()=>tE(!1));function tE(e){bT=e,CT=!1,hT.clear(),gT.clear(),_T.down=!1,wT=TT=[0,0],document.querySelectorAll(`.stick i`).forEach(e=>e.style.transform=``),eE(),ET(),Q(`overlay`).hidden=!e;let t=$.end;Q(`openZombies`).hidden=!!t,Q(`openMovement`).hidden=!!t,Q(`wardrobe`).hidden=!!t,e&&!t&&(iE.replaceChildren(),$.players.forEach((e,t)=>iE.add(new Option(`玩家 `+(t+1),t))),$.enemies.length&&iE.add(new Option(`全部在场丧尸`,`all`)),$.enemies.forEach((e,t)=>{let n=s6[yT.actors.get(e)?.behavior]??`丧尸`;iE.add(new Option(t+1+` · `+n+` · `+(e.hp>0?Math.ceil(e.hp)+` 点生命`:`倒地`),$.players.length+t))}),sE()),Q(`title`).textContent={escaped:`搭上末班车`,fallen:$.players.length===1?`你倒下了`:`全员倒下`,missed:`错过末班车`}[t]||`夜班末车`,Q(`instructions`).hidden=!!t,Q(`resume`).hidden=!!t,Q(`join`).hidden=!!t||$.rangeTest||$.players.length===2,Q(`range`).textContent=$.rangeTest?`返回主游戏`:`进入靶场`,Q(`restart`).textContent=$.rangeTest?`重置靶场`:`重新开始`,Q(`chase`).hidden=!!t||!$.holdTargets||!$.enemies.some(e=>e.hp>0),Q(`instructions`).lastElementChild.hidden=$.rangeTest,Q(`summary`).textContent=t?`击杀 `+$.players.reduce((e,t)=>e+t.kills,0)+` 只丧尸　·　用时 `+mE(900-$.time):``,mT.update(xT||bT,$.started),document.body.style.cursor=e?`auto`:`none`}function nE(e=$.rangeTest){$=new u8(Math.random,{rangeTest:e,rangeWeapon:$.players[0].weapon,movement:$.movement,zombies:$.zombieSettings,library:yT.library,cover:yT.cover}),yT.reset(),_T.active=!1,tE(!1),yT.draw($,0),_E()}function rE(){xT=!xT,Q(`mute`).textContent=xT?`音效已关`:`音效已开`,mT.update(xT||bT,$.started)}var iE=Q(`subject`),aE=Q(`costume`);for(let[e,t]of Object.entries(s6))aE.add(new Option(t,e));function oE(){return iE.value===`all`?$.enemies:[...$.players,...$.enemies].slice(+iE.value,+iE.value+1)}function sE(){let e=yT.actors.get(oE()[0]);e&&(aE.value=e.skin),Q(`skinState`).textContent=`仅更换外观，动作和属性保持不变`}async function cE(e){let t=oE().map(e=>yT.actors.get(e)).filter(Boolean);if(t.length){Q(`skinState`).textContent=`加载中…`,Q(`applySkin`).disabled=Q(`importSkin`).disabled=!0;try{let n=e?await yT.library.importSkin(e):aE.value;e&&(aE.add(new Option(e.name,n)),aE.value=n),(await Promise.all(t.map(e=>e.setSkin(n)))).some(Boolean)&&(bT&&yT.draw($,0),Q(`skinState`).textContent=`已应用 · `+aE.selectedOptions[0].text)}catch(e){Q(`skinState`).textContent=/[一-龥]/.test(e.message)?e.message:`载入失败，请检查模型文件和网络连接`}finally{Q(`applySkin`).disabled=Q(`importSkin`).disabled=!1}}}function lE(e){bT||e.pointerType===`touch`||Object.assign(_T,{x:e.clientX,y:e.clientY,active:!0})}iE.onchange=sE,Q(`applySkin`).onclick=()=>cE(),Q(`importSkin`).onclick=()=>Q(`skinFile`).click(),Q(`skinFile`).onchange=e=>{let t=e.target.files[0];e.target.value=``,t&&cE(t)},Q(`pause`).onclick=()=>tE(!0),Q(`resume`).onclick=()=>tE(!1),Q(`restart`).onclick=()=>nE(),Q(`range`).onclick=()=>nE(!$.rangeTest),Q(`chase`).onclick=()=>{$.holdTargets=!1,tE(!1)},Q(`join`).onclick=()=>{$.join(),tE(!1)},Q(`mute`).onclick=rE,window.addEventListener(`blur`,()=>{yT&&!bT&&tE(!0)}),window.addEventListener(`keydown`,e=>{if(!bT&&e.code===`Tab`&&e.preventDefault(),!e.repeat&&yT){if(mT.start(),!bT&&$.rangeTest&&e.code===`KeyT`)return nE();e.code===`Enter`&&$.end?nE():(e.code===`Escape`&&!$.end&&tE(!bT),e.code===`KeyM`&&rE(),bT||(e.code===`KeyJ`&&!$.rangeTest&&$.join(),e.code===`KeyG`&&$.rangeTest&&($.holdTargets=!1),hT.add(e.code),gT.add(e.code)))}}),window.addEventListener(`keyup`,e=>hT.delete(e.code)),window.addEventListener(`pointermove`,lE),Q(`game`).addEventListener(`wheel`,e=>{if(!yT||bT||$.players.length>1||e.ctrlKey)return;e.preventDefault();let t=e.deltaMode===0?e.deltaY*.0015:Math.sign(e.deltaY)*.12;yT.zoomAt($,{x:e.clientX,y:e.clientY},Math.exp(t))},{passive:!1}),Q(`game`).onpointerdown=e=>{mT.start(),e.pointerType!==`touch`&&e.button===0&&(lE(e),_T.down=!0,gT.add(`fire`))},window.addEventListener(`pointerup`,e=>{e.pointerType!==`touch`&&(_T.down=!1)}),Q(`run`).onpointerdown=e=>{Q(`run`).setPointerCapture(e.pointerId),CT=!0},Q(`run`).onlostpointercapture=()=>{CT=!1},Q(`use`).onpointerdown=()=>{mT.start(),gT.add(`KeyE`)},Q(`reload`).onpointerdown=()=>gT.add(`KeyR`);for(let e of[`move`,`aim`]){let t=Q(e);function n(n,r=!1){if(!t.hasPointerCapture(n.pointerId)&&!r)return;let i=t.getBoundingClientRect(),a=n.clientX-i.x-i.width/2,o=n.clientY-i.y-i.height/2,s=Math.max(32,Math.hypot(a,o)),c=r?[0,0]:[a/s,o/s];t.firstElementChild.style.transform=`translate(`+c[0]*32+`px,`+c[1]*32+`px)`,e===`aim`?TT=c:wT=c}t.onpointerdown=e=>{mT.start(),t.setPointerCapture(e.pointerId),n(e)},t.onpointermove=e=>n(e),t.onlostpointercapture=e=>n(e,!0)}var uE=(e,t)=>Number(hT.has(e))-Number(hT.has(t));function dE(e,t){let n=Math.SQRT1_2/Math.max(1,Math.hypot(e,t));return{dx:(e-t)*n,dz:(e+t)*n}}function fE(e,t){let n=t===1,r,i,a;if(n){r=dE(uE(`ArrowRight`,`ArrowLeft`),uE(`ArrowDown`,`ArrowUp`));let t=$.enemies.filter(t=>t.hp>0&&u(t,e)<11).sort((t,n)=>u(t,e)-u(n,e))[0];t&&(i=Math.atan2(t.x-e.x,t.z-e.z))}else if(r=dE(uE(`KeyD`,`KeyA`)+wT[0],uE(`KeyS`,`KeyW`)+wT[1]),_T.active&&!TT[0]&&!TT[1]&&(a=e.weapon&&!f4[e.weapon].melee?yT.sight(e,yy(e,_T,innerHeight),$.enemies):null,i=a?.angle??yT.aim(e,_T)),TT[0]||TT[1]){let{dx:e,dz:t}=dE(TT[0],TT[1]/.74);i=Math.atan2(e,t)}let o=n?hT.has(`Period`):_T.down;return{...r,run:n?hT.has(`ShiftRight`):CT||hT.has(`ShiftLeft`)||$.players.length===1&&hT.has(`ShiftRight`),sight:a,angle:i,fire:o,pressed:n?hT.has(`Period`):gT.has(`fire`)||Math.hypot(...TT)>.4,use:gT.has(n?`Slash`:`KeyE`),reload:gT.has(n?`Comma`:`KeyR`)}}var pE=e=>String(e).padStart(2,`0`),mE=e=>pE(Math.floor(Math.ceil(e)/60))+`:`+pE(Math.ceil(e)%60);function hE(e,t){let n=f4[t?.weapon];if(e.hidden=!n||!!n.melee,e.hidden)return;let r=t.loading?(Math.ceil(t.loading*10)/10).toFixed(1):``;e.classList.toggle(`refilling`,!!t.loading),t.loading&&e.style.setProperty(`--loaded`,(1-t.loading/t.refill.total)*100+`%`);let i=t.weapon+`:`+t.ammo+`:`+r;if(e.dataset.state===i)return;e.dataset.state=i;let a=Math.min(16,n.capacity);e.style.color=t.ammo<=2?`#d6a86f`:``,e.innerHTML=`<span>`+pE(t.ammo)+`</span><span class="rounds `+(a>8?`many`:``)+(t.weapon===`Shotgun`?` shotgun`:``)+`">`+Array.from({length:a},(e,r)=>`<i class="`+(r*n.capacity/a>=t.ammo?`spent`:``)+`"></i>`).join(``)+`</span><small>`+(t.loading?`换弹中 `+r+` 秒`:t.ammo?``:`弹匣已空`)+`</small>`}function gE(e,t){let n=t&&$.interaction(t);if(e.hidden=!n,!n)return;let r=yT.screen(n,.47);e.style.left=r.x+`px`,e.style.top=r.y+`px`,e.lastElementChild.textContent=n.name}function _E(){let[e,t]=$.players,n=e.weapon||t?.weapon,r=e.x<14?`安全屋`:e.x>=60?`士巴丹拿大道`:e.z<17&&e.x<25?`滑铁卢巷`:`国王西街`;Q(`task`).textContent=$.started?u(e,Sb)<5?`登上 310 路有轨电车`:`前往皇后西街与士巴丹拿大道交口的车站`:n?`准备好后打开房门`:`拿起武器，或直接开门离开`,($.rangeTest||$.zombieInfo||Q(`distances`).childElementCount)&&function(e){let t=Q(`distances`),n=$.enemies.filter(t=>t.hp>0&&t.rig&&($.rangeTest||$.zombieInfo&&u(t,e)<16));for(;t.childElementCount>n.length;)t.lastChild.remove();n.forEach((n,r)=>{let i=t.children[r]||t.appendChild(document.createElement(`span`)),a=yT.screen(n.rig.skull,.42);i.className=`label`,i.style.left=a.x+`px`,i.style.top=a.y+`px`,i.textContent=($.zombieInfo?n.style.label+` · `+m[n.state]+` · `:``)+u(n,e).toFixed(1)+` 米 · `+Math.ceil(n.hp)+` 点生命`})}(e),$.rangeTest&&(Q(`task`).textContent=$.holdTargets&&$.enemies.some(e=>e.hp>0)?`G 开始追击   ·   T 重置靶场`:`T 重置靶场`),$.rangeTest&&e.weapon===`Chainsaw`&&(Q(`task`).textContent=`按住攻击键切割   ·   `+Q(`task`).textContent),(e.grabbedBy||t?.grabbedBy)&&(Q(`task`).textContent=`拉开距离或攻击丧尸来挣脱`),Q(`clock`).hidden=!$.started||$.rangeTest,Q(`clock`).textContent=mE($.time),Q(`district`).textContent=$.rangeTest?`靶场`:r,Q(`reticle`).hidden=!_T.active||!e.weapon;let i=yy(e,_T,innerHeight),a=vy(e,f4[e.weapon]);Q(`reticle`).style.setProperty(`--gap`,Math.min(62,94*Math.sqrt(a))+`px`),Q(`reticle`).style.left=i.x+`px`,Q(`reticle`).style.top=i.y+`px`,Q(`reticle`).classList.toggle(`loading`,e.loading>0),Q(`damage`).style.opacity=Math.min(1,e.hit*1.75+Math.max(0,(55-e.hp)/120)),gE(Q(`action`),e),gE(Q(`partner`),t),hE(Q(`ammo`),e),hE(Q(`ammo2`),t);let o=Q(`compass`);if(o.hidden=$.rangeTest||!$.started||u(e,Sb)<2.5||!(hT.has(`Tab`)||e.x>45),!o.hidden){let t=e.x<14?{x:14,z:4.25}:e.z<17.9&&e.x<25?{x:22,z:19}:e.x<42&&e.z>20.4?{x:43.9,z:21.6}:e.x<51&&e.z>20.35?{x:43.9,z:18.8}:e.x<60?{x:63,z:18.9}:Sb,n=yT.screen(e),r=yT.screen(t);o.style.transform=`translate(-50%,-50%) rotate(`+Math.atan2(r.x-n.x,n.y-r.y)+`rad) translateY(-95px)`}document.body.style.cursor=_T.active&&!e.weapon?`default`:`none`}function vE(e){let t=Math.max(0,Math.min((e-ST)/1e3,.105));if(ST=e,!bT&&t>0){let e=Math.max(1,Math.ceil(t*90));for(let n=0;n<e;n++)$.tick(t/e,$.players.map(fE)),gT.clear();let n=$.events.splice(0);mT.update(xT,$.started,$.players),n.forEach(e=>mT.play(e)),yT.draw($,t,n),_E(),$.end&&tE(!0)}requestAnimationFrame(vE)}try{yT=new pT(Q(`game`),await fT()),$=new u8(Math.random,{rangeTest:vT!==null,movement:C(),zombies:_(),rangeWeapon:vT,library:yT.library,cover:yT.cover}),yT.draw($,0),Q(`loading`).hidden=!0,Q(`hud`).hidden=!1,requestAnimationFrame(vE)}catch(e){throw Q(`loading`).textContent=`加载失败，请检查浏览器是否支持 WebGL 2，然后刷新页面。`,e}