(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function e(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(n){if(n.ep)return;n.ep=!0;const o=e(n);fetch(n.href,o)}})();const ie=""+new URL("flow-l5-SVrH8.wasm",import.meta.url).href,ne=""+new URL("decode.worker-DRNjaF5s.js",import.meta.url).href;function re(i){const t=ne;return new Worker(t,{type:"module"})}const st=(i,t)=>t.some(e=>i instanceof e);let yt,xt;function oe(){return yt||(yt=[IDBIndex,IDBObjectStore,IDBCursor,IDBDatabase,IDBTransaction])}function ae(){return xt||(xt=["advance","continue","continuePrimaryKey"].map(i=>IDBCursor.prototype[i]))}const it=new WeakMap,J=new WeakMap,F=new WeakMap;function le(i){const t=new Promise((e,s)=>{const n=()=>{i.removeEventListener("success",o),i.removeEventListener("error",r)},o=()=>{e(_(i.result)),n()},r=()=>{s(i.error),n()};i.addEventListener("success",o),i.addEventListener("error",r)});return F.set(t,i),t}function ce(i){if(it.has(i))return;const t=new Promise((e,s)=>{const n=()=>{i.removeEventListener("complete",o),i.removeEventListener("error",r),i.removeEventListener("abort",r)},o=()=>{e(),n()},r=()=>{s(i.error||new DOMException("AbortError","AbortError")),n()};i.addEventListener("complete",o),i.addEventListener("error",r),i.addEventListener("abort",r)});it.set(i,t)}let nt={get(i,t,e){if(i instanceof IDBTransaction){if(t==="done")return it.get(i);if(t==="store")return e.objectStoreNames[1]?void 0:e.objectStore(e.objectStoreNames[0])}return _(i[t])},set(i,t,e){return i[t]=e,!0},has(i,t){return i instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in i}};function Ht(i){nt=i(nt)}function de(i){return ae().includes(i)?function(...t){return i.apply(rt(this),t),_(this.request)}:function(...t){return _(i.apply(rt(this),t))}}function he(i){return typeof i=="function"?de(i):(i instanceof IDBTransaction&&ce(i),st(i,oe())?new Proxy(i,nt):i)}function _(i){if(i instanceof IDBRequest)return le(i);if(J.has(i))return J.get(i);const t=he(i);return Object.is(t,i)||(J.set(i,t),F.set(t,i)),t}const rt=i=>F.get(i);function pe(i,t,{blocked:e,upgrade:s,blocking:n,terminated:o}={}){const r=indexedDB.open(i,t),d=_(r);return s&&r.addEventListener("upgradeneeded",a=>{s(_(r.result),a.oldVersion,a.newVersion,_(r.transaction),a)}),e&&r.addEventListener("blocked",a=>e(a.oldVersion,a.newVersion,a)),d.then(a=>{o&&a.addEventListener("close",()=>o()),n&&a.addEventListener("versionchange",c=>n(c.oldVersion,c.newVersion,c))}).catch(()=>{}),d}const ue=["get","getKey","getAll","getAllKeys","count"],fe=["put","add","delete","clear"],Q={};function $t(i,t){if(!(i instanceof IDBDatabase&&!(t in i)&&typeof t=="string"))return;if(Q[t])return Q[t];const e=t.replace(/FromIndex$/,""),s=t!==e,n=fe.includes(e);if(!(e in(s?IDBIndex:IDBObjectStore).prototype)||!(n||ue.includes(e)))return;const o=async function(r,...d){const a=this.transaction(r,n?"readwrite":"readonly");let c=a.store;return s&&(c=c.index(d.shift())),(await Promise.all([c[e](...d),n&&a.done]))[0]};return Q[t]=o}Ht(i=>({...i,get:(t,e,s)=>$t(t,e)||i.get(t,e,s),has:(t,e)=>!!$t(t,e)||i.has(t,e)}));const me=["advance","continue","continuePrimaryKey"],kt={},ot=new WeakMap,Wt=new WeakMap,ge={get(i,t){if(!me.includes(t))return i[t];let e=kt[t];return e||(e=kt[t]=function(...s){ot.set(this,Wt.get(this)[t](...s))}),e}};async function*ve(...i){let t=this;if(t instanceof IDBCursor||(t=await t.openCursor(...i)),!t)return;t=t;const e=new Proxy(t,ge);for(Wt.set(e,t),F.set(e,rt(t));t;)yield e,t=await(ot.get(e)||t.continue()),ot.delete(e)}function _t(i,t){return t===Symbol.asyncIterator&&st(i,[IDBIndex,IDBObjectStore,IDBCursor])||t==="iterate"&&st(i,[IDBIndex,IDBObjectStore])}Ht(i=>({...i,get(t,e,s){return _t(t,e)?ve:i.get(t,e,s)},has(t,e){return _t(t,e)||i.has(t,e)}}));function be(i,t=2){const e=pe(i,t,{upgrade(s,n,o,r){n<1&&s.createObjectStore("blocks",{keyPath:"id"}),n<2&&(o??0)>=2&&r.objectStore("blocks").createIndex("added","added")},blocking(){e.then(s=>s.close())}});return e}class we{constructor(){this.tail=Promise.resolve()}run(t){const e=this.tail.then(t);return this.tail=e.then(()=>{},()=>{}),e}}const At=24;class R extends Error{}function St(i,t){const e=t.type==="put"?t.block.id:t.id,s=i.find(r=>r.id===e),n={id:e,type:t.type};if(t.type==="remove")return{change:n,remove:e};if(t.type==="annotate"){if(!s)throw new R("Block already removed");if(t.note!==null&&s.note===null&&i.filter(r=>r.note!==null).length>=At-1)throw new R("Unpin a block to make room");return{change:n,save:{...s,note:t.note?.slice(0,240)??null}}}if(t.block.bytes.byteLength>1048576)throw new R("Block exceeds the 1 MiB limit");const o=!s&&i.length>=At?i.filter(r=>r.note===null).sort((r,d)=>r.added-d.added)[0]?.id:void 0;return{change:n,save:{...t.block,note:s?.note??null},remove:o}}class pt{constructor(){this.memory=new Map,this.listeners=new Set,this.writes=new we}get temporary(){return!this.db}static async create(t="ton-flow",e=be){const s=new pt;try{s.db=await e(t),typeof BroadcastChannel<"u"&&(s.channel=new BroadcastChannel(t),s.channel.onmessage=n=>s.notify(n.data))}catch{s.fallback()}return s}fallback(){this.db?.close(),this.db=void 0,this.channel?.close(),this.channel=void 0}notify(t){for(const e of this.listeners)e(t)}subscribe(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}close(){this.fallback(),this.listeners.clear()}async get(t){if(this.db)try{const e=await this.db.get("blocks",t);return e&&this.memory.set(t,e),e}catch{this.fallback()}return structuredClone(this.memory.get(t))}async list(){if(this.db)try{const t=await this.db.getAllFromIndex("blocks","added");this.memory=new Map(t.map(e=>[e.id,e]))}catch{this.fallback()}return this.summary()}summary(){return[...this.memory.values()].sort((t,e)=>e.added-t.added).map(({id:t,added:e,note:s})=>({id:t,added:e,note:s}))}put(t){return this.write({type:"put",block:t}).then(()=>this.summary())}annotate(t,e){return this.write({type:"annotate",id:t,note:e})}remove(t){return this.write({type:"remove",id:t})}write(t){return this.writes.run(async()=>{let e;if(this.db)try{const s=this.db.transaction("blocks","readwrite"),n=s.done;n.catch(()=>{});const o=await s.store.getAll();e=St(o,t),e.remove&&await s.store.delete(e.remove),e.save&&await s.store.put(e.save),await n,this.memory=new Map(o.map(r=>[r.id,r]))}catch(s){if(s instanceof R)throw s;this.fallback()}e??=St([...this.memory.values()],t),e.remove&&this.memory.delete(e.remove),e.save&&this.memory.set(e.save.id,structuredClone(e.save)),this.channel?.postMessage(e.change),this.notify(e.change)})}}const at="https://tonapi.io/v2/blockchain/";async function M(i){const t=await fetch(i,{cache:"no-store",signal:AbortSignal.timeout(1e4)});if(!t.ok)throw Error(new URL(i,location.href).hostname+" HTTP "+t.status);return t}async function ye(){const{blocks:i}=await(await M("https://toncenter.com/api/v3/blocks?workchain=0&limit=32&sort=desc")).json(),t=i.filter(e=>e.workchain===0&&Number.isSafeInteger(e.seqno)&&/^[a-f0-9]{16}$/i.test(e.shard));if(!t.length)throw Error("No basechain blocks available");return t.map(e=>({seqno:e.seqno,shard:e.shard.toLowerCase(),workchain_id:0,gen_utime:Number(e.gen_utime),tx_quantity:e.tx_count,file_hash:Array.from(atob(e.file_hash),s=>s.charCodeAt(0).toString(16).padStart(2,"0")).join("")})).sort((e,s)=>s.gen_utime-e.gen_utime||s.seqno-e.seqno)}async function xe(){const i=await(await M(at+"masterchain-head")).json();if(!Number.isSafeInteger(i.seqno))throw Error("Invalid masterchain head");const{blocks:t}=await(await M(at+"masterchain/"+(i.seqno-2)+"/blocks")).json();return t.filter(e=>e.workchain_id===0).sort((e,s)=>s.tx_quantity-e.tx_quantity)[0]}const lt=i=>"0,"+i.shard.toLowerCase()+","+i.seqno;async function $e(i){const t=performance.now();if(!i||!Number.isSafeInteger(i.seqno)||!/^[a-f0-9]{16}$/i.test(i.shard))throw Error("No basechain block available");const e=lt(i);let s,n=!1;try{s=await M(at+"blocks/("+e+")/boc")}catch(d){if(!String(d).includes("HTTP 429"))throw d;const a=BigInt.asIntN(64,BigInt("0x"+i.shard));s=await M("https://toncenter.com/api/v2/getBlock?workchain=0&shard="+a+"&seqno="+i.seqno),n=!0}const o=performance.now(),r=n?Uint8Array.from(atob((await s.json()).result.data),d=>d.charCodeAt(0)).buffer:await s.arrayBuffer();return await Ft(r,i.file_hash),{id:e,bytes:r,tx:i.tx_quantity,network:o-t,received:o}}async function Ft(i,t){if(i.byteLength>1048576)throw Error("BoC exceeds the 1 MiB limit");const e=new Uint8Array(await crypto.subtle.digest("SHA-256",i));if(Array.from(e,s=>s.toString(16).padStart(2,"0")).join("")!==t.toLowerCase())throw Error("Block file_hash mismatch")}async function ke(i){const t=await M("./adnl?after="+i);if(t.status===204)return;const e=performance.now(),s=t.headers.get("X-Block-Id")??"",n=Number(t.headers.get("X-Cursor")),o=Number(t.headers.get("X-Download-Ms"));if(!Number.isSafeInteger(n)||n<=0||!/^0,[a-f0-9]{16},[0-9]+$/.test(s))throw Error("Invalid ADNL frame");const r=await t.arrayBuffer();await Ft(r,t.headers.get("X-File-Hash")??"");const d=Number(t.headers.get("X-Pending"));return{id:s,bytes:r,network:o,cursor:n,pending:d,received:e,tx:void 0}}async function _e(){try{return{blocks:await ye(),source:"TON Center"}}catch{const i=await xe();if(!i)throw Error("No basechain block available");return{blocks:[i],source:"TonAPI fallback"}}}const Vt=i=>[i.wc,i.shard,i.seqno].join(",");class Ae{constructor(){this.blocks=new Map,this.headers=new Map,this.end=0,this.arrival=0}has(t){return this.blocks.has(t)}observe(t,e){Number.isSafeInteger(e)&&e>this.end-60&&this.headers.set(t,e)}add(t,e){const s=Vt(t);if(this.has(s)||t.time<=this.end-60)return!1;this.end=Math.max(this.end,t.time),this.observe(s,t.time),this.blocks.set(s,{block:t,ms:e});for(const[n,o]of this.headers)o<=this.end-60&&(this.headers.delete(n),this.blocks.delete(n));return this.arrival++,!0}snapshot(t,e=new Set){const s=this.end-t+1,n=Array(t).fill(null);let o=0n,r=0,d=0,a=0,c=0;const l=new Set,h=new Set,f=[],m=[];let g=0;for(const b of this.headers.values())b>=s&&b<=this.end&&c++;for(const[b,{block:w,ms:bt}]of this.blocks){if(w.time<s)continue;m.push(bt),g+=bt,a++,r+=w.tx,d+=w.cells;const wt=w.time-s;let X=0n;for(const T of w.flows)l.add(T.from),l.add(T.to),X+=BigInt(T.nano),f.push(T),e.has(b)&&h.add(T);o+=X,n[wt]=(n[wt]??0n)+X}f.sort((b,w)=>w.nano.length-b.nano.length||(b.nano>w.nano?-1:b.nano<w.nano?1:0));const j=b=>BigInt(f[f.length-Math.ceil(f.length*b)]?.nano??0);m.sort((b,w)=>b-w);const G=a>>1;return{speed:{rate:g>0?d*1e3/g:0,ms:a?(m[G]+m[a-1>>1])/2:0,p95:m[Math.ceil(a*.95)-1]??0},end:this.end,seconds:t,count:a,known:c,tx:r,cells:d,addresses:l.size,tps:r/t,median:j(.5),p95:j(.95),sum:o,series:n,flows:f,fresh:h,arrival:this.arrival}}}function Se(i){return Number.isSafeInteger(i)&&i>0?Math.min(380,Math.floor(1500/i)):380}const Et=30,I=!1;class Ee{constructor(){this.state={selected:"",latest:"",list:[],bytes:0,temporary:!1,persisted:!1,update:!1,busy:!1,following:!0,status:navigator.onLine?"syncing":"offline",error:""},this.window=new Ae,this.bridge=!!document.querySelector('meta[name="ton-adnl"]'),this.cursor=0,this.epoch=0,this.delay=1250,this.listeners=new Set,this.worker=re(),this.ticket=0,this.selection=0,this.syncing=!1,this.requests=new Map}subscribe(t){return this.listeners.add(t),()=>{this.listeners.delete(t)}}set(t){this.state={...this.state,...t,temporary:this.repo?.temporary??!1},this.listeners.forEach(e=>e())}measure(t,e,s){const n=++this.ticket,o={id:n,wasm:new URL(ie,document.baseURI).href,bytes:t,rounds:e,receivedAt:performance.timeOrigin+s};return new Promise((r,d)=>{this.requests.set(n,{resolve:r,reject:d}),this.worker.postMessage(o)})}async shell(){if(!("serviceWorker"in navigator))return;const t=navigator.serviceWorker;t.addEventListener("controllerchange",()=>location.reload());const e=this.registration=await t.register("./sw.js");t.ready.then(({active:o})=>{if(!o)return;const r=new MessageChannel;r.port1.onmessage=({data:d})=>{this.set({bundle:d}),r.port1.close()},o.postMessage("BUNDLE_SIZE",[r.port2])});const s=()=>{e.active&&e.waiting&&this.set({update:!0})};s();const n=()=>e.installing?.addEventListener("statechange",s);n(),e.addEventListener("updatefound",n),t.addEventListener("message",o=>{o.data==="UPDATE_READY"&&s()})}async start(){this.shell().catch(console.warn),navigator.storage?.persist?.().then(s=>{console.info("Storage persistence",s),this.set({persisted:s})}).catch(console.warn),this.worker.onmessage=({data:s})=>{const n=this.requests.get(s.id);this.requests.delete(s.id),"error"in s?n?.reject(Error(s.error)):n?.resolve(s.data)},this.worker.onerror=()=>{for(const s of this.requests.values())s.reject(Error("Could not start the decoder worker"));this.requests.clear()},this.repo=await pt.create();const t=await this.repo.list();this.repo.subscribe(()=>{this.syncing||this.refresh()}),this.set({list:t}),t.length&&await this.select(t[0].id);const e=()=>{this.state.following&&!document.hidden&&navigator.onLine&&this.sync()};window.addEventListener("offline",()=>{clearTimeout(this.timer),this.set({status:"offline",error:"",jumping:!1})}),window.addEventListener("online",()=>{this.state.following?e():this.set({status:"synced"})}),document.addEventListener("visibilitychange",()=>{document.hidden?clearTimeout(this.timer):e()}),e()}async refresh(){this.set({list:await this.repo.list()})}show(t,e,s){this.set({selected:t,bytes:e.byteLength,result:s,network:void 0,busy:!1})}async select(t,e=!1){const s=++this.selection;this.set({busy:!0});try{const n=performance.now(),o=await this.repo.get(t);if(!o)throw Error("Block unavailable");const r=await this.measure(o.bytes,e?101:15,n);s===this.selection&&this.show(t,o.bytes,r)}finally{s===this.selection&&this.set({busy:!1})}}async sync(){if(this.syncing||!this.repo)return;if(clearTimeout(this.timer),!navigator.onLine){this.set({status:"offline"});return}this.syncing=!0;const t=performance.now(),e=this.epoch,s=I,n=()=>e===this.epoch&&this.state.following&&!this.state.busy;(!this.state.stats||this.state.status!=="synced")&&this.set({status:"syncing",error:""});try{let o="ADNL · LiteServer",r;if(!I)if(this.bridge){if(r=await ke(this.cursor),this.delay=50,!r)return}else{const l=await _e();o=l.source;for(const f of l.blocks)this.window.observe(lt(f),f.gen_utime);const h=l.blocks[0];!this.window.has(lt(h))&&e===this.epoch&&(r=await $e(h))}if(e!==this.epoch)return;const d=new Set;let a=this.state.list;if(r){const{id:l,bytes:h,network:f,tx:m}=r,g=await this.measure(h,1,r.received);if(Vt(g.block)!==l||m!==void 0&&g.block.tx!==m)throw Error("Block ID or transaction count mismatch");if(e!==this.epoch||(a=await this.repo.put({id:l,bytes:h,added:Date.now(),note:null}),e!==this.epoch))return;"cursor"in r&&(this.cursor=r.cursor,this.delay=I?60:Se(r.pending)),this.window.add(g.block,g.ms)&&(d.add(l),(!this.head||g.block.time>this.head.result.block.time||g.block.time===this.head.result.block.time&&g.block.seqno>this.head.result.block.seqno)&&(this.head={id:l,result:g,bytes:h.byteLength,network:f}))}if(e!==this.epoch)return;const c={list:a,status:navigator.onLine?"synced":"offline",error:"",source:o};if(this.head&&(c.latest=this.head.id,n())){const{id:l,result:h,bytes:f,network:m}=this.head;Object.assign(c,{selected:l,result:h,bytes:f,network:m,stats:this.window.snapshot(Et,d)})}this.set(c),!I&&!this.bridge&&(this.delay=4200)}catch(o){if(e!==this.epoch)return;this.delay=Math.min(3e4,Math.max(4e3,this.delay*2)),this.set({status:navigator.onLine?"sync-error":"offline",error:String(o),jumping:this.state.jumping})}finally{this.syncing=!1,this.state.following&&navigator.onLine&&!document.hidden&&(this.state.jumping&&(this.delay=0),this.timer=window.setTimeout(()=>{this.sync()},this.bridge?this.delay:Math.max(40,this.delay-(performance.now()-t))))}}async command(t){try{switch(["follow","select","note","benchmark"].includes(t.type)&&(this.epoch++,clearTimeout(this.timer),this.state.status==="syncing"&&this.set({status:navigator.onLine?"synced":"offline"})),I&&t.type==="jump"&&this.state.following&&navigator.onLine&&this.state.jumping,t.type){case"sync":return await this.sync();case"follow":this.set({following:!this.state.following,stats:this.state.stats?this.window.snapshot(Et):void 0}),this.state.following&&await this.sync();break;case"select":this.set({following:!1,stats:void 0}),await this.select(t.id);break;case"benchmark":this.set({following:!1,stats:void 0}),await this.select(this.state.selected,!0);break;case"note":this.set({following:!1}),await this.repo.annotate(t.id,t.note),await this.refresh();break;case"update":this.registration?.waiting?.postMessage("SKIP_WAITING")}}catch(e){this.set({error:String(e)})}}}class Me{constructor(t,e){this.host=t,this.engine=e,this.lastFrame=0,this.fresh=new Set,t.addController(this)}hostConnected(){this.visible=this.engine.state,this.updateStatus(),this.off=this.engine.subscribe(()=>this.changed())}hostDisconnected(){this.off?.(),clearTimeout(this.timer),clearTimeout(this.expiry),this.timer=void 0,this.fresh.clear()}get state(){return this.visible??this.engine.state}get indicator(){return this.phase??this.state.status}updateStatus(){}changed(){const t=this.engine.state,e=this.state;if(t.stats&&t.following&&t.status==="synced"){for(const s of t.stats.fresh)this.fresh.add(s);if(e.stats&&e.following&&e.status==="synced"&&e.jumping===t.jumping&&e.stats.arrival!==t.stats.arrival){const s=this.lastFrame+400-performance.now();if(s>0){this.timer??=window.setTimeout(()=>this.publish(),s);return}}}this.publish()}publish(){clearTimeout(this.timer),this.timer=void 0;const t=this.engine.state,e=t.stats;this.visible=e&&t.following&&this.fresh.size>e.fresh.size?{...t,stats:{...e,fresh:this.fresh}}:t,this.fresh=new Set,this.lastFrame=performance.now(),this.updateStatus(),this.host.requestUpdate()}send(t){return this.engine.command(t)}}const H=globalThis,ut=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ft=Symbol(),Mt=new WeakMap;let Kt=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(ut&&t===void 0){const s=e!==void 0&&e.length===1;s&&(t=Mt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&Mt.set(e,t))}return t}toString(){return this.cssText}};const Ce=i=>new Kt(typeof i=="string"?i:i+"",void 0,ft),Gt=(i,...t)=>{const e=i.length===1?i[0]:t.reduce((s,n,o)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[o+1],i[0]);return new Kt(e,i,ft)},Ne=(i,t)=>{if(ut)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const e of t){const s=document.createElement("style"),n=H.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=e.cssText,i.appendChild(s)}},Ct=ut?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return Ce(e)})(i):i;const{is:Te,defineProperty:Ie,getOwnPropertyDescriptor:Pe,getOwnPropertyNames:Le,getOwnPropertySymbols:Oe,getPrototypeOf:Be}=Object,V=globalThis,Nt=V.trustedTypes,De=Nt?Nt.emptyScript:"",ze=V.reactiveElementPolyfillSupport,O=(i,t)=>i,ct={toAttribute(i,t){switch(t){case Boolean:i=i?De:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Xt=(i,t)=>!Te(i,t),Tt={attribute:!0,type:String,converter:ct,reflect:!1,useDefault:!1,hasChanged:Xt};Symbol.metadata??=Symbol("metadata"),V.litPropertyMetadata??=new WeakMap;let S=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Tt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const s=Symbol(),n=this.getPropertyDescriptor(t,s,e);n!==void 0&&Ie(this.prototype,t,n)}}static getPropertyDescriptor(t,e,s){const{get:n,set:o}=Pe(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:n,set(r){const d=n?.call(this);o?.call(this,r),this.requestUpdate(t,d,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Tt}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;const t=Be(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){const e=this.properties,s=[...Le(e),...Oe(e)];for(const n of s)this.createProperty(n,e[n])}const t=this[Symbol.metadata];if(t!==null){const e=litPropertyMetadata.get(t);if(e!==void 0)for(const[s,n]of e)this.elementProperties.set(s,n)}this._$Eh=new Map;for(const[e,s]of this.elementProperties){const n=this._$Eu(e,s);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const s=new Set(t.flat(1/0).reverse());for(const n of s)e.unshift(Ct(n))}else t!==void 0&&e.push(Ct(t));return e}static _$Eu(t,e){const s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ne(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){const s=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,s);if(n!==void 0&&s.reflect===!0){const o=(s.converter?.toAttribute!==void 0?s.converter:ct).toAttribute(e,s.type);this._$Em=t,o==null?this.removeAttribute(n):this.setAttribute(n,o),this._$Em=null}}_$AK(t,e){const s=this.constructor,n=s._$Eh.get(t);if(n!==void 0&&this._$Em!==n){const o=s.getPropertyOptions(n),r=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:ct;this._$Em=n;const d=r.fromAttribute(e,o.type);this[n]=d??this._$Ej?.get(n)??d,this._$Em=null}}requestUpdate(t,e,s,n=!1,o){if(t!==void 0){const r=this.constructor;if(n===!1&&(o=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??Xt)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:n,wrapped:o},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),o!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[n,o]of this._$Ep)this[n]=o;this._$Ep=void 0}const s=this.constructor.elementProperties;if(s.size>0)for(const[n,o]of s){const{wrapped:r}=o,d=this[n];r!==!0||this._$AL.has(n)||d===void 0||this.C(n,void 0,o,d)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};S.elementStyles=[],S.shadowRootOptions={mode:"open"},S[O("elementProperties")]=new Map,S[O("finalized")]=new Map,ze?.({ReactiveElement:S}),(V.reactiveElementVersions??=[]).push("2.1.2");const mt=globalThis,It=i=>i,W=mt.trustedTypes,Pt=W?W.createPolicy("lit-html",{createHTML:i=>i}):void 0,Jt="$lit$",x=`lit$${Math.random().toFixed(9).slice(2)}$`,Qt="?"+x,Ue=`<${Qt}>`,A=document,B=()=>A.createComment(""),D=i=>i===null||typeof i!="object"&&typeof i!="function",gt=Array.isArray,je=i=>gt(i)||typeof i?.[Symbol.iterator]=="function",Z=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Lt=/-->/g,Ot=/>/g,$=RegExp(`>|${Z}(?:([^\\s"'>=/]+)(${Z}*=${Z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Bt=/'/g,Dt=/"/g,Zt=/^(?:script|style|textarea|title)$/i,Yt=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),u=Yt(1),L=Yt(2),C=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),zt=new WeakMap,k=A.createTreeWalker(A,129);function te(i,t){if(!gt(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Pt!==void 0?Pt.createHTML(t):t}const qe=(i,t)=>{const e=i.length-1,s=[];let n,o=t===2?"<svg>":t===3?"<math>":"",r=P;for(let d=0;d<e;d++){const a=i[d];let c,l,h=-1,f=0;for(;f<a.length&&(r.lastIndex=f,l=r.exec(a),l!==null);)f=r.lastIndex,r===P?l[1]==="!--"?r=Lt:l[1]!==void 0?r=Ot:l[2]!==void 0?(Zt.test(l[2])&&(n=RegExp("</"+l[2],"g")),r=$):l[3]!==void 0&&(r=$):r===$?l[0]===">"?(r=n??P,h=-1):l[1]===void 0?h=-2:(h=r.lastIndex-l[2].length,c=l[1],r=l[3]===void 0?$:l[3]==='"'?Dt:Bt):r===Dt||r===Bt?r=$:r===Lt||r===Ot?r=P:(r=$,n=void 0);const m=r===$&&i[d+1].startsWith("/>")?" ":"";o+=r===P?a+Ue:h>=0?(s.push(c),a.slice(0,h)+Jt+a.slice(h)+x+m):a+x+(h===-2?d:m)}return[te(i,o+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]};class z{constructor({strings:t,_$litType$:e},s){let n;this.parts=[];let o=0,r=0;const d=t.length-1,a=this.parts,[c,l]=qe(t,e);if(this.el=z.createElement(c,s),k.currentNode=this.el.content,e===2||e===3){const h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(n=k.nextNode())!==null&&a.length<d;){if(n.nodeType===1){if(n.hasAttributes())for(const h of n.getAttributeNames())if(h.endsWith(Jt)){const f=l[r++],m=n.getAttribute(h).split(x),g=/([.?@])?(.*)/.exec(f);a.push({type:1,index:o,name:g[2],strings:m,ctor:g[1]==="."?He:g[1]==="?"?We:g[1]==="@"?Fe:K}),n.removeAttribute(h)}else h.startsWith(x)&&(a.push({type:6,index:o}),n.removeAttribute(h));if(Zt.test(n.tagName)){const h=n.textContent.split(x),f=h.length-1;if(f>0){n.textContent=W?W.emptyScript:"";for(let m=0;m<f;m++)n.append(h[m],B()),k.nextNode(),a.push({type:2,index:++o});n.append(h[f],B())}}}else if(n.nodeType===8)if(n.data===Qt)a.push({type:2,index:o});else{let h=-1;for(;(h=n.data.indexOf(x,h+1))!==-1;)a.push({type:7,index:o}),h+=x.length-1}o++}}static createElement(t,e){const s=A.createElement("template");return s.innerHTML=t,s}}function N(i,t,e=i,s){if(t===C)return t;let n=s!==void 0?e._$Co?.[s]:e._$Cl;const o=D(t)?void 0:t._$litDirective$;return n?.constructor!==o&&(n?._$AO?.(!1),o===void 0?n=void 0:(n=new o(i),n._$AT(i,e,s)),s!==void 0?(e._$Co??=[])[s]=n:e._$Cl=n),n!==void 0&&(t=N(i,n._$AS(i,t.values),n,s)),t}class Re{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,n=(t?.creationScope??A).importNode(e,!0);k.currentNode=n;let o=k.nextNode(),r=0,d=0,a=s[0];for(;a!==void 0;){if(r===a.index){let c;a.type===2?c=new U(o,o.nextSibling,this,t):a.type===1?c=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(c=new Ve(o,this,t)),this._$AV.push(c),a=s[++d]}r!==a?.index&&(o=k.nextNode(),r++)}return k.currentNode=A,n}p(t){let e=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class U{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=N(this,t,e),D(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==C&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):je(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&D(this._$AH)?this._$AA.nextSibling.data=t:this.T(A.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,n=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=z.createElement(te(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(e);else{const o=new Re(n,this),r=o.u(this.options);o.p(e),this.T(r),this._$AH=o}}_$AC(t){let e=zt.get(t.strings);return e===void 0&&zt.set(t.strings,e=new z(t)),e}k(t){gt(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,n=0;for(const o of t)n===e.length?e.push(s=new U(this.O(B()),this.O(B()),this,this.options)):s=e[n],s._$AI(o),n++;n<e.length&&(this._$AR(s&&s._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const s=It(t).nextSibling;It(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class K{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,n,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}_$AI(t,e=this,s,n){const o=this.strings;let r=!1;if(o===void 0)t=N(this,t,e,0),r=!D(t)||t!==this._$AH&&t!==C,r&&(this._$AH=t);else{const d=t;let a,c;for(t=o[0],a=0;a<o.length-1;a++)c=N(this,d[s+a],e,a),c===C&&(c=this._$AH[a]),r||=!D(c)||c!==this._$AH[a],c===p?t=p:t!==p&&(t+=(c??"")+o[a+1]),this._$AH[a]=c}r&&!n&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class He extends K{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}}class We extends K{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}}class Fe extends K{constructor(t,e,s,n,o){super(t,e,s,n,o),this.type=5}_$AI(t,e=this){if((t=N(this,t,e,0)??p)===C)return;const s=this._$AH,n=t===p&&s!==p||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==p&&(s===p||n);n&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Ve{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){N(this,t)}}const Ke=mt.litHtmlPolyfillSupport;Ke?.(z,U),(mt.litHtmlVersions??=[]).push("3.3.3");const Ge=(i,t,e)=>{const s=e?.renderBefore??t;let n=s._$litPart$;if(n===void 0){const o=e?.renderBefore??null;s._$litPart$=n=new U(t.insertBefore(B(),o),o,void 0,e??{})}return n._$AI(i),n};const vt=globalThis;let E=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ge(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return C}};E._$litElement$=!0,E.finalized=!0,vt.litElementHydrateSupport?.({LitElement:E});const Xe=vt.litElementPolyfillSupport;Xe?.({LitElement:E});(vt.litElementVersions??=[]).push("4.2.2");const Je=Gt`
  :host {
    display: block;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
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
    color: var(--muted);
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
  .status.live {
    color: var(--success);
  }
  .status.synced {
    color: var(--string);
  }
  .status.syncing {
    color: var(--key);
  }
  .status.jumping {
    color: var(--type);
  }
  .status.catching-up {
    color: light-dark(#a54b00, #ffae5c);
  }
  .status.sync-error {
    color: var(--error);
  }
  .notice {
    color: var(--number);
  }
  button.jump {
    color: var(--number);
    border-color: color-mix(in srgb, currentColor 35%, var(--line));
    background: color-mix(in srgb, currentColor 6%, var(--panel));
    white-space: nowrap;
  }
  button.jump:hover { border-color: currentColor }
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
    display: grid;
    grid-template-columns: minmax(0, 1fr) repeat(3, 16%);
    align-items: baseline;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--line);
    margin-bottom: 12px;
  }
  .hero > div:not(:first-child) {
    text-align: right;
  }
  .hero > div:first-child {
    min-width: 0;
    container-type: inline-size;
  }
  .num {
    font-size: clamp(18px, 1.8vw, 26px);
    letter-spacing: -1.3px;
    margin-top: 6px;
    line-height: 1.26;
  }
  .amount {
    display: flex;
    align-items: baseline;
    gap: .32em;
    font-size: min(11.5cqi, clamp(26px, 2.65vw, 38px));
    letter-spacing: -.055em;
    color: var(--text);
    margin-top: 3px;
  }
  .amount span {
    width: 11ch;
    text-align: right;
    white-space: nowrap;
  }
  .amount .wide {
    font-size: .65em;
    width: calc(11ch / .65);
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
    display: grid;
    grid-template-columns: 10ch auto;
    align-items: baseline;
    white-space: nowrap;
    font: 560 clamp(28px, 2.65vw, 38px) var(--mono);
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
  .signature {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 8px;
    border-radius: 6px;
    color: var(--success);
    background: var(--success-tint);
    font: 550 12px/1.35 system-ui, sans-serif;
    white-space: nowrap;
  }
  .signature svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linejoin: round;
    stroke-linecap: round;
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
    min-width: 860px;
    table-layout: fixed;
    text-align: left;
    white-space: nowrap;
    margin-top: 16px;
    font: 13px var(--mono);
  }
  th:first-child, th:nth-child(2) { width: 15% }
  th:nth-child(3) { width: 30% }
  td:nth-child(3) { white-space: normal; overflow-wrap: anywhere }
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
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
  @media (min-width: 1181px) {
    .pipeline li span:has(time) {
      display: grid;
      grid-template-columns: 11ch auto;
      white-space: nowrap;
    }
  }
  @media (max-width: 1180px) {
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
  button.live,
  .run {
    color: white;
    background: #096aaa;
    border-color: transparent;
    font-weight: 600;
  }
  button.live:hover,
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
  .coverage {
    justify-content: space-between;
  }
  .metrics {
    display: grid;
    grid-template-columns: repeat(4, minmax(0,1fr));
    margin: 14px 4px;
    font-size: 13px;
  }
  .metrics span {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px;
  }
  .metrics span + span {
    border-left: 1px solid var(--line);
    padding-left: 14px;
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
  @media (max-width: 1180px) {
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
  }
  @media (max-width: 1000px) {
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
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .hero > div:first-child {
      grid-column: 1/-1;
    }
    .amount {
      font-size: 27px;
    }
    .hero > div:not(:first-child) { text-align: left }
    .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)) }
    .metrics span:nth-child(3) { padding-left: 0; border: 0 }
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
    .mobile-summary .signature {
      padding: 0;
      background: none;
      vertical-align: top;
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
      grid-template-rows: 17px 1fr;
      align-items: center;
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
      margin-bottom: 10px;
      padding-bottom: 9px;
    }
    .amount {
      font-size: min(11.5cqi, 28px);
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
      font-size: 11px;
    }
    .metrics span + span { padding-left: 0; border: 0 }
    .metrics span { flex-direction: column; gap: 2px }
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
`;const Qe=i=>(...t)=>({_$litDirective$:i,values:t});let Ze=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,s){this._$Ct=t,this._$AM=e,this._$Ci=s}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};const Ye={},ts=(i,t=Ye)=>i._$AH=t;const es=Qe(class extends Ze{constructor(){super(...arguments),this.key=p}render(i,t){return this.key=i,t}update(i,[t,e]){return t!==this.key&&(ts(i),this.key=t),e}}),ee=i=>i.slice(2,6)+"…"+i.slice(-4);function y(i,t=4,e=!1){const s=(i/1000000000n).toLocaleString("en-US"),n=(i%1000000000n).toString().padStart(9,"0").slice(0,t);if(i>0n&&s==="0"&&!Number(n))return"<0."+"1".padStart(t,"0");const o=e?n:n.replace(/0+$/,"");return s+(o?"."+o:"")}const Y=["var(--key)","var(--type)","#edaa32","var(--string)","#cd6378","#30a1f5","var(--muted)"];function Ut(i,t){const e=new Map;for(const o of i)e.set(o[t],(e.get(o[t])??0n)+BigInt(o.nano));const s=[...e].sort((o,r)=>Number(r[1]-o[1]));if(s.length<=7)return s;const n=s.slice(0,6);return n.push(["+"+(s.length-6),s.slice(6).reduce((o,r)=>o+r[1],0n)]),n}function jt(i,t){if(t.length!==i.length)return i;const e=new Map(i),s=t.map(o=>{const r=e.get(o);return e.delete(o),r===void 0?void 0:[o,r]}),n=e.entries();return s.map(o=>o??n.next().value)}function qt(i,t){const e=i.indexOf(t);return e<0?i.findIndex(s=>s.startsWith("+")):e}const tt=(i,t,e)=>{const n=(e?[1,5,3,0,6,2,4]:[4,2,0,6,1,5,3]).slice(0,t);return 184+([...n].sort((o,r)=>o-r).indexOf(n[i])-(t-1)/2)*Math.min(76,306/Math.max(1,t-1))};class ss extends E{constructor(){super(...arguments),this.flows=[],this.active="",this.senders=[],this.recipients=[],this.arrival=0,this.width=820,this.observer=new ResizeObserver(([t])=>{this.width=Math.max(500,Math.round(368*t.contentRect.width/(t.contentRect.height-40)))})}static{this.properties={flows:{attribute:!1},fresh:{attribute:!1},arrival:{type:Number},active:{state:!0},width:{state:!0}}}connectedCallback(){super.connectedCallback(),this.observer.observe(this)}disconnectedCallback(){this.observer.disconnect(),super.disconnectedCallback()}static{this.styles=Gt`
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
  `}render(){const t=jt(Ut(this.flows,"from"),this.senders),e=jt(Ut(this.flows,"to"),this.recipients);if(this.senders=t.map(([c])=>c),this.recipients=e.map(([c])=>c),!t.length)return u`<div class="empty">No incoming internal messages in this block</div>`;const s=new Map;for(const c of this.flows){const l=qt(this.senders,c.from),h=qt(this.recipients,c.to),f=t[l][0]+">"+e[h][0],m=s.get(f)??{a:l,b:h,sum:0n,count:0,added:0n};m.sum+=BigInt(c.nano),this.fresh?.has(c)&&(m.added+=BigInt(c.nano)),m.count++,s.set(f,m)}const n=Math.max(1,...Array.from(s.values(),c=>Number(c.sum))),o=c=>c.startsWith("+")?c.slice(1)+" more":ee(c),r=this.width-139,d=(c,l)=>c.map(([h,f],m)=>{const g=l?r:139,j=tt(m,c.length,l),G=l?"#9aa7b0":Y[m];return L`<g transform="translate(${g} ${j})">
        <title>${h} · ${y(f,9)} TON</title>
        <rect x="-3" y="-16" width="6" height="32" fill="${G}" rx="3"/>
        <g text-anchor="${l?"start":"end"}" transform="translate(${l?15:-15} 0)">
        <text y="-3">${o(h)}</text><text class="value" y="17">${y(f,3)} TON</text></g>
      </g>`}),a=s.get(this.active);return u`<div class="legend"><span>Senders</span><span>Recipients</span></div>
      <svg
        viewBox="0 0 ${this.width} 368"
        role="img"
        aria-label="TON transferred between senders and recipients"
      >
        <defs>
          <pattern id="grid" width="19" height="19" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="var(--line)" />
          </pattern>
          ${Y.map((c,l)=>L`<linearGradient id="g${l}" gradientUnits="userSpaceOnUse" x1="140" x2="${r}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".48" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity=".72"/></linearGradient>`)}
        </defs>
        <rect x="140" width="${r-140}" height="368" fill="url(#grid)" />
        ${Array.from(s).sort((c,l)=>Number(l[1].sum-c[1].sum)).map(([c,l])=>{const h=tt(l.a,t.length,!1),f=tt(l.b,e.length,!0),m=`M139 ${h} C ${this.width*.46} ${h} ${this.width*.54} ${f} ${r} ${f}`,g=2+25*Math.pow(Number(l.sum)/n,.38);return L`<g class="wire" opacity="${a&&this.active!==c?.15:1}" fill="none"
          @mouseenter=${()=>this.active=c} @mouseleave=${()=>this.active=""} @click=${()=>this.active=c}>
          <title>${y(l.sum,9)} TON</title>
          <path d="${m}" stroke="url(#g${l.a})" stroke-width="${g}"/>
          <path d="${m}" stroke="${Y[l.a]}" stroke-width="1" opacity=".8"/>
          ${l.added>0n?es(this.arrival+":"+c,L`<path class="pulse" d="${m}" stroke-width="${2+6*Math.sqrt(Number(l.added)/n)}" pathLength="100"/>`):p}
          <path d="${m}" stroke="transparent" stroke-width="${Math.max(g,10)}"/>
        </g>`})}
        ${d(t,!1)}${d(e,!0)}
      </svg>
      <div class="foot">
        ${a?o(t[a.a][0])+" → "+o(e[a.b][0])+" · "+y(a.sum,9)+" TON · "+a.count+(a.count===1?" message":" messages")+(a.added?" · +"+y(a.added,9)+" TON in the new block":""):this.fresh?.size?"Width shows TON value · Pulses mark new transfers":"Wider lines carry more TON"}
      </div>`}}customElements.define("money-map",ss);const is=i=>i.bounced?"Bounced":i.op===null?"TON":i.op.code===0?"Comment":i.op.kind??"0x"+i.op.code.toString(16).padStart(8,"0"),v=(i,t=2)=>i.toLocaleString("en-US",{maximumFractionDigits:t}),dt=(i,t=2)=>i.toLocaleString("en-US",{minimumFractionDigits:t,maximumFractionDigits:t}),Rt=i=>v(i/1024,1)+" KiB",q=i=>i<.005?"<0.01 ms":dt(i)+" ms";function et(i){if(i.kind==="signed"){const{algorithm:d,appId:a}=i;return{title:"Package size",detail:`${d} · App ID ${a.slice(0,8)}…${a.slice(-6)}`}}if(i.kind==="decoded")return{title:"Uncompressed size",detail:"Download size unavailable"};const{compressed:t,files:e,encodings:s}=i,n=s.map(d=>d==="br"?"Brotli":d).join(" or "),o=t===e?`All ${e}`:`${t} of ${e}`;return{title:"Download size",detail:t===0?"No HTTP compression":e===1?`1 file uses ${n}`:`${o} files ${t===1?"uses":"use"} ${n}`}}const ns={synced:"Synced",live:"Live","catching-up":"Catching up",jumping:"Going live…",syncing:"Syncing",offline:"Offline","sync-error":"Sync failed"};class rs extends E{constructor(){super(...arguments),this.failure="",this.editing=!1}static{this.styles=Je}static{this.properties={controller:{attribute:!1},failure:{state:!0},editing:{state:!0}}}jumpButton(){const t="Get a recent block ID from TON Center once and continue over QUIC";return u`<button class="jump" title=${t} aria-description=${t}
      @click=${()=>this.controller.send({type:"jump"})}>Jump to live</button>`}connection(){const t=this.controller.indicator;return t==="local"?p:t==="jump"?this.jumpButton():u`<span class="status ${t}" role="status">${ns[t]}</span>`}trend(t){const e=Math.max(1,...t.series.map(n=>Number(n))),s=600/t.seconds;return u`<div class="trend">
      <h2>TON per second</h2>
      <svg
        viewBox="0 0 600 52"
        preserveAspectRatio="none"
        role="img"
        aria-label="TON per second over the last ${t.seconds} seconds"
      >
        ${t.series.map((n,o)=>{const r=n===null?2:Math.max(3,Number(n)*50/e),d=new Date((t.end-t.seconds+o+1)*1e3).toISOString().slice(11,19);return L`<rect x="${o*s}" y="${52-r}" width="${s-2}" height="${r}" rx="1" fill="${n===null?"var(--line)":n===0n?"var(--muted)":"var(--key)"}"><title>${d} UTC · ${n===null?"No data":y(n,9)+" TON"}</title></rect>`})}
      </svg>
      <div class="coverage">
        <span
          >${t.count}
          ${t.count===t.known?t.count===1?"block decoded":"blocks decoded":"of "+t.known+" observed blocks decoded"}</span
        ><span>${t.series.filter(n=>n!==null).length} of ${t.seconds} seconds with data</span>
      </div>
    </div>`}signature(t){return u`<span class="signature" title=${t.algorithm+" · App ID "+t.appId}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M12 2 4 5v6c0 5 3.2 8.5 8 11 4.8-2.5 8-6 8-11V5z M8.5 11.5l2.5 2.6 4.8-5"/>
      </svg>Digitally signed</span>`}budget(t){const{title:e,detail:s}=et(t);return u`<div class="row">
        <h2>${e}</h2>
        ${t.kind==="signed"?this.signature(t):p}
      </div>
      <div class="num">${Rt(t.total)}</div>
      <small class="muted">${s}</small>`}performance(t){const{state:e}=this.controller,s=e.stats?.speed??t;return u`<aside>
      <div class="speed">
        <div class="row">
          <h2>Decode speed</h2>
        </div>
        <div class="rate">${s.rate?v(s.rate,0):"N/A"} <span>cells/s</span></div>
        <small
          >${e.stats?"Last "+e.stats.seconds+" seconds · "+v(e.stats.cells)+" cells":"Block #"+t.block.seqno+" · "+v(t.block.cells)+" cells"}</small
        >
        <div class="line">
          <span>${e.stats?"Median per block":"Median of "+t.rounds+" runs"}</span
          ><b>${q(s.ms)}</b>
        </div>
        <div class="line"><span>95th percentile</span><b>${q(s.p95)}</b></div>
      </div>
      <div class="budget">
        ${e.bundle?this.budget(e.bundle):u`<small>Bundle size unavailable</small>`}
      </div>
    </aside>`}pipeline(t){const e=this.controller.state,s=e.selected===e.latest&&e.network!==void 0,n=e.network??0,o=s&&e.source?.startsWith("ADNL"),r=`Block #${t.block.seqno}`,d=[[o?"ADNL · LiteServer":s?"Mainnet API":"Local block",s?o?"ADNL":"HTTP":"Local",s?n<.5?"<1 ms":v(n,0)+" ms":"Cached","M3 5h18v6H3z M3 14h18v6H3z M6 8h2 M6 17h2"],[r,r,u`${dt(e.bytes/1024,1)} KiB
          <time title="Time to prepare the block for decoding" datetime=${"PT"+t.preparation/1e3+"S"}
            >${q(t.preparation)}</time
          >`,"M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10"],["TLB","TLB",u`${v(t.block.cells)} cells
          <time title="Block decode time" datetime=${"PT"+t.ms/1e3+"S"}>${q(t.ms)}</time>`,"M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18"],["Incoming messages","Messages",v(t.block.flows.length)+" of "+v(t.block.tx)+" tx","M3 5h4c6 0 4 14 10 14h4 M3 19h4c6 0 4-14 10-14h4 M18 2l3 3-3 3 M18 16l3 3-3 3"]];return u`<ol class="pipeline" aria-label="Block processing">
      ${d.map(([a,c,l,h])=>u`<li>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d=${h} /></svg>
            <div><b class="full">${a}</b><b class="compact">${c}</b><span>${l}</span></div>
          </li>`)}
    </ol>`}transfers(t,e){const s=n=>u`<a href="https://tonviewer.com/${n}" target="_blank" rel="noopener" title=${n}
        >${ee(n)} ↗</a
      >`;return u`<section class="table">
      <div class="row">
        <h2>Incoming messages</h2>
        <span class="muted">${e&&t.length>100?"Top 100 by TON value":"By value"}</span>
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
          ${(e?t.slice(0,100):t).map(n=>u`<tr>
                <td>${s(n.from)}</td>
                <td>${s(n.to)}</td>
                <td>
                  <span class="tag">${is(n)}</span>${n.op?.query?u`<small>Query ID · ${n.op.query}</small>`:p}${n.op?.units?u`<small>Jetton amount in raw units: ${n.op.units}</small>`:p}
                </td>
                <td class="muted">${n.lt}</td>
                <td>${y(BigInt(n.nano),9)}</td>
              </tr>`)}
        </tbody>
      </table>
    </section>`}render(){if(this.failure)return u`<main class="notice">${this.failure}</main>`;if(!this.controller)return p;const{state:t}=this.controller,e=t.result,s=t.stats?.speed??e,n=t.list.find(l=>l.id===t.selected),o=n?.note!=null,r=t.stats,d=r?.flows??e?.block.flows.slice().sort((l,h)=>Number(BigInt(h.nano)-BigInt(l.nano)))??[],a=r?.sum??d.reduce((l,h)=>l+BigInt(h.nano),0n),c=l=>{this.editing=!1,this.controller.send({type:"note",id:t.selected,note:l})};return u`<header>
        <div class="logo">
          <a href="https://github.com/ilyar/tlb" aria-label="TLB Runtime on GitHub"
            ><img src="./icon.svg" alt="TLB"
          /></a>
          <span>TON Flow</span><span class="pill">Mainnet</span>
        </div>
        <div class="tools">
          ${u`<a class="quic" href="./quic/">Direct QUIC ↗</a>`}
          ${this.connection()}
          ${this.controller.indicator==="sync-error"?u`<button @click=${()=>this.controller.send({type:"sync"})}>Retry</button>`:p}
          ${t.following?p:u`<button
                class="live"
                @click=${()=>{this.editing=!1,this.controller.send({type:"follow"})}}
              >
                Go live
              </button>`}
        </div>
      </header>
      <main>
        ${t.temporary?u`<div class="notice">Temporary storage – closing this tab clears your changes</div>`:p}
        ${t.update?u`<div class="notice">
              An update is available
              <button @click=${()=>this.controller.send({type:"update"})}>Update app</button>
            </div>`:p}
        ${t.error?u`<div class="notice error">
              ${t.error}${e?" · Showing local data":""}
              ${p}
            </div>`:p}
        ${e?u`
              ${this.pipeline(e)}
              <div class="mobile-summary">
                <span>Decode speed<b>${s?.rate?v(s.rate,0):"N/A"} cells/s</b></span>
                ${t.bundle?u`<span title=${et(t.bundle).detail}
                      >${t.bundle.kind==="signed"?this.signature(t.bundle):et(t.bundle).title}<b
                        >${Rt(t.bundle.total)}</b
                      ></span
                    >`:p}
              </div>
              <div class="grid">
                <section class="flow">
                  <div class="hero">
                    <div>
                      <h1>${r?`Incoming value · Last ${r.seconds} seconds`:"Incoming value"}</h1>
                      <div class="amount" title=${y(a,9)}>
                        <span class=${a>=1000000000000000n?"wide":""}>${y(a,4,!0)}</span>
                        <b>TON</b>
                      </div>
                    </div>
                    <div>
                      <div class="muted">Transactions</div>
                      <div class="num">${v(r?.tx??e.block.tx)}</div>
                    </div>
                    <div>
                      <div class="muted">Messages</div>
                      <div class="num">${v(d.length)}</div>
                    </div>
                    ${r?u`<div>
                          <div class="muted">TPS</div>
                          <div class="num">${dt(r.tps)}</div>
                        </div>`:p}
                  </div>
                  <money-map
                    .flows=${d}
                    .fresh=${t.following&&t.status==="synced"?r?.fresh:void 0}
                    .arrival=${r?.arrival??0}
                  ></money-map>
                  ${r?this.trend(r):p}
                </section>
                ${this.performance(e)}
              </div>
              ${r?u`<div class="metrics">
                    <span>Cells <b>${v(r.cells)}</b></span>
                    <span>Addresses <b>${v(r.addresses)}</b></span>
                    <span>Median TON <b>${d.length?y(r.median,4,!0):"N/A"}</b></span>
                    <span>P95 TON <b>${d.length?y(r.p95,4,!0):"N/A"}</b></span>
                  </div>`:p}
              ${this.transfers(d,!!r)}
              <section class="history">
                <div class="row">
                  <h2>Local blocks</h2>
                  <span class="muted">${new Date(e.block.time*1e3).toISOString().slice(11,19)} UTC</span>
                  <button
                    @click=${()=>{this.editing=!this.editing,t.following&&this.controller.send({type:"follow"})}}
                  >
                    ${this.editing?"Cancel":o?"Edit note":"Pin block"}
                  </button>
                </div>
                <nav aria-label="Local blocks">
                  ${t.list.map(l=>u`<button
                        aria-pressed=${t.selected===l.id}
                        class=${t.selected===l.id?"on":""}
                        @click=${()=>{this.editing=!1,this.controller.send({type:"select",id:l.id})}}
                      >
                        #${l.id.split(",")[2]}${l.note!==null?" · "+(l.note||"Pinned"):""}
                      </button>`)}
                </nav>
                ${this.editing?u`<form
                      @submit=${l=>{l.preventDefault(),c(String(new FormData(l.target).get("note")))}}
                    >
                      <input
                        name="note"
                        aria-label="Block note"
                        maxlength="240"
                        placeholder="Add a note to this block"
                        .value=${n?.note??""}
                      /><button type="submit" class="on">Save</button>${o?u`<button type="button" @click=${()=>c(null)}>Unpin block</button>`:p}
                    </form>`:p}
                ${!t.following&&!r?u`<div class="bench">
                      <button
                        class="run"
                        ?disabled=${t.busy}
                        @click=${()=>{this.editing=!1,this.controller.send({type:"benchmark"})}}
                      >
                        ${t.busy?"Running benchmark":"Benchmark block"}</button
                      ><small>101 runs on #${e.block.seqno}</small>
                    </div>`:p}
              </section>
              <footer>
                <p>Incoming TON includes bounces before fees · TPS uses the full window, including gaps</p>
                <p>Decode speed excludes network requests and rendering</p>
                ${t.temporary?"In memory":"IndexedDB · "+(t.persisted?"persistent storage":"the browser may clear stored data")}
                · ${t.list.length} of 24 blocks ·
                ${t.source?.startsWith("ADNL")?"Mainnet via ADNL":u`<a href="https://toncenter.com/">TON Center</a> and
                        <a href="https://tonapi.io/">TonAPI</a>`}
                · Schemas from
                <a href="https://github.com/toncenter/ton-indexer/tree/v1.3">ton-indexer v1.3 ↗</a>
              </footer>
            `:u`<section class="empty">
              <h1>
                ${t.busy?"Opening a saved block":t.status==="offline"?"Connect to load your first block":t.status==="sync-error"?"No saved blocks yet":"Waiting for the first mainnet block"}
              </h1>
              ${t.bundle?u`<div class="budget">${this.budget(t.bundle)}</div>`:p}
            </section>`}
      </main>`}}const se=new Ee,ht=document.querySelector("ton-flow");customElements.define("ton-flow",rs);ht.controller=new Me(ht,se);se.start().catch(i=>{ht.failure=String(i)});
