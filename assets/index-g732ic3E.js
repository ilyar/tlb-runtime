(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function t(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(n){if(n.ep)return;n.ep=!0;const r=t(n);fetch(n.href,r)}})();const et=""+new URL("flow-l5-SVrH8.wasm",import.meta.url).href,tt=""+new URL("decode.worker-BJyJ2bx6.js",import.meta.url).href;function st(i){const e=tt;return new Worker(e,{type:"module"})}const se=(i,e)=>e.some(t=>i instanceof t);let ye,we;function it(){return ye||(ye=[IDBIndex,IDBObjectStore,IDBCursor,IDBDatabase,IDBTransaction])}function nt(){return we||(we=["advance","continue","continuePrimaryKey"].map(i=>IDBCursor.prototype[i]))}const ie=new WeakMap,X=new WeakMap,V=new WeakMap;function rt(i){const e=new Promise((t,s)=>{const n=()=>{i.removeEventListener("success",r),i.removeEventListener("error",o)},r=()=>{t(_(i.result)),n()},o=()=>{s(i.error),n()};i.addEventListener("success",r),i.addEventListener("error",o)});return V.set(e,i),e}function ot(i){if(ie.has(i))return;const e=new Promise((t,s)=>{const n=()=>{i.removeEventListener("complete",r),i.removeEventListener("error",o),i.removeEventListener("abort",o)},r=()=>{t(),n()},o=()=>{s(i.error||new DOMException("AbortError","AbortError")),n()};i.addEventListener("complete",r),i.addEventListener("error",o),i.addEventListener("abort",o)});ie.set(i,e)}let ne={get(i,e,t){if(i instanceof IDBTransaction){if(e==="done")return ie.get(i);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return _(i[e])},set(i,e,t){return i[e]=t,!0},has(i,e){return i instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in i}};function je(i){ne=i(ne)}function at(i){return nt().includes(i)?function(...e){return i.apply(re(this),e),_(this.request)}:function(...e){return _(i.apply(re(this),e))}}function lt(i){return typeof i=="function"?at(i):(i instanceof IDBTransaction&&ot(i),se(i,it())?new Proxy(i,ne):i)}function _(i){if(i instanceof IDBRequest)return rt(i);if(X.has(i))return X.get(i);const e=lt(i);return Object.is(e,i)||(X.set(i,e),V.set(e,i)),e}const re=i=>V.get(i);function ct(i,e,{blocked:t,upgrade:s,blocking:n,terminated:r}={}){const o=indexedDB.open(i,e),d=_(o);return s&&o.addEventListener("upgradeneeded",a=>{s(_(o.result),a.oldVersion,a.newVersion,_(o.transaction),a)}),t&&o.addEventListener("blocked",a=>t(a.oldVersion,a.newVersion,a)),d.then(a=>{r&&a.addEventListener("close",()=>r()),n&&a.addEventListener("versionchange",l=>n(l.oldVersion,l.newVersion,l))}).catch(()=>{}),d}const dt=["get","getKey","getAll","getAllKeys","count"],ht=["put","add","delete","clear"],Z={};function $e(i,e){if(!(i instanceof IDBDatabase&&!(e in i)&&typeof e=="string"))return;if(Z[e])return Z[e];const t=e.replace(/FromIndex$/,""),s=e!==t,n=ht.includes(t);if(!(t in(s?IDBIndex:IDBObjectStore).prototype)||!(n||dt.includes(t)))return;const r=async function(o,...d){const a=this.transaction(o,n?"readwrite":"readonly");let l=a.store;return s&&(l=l.index(d.shift())),(await Promise.all([l[t](...d),n&&a.done]))[0]};return Z[e]=r}je(i=>({...i,get:(e,t,s)=>$e(e,t)||i.get(e,t,s),has:(e,t)=>!!$e(e,t)||i.has(e,t)}));const pt=["advance","continue","continuePrimaryKey"],xe={},oe=new WeakMap,qe=new WeakMap,ut={get(i,e){if(!pt.includes(e))return i[e];let t=xe[e];return t||(t=xe[e]=function(...s){oe.set(this,qe.get(this)[e](...s))}),t}};async function*ft(...i){let e=this;if(e instanceof IDBCursor||(e=await e.openCursor(...i)),!e)return;e=e;const t=new Proxy(e,ut);for(qe.set(t,e),V.set(t,re(e));e;)yield t,e=await(oe.get(t)||e.continue()),oe.delete(t)}function ke(i,e){return e===Symbol.asyncIterator&&se(i,[IDBIndex,IDBObjectStore,IDBCursor])||e==="iterate"&&se(i,[IDBIndex,IDBObjectStore])}je(i=>({...i,get(e,t,s){return ke(e,t)?ft:i.get(e,t,s)},has(e,t){return ke(e,t)||i.has(e,t)}}));function mt(i,e=2){const t=ct(i,e,{upgrade(s,n,r,o){n<1&&s.createObjectStore("blocks",{keyPath:"id"}),n<2&&(r??0)>=2&&o.objectStore("blocks").createIndex("added","added")},blocking(){t.then(s=>s.close())}});return t}class gt{constructor(){this.tail=Promise.resolve()}run(e){const t=this.tail.then(e);return this.tail=t.then(()=>{},()=>{}),t}}const _e=24;class R extends Error{}function Ae(i,e){const t=e.type==="put"?e.block.id:e.id,s=i.find(o=>o.id===t),n={id:t,type:e.type};if(e.type==="remove")return{change:n,remove:t};if(e.type==="annotate"){if(!s)throw new R("Block already removed");if(e.note!==null&&s.note===null&&i.filter(o=>o.note!==null).length>=_e-1)throw new R("Unpin a block to make room");return{change:n,save:{...s,note:e.note?.slice(0,240)??null}}}if(e.block.bytes.byteLength>1048576)throw new R("Block exceeds the 1 MiB limit");const r=!s&&i.length>=_e?i.filter(o=>o.note===null).sort((o,d)=>o.added-d.added)[0]?.id:void 0;return{change:n,save:{...e.block,note:s?.note??null},remove:r}}class he{constructor(){this.memory=new Map,this.listeners=new Set,this.writes=new gt}get temporary(){return!this.db}static async create(e="ton-flow",t=mt){const s=new he;try{s.db=await t(e),typeof BroadcastChannel<"u"&&(s.channel=new BroadcastChannel(e),s.channel.onmessage=n=>s.notify(n.data))}catch{s.fallback()}return s}fallback(){this.db?.close(),this.db=void 0,this.channel?.close(),this.channel=void 0}notify(e){for(const t of this.listeners)t(e)}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}close(){this.fallback(),this.listeners.clear()}async get(e){if(this.db)try{const t=await this.db.get("blocks",e);return t&&this.memory.set(e,t),t}catch{this.fallback()}return structuredClone(this.memory.get(e))}async list(){if(this.db)try{const e=await this.db.getAllFromIndex("blocks","added");this.memory=new Map(e.map(t=>[t.id,t]))}catch{this.fallback()}return this.summary()}summary(){return[...this.memory.values()].sort((e,t)=>t.added-e.added).map(({id:e,added:t,note:s})=>({id:e,added:t,note:s}))}put(e){return this.write({type:"put",block:e}).then(()=>this.summary())}annotate(e,t){return this.write({type:"annotate",id:e,note:t})}remove(e){return this.write({type:"remove",id:e})}write(e){return this.writes.run(async()=>{let t;if(this.db)try{const s=this.db.transaction("blocks","readwrite"),n=s.done;n.catch(()=>{});const r=await s.store.getAll();t=Ae(r,e),t.remove&&await s.store.delete(t.remove),t.save&&await s.store.put(t.save),await n,this.memory=new Map(r.map(o=>[o.id,o]))}catch(s){if(s instanceof R)throw s;this.fallback()}t??=Ae([...this.memory.values()],e),t.remove&&this.memory.delete(t.remove),t.save&&this.memory.set(t.save.id,structuredClone(t.save)),this.channel?.postMessage(t.change),this.notify(t.change)})}}const ae="https://tonapi.io/v2/blockchain/";async function M(i){const e=await fetch(i,{cache:"no-store",signal:AbortSignal.timeout(1e4)});if(!e.ok)throw Error(new URL(i,location.href).hostname+" HTTP "+e.status);return e}async function bt(){const{blocks:i}=await(await M("https://toncenter.com/api/v3/blocks?workchain=0&limit=32&sort=desc")).json(),e=i.filter(t=>t.workchain===0&&Number.isSafeInteger(t.seqno)&&/^[a-f0-9]{16}$/i.test(t.shard));if(!e.length)throw Error("No basechain blocks available");return e.map(t=>({seqno:t.seqno,shard:t.shard.toLowerCase(),workchain_id:0,gen_utime:Number(t.gen_utime),tx_quantity:t.tx_count,file_hash:Array.from(atob(t.file_hash),s=>s.charCodeAt(0).toString(16).padStart(2,"0")).join("")})).sort((t,s)=>s.gen_utime-t.gen_utime||s.seqno-t.seqno)}async function vt(){const i=await(await M(ae+"masterchain-head")).json();if(!Number.isSafeInteger(i.seqno))throw Error("Invalid masterchain head");const{blocks:e}=await(await M(ae+"masterchain/"+(i.seqno-2)+"/blocks")).json();return e.filter(t=>t.workchain_id===0).sort((t,s)=>s.tx_quantity-t.tx_quantity)[0]}const le=i=>"0,"+i.shard.toLowerCase()+","+i.seqno;async function yt(i){const e=performance.now();if(!i||!Number.isSafeInteger(i.seqno)||!/^[a-f0-9]{16}$/i.test(i.shard))throw Error("No basechain block available");const t=le(i);let s,n=!1;try{s=await M(ae+"blocks/("+t+")/boc")}catch(d){if(!String(d).includes("HTTP 429"))throw d;const a=BigInt.asIntN(64,BigInt("0x"+i.shard));s=await M("https://toncenter.com/api/v2/getBlock?workchain=0&shard="+a+"&seqno="+i.seqno),n=!0}const r=performance.now(),o=n?Uint8Array.from(atob((await s.json()).result.data),d=>d.charCodeAt(0)).buffer:await s.arrayBuffer();return await Re(o,i.file_hash),{id:t,bytes:o,tx:i.tx_quantity,network:r-e,received:r}}async function Re(i,e){if(i.byteLength>1048576)throw Error("BoC exceeds the 1 MiB limit");const t=new Uint8Array(await crypto.subtle.digest("SHA-256",i));if(Array.from(t,s=>s.toString(16).padStart(2,"0")).join("")!==e.toLowerCase())throw Error("Block file_hash mismatch")}async function wt(i){const e=await M("./adnl?after="+i);if(e.status===204)return;const t=performance.now(),s=e.headers.get("X-Block-Id")??"",n=Number(e.headers.get("X-Cursor")),r=Number(e.headers.get("X-Download-Ms"));if(!Number.isSafeInteger(n)||n<=0||!/^0,[a-f0-9]{16},[0-9]+$/.test(s))throw Error("Invalid ADNL frame");const o=await e.arrayBuffer();await Re(o,e.headers.get("X-File-Hash")??"");const d=Number(e.headers.get("X-Pending"));return{id:s,bytes:o,network:r,cursor:n,pending:d,received:t,tx:void 0}}async function $t(){try{return{blocks:await bt(),source:"TON Center"}}catch{const i=await vt();if(!i)throw Error("No basechain block available");return{blocks:[i],source:"TonAPI fallback"}}}const He=i=>[i.wc,i.shard,i.seqno].join(",");class xt{constructor(){this.blocks=new Map,this.headers=new Map,this.end=0,this.arrival=0}has(e){return this.blocks.has(e)}observe(e,t){Number.isSafeInteger(t)&&t>this.end-60&&this.headers.set(e,t)}add(e,t){const s=He(e);if(this.has(s)||e.time<=this.end-60)return!1;this.end=Math.max(this.end,e.time),this.observe(s,e.time),this.blocks.set(s,{block:e,ms:t});for(const[n,r]of this.headers)r<=this.end-60&&(this.headers.delete(n),this.blocks.delete(n));return this.arrival++,!0}snapshot(e,t=new Set){const s=this.end-e+1,n=Array(e).fill(null);let r=0n,o=0,d=0,a=0,l=0;const c=new Set,h=new Set,m=[],u=[];let g=0;for(const v of this.headers.values())v>=s&&v<=this.end&&l++;for(const[v,{block:y,ms:be}]of this.blocks){if(y.time<s)continue;u.push(be),g+=be,a++,o+=y.tx,d+=y.cells;const ve=y.time-s;let J=0n;for(const T of y.flows)c.add(T.from),c.add(T.to),J+=BigInt(T.nano),m.push(T),t.has(v)&&h.add(T);r+=J,n[ve]=(n[ve]??0n)+J}m.sort((v,y)=>y.nano.length-v.nano.length||(v.nano>y.nano?-1:v.nano<y.nano?1:0));const j=v=>BigInt(m[m.length-Math.ceil(m.length*v)]?.nano??0);u.sort((v,y)=>v-y);const G=a>>1;return{speed:{rate:g>0?d*1e3/g:0,ms:a?(u[G]+u[a-1>>1])/2:0,p95:u[Math.ceil(a*.95)-1]??0},end:this.end,seconds:e,count:a,known:l,tx:o,cells:d,addresses:c.size,tps:o/e,median:j(.5),p95:j(.95),sum:r,series:n,flows:m,fresh:h,arrival:this.arrival}}}function kt(i){return Number.isSafeInteger(i)&&i>0?Math.min(380,Math.floor(1500/i)):380}const Se=30,q=!1;class _t{constructor(){this.state={selected:"",latest:"",list:[],bytes:0,temporary:!1,persisted:!1,update:!1,busy:!1,following:!0,status:navigator.onLine?"syncing":"offline",error:""},this.window=new xt,this.bridge=!!document.querySelector('meta[name="ton-adnl"]'),this.cursor=0,this.epoch=0,this.delay=1250,this.listeners=new Set,this.worker=st(),this.ticket=0,this.selection=0,this.syncing=!1,this.requests=new Map}subscribe(e){return this.listeners.add(e),()=>{this.listeners.delete(e)}}set(e){this.state={...this.state,...e,temporary:this.repo?.temporary??!1},this.listeners.forEach(t=>t())}measure(e,t,s){const n=++this.ticket,r={id:n,wasm:new URL(et,document.baseURI).href,bytes:e,rounds:t,receivedAt:performance.timeOrigin+s};return new Promise((o,d)=>{this.requests.set(n,{resolve:o,reject:d}),this.worker.postMessage(r)})}async shell(){if(!("serviceWorker"in navigator))return;const e=navigator.serviceWorker;e.addEventListener("controllerchange",()=>location.reload());const t=this.registration=await e.register("./sw.js");e.ready.then(({active:r})=>{if(!r)return;const o=new MessageChannel;o.port1.onmessage=({data:d})=>{this.set({bundle:d}),o.port1.close()},r.postMessage("BUNDLE_SIZE",[o.port2])});const s=()=>{t.active&&t.waiting&&this.set({update:!0})};s();const n=()=>t.installing?.addEventListener("statechange",s);n(),t.addEventListener("updatefound",n),e.addEventListener("message",r=>{r.data==="UPDATE_READY"&&s()})}async start(){this.shell().catch(console.warn),navigator.storage?.persist?.().then(s=>{console.info("Storage persistence",s),this.set({persisted:s})}).catch(console.warn),this.worker.onmessage=({data:s})=>{const n=this.requests.get(s.id);this.requests.delete(s.id),"error"in s?n?.reject(Error(s.error)):n?.resolve(s.data)},this.worker.onerror=()=>{for(const s of this.requests.values())s.reject(Error("Could not start the decoder worker"));this.requests.clear()},this.repo=await he.create();const e=await this.repo.list();this.repo.subscribe(()=>{this.syncing||this.refresh()}),this.set({list:e}),e.length&&await this.select(e[0].id);const t=()=>{this.state.following&&!document.hidden&&navigator.onLine&&this.sync()};window.addEventListener("offline",()=>{clearTimeout(this.timer),this.set({status:"offline",error:""})}),window.addEventListener("online",()=>{this.state.following?t():this.set({status:"synced"})}),document.addEventListener("visibilitychange",()=>{document.hidden?clearTimeout(this.timer):t()}),t()}async refresh(){this.set({list:await this.repo.list()})}show(e,t,s){this.set({selected:e,bytes:t.byteLength,result:s,network:void 0,busy:!1})}async select(e,t=!1){const s=++this.selection;this.set({busy:!0});try{const n=performance.now(),r=await this.repo.get(e);if(!r)throw Error("Block unavailable");const o=await this.measure(r.bytes,t?101:15,n);s===this.selection&&this.show(e,r.bytes,o)}finally{s===this.selection&&this.set({busy:!1})}}async sync(){if(this.syncing||!this.repo)return;if(clearTimeout(this.timer),!navigator.onLine){this.set({status:"offline"});return}this.syncing=!0;const e=performance.now(),t=this.epoch,s=()=>t===this.epoch&&this.state.following&&!this.state.busy;(!this.state.stats||this.state.status!=="synced")&&this.set({status:"syncing",error:""});try{let n="ADNL · LiteServer",r;if(!q)if(this.bridge){if(r=await wt(this.cursor),this.delay=50,!r)return}else{const l=await $t();n=l.source;for(const h of l.blocks)this.window.observe(le(h),h.gen_utime);const c=l.blocks[0];!this.window.has(le(c))&&t===this.epoch&&(r=await yt(c))}if(t!==this.epoch)return;const o=new Set;let d=this.state.list;if(r){const{id:l,bytes:c,network:h,tx:m}=r,u=await this.measure(c,1,r.received);if(He(u.block)!==l||m!==void 0&&u.block.tx!==m)throw Error("Block ID or transaction count mismatch");if(t!==this.epoch||(d=await this.repo.put({id:l,bytes:c,added:Date.now(),note:null}),t!==this.epoch))return;"cursor"in r&&(this.cursor=r.cursor,this.delay=q?60:kt(r.pending)),this.window.add(u.block,u.ms)&&(o.add(l),(!this.head||u.block.time>this.head.result.block.time||u.block.time===this.head.result.block.time&&u.block.seqno>this.head.result.block.seqno)&&(this.head={id:l,result:u,bytes:c.byteLength,network:h}))}if(t!==this.epoch)return;const a={list:d,status:navigator.onLine?"synced":"offline",error:"",source:n};if(this.head&&(a.latest=this.head.id,s())){const{id:l,result:c,bytes:h,network:m}=this.head;Object.assign(a,{selected:l,result:c,bytes:h,network:m,stats:this.window.snapshot(Se,o)})}this.set(a),!q&&!this.bridge&&(this.delay=4200)}catch(n){if(t!==this.epoch)return;this.delay=Math.min(3e4,Math.max(4e3,this.delay*2)),this.set({status:navigator.onLine?"sync-error":"offline",error:String(n)})}finally{this.syncing=!1,this.state.following&&navigator.onLine&&!document.hidden&&(this.timer=window.setTimeout(()=>{this.sync()},this.bridge?this.delay:Math.max(40,this.delay-(performance.now()-e))))}}async command(e){try{switch(["follow","select","note","benchmark"].includes(e.type)&&(this.epoch++,clearTimeout(this.timer),this.state.status==="syncing"&&this.set({status:navigator.onLine?"synced":"offline"})),q&&e.type==="jump"&&this.state.jumping,e.type){case"sync":return await this.sync();case"follow":this.set({following:!this.state.following,stats:this.state.stats?this.window.snapshot(Se):void 0}),this.state.following&&await this.sync();break;case"select":this.set({following:!1,stats:void 0}),await this.select(e.id);break;case"benchmark":this.set({following:!1,stats:void 0}),await this.select(this.state.selected,!0);break;case"note":this.set({following:!1}),await this.repo.annotate(e.id,e.note),await this.refresh();break;case"update":this.registration?.waiting?.postMessage("SKIP_WAITING")}}catch(t){this.set({error:String(t)})}}}class At{constructor(e,t){this.host=e,this.engine=t,e.addController(this)}hostConnected(){this.off=this.engine.subscribe(()=>this.host.requestUpdate())}hostDisconnected(){this.off?.()}get state(){return this.engine.state}send(e){return this.engine.command(e)}}const H=globalThis,pe=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ue=Symbol(),Ee=new WeakMap;let We=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==ue)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(pe&&e===void 0){const s=t!==void 0&&t.length===1;s&&(e=Ee.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&Ee.set(t,e))}return e}toString(){return this.cssText}};const St=i=>new We(typeof i=="string"?i:i+"",void 0,ue),Ve=(i,...e)=>{const t=i.length===1?i[0]:e.reduce((s,n,r)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[r+1],i[0]);return new We(t,i,ue)},Et=(i,e)=>{if(pe)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const t of e){const s=document.createElement("style"),n=H.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=t.cssText,i.appendChild(s)}},Me=pe?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return St(t)})(i):i;const{is:Mt,defineProperty:Ct,getOwnPropertyDescriptor:Nt,getOwnPropertyNames:Tt,getOwnPropertySymbols:Pt,getPrototypeOf:It}=Object,F=globalThis,Ce=F.trustedTypes,Lt=Ce?Ce.emptyScript:"",Ot=F.reactiveElementPolyfillSupport,O=(i,e)=>i,ce={toAttribute(i,e){switch(e){case Boolean:i=i?Lt:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},Fe=(i,e)=>!Mt(i,e),Ne={attribute:!0,type:String,converter:ce,reflect:!1,useDefault:!1,hasChanged:Fe};Symbol.metadata??=Symbol("metadata"),F.litPropertyMetadata??=new WeakMap;let S=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Ne){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),n=this.getPropertyDescriptor(e,s,t);n!==void 0&&Ct(this.prototype,e,n)}}static getPropertyDescriptor(e,t,s){const{get:n,set:r}=Nt(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){const d=n?.call(this);r?.call(this,o),this.requestUpdate(e,d,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Ne}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;const e=It(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){const t=this.properties,s=[...Tt(t),...Pt(t)];for(const n of s)this.createProperty(n,t[n])}const e=this[Symbol.metadata];if(e!==null){const t=litPropertyMetadata.get(e);if(t!==void 0)for(const[s,n]of t)this.elementProperties.set(s,n)}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const n=this._$Eu(t,s);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const n of s)t.unshift(Me(n))}else e!==void 0&&t.push(Me(e));return t}static _$Eu(e,t){const s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Et(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,s);if(n!==void 0&&s.reflect===!0){const r=(s.converter?.toAttribute!==void 0?s.converter:ce).toAttribute(t,s.type);this._$Em=e,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(e,t){const s=this.constructor,n=s._$Eh.get(e);if(n!==void 0&&this._$Em!==n){const r=s.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:ce;this._$Em=n;const d=o.fromAttribute(t,r.type);this[n]=d??this._$Ej?.get(n)??d,this._$Em=null}}requestUpdate(e,t,s,n=!1,r){if(e!==void 0){const o=this.constructor;if(n===!1&&(r=this[e]),s??=o.getPropertyOptions(e),!((s.hasChanged??Fe)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:n,wrapped:r},o){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),r!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}const s=this.constructor.elementProperties;if(s.size>0)for(const[n,r]of s){const{wrapped:o}=r,d=this[n];o!==!0||this._$AL.has(n)||d===void 0||this.C(n,void 0,r,d)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};S.elementStyles=[],S.shadowRootOptions={mode:"open"},S[O("elementProperties")]=new Map,S[O("finalized")]=new Map,Ot?.({ReactiveElement:S}),(F.reactiveElementVersions??=[]).push("2.1.2");const fe=globalThis,Te=i=>i,W=fe.trustedTypes,Pe=W?W.createPolicy("lit-html",{createHTML:i=>i}):void 0,Ke="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,Ge="?"+$,Bt=`<${Ge}>`,A=document,B=()=>A.createComment(""),D=i=>i===null||typeof i!="object"&&typeof i!="function",me=Array.isArray,Dt=i=>me(i)||typeof i?.[Symbol.iterator]=="function",Q=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ie=/-->/g,Le=/>/g,x=RegExp(`>|${Q}(?:([^\\s"'>=/]+)(${Q}*=${Q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Oe=/'/g,Be=/"/g,Je=/^(?:script|style|textarea|title)$/i,Xe=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),f=Xe(1),L=Xe(2),C=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),De=new WeakMap,k=A.createTreeWalker(A,129);function Ze(i,e){if(!me(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Pe!==void 0?Pe.createHTML(e):e}const zt=(i,e)=>{const t=i.length-1,s=[];let n,r=e===2?"<svg>":e===3?"<math>":"",o=P;for(let d=0;d<t;d++){const a=i[d];let l,c,h=-1,m=0;for(;m<a.length&&(o.lastIndex=m,c=o.exec(a),c!==null);)m=o.lastIndex,o===P?c[1]==="!--"?o=Ie:c[1]!==void 0?o=Le:c[2]!==void 0?(Je.test(c[2])&&(n=RegExp("</"+c[2],"g")),o=x):c[3]!==void 0&&(o=x):o===x?c[0]===">"?(o=n??P,h=-1):c[1]===void 0?h=-2:(h=o.lastIndex-c[2].length,l=c[1],o=c[3]===void 0?x:c[3]==='"'?Be:Oe):o===Be||o===Oe?o=x:o===Ie||o===Le?o=P:(o=x,n=void 0);const u=o===x&&i[d+1].startsWith("/>")?" ":"";r+=o===P?a+Bt:h>=0?(s.push(l),a.slice(0,h)+Ke+a.slice(h)+$+u):a+$+(h===-2?d:u)}return[Ze(i,r+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]};class z{constructor({strings:e,_$litType$:t},s){let n;this.parts=[];let r=0,o=0;const d=e.length-1,a=this.parts,[l,c]=zt(e,t);if(this.el=z.createElement(l,s),k.currentNode=this.el.content,t===2||t===3){const h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(n=k.nextNode())!==null&&a.length<d;){if(n.nodeType===1){if(n.hasAttributes())for(const h of n.getAttributeNames())if(h.endsWith(Ke)){const m=c[o++],u=n.getAttribute(h).split($),g=/([.?@])?(.*)/.exec(m);a.push({type:1,index:r,name:g[2],strings:u,ctor:g[1]==="."?jt:g[1]==="?"?qt:g[1]==="@"?Rt:K}),n.removeAttribute(h)}else h.startsWith($)&&(a.push({type:6,index:r}),n.removeAttribute(h));if(Je.test(n.tagName)){const h=n.textContent.split($),m=h.length-1;if(m>0){n.textContent=W?W.emptyScript:"";for(let u=0;u<m;u++)n.append(h[u],B()),k.nextNode(),a.push({type:2,index:++r});n.append(h[m],B())}}}else if(n.nodeType===8)if(n.data===Ge)a.push({type:2,index:r});else{let h=-1;for(;(h=n.data.indexOf($,h+1))!==-1;)a.push({type:7,index:r}),h+=$.length-1}r++}}static createElement(e,t){const s=A.createElement("template");return s.innerHTML=e,s}}function N(i,e,t=i,s){if(e===C)return e;let n=s!==void 0?t._$Co?.[s]:t._$Cl;const r=D(e)?void 0:e._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(i),n._$AT(i,t,s)),s!==void 0?(t._$Co??=[])[s]=n:t._$Cl=n),n!==void 0&&(e=N(i,n._$AS(i,e.values),n,s)),e}class Ut{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,n=(e?.creationScope??A).importNode(t,!0);k.currentNode=n;let r=k.nextNode(),o=0,d=0,a=s[0];for(;a!==void 0;){if(o===a.index){let l;a.type===2?l=new U(r,r.nextSibling,this,e):a.type===1?l=new a.ctor(r,a.name,a.strings,this,e):a.type===6&&(l=new Ht(r,this,e)),this._$AV.push(l),a=s[++d]}o!==a?.index&&(r=k.nextNode(),o++)}return k.currentNode=A,n}p(e){let t=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class U{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=N(this,e,t),D(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==C&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Dt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(A.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,n=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=z.createElement(Ze(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(t);else{const r=new Ut(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(e){let t=De.get(e.strings);return t===void 0&&De.set(e.strings,t=new z(e)),t}k(e){me(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,n=0;for(const r of e)n===t.length?t.push(s=new U(this.O(B()),this.O(B()),this,this.options)):s=t[n],s._$AI(r),n++;n<t.length&&(this._$AR(s&&s._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const s=Te(e).nextSibling;Te(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}}class K{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}_$AI(e,t=this,s,n){const r=this.strings;let o=!1;if(r===void 0)e=N(this,e,t,0),o=!D(e)||e!==this._$AH&&e!==C,o&&(this._$AH=e);else{const d=e;let a,l;for(e=r[0],a=0;a<r.length-1;a++)l=N(this,d[s+a],t,a),l===C&&(l=this._$AH[a]),o||=!D(l)||l!==this._$AH[a],l===p?e=p:e!==p&&(e+=(l??"")+r[a+1]),this._$AH[a]=l}o&&!n&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class jt extends K{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}}class qt extends K{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}}class Rt extends K{constructor(e,t,s,n,r){super(e,t,s,n,r),this.type=5}_$AI(e,t=this){if((e=N(this,e,t,0)??p)===C)return;const s=this._$AH,n=e===p&&s!==p||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==p&&(s===p||n);n&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class Ht{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){N(this,e)}}const Wt=fe.litHtmlPolyfillSupport;Wt?.(z,U),(fe.litHtmlVersions??=[]).push("3.3.3");const Vt=(i,e,t)=>{const s=t?.renderBefore??e;let n=s._$litPart$;if(n===void 0){const r=t?.renderBefore??null;s._$litPart$=n=new U(e.insertBefore(B(),r),r,void 0,t??{})}return n._$AI(i),n};const ge=globalThis;let E=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Vt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return C}};E._$litElement$=!0,E.finalized=!0,ge.litElementHydrateSupport?.({LitElement:E});const Ft=ge.litElementPolyfillSupport;Ft?.({LitElement:E});(ge.litElementVersions??=[]).push("4.2.2");const Kt=Ve`
  :host {
    display: block;
    font-size: 15px;
    background: var(--page);
    min-height: 100vh;
  }
  * {
    box-sizing: border-box;
  }
  main,
  header {
    width: min(1360px, 94%);
    margin: auto;
  }
  header,
  .row,
  .tools,
  .hero,
  form,
  .logo {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  header {
    height: 58px;
    border-bottom: 1px solid var(--line);
    justify-content: space-between;
  }
  .logo {
    font-size: clamp(22px, 3vw, 25px);
    letter-spacing: -0.045em;
    font-weight: 650;
    gap: 9px;
  }
  .logo img {
    width: 28px;
    height: 28px;
  }
  .logo a {
    display: flex;
  }
  .pill,
  .tag {
    font: 11px var(--mono);
    letter-spacing: 0.5px;
    background: var(--wash);
    color: var(--number);
    border: 1px solid var(--line);
    padding: 5px 9px;
    border-radius: 6px;
  }
  .status {
    font-size: 13px;
    color: var(--success);
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .status:before {
    content: '';
    width: 7px;
    height: 7px;
    background: currentColor;
    border-radius: 50%;
  }
  .warn,
  .notice {
    color: var(--number);
  }
  .quic {
    font-size: 13px;
    white-space: nowrap;
    margin-right: 8px;
  }
  @media (max-width: 620px) {
    .quic { font-size: 11px; margin-right: 1px; }
    header:has(.quic) { height: auto; min-height: 52px; padding: 5px 0; }
    .logo { flex-shrink: 0; }
  }
  .tools {
    flex-wrap: wrap;
    gap: 8px;
  }
  button,
  input {
    font: inherit;
    font-size: 13px;
    background: var(--code);
    color: var(--text);
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 7px 12px;
    cursor: pointer;
    min-height: 33px;
    max-width: 100%;
  }
  button:hover {
    border-color: var(--focus);
  }
  button:disabled {
    opacity: 0.55;
    cursor: progress;
  }
  button.on {
    color: var(--focus);
    background: var(--tint);
    border-color: var(--accent);
  }

  main {
    padding-bottom: 32px;
  }
  h1,
  h2,
  p {
    margin: 0;
  }
  h1 {
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
  }
  h2 {
    font-size: 17px;
    font-weight: 650;
    letter-spacing: -0.4px;
  }
  small,
  .muted,
  footer {
    color: var(--muted);
    font-size: 13px;
  }
  small {
    display: block;
    margin-top: 6px;
  }
  .mono,
  .num,
  .amount {
    font-family: var(--mono);
  }
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 2.28fr) minmax(330px, 1fr);
    gap: 14px;
  }
  section,
  aside {
    border: 1px solid var(--line);
    border-radius: 9px;
    background: var(--panel);
    padding: 18px;
    min-width: 0;
  }
  section {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }
  .hero {
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--line);
    margin-bottom: 12px;
  }
  .hero > div {
    flex-shrink: 0;
  }
  .num {
    font-size: clamp(18px, 1.8vw, 26px);
    letter-spacing: -1.3px;
    margin-top: 6px;
    line-height: 1.26;
  }
  .amount {
    font-size: clamp(26px, 2.65vw, 38px);
    letter-spacing: -2.3px;
    color: var(--text);
    margin-top: 3px;
  }
  .amount b {
    color: var(--focus);
    font-size: 0.52em;
    font-weight: 500;
    letter-spacing: 0;
  }
  .row {
    justify-content: space-between;
  }
  .rate {
    font: 560 clamp(28px, 2.75vw, 39px) var(--mono);
    color: var(--focus);
    letter-spacing: -1.7px;
    margin: 12px 0 2px;
  }
  .rate span {
    font: 14px system-ui;
    letter-spacing: 0;
    color: var(--muted);
  }
  .line {
    display: flex;
    justify-content: space-between;
    color: var(--muted);
    font-size: 13px;
    gap: 8px;
    padding: 6px 0;
  }
  .line b {
    font: 14px var(--mono);
    color: var(--text);
  }
  .budget {
    border-top: 1px solid var(--line);
    margin-top: 20px;
    padding-top: 17px;
  }
  .empty {
    max-width: 430px;
    margin: 12vh auto 0;
  }
  .empty h1 {
    font-size: 17px;
    color: var(--text);
  }
  .empty .budget .num {
    display: block;
  }
  .notice,
  form {
    padding: 12px 16px;
    margin-top: 12px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--wash);
    font-size: 13px;
  }
  form {
    margin-bottom: 14px;
    background: var(--panel);
    border-color: var(--line);
    flex-wrap: wrap;
  }
  input {
    cursor: text;
    flex: 1;
    min-width: 170px;
  }
  .table {
    margin-top: 12px;
    padding: 22px 24px;
    overflow: auto;
    max-height: 340px;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    text-align: left;
    white-space: nowrap;
    margin-top: 16px;
    font: 13px var(--mono);
  }
  th,
  td {
    border-top: 1px solid var(--line);
    padding: 14px 16px 14px 0;
  }
  th {
    position: sticky;
    top: 0;
    background: var(--panel);
    font: 12px system-ui;
    color: var(--muted);
  }
  td:last-child,
  th:last-child {
    text-align: right;
    padding-right: 0;
  }
  td:last-child {
    color: var(--focus);
  }
  tr:hover td {
    background: var(--wash);
  }
  a {
    color: var(--key);
    text-decoration: none;
  }
  a:hover {
    color: var(--focus);
  }
  footer {
    margin-top: 20px;
    line-height: 1.7;
  }
  :focus-visible {
    outline: 2px solid var(--focus);
    outline-offset: 3px;
  }
  .error {
    color: var(--error);
    overflow-wrap: anywhere;
  }
  .pipeline {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    padding: 0;
    list-style: none;
    margin: 14px 0;
    gap: 46px;
  }
  .pipeline li {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--key);
    padding: 9px 14px;
    background: color-mix(in srgb, currentColor 6%, var(--panel));
    border: 1px solid color-mix(in srgb, currentColor 22%, var(--panel));
    border-radius: 8px;
  }
  .pipeline li:nth-child(2) {
    color: var(--number);
  }
  .pipeline li:nth-child(3) {
    color: var(--type);
  }
  .pipeline li:last-child {
    color: var(--string);
  }
  .pipeline li:not(:last-child)::after {
    content: '→';
    position: absolute;
    left: 100%;
    width: 46px;
    text-align: center;
    color: var(--muted);
    font: 22px var(--mono);
  }
  .pipeline svg {
    width: 23px;
    height: 23px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .pipeline time {
    display: inline-block;
    white-space: nowrap;
  }
  .pipeline time::before {
    content: '·';
    margin: 0 0.5em;
  }
  @media (max-width: 1000px) {
    .pipeline time {
      display: block;
      margin-top: 2px;
    }
    .pipeline time::before {
      content: none;
    }
  }
  .pipeline b {
    font-size: 14px;
    font-weight: 600;
  }
  .pipeline span {
    display: block;
    font: 12px var(--mono);
    color: var(--muted);
    margin-top: 3px;
  }
  .compact,
  .mobile-summary {
    display: none;
  }
  .live,
  .run {
    color: white;
    background: #096aaa;
    border-color: transparent;
    font-weight: 600;
  }
  .live:hover,
  .run:hover {
    background: #07588d;
  }
  .trend {
    border-top: 1px solid var(--line);
    padding-top: 8px;
    margin-top: auto;
  }
  .trend h2 {
    font-size: 14px;
  }
  .trend svg {
    display: block;
    width: 100%;
    height: 34px;
    margin: 6px 0;
  }
  .coverage,
  .metrics,
  .bench {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    color: var(--muted);
    font-size: 12px;
  }
  .coverage,
  .metrics {
    justify-content: space-between;
  }
  .metrics {
    margin: 14px 4px;
    font-size: 13px;
  }
  .metrics b {
    font: 14px var(--mono);
    color: var(--text);
    margin-left: 5px;
  }
  aside {
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
  }
  .speed small {
    margin-bottom: 10px;
  }
  .budget .num {
    font-size: 28px;
  }
  .history {
    margin-top: 12px;
    gap: 10px;
  }
  .history .row h2 {
    margin-right: auto;
  }
  nav {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 3px;
  }
  nav button {
    white-space: nowrap;
    font: 12px var(--mono);
  }
  .bench small {
    margin: 0;
  }
  @media (max-width: 1000px) {
    .pipeline {
      gap: 26px;
    }
    .pipeline li {
      padding: 9px;
      gap: 7px;
    }
    .pipeline li:not(:last-child)::after {
      width: 26px;
    }
    .grid {
      grid-template-columns: minmax(0, 1fr) 276px;
    }
    section,
    aside {
      padding: 13px;
    }
    .rate {
      font-size: 26px;
    }
    .hero {
      gap: 8px;
    }
    .hero > div:first-child {
      width: 100%;
    }
    .amount {
      font-size: 27px;
    }
    .budget .row {
      gap: 4px;
      flex-wrap: wrap;
    }
  }
  @media (max-width: 800px) {
    .speed .rate,
    aside .budget {
      display: none;
    }

    .grid {
      grid-template-columns: 100%;
    }
    aside {
      display: block;
    }
    .budget {
      border: 0;
      margin: 0;
      padding: 0;
    }
    .pipeline .full {
      display: none;
    }
    .pipeline .compact {
      display: inline;
    }
    .hero > div:first-child {
      width: auto;
    }
    .mobile-summary {
      display: flex;
      justify-content: space-between;
      gap: 4px;
      font-size: 12px;
      color: var(--muted);
      margin: 12px 2px;
    }
    .mobile-summary b {
      display: block;
      color: var(--key);
      font: 600 16px var(--mono);
      margin-top: 4px;
    }
    .mobile-summary span:last-child {
      text-align: right;
    }
  }
  @media (max-width: 620px) {
    header {
      height: 52px;
      gap: 4px;
    }
    .logo {
      font-size: 18px;
      gap: 5px;
    }
    .logo img {
      width: 23px;
      height: 23px;
    }
    .pill {
      display: none;
    }
    .status,
    small,
    .muted,
    h1 {
      font-size: 11px;
    }
    .tools {
      gap: 6px;
      justify-content: flex-end;
    }
    button {
      font-size: 12px;
      padding: 7px;
    }
    .pipeline {
      gap: 14px;
      margin: 10px 0;
    }
    .pipeline li {
      padding: 7px 1px;
      display: grid;
      justify-items: center;
      grid-template-columns: 100%;
      text-align: center;
      gap: 3px;
    }
    .pipeline svg {
      width: 17px;
      height: 17px;
    }
    .pipeline li:not(:last-child)::after {
      width: 14px;
      font-size: 14px;
    }
    .pipeline b {
      font-size: 12px;
    }
    .pipeline li:nth-child(2) b {
      font-size: clamp(10px, 2.9vw, 12px);
      font-variant-numeric: tabular-nums;
    }
    .pipeline span {
      font-size: clamp(9px, 2.52vw, 11px);
      letter-spacing: -0.35px;
    }
    .hero {
      display: grid;
      grid-template-columns: repeat(3, auto);
      margin-bottom: 10px;
      padding-bottom: 9px;
    }
    .hero > div:first-child {
      grid-column: 1/-1;
      overflow-wrap: anywhere;
    }
    .amount {
      font-size: 28px;
      letter-spacing: -1px;
    }
    .num {
      margin-top: 2px;
      font-size: 18px;
    }
    .coverage {
      font-size: 11px;
      gap: 3px;
    }
    .grid {
      gap: 10px;
    }
    .trend svg {
      height: 28px;
    }
    aside {
      display: block;
    }
    .budget {
      border-top: 1px solid var(--line);
      margin-top: 12px;
      padding-top: 12px;
    }
    .metrics {
      display: grid;
      grid-template-columns: 1fr 1fr;
      font-size: 11px;
    }
    .metrics b {
      font-size: 12px;
      margin: 0;
    }
    .table {
      padding: 12px;
    }
    h2 {
      font-size: 15px;
    }
    .history .row {
      gap: 6px;
      flex-wrap: wrap;
    }
    .bench {
      gap: 6px;
    }
  }
`;const Gt=i=>(...e)=>({_$litDirective$:i,values:e});let Jt=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const Xt={},Zt=(i,e=Xt)=>i._$AH=e;const Qt=Gt(class extends Jt{constructor(){super(...arguments),this.key=p}render(i,e){return this.key=i,e}update(i,[e,t]){return e!==this.key&&(Zt(i),this.key=e),t}}),Qe=i=>i.slice(2,6)+"…"+i.slice(-4);function w(i,e=4){const t=(i/1000000000n).toLocaleString("en-US"),s=(i%1000000000n).toString().padStart(9,"0").slice(0,e).replace(/0+$/,"");return i>0n&&t==="0"&&!s?"<0."+"1".padStart(e,"0"):t+(s?"."+s:"")}const Y=["var(--key)","var(--type)","#edaa32","var(--string)","#cd6378","#30a1f5","var(--muted)"];function ze(i,e){const t=new Map;for(const r of i)t.set(r[e],(t.get(r[e])??0n)+BigInt(r.nano));const s=[...t].sort((r,o)=>Number(o[1]-r[1]));if(s.length<=7)return s;const n=s.slice(0,6);return n.push(["+"+(s.length-6),s.slice(6).reduce((r,o)=>r+o[1],0n)]),n}function Ue(i,e){if(e.length!==i.length)return i;const t=new Map(i),s=e.map(r=>{const o=t.get(r);return t.delete(r),o===void 0?void 0:[r,o]}),n=t.entries();return s.map(r=>r??n.next().value)}const ee=(i,e,t)=>{const n=(t?[1,5,3,0,6,2,4]:[4,2,0,6,1,5,3]).slice(0,e);return 184+([...n].sort((r,o)=>r-o).indexOf(n[i])-(e-1)/2)*Math.min(76,306/Math.max(1,e-1))};class Yt extends E{constructor(){super(...arguments),this.flows=[],this.active="",this.senders=[],this.recipients=[],this.arrival=0,this.width=820,this.observer=new ResizeObserver(([e])=>{this.width=Math.max(500,Math.round(368*e.contentRect.width/(e.contentRect.height-40)))})}static{this.properties={flows:{attribute:!1},fresh:{attribute:!1},arrival:{type:Number},active:{state:!0},width:{state:!0}}}connectedCallback(){super.connectedCallback(),this.observer.observe(this)}disconnectedCallback(){this.observer.disconnect(),super.disconnectedCallback()}static{this.styles=Ve`
    :host {
      position: relative;
      display: grid;
      grid-template-rows: 16px minmax(0, 1fr) 24px;
      height: clamp(265px, 40vh, 405px);
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
    }
    text {
      font:
        15px ui-monospace,
        monospace;
      fill: var(--text);
    }
    .value {
      fill: var(--muted);
      font-size: 14px;
    }
    .wire {
      cursor: pointer;
      transition: opacity 0.15s;
    }
    .pulse {
      stroke: var(--text);
      stroke-dasharray: 6 104;
      stroke-dashoffset: 6;
      stroke-linecap: round;
      pointer-events: none;
      animation: transfer 0.35s ease-out forwards;
    }
    @keyframes transfer {
      from {
        stroke-dashoffset: 6;
        opacity: 1;
      }
      80% {
        opacity: 1;
      }
      to {
        stroke-dashoffset: -100;
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse {
        display: none;
      }
    }
    @media (max-width: 620px) {
      :host {
        height: clamp(220px, 62vw, 305px);
      }
      text {
        font-size: 17px;
      }
      .value {
        font-size: 15px;
      }
    }
    .legend {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      letter-spacing: 1.3px;
      color: var(--muted);
      text-transform: uppercase;
    }
    .foot {
      font-size: 11px;
      line-height: 1.05;
      text-align: center;
      color: var(--muted);
    }
    .empty {
      text-align: center;
      grid-row: 2;
      align-self: center;
      color: var(--muted);
    }
  `}render(){const e=Ue(ze(this.flows,"from"),this.senders),t=Ue(ze(this.flows,"to"),this.recipients);if(this.senders=e.map(([l])=>l),this.recipients=t.map(([l])=>l),!e.length)return f`<div class="empty">No incoming internal messages in this block</div>`;const s=new Map;for(const l of this.flows){const c=e.findIndex(([g])=>g===l.from||g.startsWith("+")),h=t.findIndex(([g])=>g===l.to||g.startsWith("+")),m=e[c][0]+">"+t[h][0],u=s.get(m)??{a:c,b:h,sum:0n,count:0,added:0n};u.sum+=BigInt(l.nano),this.fresh?.has(l)&&(u.added+=BigInt(l.nano)),u.count++,s.set(m,u)}const n=Math.max(1,...Array.from(s.values(),l=>Number(l.sum))),r=l=>l.startsWith("+")?l.slice(1)+" more":Qe(l),o=this.width-139,d=(l,c)=>l.map(([h,m],u)=>{const g=c?o:139,j=ee(u,l.length,c),G=c?"#9aa7b0":Y[u];return L`<g transform="translate(${g} ${j})">
        <title>${h} · ${w(m,9)} TON</title>
        <rect x="-3" y="-16" width="6" height="32" fill="${G}" rx="3"/>
        <g text-anchor="${c?"start":"end"}" transform="translate(${c?15:-15} 0)">
        <text y="-3">${r(h)}</text><text class="value" y="17">${w(m,3)} TON</text></g>
      </g>`}),a=s.get(this.active);return f`<div class="legend"><span>Senders</span><span>Recipients</span></div>
      <svg
        viewBox="0 0 ${this.width} 368"
        role="img"
        aria-label="TON transferred between senders and recipients"
      >
        <defs>
          <pattern id="grid" width="19" height="19" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="var(--line)" />
          </pattern>
          ${Y.map((l,c)=>L`<linearGradient id="g${c}" gradientUnits="userSpaceOnUse" x1="140" x2="${o}"><stop stop-color="${l}" stop-opacity=".85"/><stop offset=".48" stop-color="${l}" stop-opacity=".3"/><stop offset="1" stop-color="${l}" stop-opacity=".72"/></linearGradient>`)}
        </defs>
        <rect x="140" width="${o-140}" height="368" fill="url(#grid)" />
        ${Array.from(s).sort((l,c)=>Number(c[1].sum-l[1].sum)).map(([l,c])=>{const h=ee(c.a,e.length,!1),m=ee(c.b,t.length,!0),u=`M139 ${h} C ${this.width*.46} ${h} ${this.width*.54} ${m} ${o} ${m}`,g=2+25*Math.pow(Number(c.sum)/n,.38);return L`<g class="wire" opacity="${a&&this.active!==l?.15:1}" fill="none"
          @mouseenter=${()=>this.active=l} @mouseleave=${()=>this.active=""} @click=${()=>this.active=l}>
          <title>${w(c.sum,9)} TON</title>
          <path d="${u}" stroke="url(#g${c.a})" stroke-width="${g}"/>
          <path d="${u}" stroke="${Y[c.a]}" stroke-width="1" opacity=".8"/>
          ${c.added>0n?Qt(this.arrival+":"+l,L`<path class="pulse" d="${u}" stroke-width="${2+6*Math.sqrt(Number(c.added)/n)}" pathLength="100"/>`):p}
          <path d="${u}" stroke="transparent" stroke-width="${Math.max(g,10)}"/>
        </g>`})}
        ${d(e,!1)}${d(t,!0)}
      </svg>
      <div class="foot">
        ${a?r(e[a.a][0])+" → "+r(t[a.b][0])+" · "+w(a.sum,9)+" TON · "+a.count+(a.count===1?" message":" messages")+(a.added?" · +"+w(a.added,9)+" TON in the new block":""):this.fresh?.size?"Width shows TON value · Pulses mark new transfers":"Wider lines carry more TON"}
      </div>`}}customElements.define("money-map",Yt);const es=i=>i.bounced?"Bounced":i.op===null?"TON":i.op.code===0?"Comment":i.op.kind??"0x"+i.op.code.toString(16).padStart(8,"0"),b=(i,e=2)=>i.toLocaleString("en-US",{maximumFractionDigits:e}),te=i=>b(i/1024,1)+" KiB",I=i=>i<.005?"< 0.1 ms":b(i,2)+" ms",ts={synced:"Synced",syncing:"Syncing",offline:"Offline","sync-error":"Sync failed"};class ss extends E{constructor(){super(...arguments),this.failure="",this.editing=!1}static{this.styles=Kt}static{this.properties={controller:{attribute:!1},failure:{state:!0},editing:{state:!0}}}trend(e){const t=Math.max(1,...e.series.map(n=>Number(n))),s=600/e.seconds;return f`<div class="trend">
      <h2>TON per second</h2>
      <svg
        viewBox="0 0 600 52"
        preserveAspectRatio="none"
        role="img"
        aria-label="TON per second over the last ${e.seconds} seconds"
      >
        ${e.series.map((n,r)=>{const o=n===null?2:Math.max(3,Number(n)*50/t),d=new Date((e.end-e.seconds+r+1)*1e3).toISOString().slice(11,19);return L`<rect x="${r*s}" y="${52-o}" width="${s-2}" height="${o}" rx="1" fill="${n===null?"var(--line)":n===0n?"var(--muted)":"var(--key)"}"><title>${d} UTC · ${n===null?"No data":w(n,9)+" TON"}</title></rect>`})}
      </svg>
      <div class="coverage">
        <span
          >${e.count}
          ${e.count===e.known?e.count===1?"block decoded":"blocks decoded":"of "+e.known+" observed blocks decoded"}</span
        ><span>${e.series.filter(n=>n!==null).length} of ${e.seconds} seconds with data</span>
      </div>
    </div>`}budget({total:e,encoding:t,decoded:s}){return f`<div class="row">
        <h2>Bundle size</h2>
        <span class="muted">${t}</span>
      </div>
      <div class="num">${te(e)}</div>
      ${s?f`<small>Sizes shown after decompression</small>`:p}`}performance(e){const{state:t}=this.controller,s=t.stats?.speed??e;return f`<aside>
      <div class="speed">
        <div class="row">
          <h2>Decode speed</h2>
        </div>
        <div class="rate">${s.rate?b(s.rate,0):"N/A"} <span>cells/s</span></div>
        <small
          >${t.stats?"Last "+t.stats.seconds+" seconds · "+b(t.stats.cells)+" cells":"Block #"+e.block.seqno+" · "+b(e.block.cells)+" cells"}</small
        >
        <div class="line">
          <span>${t.stats?"Median per block":"Median of "+e.rounds+" runs"}</span
          ><b>${I(s.ms)}</b>
        </div>
        <div class="line"><span>95th percentile</span><b>${I(s.p95)}</b></div>
      </div>
      <div class="budget">
        ${t.bundle?this.budget(t.bundle):f`<small>Bundle size unavailable</small>`}
      </div>
    </aside>`}pipeline(e){const t=this.controller.state,s=t.selected===t.latest&&t.network!==void 0,n=s&&t.source?.startsWith("ADNL"),r=`Block #${e.block.seqno}`,o=[[n?"ADNL · LiteServer":s?"Mainnet API":"Local block",s?n?"ADNL":"HTTP":"Local",s?I(Math.round(t.network??0)):"Cached","M3 5h18v6H3z M3 14h18v6H3z M6 8h2 M6 17h2"],[r,r,f`${te(t.bytes)}
          <time title="Time to prepare the block for decoding" datetime=${"PT"+e.preparation/1e3+"S"}
            >${I(e.preparation)}</time
          >`,"M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10"],["TLB","TLB",f`${b(e.block.cells)} cells
          <time title="Block decode time" datetime=${"PT"+e.ms/1e3+"S"}>${I(e.ms)}</time>`,"M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18"],["Incoming messages","Messages",b(e.block.flows.length)+" of "+b(e.block.tx)+" tx","M3 5h4c6 0 4 14 10 14h4 M3 19h4c6 0 4-14 10-14h4 M18 2l3 3-3 3 M18 16l3 3-3 3"]];return f`<ol class="pipeline" aria-label="Block processing">
      ${o.map(([d,a,l,c])=>f`<li>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d=${c} /></svg>
            <div><b class="full">${d}</b><b class="compact">${a}</b><span>${l}</span></div>
          </li>`)}
    </ol>`}transfers(e,t){const s=n=>f`<a href="https://tonviewer.com/${n}" target="_blank" rel="noopener" title=${n}
        >${Qe(n)} ↗</a
      >`;return f`<section class="table">
      <div class="row">
        <h2>Incoming messages</h2>
        <span class="muted">${t&&e.length>100?"Top 100 by TON value":"By value"}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>Sender</th>
            <th>Recipient</th>
            <th>Operation</th>
            <th>Logical time</th>
            <th>Amount in TON</th>
          </tr>
        </thead>
        <tbody>
          ${(t?e.slice(0,100):e).map(n=>f`<tr>
                <td>${s(n.from)}</td>
                <td>${s(n.to)}</td>
                <td>
                  <span class="tag">${es(n)}</span>${n.op?.query?f`<small>Query ID · ${n.op.query}</small>`:p}${n.op?.units?f`<small>Jetton amount in raw units: ${n.op.units}</small>`:p}
                </td>
                <td class="muted">${n.lt}</td>
                <td>${w(BigInt(n.nano),9)}</td>
              </tr>`)}
        </tbody>
      </table>
    </section>`}render(){if(this.failure)return f`<main class="notice">${this.failure}</main>`;if(!this.controller)return p;const{state:e}=this.controller,t=e.result,s=e.stats?.speed??t,n=e.list.find(c=>c.id===e.selected),r=n?.note!=null,o=e.stats,d=o?.flows??t?.block.flows.slice().sort((c,h)=>Number(BigInt(h.nano)-BigInt(c.nano)))??[],a=o?.sum??d.reduce((c,h)=>c+BigInt(h.nano),0n),l=c=>{this.editing=!1,this.controller.send({type:"note",id:e.selected,note:c})};return f`<header>
        <div class="logo">
          <a href="https://github.com/ilyar/tlb" aria-label="TLB Runtime on GitHub"
            ><img src="./icon.svg" alt="TLB"
          /></a>
          <span>TON Flow</span><span class="pill">Mainnet</span>
        </div>
        <div class="tools">
          ${f`<a class="quic" href="./quic/">Direct QUIC ↗</a>`}
          <span
            class="status ${e.status==="offline"||e.status==="sync-error"?"warn":""}"
            role="status"
            >${ts[e.status]}</span
          >
          ${e.status==="sync-error"?f`<button @click=${()=>this.controller.send({type:"sync"})}>Retry</button>`:p}
          ${e.following?p:f`<button
                class="live"
                @click=${()=>{this.editing=!1,this.controller.send({type:"follow"})}}
              >
                Go live
              </button>`}
        </div>
      </header>
      <main>
        ${p}
        ${e.temporary?f`<div class="notice">Temporary storage – closing this tab clears your changes</div>`:p}
        ${e.update?f`<div class="notice">
              An update is available
              <button @click=${()=>this.controller.send({type:"update"})}>Update app</button>
            </div>`:p}
        ${e.error?f`<div class="notice error">${e.error}${t?" · Showing local data":""}</div>`:p}
        ${t?f`
              ${this.pipeline(t)}
              <div class="mobile-summary">
                <span>Decode speed<b>${s?.rate?b(s.rate,0):"N/A"} cells/s</b></span>
                ${e.bundle?f`<span
                      >Bundle · ${e.bundle.decoded?"Decoded":e.bundle.encoding}<b
                        >${te(e.bundle.total)}</b
                      ></span
                    >`:p}
              </div>
              <div class="grid">
                <section class="flow">
                  <div class="hero">
                    <div>
                      <h1>${o?`Incoming value · Last ${o.seconds} seconds`:"Incoming value"}</h1>
                      <div class="amount" title=${w(a,9)}>${w(a)} <b>TON</b></div>
                    </div>
                    <div>
                      <div class="muted">Transactions</div>
                      <div class="num">${b(o?.tx??t.block.tx)}</div>
                    </div>
                    <div>
                      <div class="muted">Messages</div>
                      <div class="num">${b(d.length)}</div>
                    </div>
                    ${o?f`<div>
                          <div class="muted">TPS</div>
                          <div class="num">${b(o.tps)}</div>
                        </div>`:p}
                  </div>
                  <money-map
                    .flows=${d}
                    .fresh=${e.following&&e.status==="synced"?o?.fresh:void 0}
                    .arrival=${o?.arrival??0}
                  ></money-map>
                  ${o?this.trend(o):p}
                </section>
                ${this.performance(t)}
              </div>
              ${o?f`<div class="metrics">
                    <span>Cells <b>${b(o.cells)}</b></span>
                    <span>Addresses <b>${b(o.addresses)}</b></span>
                    <span>Median TON <b>${d.length?w(o.median):"N/A"}</b></span>
                    <span>P95 TON <b>${d.length?w(o.p95):"N/A"}</b></span>
                  </div>`:p}
              ${this.transfers(d,!!o)}
              <section class="history">
                <div class="row">
                  <h2>Local blocks</h2>
                  <span class="muted">${new Date(t.block.time*1e3).toISOString().slice(11,19)} UTC</span>
                  <button
                    @click=${()=>{this.editing=!this.editing,e.following&&this.controller.send({type:"follow"})}}
                  >
                    ${this.editing?"Cancel":r?"Edit note":"Pin block"}
                  </button>
                </div>
                <nav aria-label="Local blocks">
                  ${e.list.map(c=>f`<button
                        aria-pressed=${e.selected===c.id}
                        class=${e.selected===c.id?"on":""}
                        @click=${()=>{this.editing=!1,this.controller.send({type:"select",id:c.id})}}
                      >
                        #${c.id.split(",")[2]}${c.note!==null?" · "+(c.note||"Pinned"):""}
                      </button>`)}
                </nav>
                ${this.editing?f`<form
                      @submit=${c=>{c.preventDefault(),l(String(new FormData(c.target).get("note")))}}
                    >
                      <input
                        name="note"
                        aria-label="Block note"
                        maxlength="240"
                        placeholder="Add a note to this block"
                        .value=${n?.note??""}
                      /><button type="submit" class="on">Save</button>${r?f`<button type="button" @click=${()=>l(null)}>Unpin block</button>`:p}
                    </form>`:p}
                ${!e.following&&!o?f`<div class="bench">
                      <button
                        class="run"
                        ?disabled=${e.busy}
                        @click=${()=>{this.editing=!1,this.controller.send({type:"benchmark"})}}
                      >
                        ${e.busy?"Running benchmark":"Benchmark block"}</button
                      ><small>101 runs on #${t.block.seqno}</small>
                    </div>`:p}
              </section>
              <footer>
                <p>Incoming TON includes bounces before fees · TPS uses the full window, including gaps</p>
                <p>Decode speed excludes network requests and rendering</p>
                ${e.temporary?"In memory":"IndexedDB · "+(e.persisted?"persistent storage":"the browser may clear stored data")}
                · ${e.list.length} of 24 blocks ·
                ${e.source?.startsWith("ADNL")?"Mainnet via ADNL":f`<a href="https://toncenter.com/">TON Center</a> and
                        <a href="https://tonapi.io/">TonAPI</a>`}
                · Schemas from
                <a href="https://github.com/toncenter/ton-indexer/tree/v1.3">ton-indexer v1.3 ↗</a>
              </footer>
            `:f`<section class="empty">
              <h1>
                ${e.busy?"Opening a saved block":e.status==="offline"?"Connect to load your first block":e.status==="sync-error"?"No saved blocks yet":"Waiting for the first mainnet block"}
              </h1>
              ${e.bundle?f`<div class="budget">${this.budget(e.bundle)}</div>`:p}
            </section>`}
      </main>`}}const Ye=new _t,de=document.querySelector("ton-flow");customElements.define("ton-flow",ss);de.controller=new At(de,Ye);Ye.start().catch(i=>{de.failure=String(i)});
