/* UniFi Protect Door Entry card 0.5.0. Built from src/ by Rollup: don't edit this file. */
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t$1=globalThis,e$2=t$1.ShadowRoot&&(void 0===t$1.ShadyCSS||t$1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s$2=Symbol(),o$3=new WeakMap;let n$2 = class n{constructor(t,e,o){if(this._$cssResult$=true,o!==s$2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e;}get styleSheet(){let t=this.o;const s=this.t;if(e$2&&void 0===t){const e=void 0!==s&&1===s.length;e&&(t=o$3.get(s)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),e&&o$3.set(s,t));}return t}toString(){return this.cssText}};const r$2=t=>new n$2("string"==typeof t?t:t+"",void 0,s$2),i$3=(t,...e)=>{const o=1===t.length?t[0]:e.reduce((e,s,o)=>e+(t=>{if(true===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[o+1],t[0]);return new n$2(o,t,s$2)},S$1=(s,o)=>{if(e$2)s.adoptedStyleSheets=o.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const e of o){const o=document.createElement("style"),n=t$1.litNonce;void 0!==n&&o.setAttribute("nonce",n),o.textContent=e.cssText,s.appendChild(o);}},c$2=e$2?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return r$2(e)})(t):t;

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:i$2,defineProperty:e$1,getOwnPropertyDescriptor:h$1,getOwnPropertyNames:r$1,getOwnPropertySymbols:o$2,getPrototypeOf:n$1}=Object,a$1=globalThis,c$1=a$1.trustedTypes,l$1=c$1?c$1.emptyScript:"",p$1=a$1.reactiveElementPolyfillSupport,d$1=(t,s)=>t,u$1={toAttribute(t,s){switch(s){case Boolean:t=t?l$1:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t);}return t},fromAttribute(t,s){let i=t;switch(s){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t);}catch(t){i=null;}}return i}},f$1=(t,s)=>!i$2(t,s),b$1={attribute:true,type:String,converter:u$1,reflect:false,useDefault:false,hasChanged:f$1};Symbol.metadata??=Symbol("metadata"),a$1.litPropertyMetadata??=new WeakMap;let y$1 = class y extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t);}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,s=b$1){if(s.state&&(s.attribute=false),this._$Ei(),this.prototype.hasOwnProperty(t)&&((s=Object.create(s)).wrapped=true),this.elementProperties.set(t,s),!s.noAccessor){const i=Symbol(),h=this.getPropertyDescriptor(t,i,s);void 0!==h&&e$1(this.prototype,t,h);}}static getPropertyDescriptor(t,s,i){const{get:e,set:r}=h$1(this.prototype,t)??{get(){return this[s]},set(t){this[s]=t;}};return {get:e,set(s){const h=e?.call(this);r?.call(this,s),this.requestUpdate(t,h,i);},configurable:true,enumerable:true}}static getPropertyOptions(t){return this.elementProperties.get(t)??b$1}static _$Ei(){if(this.hasOwnProperty(d$1("elementProperties")))return;const t=n$1(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties);}static finalize(){if(this.hasOwnProperty(d$1("finalized")))return;if(this.finalized=true,this._$Ei(),this.hasOwnProperty(d$1("properties"))){const t=this.properties,s=[...r$1(t),...o$2(t)];for(const i of s)this.createProperty(i,t[i]);}const t=this[Symbol.metadata];if(null!==t){const s=litPropertyMetadata.get(t);if(void 0!==s)for(const[t,i]of s)this.elementProperties.set(t,i);}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const i=this._$Eu(t,s);void 0!==i&&this._$Eh.set(i,t);}this.elementStyles=this.finalizeStyles(this.styles);}static finalizeStyles(s){const i=[];if(Array.isArray(s)){const e=new Set(s.flat(1/0).reverse());for(const s of e)i.unshift(c$2(s));}else void 0!==s&&i.push(c$2(s));return i}static _$Eu(t,s){const i=s.attribute;return  false===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=false,this.hasUpdated=false,this._$Em=null,this._$Ev();}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this));}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.();}removeController(t){this._$EO?.delete(t);}_$E_(){const t=new Map,s=this.constructor.elementProperties;for(const i of s.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t);}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return S$1(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(true),this._$EO?.forEach(t=>t.hostConnected?.());}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.());}attributeChangedCallback(t,s,i){this._$AK(t,i);}_$ET(t,s){const i=this.constructor.elementProperties.get(t),e=this.constructor._$Eu(t,i);if(void 0!==e&&true===i.reflect){const h=(void 0!==i.converter?.toAttribute?i.converter:u$1).toAttribute(s,i.type);this._$Em=t,null==h?this.removeAttribute(e):this.setAttribute(e,h),this._$Em=null;}}_$AK(t,s){const i=this.constructor,e=i._$Eh.get(t);if(void 0!==e&&this._$Em!==e){const t=i.getPropertyOptions(e),h="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:u$1;this._$Em=e;const r=h.fromAttribute(s,t.type);this[e]=r??this._$Ej?.get(e)??r,this._$Em=null;}}requestUpdate(t,s,i,e=false,h){if(void 0!==t){const r=this.constructor;if(false===e&&(h=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??f$1)(h,s)||i.useDefault&&i.reflect&&h===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,s,i);} false===this.isUpdatePending&&(this._$ES=this._$EP());}C(t,s,{useDefault:i,reflect:e,wrapped:h},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??s??this[t]),true!==h||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||i||(s=void 0),this._$AL.set(t,s)),true===e&&this._$Em!==t&&(this._$Eq??=new Set).add(t));}async _$EP(){this.isUpdatePending=true;try{await this._$ES;}catch(t){Promise.reject(t);}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,s]of this._$Ep)this[t]=s;this._$Ep=void 0;}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,i]of t){const{wrapped:t}=i,e=this[s];true!==t||this._$AL.has(s)||void 0===e||this.C(s,void 0,i,e);}}let t=false;const s=this._$AL;try{t=this.shouldUpdate(s),t?(this.willUpdate(s),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(s)):this._$EM();}catch(s){throw t=false,this._$EM(),s}t&&this._$AE(s);}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=true,this.firstUpdated(t)),this.updated(t);}_$EM(){this._$AL=new Map,this.isUpdatePending=false;}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return  true}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM();}updated(t){}firstUpdated(t){}};y$1.elementStyles=[],y$1.shadowRootOptions={mode:"open"},y$1[d$1("elementProperties")]=new Map,y$1[d$1("finalized")]=new Map,p$1?.({ReactiveElement:y$1}),(a$1.reactiveElementVersions??=[]).push("2.1.2");

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t=globalThis,i$1=t=>t,s$1=t.trustedTypes,e=s$1?s$1.createPolicy("lit-html",{createHTML:t=>t}):void 0,h="$lit$",o$1=`lit$${Math.random().toFixed(9).slice(2)}$`,n="?"+o$1,r=`<${n}>`,l=document,c=()=>l.createComment(""),a=t=>null===t||"object"!=typeof t&&"function"!=typeof t,u=Array.isArray,d=t=>u(t)||"function"==typeof t?.[Symbol.iterator],f="[ \t\n\f\r]",v=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_=/-->/g,m=/>/g,p=RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),g=/'/g,$=/"/g,y=/^(?:script|style|textarea|title)$/i,x=t=>(i,...s)=>({_$litType$:t,strings:i,values:s}),b=x(1),E=Symbol.for("lit-noChange"),A=Symbol.for("lit-nothing"),C=new WeakMap,P=l.createTreeWalker(l,129);function V(t,i){if(!u(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==e?e.createHTML(i):i}const N=(t,i)=>{const s=t.length-1,e=[];let n,l=2===i?"<svg>":3===i?"<math>":"",c=v;for(let i=0;i<s;i++){const s=t[i];let a,u,d=-1,f=0;for(;f<s.length&&(c.lastIndex=f,u=c.exec(s),null!==u);)f=c.lastIndex,c===v?"!--"===u[1]?c=_:void 0!==u[1]?c=m:void 0!==u[2]?(y.test(u[2])&&(n=RegExp("</"+u[2],"g")),c=p):void 0!==u[3]&&(c=p):c===p?">"===u[0]?(c=n??v,d=-1):void 0===u[1]?d=-2:(d=c.lastIndex-u[2].length,a=u[1],c=void 0===u[3]?p:'"'===u[3]?$:g):c===$||c===g?c=p:c===_||c===m?c=v:(c=p,n=void 0);const x=c===p&&t[i+1].startsWith("/>")?" ":"";l+=c===v?s+r:d>=0?(e.push(a),s.slice(0,d)+h+s.slice(d)+o$1+x):s+o$1+(-2===d?i:x);}return [V(t,l+(t[s]||"<?>")+(2===i?"</svg>":3===i?"</math>":"")),e]};class S{constructor({strings:t,_$litType$:i},e){let r;this.parts=[];let l=0,a=0;const u=t.length-1,d=this.parts,[f,v]=N(t,i);if(this.el=S.createElement(f,e),P.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes);}for(;null!==(r=P.nextNode())&&d.length<u;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(h)){const i=v[a++],s=r.getAttribute(t).split(o$1),e=/([.?@])?(.*)/.exec(i);d.push({type:1,index:l,name:e[2],strings:s,ctor:"."===e[1]?I:"?"===e[1]?L:"@"===e[1]?z:H}),r.removeAttribute(t);}else t.startsWith(o$1)&&(d.push({type:6,index:l}),r.removeAttribute(t));if(y.test(r.tagName)){const t=r.textContent.split(o$1),i=t.length-1;if(i>0){r.textContent=s$1?s$1.emptyScript:"";for(let s=0;s<i;s++)r.append(t[s],c()),P.nextNode(),d.push({type:2,index:++l});r.append(t[i],c());}}}else if(8===r.nodeType)if(r.data===n)d.push({type:2,index:l});else {let t=-1;for(;-1!==(t=r.data.indexOf(o$1,t+1));)d.push({type:7,index:l}),t+=o$1.length-1;}l++;}}static createElement(t,i){const s=l.createElement("template");return s.innerHTML=t,s}}function M(t,i,s=t,e){if(i===E)return i;let h=void 0!==e?s._$Co?.[e]:s._$Cl;const o=a(i)?void 0:i._$litDirective$;return h?.constructor!==o&&(h?._$AO?.(false),void 0===o?h=void 0:(h=new o(t),h._$AT(t,s,e)),void 0!==e?(s._$Co??=[])[e]=h:s._$Cl=h),void 0!==h&&(i=M(t,h._$AS(t,i.values),h,e)),i}class R{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i;}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,e=(t?.creationScope??l).importNode(i,true);P.currentNode=e;let h=P.nextNode(),o=0,n=0,r=s[0];for(;void 0!==r;){if(o===r.index){let i;2===r.type?i=new k(h,h.nextSibling,this,t):1===r.type?i=new r.ctor(h,r.name,r.strings,this,t):6===r.type&&(i=new Z(h,this,t)),this._$AV.push(i),r=s[++n];}o!==r?.index&&(h=P.nextNode(),o++);}return P.currentNode=l,e}p(t){let i=0;for(const s of this._$AV) void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++;}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,e){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=e,this._$Cv=e?.isConnected??true;}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return void 0!==i&&11===t?.nodeType&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=M(this,t,i),a(t)?t===A||null==t||""===t?(this._$AH!==A&&this._$AR(),this._$AH=A):t!==this._$AH&&t!==E&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):d(t)?this.k(t):this._(t);}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t));}_(t){this._$AH!==A&&a(this._$AH)?this._$AA.nextSibling.data=t:this.T(l.createTextNode(t)),this._$AH=t;}$(t){const{values:i,_$litType$:s}=t,e="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=S.createElement(V(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===e)this._$AH.p(i);else {const t=new R(e,this),s=t.u(this.options);t.p(i),this.T(s),this._$AH=t;}}_$AC(t){let i=C.get(t.strings);return void 0===i&&C.set(t.strings,i=new S(t)),i}k(t){u(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,e=0;for(const h of t)e===i.length?i.push(s=new k(this.O(c()),this.O(c()),this,this.options)):s=i[e],s._$AI(h),e++;e<i.length&&(this._$AR(s&&s._$AB.nextSibling,e),i.length=e);}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(false,true,s);t!==this._$AB;){const s=i$1(t).nextSibling;i$1(t).remove(),t=s;}}setConnected(t){ void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t));}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,e,h){this.type=1,this._$AH=A,this._$AN=void 0,this.element=t,this.name=i,this._$AM=e,this.options=h,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=A;}_$AI(t,i=this,s,e){const h=this.strings;let o=false;if(void 0===h)t=M(this,t,i,0),o=!a(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else {const e=t;let n,r;for(t=h[0],n=0;n<h.length-1;n++)r=M(this,e[s+n],i,n),r===E&&(r=this._$AH[n]),o||=!a(r)||r!==this._$AH[n],r===A?t=A:t!==A&&(t+=(r??"")+h[n+1]),this._$AH[n]=r;}o&&!e&&this.j(t);}j(t){t===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"");}}class I extends H{constructor(){super(...arguments),this.type=3;}j(t){this.element[this.name]=t===A?void 0:t;}}class L extends H{constructor(){super(...arguments),this.type=4;}j(t){this.element.toggleAttribute(this.name,!!t&&t!==A);}}class z extends H{constructor(t,i,s,e,h){super(t,i,s,e,h),this.type=5;}_$AI(t,i=this){if((t=M(this,t,i,0)??A)===E)return;const s=this._$AH,e=t===A&&s!==A||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,h=t!==A&&(s===A||e);e&&this.element.removeEventListener(this.name,this,s),h&&this.element.addEventListener(this.name,this,t),this._$AH=t;}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t);}}class Z{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s;}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t);}}const B=t.litHtmlPolyfillSupport;B?.(S,k),(t.litHtmlVersions??=[]).push("3.3.3");const D=(t,i,s)=>{const e=s?.renderBefore??i;let h=e._$litPart$;if(void 0===h){const t=s?.renderBefore??null;e._$litPart$=h=new k(i.insertBefore(c(),t),t,void 0,s??{});}return h._$AI(t),h};

/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const s=globalThis;class i extends y$1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0;}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const r=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=D(r,this.renderRoot,this.renderOptions);}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(true);}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(false);}render(){return E}}i._$litElement$=true,i["finalized"]=true,s.litElementHydrateSupport?.({LitElement:i});const o=s.litElementPolyfillSupport;o?.({LitElement:i});(s.litElementVersions??=[]).push("4.2.2");

/*! pako 2.2.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */
// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

/* eslint-disable space-unary-ops */

/* Public constants ==========================================================*/
/* ===========================================================================*/


//const Z_FILTERED          = 1;
//const Z_HUFFMAN_ONLY      = 2;
//const Z_RLE               = 3;
const Z_FIXED$1               = 4;
//const Z_DEFAULT_STRATEGY  = 0;

/* Possible values of the data_type field (though see inflate()) */
const Z_BINARY              = 0;
const Z_TEXT                = 1;
//const Z_ASCII             = 1; // = Z_TEXT
const Z_UNKNOWN$1             = 2;

/*============================================================================*/


function zero$1(buf) { let len = buf.length; while (--len >= 0) { buf[len] = 0; } }

// From zutil.h

const STORED_BLOCK = 0;
const STATIC_TREES = 1;
const DYN_TREES    = 2;
/* The three kinds of block type */

const MIN_MATCH$1    = 3;
const MAX_MATCH$1    = 258;
/* The minimum and maximum match lengths */

// From deflate.h
/* ===========================================================================
 * Internal compression state.
 */

const LENGTH_CODES$1  = 29;
/* number of length codes, not counting the special END_BLOCK code */

const LITERALS$1      = 256;
/* number of literal bytes 0..255 */

const L_CODES$1       = LITERALS$1 + 1 + LENGTH_CODES$1;
/* number of Literal or Length codes, including the END_BLOCK code */

const D_CODES$1       = 30;
/* number of distance codes */

const BL_CODES$1      = 19;
/* number of codes used to transfer the bit lengths */

const HEAP_SIZE$1     = 2 * L_CODES$1 + 1;
/* maximum heap size */

const MAX_BITS$1      = 15;
/* All codes must not exceed MAX_BITS bits */

const Buf_size      = 16;
/* size of bit buffer in bi_buf */


/* ===========================================================================
 * Constants
 */

const MAX_BL_BITS = 7;
/* Bit length codes must not exceed MAX_BL_BITS bits */

const END_BLOCK   = 256;
/* end of block literal code */

const REP_3_6     = 16;
/* repeat previous bit length 3-6 times (2 bits of repeat count) */

const REPZ_3_10   = 17;
/* repeat a zero length 3-10 times  (3 bits of repeat count) */

const REPZ_11_138 = 18;
/* repeat a zero length 11-138 times  (7 bits of repeat count) */

/* eslint-disable comma-spacing,array-bracket-spacing */
const extra_lbits =   /* extra bits for each length code */
  new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]);

const extra_dbits =   /* extra bits for each distance code */
  new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]);

const extra_blbits =  /* extra bits for each bit length code */
  new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]);

const bl_order =
  new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);
/* eslint-enable comma-spacing,array-bracket-spacing */

/* The lengths of the bit length codes are sent in order of decreasing
 * probability, to avoid transmitting the lengths for unused bit length codes.
 */

/* ===========================================================================
 * Local data. These are initialized only once.
 */

// We pre-fill arrays with 0 to avoid uninitialized gaps

const DIST_CODE_LEN = 512; /* see definition of array dist_code below */

// !!!! Use flat array instead of structure, Freq = i*2, Len = i*2+1
const static_ltree  = new Array((L_CODES$1 + 2) * 2);
zero$1(static_ltree);
/* The static literal tree. Since the bit lengths are imposed, there is no
 * need for the L_CODES extra codes used during heap construction. However
 * The codes 286 and 287 are needed to build a canonical tree (see _tr_init
 * below).
 */

const static_dtree  = new Array(D_CODES$1 * 2);
zero$1(static_dtree);
/* The static distance tree. (Actually a trivial tree since all codes use
 * 5 bits.)
 */

const _dist_code    = new Array(DIST_CODE_LEN);
zero$1(_dist_code);
/* Distance codes. The first 256 values correspond to the distances
 * 3 .. 258, the last 256 values correspond to the top 8 bits of
 * the 15 bit distances.
 */

const _length_code  = new Array(MAX_MATCH$1 - MIN_MATCH$1 + 1);
zero$1(_length_code);
/* length code for each normalized match length (0 == MIN_MATCH) */

const base_length   = new Array(LENGTH_CODES$1);
zero$1(base_length);
/* First normalized length for each code (0 = MIN_MATCH) */

const base_dist     = new Array(D_CODES$1);
zero$1(base_dist);
/* First normalized distance for each code (0 = distance of 1) */


function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {

  this.static_tree  = static_tree;  /* static tree or NULL */
  this.extra_bits   = extra_bits;   /* extra bits for each code or NULL */
  this.extra_base   = extra_base;   /* base index for extra_bits */
  this.elems        = elems;        /* max number of elements in the tree */
  this.max_length   = max_length;   /* max bit length for the codes */

  // show if `static_tree` has data or dummy - needed for monomorphic objects
  this.has_stree    = static_tree && static_tree.length;
}


let static_l_desc;
let static_d_desc;
let static_bl_desc;


function TreeDesc(dyn_tree, stat_desc) {
  this.dyn_tree = dyn_tree;     /* the dynamic tree */
  this.max_code = 0;            /* largest code with non zero frequency */
  this.stat_desc = stat_desc;   /* the corresponding static tree */
}



const d_code = (dist) => {

  return dist < 256 ? _dist_code[dist] : _dist_code[256 + (dist >>> 7)];
};


/* ===========================================================================
 * Output a short LSB first on the stream.
 * IN assertion: there is enough room in pendingBuf.
 */
const put_short = (s, w) => {
//    put_byte(s, (uch)((w) & 0xff));
//    put_byte(s, (uch)((ush)(w) >> 8));
  s.pending_buf[s.pending++] = (w) & 0xff;
  s.pending_buf[s.pending++] = (w >>> 8) & 0xff;
};


/* ===========================================================================
 * Send a value on a given number of bits.
 * IN assertion: length <= 16 and value fits in length bits.
 */
const send_bits = (s, value, length) => {

  if (s.bi_valid > (Buf_size - length)) {
    s.bi_buf |= (value << s.bi_valid) & 0xffff;
    put_short(s, s.bi_buf);
    s.bi_buf = value >> (Buf_size - s.bi_valid);
    s.bi_valid += length - Buf_size;
  } else {
    s.bi_buf |= (value << s.bi_valid) & 0xffff;
    s.bi_valid += length;
  }
};


const send_code = (s, c, tree) => {

  send_bits(s, tree[c * 2]/*.Code*/, tree[c * 2 + 1]/*.Len*/);
};


/* ===========================================================================
 * Reverse the first len bits of a code, using straightforward code (a faster
 * method would use a table)
 * IN assertion: 1 <= len <= 15
 */
const bi_reverse = (code, len) => {

  let res = 0;
  do {
    res |= code & 1;
    code >>>= 1;
    res <<= 1;
  } while (--len > 0);
  return res >>> 1;
};


/* ===========================================================================
 * Flush the bit buffer, keeping at most 7 bits in it.
 */
const bi_flush = (s) => {

  if (s.bi_valid === 16) {
    put_short(s, s.bi_buf);
    s.bi_buf = 0;
    s.bi_valid = 0;

  } else if (s.bi_valid >= 8) {
    s.pending_buf[s.pending++] = s.bi_buf & 0xff;
    s.bi_buf >>= 8;
    s.bi_valid -= 8;
  }
};


/* ===========================================================================
 * Compute the optimal bit lengths for a tree and update the total bit length
 * for the current block.
 * IN assertion: the fields freq and dad are set, heap[heap_max] and
 *    above are the tree nodes sorted by increasing frequency.
 * OUT assertions: the field len is set to the optimal bit length, the
 *     array bl_count contains the frequencies for each bit length.
 *     The length opt_len is updated; static_len is also updated if stree is
 *     not null.
 */
const gen_bitlen = (s, desc) => {
//    deflate_state *s;
//    tree_desc *desc;    /* the tree descriptor */

  const tree            = desc.dyn_tree;
  const max_code        = desc.max_code;
  const stree           = desc.stat_desc.static_tree;
  const has_stree       = desc.stat_desc.has_stree;
  const extra           = desc.stat_desc.extra_bits;
  const base            = desc.stat_desc.extra_base;
  const max_length      = desc.stat_desc.max_length;
  let h;              /* heap index */
  let n, m;           /* iterate over the tree elements */
  let bits;           /* bit length */
  let xbits;          /* extra bits */
  let f;              /* frequency */
  let overflow = 0;   /* number of elements with bit length too large */

  for (bits = 0; bits <= MAX_BITS$1; bits++) {
    s.bl_count[bits] = 0;
  }

  /* In a first pass, compute the optimal bit lengths (which may
   * overflow in the case of the bit length tree).
   */
  tree[s.heap[s.heap_max] * 2 + 1]/*.Len*/ = 0; /* root of the heap */

  for (h = s.heap_max + 1; h < HEAP_SIZE$1; h++) {
    n = s.heap[h];
    bits = tree[tree[n * 2 + 1]/*.Dad*/ * 2 + 1]/*.Len*/ + 1;
    if (bits > max_length) {
      bits = max_length;
      overflow++;
    }
    tree[n * 2 + 1]/*.Len*/ = bits;
    /* We overwrite tree[n].Dad which is no longer needed */

    if (n > max_code) { continue; } /* not a leaf node */

    s.bl_count[bits]++;
    xbits = 0;
    if (n >= base) {
      xbits = extra[n - base];
    }
    f = tree[n * 2]/*.Freq*/;
    s.opt_len += f * (bits + xbits);
    if (has_stree) {
      s.static_len += f * (stree[n * 2 + 1]/*.Len*/ + xbits);
    }
  }
  if (overflow === 0) { return; }

  // Tracev((stderr,"\nbit length overflow\n"));
  /* This happens for example on obj2 and pic of the Calgary corpus */

  /* Find the first bit length which could increase: */
  do {
    bits = max_length - 1;
    while (s.bl_count[bits] === 0) { bits--; }
    s.bl_count[bits]--;      /* move one leaf down the tree */
    s.bl_count[bits + 1] += 2; /* move one overflow item as its brother */
    s.bl_count[max_length]--;
    /* The brother of the overflow item also moves one step up,
     * but this does not affect bl_count[max_length]
     */
    overflow -= 2;
  } while (overflow > 0);

  /* Now recompute all bit lengths, scanning in increasing frequency.
   * h is still equal to HEAP_SIZE. (It is simpler to reconstruct all
   * lengths instead of fixing only the wrong ones. This idea is taken
   * from 'ar' written by Haruhiko Okumura.)
   */
  for (bits = max_length; bits !== 0; bits--) {
    n = s.bl_count[bits];
    while (n !== 0) {
      m = s.heap[--h];
      if (m > max_code) { continue; }
      if (tree[m * 2 + 1]/*.Len*/ !== bits) {
        // Tracev((stderr,"code %d bits %d->%d\n", m, tree[m].Len, bits));
        s.opt_len += (bits - tree[m * 2 + 1]/*.Len*/) * tree[m * 2]/*.Freq*/;
        tree[m * 2 + 1]/*.Len*/ = bits;
      }
      n--;
    }
  }
};


/* ===========================================================================
 * Generate the codes for a given tree and bit counts (which need not be
 * optimal).
 * IN assertion: the array bl_count contains the bit length statistics for
 * the given tree and the field len is set for all tree elements.
 * OUT assertion: the field code is set for all tree elements of non
 *     zero code length.
 */
const gen_codes = (tree, max_code, bl_count) => {
//    ct_data *tree;             /* the tree to decorate */
//    int max_code;              /* largest code with non zero frequency */
//    ushf *bl_count;            /* number of codes at each bit length */

  const next_code = new Array(MAX_BITS$1 + 1); /* next code value for each bit length */
  let code = 0;              /* running code value */
  let bits;                  /* bit index */
  let n;                     /* code index */

  /* The distribution counts are first used to generate the code values
   * without bit reversal.
   */
  for (bits = 1; bits <= MAX_BITS$1; bits++) {
    code = (code + bl_count[bits - 1]) << 1;
    next_code[bits] = code;
  }
  /* Check that the bit counts in bl_count are consistent. The last code
   * must be all ones.
   */
  //Assert (code + bl_count[MAX_BITS]-1 == (1<<MAX_BITS)-1,
  //        "inconsistent bit counts");
  //Tracev((stderr,"\ngen_codes: max_code %d ", max_code));

  for (n = 0;  n <= max_code; n++) {
    let len = tree[n * 2 + 1]/*.Len*/;
    if (len === 0) { continue; }
    /* Now reverse the bits */
    tree[n * 2]/*.Code*/ = bi_reverse(next_code[len]++, len);

    //Tracecv(tree != static_ltree, (stderr,"\nn %3d %c l %2d c %4x (%x) ",
    //     n, (isgraph(n) ? n : ' '), len, tree[n].Code, next_code[len]-1));
  }
};


/* ===========================================================================
 * Initialize the various 'constant' tables.
 */
const tr_static_init = () => {

  let n;        /* iterates over tree elements */
  let bits;     /* bit counter */
  let length;   /* length value */
  let code;     /* code value */
  let dist;     /* distance index */
  const bl_count = new Array(MAX_BITS$1 + 1);
  /* number of codes at each bit length for an optimal tree */

  // do check in _tr_init()
  //if (static_init_done) return;

  /* For some embedded targets, global variables are not initialized: */
/*#ifdef NO_INIT_GLOBAL_POINTERS
  static_l_desc.static_tree = static_ltree;
  static_l_desc.extra_bits = extra_lbits;
  static_d_desc.static_tree = static_dtree;
  static_d_desc.extra_bits = extra_dbits;
  static_bl_desc.extra_bits = extra_blbits;
#endif*/

  /* Initialize the mapping length (0..255) -> length code (0..28) */
  length = 0;
  for (code = 0; code < LENGTH_CODES$1 - 1; code++) {
    base_length[code] = length;
    for (n = 0; n < (1 << extra_lbits[code]); n++) {
      _length_code[length++] = code;
    }
  }
  //Assert (length == 256, "tr_static_init: length != 256");
  /* Note that the length 255 (match length 258) can be represented
   * in two different ways: code 284 + 5 bits or code 285, so we
   * overwrite length_code[255] to use the best encoding:
   */
  _length_code[length - 1] = code;

  /* Initialize the mapping dist (0..32K) -> dist code (0..29) */
  dist = 0;
  for (code = 0; code < 16; code++) {
    base_dist[code] = dist;
    for (n = 0; n < (1 << extra_dbits[code]); n++) {
      _dist_code[dist++] = code;
    }
  }
  //Assert (dist == 256, "tr_static_init: dist != 256");
  dist >>= 7; /* from now on, all distances are divided by 128 */
  for (; code < D_CODES$1; code++) {
    base_dist[code] = dist << 7;
    for (n = 0; n < (1 << (extra_dbits[code] - 7)); n++) {
      _dist_code[256 + dist++] = code;
    }
  }
  //Assert (dist == 256, "tr_static_init: 256+dist != 512");

  /* Construct the codes of the static literal tree */
  for (bits = 0; bits <= MAX_BITS$1; bits++) {
    bl_count[bits] = 0;
  }

  n = 0;
  while (n <= 143) {
    static_ltree[n * 2 + 1]/*.Len*/ = 8;
    n++;
    bl_count[8]++;
  }
  while (n <= 255) {
    static_ltree[n * 2 + 1]/*.Len*/ = 9;
    n++;
    bl_count[9]++;
  }
  while (n <= 279) {
    static_ltree[n * 2 + 1]/*.Len*/ = 7;
    n++;
    bl_count[7]++;
  }
  while (n <= 287) {
    static_ltree[n * 2 + 1]/*.Len*/ = 8;
    n++;
    bl_count[8]++;
  }
  /* Codes 286 and 287 do not exist, but we must include them in the
   * tree construction to get a canonical Huffman tree (longest code
   * all ones)
   */
  gen_codes(static_ltree, L_CODES$1 + 1, bl_count);

  /* The static distance tree is trivial: */
  for (n = 0; n < D_CODES$1; n++) {
    static_dtree[n * 2 + 1]/*.Len*/ = 5;
    static_dtree[n * 2]/*.Code*/ = bi_reverse(n, 5);
  }

  // Now data ready and we can init static trees
  static_l_desc = new StaticTreeDesc(static_ltree, extra_lbits, LITERALS$1 + 1, L_CODES$1, MAX_BITS$1);
  static_d_desc = new StaticTreeDesc(static_dtree, extra_dbits, 0,          D_CODES$1, MAX_BITS$1);
  static_bl_desc = new StaticTreeDesc(new Array(0), extra_blbits, 0,         BL_CODES$1, MAX_BL_BITS);

  //static_init_done = true;
};


/* ===========================================================================
 * Initialize a new block.
 */
const init_block = (s) => {

  let n; /* iterates over tree elements */

  /* Initialize the trees. */
  for (n = 0; n < L_CODES$1;  n++) { s.dyn_ltree[n * 2]/*.Freq*/ = 0; }
  for (n = 0; n < D_CODES$1;  n++) { s.dyn_dtree[n * 2]/*.Freq*/ = 0; }
  for (n = 0; n < BL_CODES$1; n++) { s.bl_tree[n * 2]/*.Freq*/ = 0; }

  s.dyn_ltree[END_BLOCK * 2]/*.Freq*/ = 1;
  s.opt_len = s.static_len = 0;
  s.sym_next = s.matches = 0;
};


/* ===========================================================================
 * Flush the bit buffer and align the output on a byte boundary
 */
const bi_windup = (s) =>
{
  if (s.bi_valid > 8) {
    put_short(s, s.bi_buf);
  } else if (s.bi_valid > 0) {
    //put_byte(s, (Byte)s->bi_buf);
    s.pending_buf[s.pending++] = s.bi_buf;
  }
  s.bi_buf = 0;
  s.bi_valid = 0;
};

/* ===========================================================================
 * Compares to subtrees, using the tree depth as tie breaker when
 * the subtrees have equal frequency. This minimizes the worst case length.
 */
const smaller = (tree, n, m, depth) => {

  const _n2 = n * 2;
  const _m2 = m * 2;
  return (tree[_n2]/*.Freq*/ < tree[_m2]/*.Freq*/ ||
         (tree[_n2]/*.Freq*/ === tree[_m2]/*.Freq*/ && depth[n] <= depth[m]));
};

/* ===========================================================================
 * Restore the heap property by moving down the tree starting at node k,
 * exchanging a node with the smallest of its two sons if necessary, stopping
 * when the heap property is re-established (each father smaller than its
 * two sons).
 */
const pqdownheap = (s, tree, k) => {
//    deflate_state *s;
//    ct_data *tree;  /* the tree to restore */
//    int k;               /* node to move down */

  const v = s.heap[k];
  let j = k << 1;  /* left son of k */
  while (j <= s.heap_len) {
    /* Set j to the smallest of the two sons: */
    if (j < s.heap_len &&
      smaller(tree, s.heap[j + 1], s.heap[j], s.depth)) {
      j++;
    }
    /* Exit if v is smaller than both sons */
    if (smaller(tree, v, s.heap[j], s.depth)) { break; }

    /* Exchange v with the smallest son */
    s.heap[k] = s.heap[j];
    k = j;

    /* And continue down the tree, setting j to the left son of k */
    j <<= 1;
  }
  s.heap[k] = v;
};


// inlined manually
// const SMALLEST = 1;

/* ===========================================================================
 * Send the block data compressed using the given Huffman trees
 */
const compress_block = (s, ltree, dtree) => {
//    deflate_state *s;
//    const ct_data *ltree; /* literal tree */
//    const ct_data *dtree; /* distance tree */

  let dist;           /* distance of matched string */
  let lc;             /* match length or unmatched char (if dist == 0) */
  let sx = 0;         /* running index in sym_buf */
  let code;           /* the code to send */
  let extra;          /* number of extra bits to send */

  if (s.sym_next !== 0) {
    do {
      dist = s.pending_buf[s.sym_buf + sx++] & 0xff;
      dist += (s.pending_buf[s.sym_buf + sx++] & 0xff) << 8;
      lc = s.pending_buf[s.sym_buf + sx++];
      if (dist === 0) {
        send_code(s, lc, ltree); /* send a literal byte */
        //Tracecv(isgraph(lc), (stderr," '%c' ", lc));
      } else {
        /* Here, lc is the match length - MIN_MATCH */
        code = _length_code[lc];
        send_code(s, code + LITERALS$1 + 1, ltree); /* send the length code */
        extra = extra_lbits[code];
        if (extra !== 0) {
          lc -= base_length[code];
          send_bits(s, lc, extra);       /* send the extra length bits */
        }
        dist--; /* dist is now the match distance - 1 */
        code = d_code(dist);
        //Assert (code < D_CODES, "bad d_code");

        send_code(s, code, dtree);       /* send the distance code */
        extra = extra_dbits[code];
        if (extra !== 0) {
          dist -= base_dist[code];
          send_bits(s, dist, extra);   /* send the extra distance bits */
        }
      } /* literal or match pair ? */

      /* Check that the overlay between pending_buf and sym_buf is ok: */
      //Assert(s->pending < s->lit_bufsize + sx, "pendingBuf overflow");

    } while (sx < s.sym_next);
  }

  send_code(s, END_BLOCK, ltree);
};


/* ===========================================================================
 * Construct one Huffman tree and assigns the code bit strings and lengths.
 * Update the total bit length for the current block.
 * IN assertion: the field freq is set for all tree elements.
 * OUT assertions: the fields len and code are set to the optimal bit length
 *     and corresponding code. The length opt_len is updated; static_len is
 *     also updated if stree is not null. The field max_code is set.
 */
const build_tree = (s, desc) => {
//    deflate_state *s;
//    tree_desc *desc; /* the tree descriptor */

  const tree     = desc.dyn_tree;
  const stree    = desc.stat_desc.static_tree;
  const has_stree = desc.stat_desc.has_stree;
  const elems    = desc.stat_desc.elems;
  let n, m;          /* iterate over heap elements */
  let max_code = -1; /* largest code with non zero frequency */
  let node;          /* new node being created */

  /* Construct the initial heap, with least frequent element in
   * heap[SMALLEST]. The sons of heap[n] are heap[2*n] and heap[2*n+1].
   * heap[0] is not used.
   */
  s.heap_len = 0;
  s.heap_max = HEAP_SIZE$1;

  for (n = 0; n < elems; n++) {
    if (tree[n * 2]/*.Freq*/ !== 0) {
      s.heap[++s.heap_len] = max_code = n;
      s.depth[n] = 0;

    } else {
      tree[n * 2 + 1]/*.Len*/ = 0;
    }
  }

  /* The pkzip format requires that at least one distance code exists,
   * and that at least one bit should be sent even if there is only one
   * possible code. So to avoid special checks later on we force at least
   * two codes of non zero frequency.
   */
  while (s.heap_len < 2) {
    node = s.heap[++s.heap_len] = (max_code < 2 ? ++max_code : 0);
    tree[node * 2]/*.Freq*/ = 1;
    s.depth[node] = 0;
    s.opt_len--;

    if (has_stree) {
      s.static_len -= stree[node * 2 + 1]/*.Len*/;
    }
    /* node is 0 or 1 so it does not have extra bits */
  }
  desc.max_code = max_code;

  /* The elements heap[heap_len/2+1 .. heap_len] are leaves of the tree,
   * establish sub-heaps of increasing lengths:
   */
  for (n = (s.heap_len >> 1/*int /2*/); n >= 1; n--) { pqdownheap(s, tree, n); }

  /* Construct the Huffman tree by repeatedly combining the least two
   * frequent nodes.
   */
  node = elems;              /* next internal node of the tree */
  do {
    //pqremove(s, tree, n);  /* n = node of least frequency */
    /*** pqremove ***/
    n = s.heap[1/*SMALLEST*/];
    s.heap[1/*SMALLEST*/] = s.heap[s.heap_len--];
    pqdownheap(s, tree, 1/*SMALLEST*/);
    /***/

    m = s.heap[1/*SMALLEST*/]; /* m = node of next least frequency */

    s.heap[--s.heap_max] = n; /* keep the nodes sorted by frequency */
    s.heap[--s.heap_max] = m;

    /* Create a new node father of n and m */
    tree[node * 2]/*.Freq*/ = tree[n * 2]/*.Freq*/ + tree[m * 2]/*.Freq*/;
    s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
    tree[n * 2 + 1]/*.Dad*/ = tree[m * 2 + 1]/*.Dad*/ = node;

    /* and insert the new node in the heap */
    s.heap[1/*SMALLEST*/] = node++;
    pqdownheap(s, tree, 1/*SMALLEST*/);

  } while (s.heap_len >= 2);

  s.heap[--s.heap_max] = s.heap[1/*SMALLEST*/];

  /* At this point, the fields freq and dad are set. We can now
   * generate the bit lengths.
   */
  gen_bitlen(s, desc);

  /* The field len is now set, we can generate the bit codes */
  gen_codes(tree, max_code, s.bl_count);
};


/* ===========================================================================
 * Scan a literal or distance tree to determine the frequencies of the codes
 * in the bit length tree.
 */
const scan_tree = (s, tree, max_code) => {
//    deflate_state *s;
//    ct_data *tree;   /* the tree to be scanned */
//    int max_code;    /* and its largest code of non zero frequency */

  let n;                     /* iterates over all tree elements */
  let prevlen = -1;          /* last emitted length */
  let curlen;                /* length of current code */

  let nextlen = tree[0 * 2 + 1]/*.Len*/; /* length of next code */

  let count = 0;             /* repeat count of the current code */
  let max_count = 7;         /* max repeat count */
  let min_count = 4;         /* min repeat count */

  if (nextlen === 0) {
    max_count = 138;
    min_count = 3;
  }
  tree[(max_code + 1) * 2 + 1]/*.Len*/ = 0xffff; /* guard */

  for (n = 0; n <= max_code; n++) {
    curlen = nextlen;
    nextlen = tree[(n + 1) * 2 + 1]/*.Len*/;

    if (++count < max_count && curlen === nextlen) {
      continue;

    } else if (count < min_count) {
      s.bl_tree[curlen * 2]/*.Freq*/ += count;

    } else if (curlen !== 0) {

      if (curlen !== prevlen) { s.bl_tree[curlen * 2]/*.Freq*/++; }
      s.bl_tree[REP_3_6 * 2]/*.Freq*/++;

    } else if (count <= 10) {
      s.bl_tree[REPZ_3_10 * 2]/*.Freq*/++;

    } else {
      s.bl_tree[REPZ_11_138 * 2]/*.Freq*/++;
    }

    count = 0;
    prevlen = curlen;

    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;

    } else if (curlen === nextlen) {
      max_count = 6;
      min_count = 3;

    } else {
      max_count = 7;
      min_count = 4;
    }
  }
};


/* ===========================================================================
 * Send a literal or distance tree in compressed form, using the codes in
 * bl_tree.
 */
const send_tree = (s, tree, max_code) => {
//    deflate_state *s;
//    ct_data *tree; /* the tree to be scanned */
//    int max_code;       /* and its largest code of non zero frequency */

  let n;                     /* iterates over all tree elements */
  let prevlen = -1;          /* last emitted length */
  let curlen;                /* length of current code */

  let nextlen = tree[0 * 2 + 1]/*.Len*/; /* length of next code */

  let count = 0;             /* repeat count of the current code */
  let max_count = 7;         /* max repeat count */
  let min_count = 4;         /* min repeat count */

  /* tree[max_code+1].Len = -1; */  /* guard already set */
  if (nextlen === 0) {
    max_count = 138;
    min_count = 3;
  }

  for (n = 0; n <= max_code; n++) {
    curlen = nextlen;
    nextlen = tree[(n + 1) * 2 + 1]/*.Len*/;

    if (++count < max_count && curlen === nextlen) {
      continue;

    } else if (count < min_count) {
      do { send_code(s, curlen, s.bl_tree); } while (--count !== 0);

    } else if (curlen !== 0) {
      if (curlen !== prevlen) {
        send_code(s, curlen, s.bl_tree);
        count--;
      }
      //Assert(count >= 3 && count <= 6, " 3_6?");
      send_code(s, REP_3_6, s.bl_tree);
      send_bits(s, count - 3, 2);

    } else if (count <= 10) {
      send_code(s, REPZ_3_10, s.bl_tree);
      send_bits(s, count - 3, 3);

    } else {
      send_code(s, REPZ_11_138, s.bl_tree);
      send_bits(s, count - 11, 7);
    }

    count = 0;
    prevlen = curlen;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;

    } else if (curlen === nextlen) {
      max_count = 6;
      min_count = 3;

    } else {
      max_count = 7;
      min_count = 4;
    }
  }
};


/* ===========================================================================
 * Construct the Huffman tree for the bit lengths and return the index in
 * bl_order of the last bit length code to send.
 */
const build_bl_tree = (s) => {

  let max_blindex;  /* index of last bit length code of non zero freq */

  /* Determine the bit length frequencies for literal and distance trees */
  scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
  scan_tree(s, s.dyn_dtree, s.d_desc.max_code);

  /* Build the bit length tree: */
  build_tree(s, s.bl_desc);
  /* opt_len now includes the length of the tree representations, except
   * the lengths of the bit lengths codes and the 5+5+4 bits for the counts.
   */

  /* Determine the number of bit length codes to send. The pkzip format
   * requires that at least 4 bit length codes be sent. (appnote.txt says
   * 3 but the actual value used is 4.)
   */
  for (max_blindex = BL_CODES$1 - 1; max_blindex >= 3; max_blindex--) {
    if (s.bl_tree[bl_order[max_blindex] * 2 + 1]/*.Len*/ !== 0) {
      break;
    }
  }
  /* Update opt_len to include the bit length tree and counts */
  s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
  //Tracev((stderr, "\ndyn trees: dyn %ld, stat %ld",
  //        s->opt_len, s->static_len));

  return max_blindex;
};


/* ===========================================================================
 * Send the header for a block using dynamic Huffman trees: the counts, the
 * lengths of the bit length codes, the literal tree and the distance tree.
 * IN assertion: lcodes >= 257, dcodes >= 1, blcodes >= 4.
 */
const send_all_trees = (s, lcodes, dcodes, blcodes) => {
//    deflate_state *s;
//    int lcodes, dcodes, blcodes; /* number of codes for each tree */

  let rank;                    /* index in bl_order */

  //Assert (lcodes >= 257 && dcodes >= 1 && blcodes >= 4, "not enough codes");
  //Assert (lcodes <= L_CODES && dcodes <= D_CODES && blcodes <= BL_CODES,
  //        "too many codes");
  //Tracev((stderr, "\nbl counts: "));
  send_bits(s, lcodes - 257, 5); /* not +255 as stated in appnote.txt */
  send_bits(s, dcodes - 1,   5);
  send_bits(s, blcodes - 4,  4); /* not -3 as stated in appnote.txt */
  for (rank = 0; rank < blcodes; rank++) {
    //Tracev((stderr, "\nbl code %2d ", bl_order[rank]));
    send_bits(s, s.bl_tree[bl_order[rank] * 2 + 1]/*.Len*/, 3);
  }
  //Tracev((stderr, "\nbl tree: sent %ld", s->bits_sent));

  send_tree(s, s.dyn_ltree, lcodes - 1); /* literal tree */
  //Tracev((stderr, "\nlit tree: sent %ld", s->bits_sent));

  send_tree(s, s.dyn_dtree, dcodes - 1); /* distance tree */
  //Tracev((stderr, "\ndist tree: sent %ld", s->bits_sent));
};


/* ===========================================================================
 * Check if the data type is TEXT or BINARY, using the following algorithm:
 * - TEXT if the two conditions below are satisfied:
 *    a) There are no non-portable control characters belonging to the
 *       "block list" (0..6, 14..25, 28..31).
 *    b) There is at least one printable character belonging to the
 *       "allow list" (9 {TAB}, 10 {LF}, 13 {CR}, 32..255).
 * - BINARY otherwise.
 * - The following partially-portable control characters form a
 *   "gray list" that is ignored in this detection algorithm:
 *   (7 {BEL}, 8 {BS}, 11 {VT}, 12 {FF}, 26 {SUB}, 27 {ESC}).
 * IN assertion: the fields Freq of dyn_ltree are set.
 */
const detect_data_type = (s) => {
  /* block_mask is the bit mask of block-listed bytes
   * set bits 0..6, 14..25, and 28..31
   * 0xf3ffc07f = binary 11110011111111111100000001111111
   */
  let block_mask = 0xf3ffc07f;
  let n;

  /* Check for non-textual ("block-listed") bytes. */
  for (n = 0; n <= 31; n++, block_mask >>>= 1) {
    if ((block_mask & 1) && (s.dyn_ltree[n * 2]/*.Freq*/ !== 0)) {
      return Z_BINARY;
    }
  }

  /* Check for textual ("allow-listed") bytes. */
  if (s.dyn_ltree[9 * 2]/*.Freq*/ !== 0 || s.dyn_ltree[10 * 2]/*.Freq*/ !== 0 ||
      s.dyn_ltree[13 * 2]/*.Freq*/ !== 0) {
    return Z_TEXT;
  }
  for (n = 32; n < LITERALS$1; n++) {
    if (s.dyn_ltree[n * 2]/*.Freq*/ !== 0) {
      return Z_TEXT;
    }
  }

  /* There are no "block-listed" or "allow-listed" bytes:
   * this stream either is empty or has tolerated ("gray-listed") bytes only.
   */
  return Z_BINARY;
};


let static_init_done = false;

/* ===========================================================================
 * Initialize the tree data structures for a new zlib stream.
 */
const _tr_init$1 = (s) =>
{

  if (!static_init_done) {
    tr_static_init();
    static_init_done = true;
  }

  s.l_desc  = new TreeDesc(s.dyn_ltree, static_l_desc);
  s.d_desc  = new TreeDesc(s.dyn_dtree, static_d_desc);
  s.bl_desc = new TreeDesc(s.bl_tree, static_bl_desc);

  s.bi_buf = 0;
  s.bi_valid = 0;

  /* Initialize the first block of the first file: */
  init_block(s);
};


/* ===========================================================================
 * Send a stored block
 */
const _tr_stored_block$1 = (s, buf, stored_len, last) => {
//DeflateState *s;
//charf *buf;       /* input block */
//ulg stored_len;   /* length of input block */
//int last;         /* one if this is the last block for a file */

  send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);    /* send block type */
  bi_windup(s);        /* align on byte boundary */
  put_short(s, stored_len);
  put_short(s, ~stored_len);
  if (stored_len) {
    s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
  }
  s.pending += stored_len;
};


/* ===========================================================================
 * Send one empty static block to give enough lookahead for inflate.
 * This takes 10 bits, of which 7 may remain in the bit buffer.
 */
const _tr_align$1 = (s) => {
  send_bits(s, STATIC_TREES << 1, 3);
  send_code(s, END_BLOCK, static_ltree);
  bi_flush(s);
};


/* ===========================================================================
 * Determine the best encoding for the current block: dynamic trees, static
 * trees or store, and write out the encoded block.
 */
const _tr_flush_block$1 = (s, buf, stored_len, last) => {
//DeflateState *s;
//charf *buf;       /* input block, or NULL if too old */
//ulg stored_len;   /* length of input block */
//int last;         /* one if this is the last block for a file */

  let opt_lenb, static_lenb;  /* opt_len and static_len in bytes */
  let max_blindex = 0;        /* index of last bit length code of non zero freq */

  /* Build the Huffman trees unless a stored block is forced */
  if (s.level > 0) {

    /* Check if the file is binary or text */
    if (s.strm.data_type === Z_UNKNOWN$1) {
      s.strm.data_type = detect_data_type(s);
    }

    /* Construct the literal and distance trees */
    build_tree(s, s.l_desc);
    // Tracev((stderr, "\nlit data: dyn %ld, stat %ld", s->opt_len,
    //        s->static_len));

    build_tree(s, s.d_desc);
    // Tracev((stderr, "\ndist data: dyn %ld, stat %ld", s->opt_len,
    //        s->static_len));
    /* At this point, opt_len and static_len are the total bit lengths of
     * the compressed block data, excluding the tree representations.
     */

    /* Build the bit length tree for the above two trees, and get the index
     * in bl_order of the last bit length code to send.
     */
    max_blindex = build_bl_tree(s);

    /* Determine the best encoding. Compute the block lengths in bytes. */
    opt_lenb = (s.opt_len + 3 + 7) >>> 3;
    static_lenb = (s.static_len + 3 + 7) >>> 3;

    // Tracev((stderr, "\nopt %lu(%lu) stat %lu(%lu) stored %lu lit %u ",
    //        opt_lenb, s->opt_len, static_lenb, s->static_len, stored_len,
    //        s->sym_next / 3));

    if (static_lenb <= opt_lenb) { opt_lenb = static_lenb; }

  } else {
    // Assert(buf != (char*)0, "lost buf");
    opt_lenb = static_lenb = stored_len + 5; /* force a stored block */
  }

  if ((stored_len + 4 <= opt_lenb) && (buf !== -1)) {
    /* 4: two words for the lengths */

    /* The test buf != NULL is only necessary if LIT_BUFSIZE > WSIZE.
     * Otherwise we can't have processed more than WSIZE input bytes since
     * the last block flush, because compression would have been
     * successful. If LIT_BUFSIZE <= WSIZE, it is never too late to
     * transform a block into a stored block.
     */
    _tr_stored_block$1(s, buf, stored_len, last);

  } else if (s.strategy === Z_FIXED$1 || static_lenb === opt_lenb) {

    send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
    compress_block(s, static_ltree, static_dtree);

  } else {
    send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3);
    send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
    compress_block(s, s.dyn_ltree, s.dyn_dtree);
  }
  // Assert (s->compressed_len == s->bits_sent, "bad compressed size");
  /* The above check is made mod 2^32, for files larger than 512 MB
   * and uLong implemented on 32 bits.
   */
  init_block(s);

  if (last) {
    bi_windup(s);
  }
  // Tracev((stderr,"\ncomprlen %lu(%lu) ", s->compressed_len>>3,
  //       s->compressed_len-7*last));
};

/* ===========================================================================
 * Save the match info and tally the frequency counts. Return true if
 * the current block must be flushed.
 */
const _tr_tally$1 = (s, dist, lc) => {
//    deflate_state *s;
//    unsigned dist;  /* distance of matched string */
//    unsigned lc;    /* match length-MIN_MATCH or unmatched char (if dist==0) */

  s.pending_buf[s.sym_buf + s.sym_next++] = dist;
  s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8;
  s.pending_buf[s.sym_buf + s.sym_next++] = lc;
  if (dist === 0) {
    /* lc is the unmatched char */
    s.dyn_ltree[lc * 2]/*.Freq*/++;
  } else {
    s.matches++;
    /* Here, lc is the match length - MIN_MATCH */
    dist--;             /* dist = match distance - 1 */
    //Assert((ush)dist < (ush)MAX_DIST(s) &&
    //       (ush)lc <= (ush)(MAX_MATCH-MIN_MATCH) &&
    //       (ush)d_code(dist) < (ush)D_CODES,  "_tr_tally: bad match");

    s.dyn_ltree[(_length_code[lc] + LITERALS$1 + 1) * 2]/*.Freq*/++;
    s.dyn_dtree[d_code(dist) * 2]/*.Freq*/++;
  }

  return (s.sym_next === s.sym_end);
};

var _tr_init_1  = _tr_init$1;
var _tr_stored_block_1 = _tr_stored_block$1;
var _tr_flush_block_1  = _tr_flush_block$1;
var _tr_tally_1 = _tr_tally$1;
var _tr_align_1 = _tr_align$1;

var trees = {
	_tr_init: _tr_init_1,
	_tr_stored_block: _tr_stored_block_1,
	_tr_flush_block: _tr_flush_block_1,
	_tr_tally: _tr_tally_1,
	_tr_align: _tr_align_1
};

// Note: adler32 takes 12% for level 0 and 2% for level 6.
// It isn't worth it to make additional optimizations as in original.
// Small size is preferable.

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

const adler32 = (adler, buf, len, pos) => {
  let s1 = (adler & 0xffff) |0,
      s2 = ((adler >>> 16) & 0xffff) |0,
      n = 0;

  while (len !== 0) {
    // Set limit ~ twice less than 5552, to keep
    // s2 in 31-bits, because we force signed ints.
    // in other case %= will fail.
    n = len > 2000 ? 2000 : len;
    len -= n;

    do {
      s1 = (s1 + buf[pos++]) |0;
      s2 = (s2 + s1) |0;
    } while (--n);

    s1 %= 65521;
    s2 %= 65521;
  }

  return (s1 | (s2 << 16)) |0;
};


var adler32_1 = adler32;

// Note: we can't get significant speed boost here.
// So write code to minimize size - no pregenerated tables
// and array tools dependencies.

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

// Use ordinary array, since untyped makes no boost here
const makeTable = () => {
  let c, table = [];

  for (var n = 0; n < 256; n++) {
    c = n;
    for (var k = 0; k < 8; k++) {
      c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
    }
    table[n] = c;
  }

  return table;
};

// Create table on load. Just 255 signed longs. Not a problem.
const crcTable = new Uint32Array(makeTable());


const crc32 = (crc, buf, len, pos) => {
  const t = crcTable;
  const end = pos + len;

  crc ^= -1;

  for (let i = pos; i < end; i++) {
    crc = (crc >>> 8) ^ t[(crc ^ buf[i]) & 0xFF];
  }

  return (crc ^ (-1)); // >>> 0;
};


var crc32_1 = crc32;

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

var messages = {
  2:      'need dictionary',     /* Z_NEED_DICT       2  */
  1:      'stream end',          /* Z_STREAM_END      1  */
  0:      '',                    /* Z_OK              0  */
  '-1':   'file error',          /* Z_ERRNO         (-1) */
  '-2':   'stream error',        /* Z_STREAM_ERROR  (-2) */
  '-3':   'data error',          /* Z_DATA_ERROR    (-3) */
  '-4':   'insufficient memory', /* Z_MEM_ERROR     (-4) */
  '-5':   'buffer error',        /* Z_BUF_ERROR     (-5) */
  '-6':   'incompatible version' /* Z_VERSION_ERROR (-6) */
};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

var constants$2 = {

  /* Allowed flush values; see deflate() and inflate() below for details */
  Z_NO_FLUSH:         0,
  Z_PARTIAL_FLUSH:    1,
  Z_SYNC_FLUSH:       2,
  Z_FULL_FLUSH:       3,
  Z_FINISH:           4,
  Z_BLOCK:            5,
  Z_TREES:            6,

  /* Return codes for the compression/decompression functions. Negative values
  * are errors, positive values are used for special but normal events.
  */
  Z_OK:               0,
  Z_STREAM_END:       1,
  Z_NEED_DICT:        2,
  Z_ERRNO:           -1,
  Z_STREAM_ERROR:    -2,
  Z_DATA_ERROR:      -3,
  Z_MEM_ERROR:       -4,
  Z_BUF_ERROR:       -5,
  //Z_VERSION_ERROR: -6,

  /* compression levels */
  Z_NO_COMPRESSION:         0,
  Z_BEST_SPEED:             1,
  Z_BEST_COMPRESSION:       9,
  Z_DEFAULT_COMPRESSION:   -1,


  Z_FILTERED:               1,
  Z_HUFFMAN_ONLY:           2,
  Z_RLE:                    3,
  Z_FIXED:                  4,
  Z_DEFAULT_STRATEGY:       0,

  /* Possible values of the data_type field (though see inflate()) */
  Z_BINARY:                 0,
  Z_TEXT:                   1,
  //Z_ASCII:                1, // = Z_TEXT (deprecated)
  Z_UNKNOWN:                2,

  /* The deflate compression method */
  Z_DEFLATED:               8
  //Z_NULL:                 null // Use -1 or null inline, depending on var type
};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

const { _tr_init, _tr_stored_block, _tr_flush_block, _tr_tally, _tr_align } = trees;




/* Public constants ==========================================================*/
/* ===========================================================================*/

const {
  Z_NO_FLUSH: Z_NO_FLUSH$2, Z_PARTIAL_FLUSH, Z_FULL_FLUSH: Z_FULL_FLUSH$1, Z_FINISH: Z_FINISH$3, Z_BLOCK: Z_BLOCK$1,
  Z_OK: Z_OK$3, Z_STREAM_END: Z_STREAM_END$3, Z_STREAM_ERROR: Z_STREAM_ERROR$2, Z_DATA_ERROR: Z_DATA_ERROR$2, Z_BUF_ERROR: Z_BUF_ERROR$2,
  Z_DEFAULT_COMPRESSION: Z_DEFAULT_COMPRESSION$1,
  Z_FILTERED, Z_HUFFMAN_ONLY, Z_RLE, Z_FIXED, Z_DEFAULT_STRATEGY: Z_DEFAULT_STRATEGY$1,
  Z_UNKNOWN,
  Z_DEFLATED: Z_DEFLATED$2
} = constants$2;

/*============================================================================*/


const MAX_MEM_LEVEL = 9;
/* Maximum value for memLevel in deflateInit2 */
const MAX_WBITS$1 = 15;
/* 32K LZ77 window */
const DEF_MEM_LEVEL = 8;


const LENGTH_CODES  = 29;
/* number of length codes, not counting the special END_BLOCK code */
const LITERALS      = 256;
/* number of literal bytes 0..255 */
const L_CODES       = LITERALS + 1 + LENGTH_CODES;
/* number of Literal or Length codes, including the END_BLOCK code */
const D_CODES       = 30;
/* number of distance codes */
const BL_CODES      = 19;
/* number of codes used to transfer the bit lengths */
const HEAP_SIZE     = 2 * L_CODES + 1;
/* maximum heap size */
const MAX_BITS  = 15;
/* All codes must not exceed MAX_BITS bits */

const MIN_MATCH = 3;
const MAX_MATCH = 258;
const MIN_LOOKAHEAD = (MAX_MATCH + MIN_MATCH + 1);

const PRESET_DICT = 0x20;

const INIT_STATE    =  42;    /* zlib header -> BUSY_STATE */
//#ifdef GZIP
const GZIP_STATE    =  57;    /* gzip header -> BUSY_STATE | EXTRA_STATE */
//#endif
const EXTRA_STATE   =  69;    /* gzip extra block -> NAME_STATE */
const NAME_STATE    =  73;    /* gzip file name -> COMMENT_STATE */
const COMMENT_STATE =  91;    /* gzip comment -> HCRC_STATE */
const HCRC_STATE    = 103;    /* gzip header CRC -> BUSY_STATE */
const BUSY_STATE    = 113;    /* deflate -> FINISH_STATE */
const FINISH_STATE  = 666;    /* stream complete */

const BS_NEED_MORE      = 1; /* block not completed, need more input or more output */
const BS_BLOCK_DONE     = 2; /* block flush performed */
const BS_FINISH_STARTED = 3; /* finish started, need only more output at next deflate */
const BS_FINISH_DONE    = 4; /* finish done, accept no more input or output */

const OS_CODE = 0x03; // Unix :) . Don't detect, use this default.

const err = (strm, errorCode) => {
  strm.msg = messages[errorCode];
  return errorCode;
};

const rank = (f) => {
  return ((f) * 2) - ((f) > 4 ? 9 : 0);
};

const zero = (buf) => {
  let len = buf.length; while (--len >= 0) { buf[len] = 0; }
};

/* ===========================================================================
 * Slide the hash table when sliding the window down (could be avoided with 32
 * bit values at the expense of memory usage). We slide even when level == 0 to
 * keep the hash table consistent if we switch back to level > 0 later.
 */
const slide_hash = (s) => {
  let n, m;
  let p;
  let wsize = s.w_size;

  n = s.hash_size;
  p = n;
  do {
    m = s.head[--p];
    s.head[p] = (m >= wsize ? m - wsize : 0);
  } while (--n);
  n = wsize;
//#ifndef FASTEST
  p = n;
  do {
    m = s.prev[--p];
    s.prev[p] = (m >= wsize ? m - wsize : 0);
    /* If n is not on any hash chain, prev[n] is garbage but
     * its value will never be used.
     */
  } while (--n);
//#endif
};

/* eslint-disable new-cap */
let HASH = (s, prev, data) => ((prev << s.hash_shift) ^ data) & s.hash_mask;


/* ===========================================================================
 * Insert string str in the dictionary and set match_head to the previous head
 * of the hash chain (the most recent string with same hash key). Return
 * the previous length of the hash chain.
 * IN  assertion: all calls to INSERT_STRING are made with consecutive input
 *    characters and the first MIN_MATCH bytes of str are valid (except for
 *    the last MIN_MATCH-1 bytes of the input file).
 */
const INSERT_STRING = (s, str) => {
  let h;
  if (s.legacy_hash) {
    /* UPDATE_HASH(s, s->ins_h, s->window[(str) + (MIN_MATCH-1)]); */
    h = s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
  } else {
    // ANZAC++ hash: reads 4 bytes, matches node.js zlib output (legacyHash
    // restores classic zlib hash). Faster, with fewer collisions.
    const w = s.window;
    // Read 4 bytes little-endian. Math.imul reproduces C uint32 overflow in
    // `(value * 66521 + 66521) >> 16` exactly.
    const value = w[str] | (w[str + 1] << 8) | (w[str + 2] << 16) | (w[str + 3] << 24);
    h = s.ins_h = ((Math.imul(value, 66521) + 66521) >>> 16) & s.hash_mask;
  }
  const hash_head = s.prev[str & s.w_mask] = s.head[h];
  s.head[h] = str;
  return hash_head;
};


/* =========================================================================
 * Flush as much pending output as possible. All deflate() output, except for
 * some deflate_stored() output, goes through this function so some
 * applications may wish to modify it to avoid allocating a large
 * strm->next_out buffer and copying into it. (See also read_buf()).
 */
const flush_pending = (strm) => {
  const s = strm.state;

  //_tr_flush_bits(s);
  let len = s.pending;
  if (len > strm.avail_out) {
    len = strm.avail_out;
  }
  if (len === 0) { return; }

  strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
  strm.next_out  += len;
  s.pending_out  += len;
  strm.total_out += len;
  strm.avail_out -= len;
  s.pending      -= len;
  if (s.pending === 0) {
    s.pending_out = 0;
  }
};


const flush_block_only = (s, last) => {
  _tr_flush_block(s, (s.block_start >= 0 ? s.block_start : -1), s.strstart - s.block_start, last);
  s.block_start = s.strstart;
  flush_pending(s.strm);
};


const put_byte = (s, b) => {
  s.pending_buf[s.pending++] = b;
};


/* =========================================================================
 * Put a short in the pending buffer. The 16-bit value is put in MSB order.
 * IN assertion: the stream state is correct and there is enough room in
 * pending_buf.
 */
const putShortMSB = (s, b) => {

  //  put_byte(s, (Byte)(b >> 8));
//  put_byte(s, (Byte)(b & 0xff));
  s.pending_buf[s.pending++] = (b >>> 8) & 0xff;
  s.pending_buf[s.pending++] = b & 0xff;
};


/* ===========================================================================
 * Read a new buffer from the current input stream, update the adler32
 * and total number of bytes read.  All deflate() input goes through
 * this function so some applications may wish to modify it to avoid
 * allocating a large strm->input buffer and copying from it.
 * (See also flush_pending()).
 */
const read_buf = (strm, buf, start, size) => {

  let len = strm.avail_in;

  if (len > size) { len = size; }
  if (len === 0) { return 0; }

  strm.avail_in -= len;

  // zmemcpy(buf, strm->next_in, len);
  buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
  if (strm.state.wrap === 1) {
    strm.adler = adler32_1(strm.adler, buf, len, start);
  }

  else if (strm.state.wrap === 2) {
    strm.adler = crc32_1(strm.adler, buf, len, start);
  }

  strm.next_in += len;
  strm.total_in += len;

  return len;
};


/* ===========================================================================
 * Set match_start to the longest match starting at the given string and
 * return its length. Matches shorter or equal to prev_length are discarded,
 * in which case the result is equal to prev_length and match_start is
 * garbage.
 * IN assertions: cur_match is the head of the hash chain for the current
 *   string (strstart) and its distance is <= MAX_DIST, and prev_length >= 1
 * OUT assertion: the match length is not greater than s->lookahead.
 */
const longest_match = (s, cur_match) => {

  let chain_length = s.max_chain_length;      /* max hash chain length */
  let scan = s.strstart; /* current string */
  let match;                       /* matched string */
  let len;                           /* length of current match */
  let best_len = s.prev_length;              /* best match length so far */
  let nice_match = s.nice_match;             /* stop if match long enough */
  const limit = (s.strstart > (s.w_size - MIN_LOOKAHEAD)) ?
      s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0/*NIL*/;

  const _win = s.window; // shortcut

  const wmask = s.w_mask;
  const prev  = s.prev;

  /* Stop when cur_match becomes <= limit. To simplify the code,
   * we prevent matches with the string of window index 0.
   */

  const strend = s.strstart + MAX_MATCH;
  let scan_end1  = _win[scan + best_len - 1];
  let scan_end   = _win[scan + best_len];

  /* The code is optimized for HASH_BITS >= 8 and MAX_MATCH-2 multiple of 16.
   * It is easy to get rid of this optimization if necessary.
   */
  // Assert(s->hash_bits >= 8 && MAX_MATCH == 258, "Code too clever");

  /* Do not waste too much time if we already have a good match: */
  if (s.prev_length >= s.good_match) {
    chain_length >>= 2;
  }
  /* Do not look for matches beyond the end of the input. This is necessary
   * to make deflate deterministic.
   */
  if (nice_match > s.lookahead) { nice_match = s.lookahead; }

  // Assert((ulg)s->strstart <= s->window_size-MIN_LOOKAHEAD, "need lookahead");

  do {
    // Assert(cur_match < s->strstart, "no future");
    match = cur_match;

    /* Skip to next match if the match length cannot increase
     * or if the match length is less than 2.  Note that the checks below
     * for insufficient lookahead only occur occasionally for performance
     * reasons.  Therefore uninitialized memory will be accessed, and
     * conditional jumps will be made that depend on those values.
     * However the length of the match is limited to the lookahead, so
     * the output of deflate is not affected by the uninitialized values.
     */

    if (_win[match + best_len]     !== scan_end  ||
        _win[match + best_len - 1] !== scan_end1 ||
        _win[match]                !== _win[scan] ||
        _win[++match]              !== _win[scan + 1]) {
      continue;
    }

    /* The check at best_len-1 can be removed because it will be made
     * again later. (This heuristic is not always a win.)
     * It is not necessary to compare scan[2] and match[2] since they
     * are always equal when the other bytes match, given that
     * the hash keys are equal and that HASH_BITS >= 8.
     */
    scan += 2;
    match++;
    // Assert(*scan == *match, "match[2]?");

    /* We check for insufficient lookahead only every 8th comparison;
     * the 256th check will be made at strstart+258.
     */
    do {
      /*jshint noempty:false*/
    } while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] &&
             _win[++scan] === _win[++match] && _win[++scan] === _win[++match] &&
             _win[++scan] === _win[++match] && _win[++scan] === _win[++match] &&
             _win[++scan] === _win[++match] && _win[++scan] === _win[++match] &&
             scan < strend);

    // Assert(scan <= s->window+(unsigned)(s->window_size-1), "wild scan");

    len = MAX_MATCH - (strend - scan);
    scan = strend - MAX_MATCH;

    if (len > best_len) {
      s.match_start = cur_match;
      best_len = len;
      if (len >= nice_match) {
        break;
      }
      scan_end1  = _win[scan + best_len - 1];
      scan_end   = _win[scan + best_len];
    }
  } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);

  if (best_len <= s.lookahead) {
    return best_len;
  }
  return s.lookahead;
};


/* ===========================================================================
 * Fill the window when the lookahead becomes insufficient.
 * Updates strstart and lookahead.
 *
 * IN assertion: lookahead < MIN_LOOKAHEAD
 * OUT assertions: strstart <= window_size-MIN_LOOKAHEAD
 *    At least one byte has been read, or avail_in == 0; reads are
 *    performed for at least two bytes (required for the zip translate_eol
 *    option -- not supported here).
 */
const fill_window = (s) => {

  const _w_size = s.w_size;
  let n, more, str;

  //Assert(s->lookahead < MIN_LOOKAHEAD, "already enough lookahead");

  do {
    more = s.window_size - s.lookahead - s.strstart;

    // JS ints have 32 bit, block below not needed
    /* Deal with !@#$% 64K limit: */
    //if (sizeof(int) <= 2) {
    //    if (more == 0 && s->strstart == 0 && s->lookahead == 0) {
    //        more = wsize;
    //
    //  } else if (more == (unsigned)(-1)) {
    //        /* Very unlikely, but possible on 16 bit machine if
    //         * strstart == 0 && lookahead == 1 (input done a byte at time)
    //         */
    //        more--;
    //    }
    //}


    /* If the window is almost full and there is insufficient lookahead,
     * move the upper half to the lower one to make room in the upper half.
     */
    if (s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {

      s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
      s.match_start -= _w_size;
      s.strstart -= _w_size;
      /* we now have strstart >= MAX_DIST */
      s.block_start -= _w_size;
      if (s.insert > s.strstart) {
        s.insert = s.strstart;
      }
      slide_hash(s);
      more += _w_size;
    }
    if (s.strm.avail_in === 0) {
      break;
    }

    /* If there was no sliding:
     *    strstart <= WSIZE+MAX_DIST-1 && lookahead <= MIN_LOOKAHEAD - 1 &&
     *    more == window_size - lookahead - strstart
     * => more >= window_size - (MIN_LOOKAHEAD-1 + WSIZE + MAX_DIST-1)
     * => more >= window_size - 2*WSIZE + 2
     * In the BIG_MEM or MMAP case (not yet supported),
     *   window_size == input_size + MIN_LOOKAHEAD  &&
     *   strstart + s->lookahead <= input_size => more >= MIN_LOOKAHEAD.
     * Otherwise, window_size == 2*WSIZE so more >= 2.
     * If there was sliding, more >= WSIZE. So in all cases, more >= 2.
     */
    //Assert(more >= 2, "more < 2");
    n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
    s.lookahead += n;

    /* Initialize the hash value now that we have some input: */
    if (!s.legacy_hash) {
      /* The 4-byte hash reads one extra byte, so it needs one more available. */
      if (s.lookahead + s.insert > MIN_MATCH) {
        str = s.strstart - s.insert;
        while (s.insert) {
          INSERT_STRING(s, str);
          str++;
          s.insert--;
          if (s.lookahead + s.insert <= MIN_MATCH) {
            break;
          }
        }
      }
    } else if (s.lookahead + s.insert >= MIN_MATCH) {
      str = s.strstart - s.insert;
      s.ins_h = s.window[str];

      /* UPDATE_HASH(s, s->ins_h, s->window[str + 1]); */
      s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
//#if MIN_MATCH != 3
//        Call update_hash() MIN_MATCH-3 more times
//#endif
      while (s.insert) {
        INSERT_STRING(s, str);
        str++;
        s.insert--;
        if (s.lookahead + s.insert < MIN_MATCH) {
          break;
        }
      }
    }
    /* If the whole input has less than MIN_MATCH bytes, ins_h is garbage,
     * but this is not important since only literal bytes will be emitted.
     */

  } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);

  /* If the WIN_INIT bytes after the end of the current data have never been
   * written, then zero those bytes in order to avoid memory check reports of
   * the use of uninitialized (or uninitialised as Julian writes) bytes by
   * the longest match routines.  Update the high water mark for the next
   * time through here.  WIN_INIT is set to MAX_MATCH since the longest match
   * routines allow scanning to strstart + MAX_MATCH, ignoring lookahead.
   */
//  if (s.high_water < s.window_size) {
//    const curr = s.strstart + s.lookahead;
//    let init = 0;
//
//    if (s.high_water < curr) {
//      /* Previous high water mark below current data -- zero WIN_INIT
//       * bytes or up to end of window, whichever is less.
//       */
//      init = s.window_size - curr;
//      if (init > WIN_INIT)
//        init = WIN_INIT;
//      zmemzero(s->window + curr, (unsigned)init);
//      s->high_water = curr + init;
//    }
//    else if (s->high_water < (ulg)curr + WIN_INIT) {
//      /* High water mark at or above current data, but below current data
//       * plus WIN_INIT -- zero out to current data plus WIN_INIT, or up
//       * to end of window, whichever is less.
//       */
//      init = (ulg)curr + WIN_INIT - s->high_water;
//      if (init > s->window_size - s->high_water)
//        init = s->window_size - s->high_water;
//      zmemzero(s->window + s->high_water, (unsigned)init);
//      s->high_water += init;
//    }
//  }
//
//  Assert((ulg)s->strstart <= s->window_size - MIN_LOOKAHEAD,
//    "not enough room for search");
};

/* ===========================================================================
 * Copy without compression as much as possible from the input stream, return
 * the current block state.
 *
 * In case deflateParams() is used to later switch to a non-zero compression
 * level, s->matches (otherwise unused when storing) keeps track of the number
 * of hash table slides to perform. If s->matches is 1, then one hash table
 * slide will be done when switching. If s->matches is 2, the maximum value
 * allowed here, then the hash table will be cleared, since two or more slides
 * is the same as a clear.
 *
 * deflate_stored() is written to minimize the number of times an input byte is
 * copied. It is most efficient with large input and output buffers, which
 * maximizes the opportunites to have a single copy from next_in to next_out.
 */
const deflate_stored = (s, flush) => {

  /* Smallest worthy block size when not flushing or finishing. By default
   * this is 32K. This can be as small as 507 bytes for memLevel == 1. For
   * large input and output buffers, the stored block size will be larger.
   */
  let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;

  /* Copy as many min_block or larger stored blocks directly to next_out as
   * possible. If flushing, copy the remaining available input to next_out as
   * stored blocks, if there is enough space.
   */
  let len, left, have, last = 0;
  let used = s.strm.avail_in;
  do {
    /* Set len to the maximum size block that we can copy directly with the
     * available input data and output space. Set left to how much of that
     * would be copied from what's left in the window.
     */
    len = 65535/* MAX_STORED */;     /* maximum deflate stored block length */
    have = (s.bi_valid + 42) >> 3;     /* number of header bytes */
    if (s.strm.avail_out < have) {         /* need room for header */
      break;
    }
      /* maximum stored block length that will fit in avail_out: */
    have = s.strm.avail_out - have;
    left = s.strstart - s.block_start;  /* bytes left in window */
    if (len > left + s.strm.avail_in) {
      len = left + s.strm.avail_in;   /* limit len to the input */
    }
    if (len > have) {
      len = have;             /* limit len to the output */
    }

    /* If the stored block would be less than min_block in length, or if
     * unable to copy all of the available input when flushing, then try
     * copying to the window and the pending buffer instead. Also don't
     * write an empty block when flushing -- deflate() does that.
     */
    if (len < min_block && ((len === 0 && flush !== Z_FINISH$3) ||
                        flush === Z_NO_FLUSH$2 ||
                        len !== left + s.strm.avail_in)) {
      break;
    }

    /* Make a dummy stored block in pending to get the header bytes,
     * including any pending bits. This also updates the debugging counts.
     */
    last = flush === Z_FINISH$3 && len === left + s.strm.avail_in ? 1 : 0;
    _tr_stored_block(s, 0, 0, last);

    /* Replace the lengths in the dummy stored block with len. */
    s.pending_buf[s.pending - 4] = len;
    s.pending_buf[s.pending - 3] = len >> 8;
    s.pending_buf[s.pending - 2] = ~len;
    s.pending_buf[s.pending - 1] = ~len >> 8;

    /* Write the stored block header bytes. */
    flush_pending(s.strm);

//#ifdef ZLIB_DEBUG
//    /* Update debugging counts for the data about to be copied. */
//    s->compressed_len += len << 3;
//    s->bits_sent += len << 3;
//#endif

    /* Copy uncompressed bytes from the window to next_out. */
    if (left) {
      if (left > len) {
        left = len;
      }
      //zmemcpy(s->strm->next_out, s->window + s->block_start, left);
      s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
      s.strm.next_out += left;
      s.strm.avail_out -= left;
      s.strm.total_out += left;
      s.block_start += left;
      len -= left;
    }

    /* Copy uncompressed bytes directly from next_in to next_out, updating
     * the check value.
     */
    if (len) {
      read_buf(s.strm, s.strm.output, s.strm.next_out, len);
      s.strm.next_out += len;
      s.strm.avail_out -= len;
      s.strm.total_out += len;
    }
  } while (last === 0);

  /* Update the sliding window with the last s->w_size bytes of the copied
   * data, or append all of the copied data to the existing window if less
   * than s->w_size bytes were copied. Also update the number of bytes to
   * insert in the hash tables, in the event that deflateParams() switches to
   * a non-zero compression level.
   */
  used -= s.strm.avail_in;    /* number of input bytes directly copied */
  if (used) {
    /* If any input was used, then no unused input remains in the window,
     * therefore s->block_start == s->strstart.
     */
    if (used >= s.w_size) {  /* supplant the previous history */
      s.matches = 2;     /* clear hash */
      //zmemcpy(s->window, s->strm->next_in - s->w_size, s->w_size);
      s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
      s.strstart = s.w_size;
      s.insert = s.strstart;
    }
    else {
      if (s.window_size - s.strstart <= used) {
        /* Slide the window down. */
        s.strstart -= s.w_size;
        //zmemcpy(s->window, s->window + s->w_size, s->strstart);
        s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
        if (s.matches < 2) {
          s.matches++;   /* add a pending slide_hash() */
        }
        if (s.insert > s.strstart) {
          s.insert = s.strstart;
        }
      }
      //zmemcpy(s->window + s->strstart, s->strm->next_in - used, used);
      s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
      s.strstart += used;
      s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
    }
    s.block_start = s.strstart;
  }
  if (s.high_water < s.strstart) {
    s.high_water = s.strstart;
  }

  /* If the last block was written to next_out, then done. */
  if (last) {
    return BS_FINISH_DONE;
  }

  /* If flushing and all input has been consumed, then done. */
  if (flush !== Z_NO_FLUSH$2 && flush !== Z_FINISH$3 &&
    s.strm.avail_in === 0 && s.strstart === s.block_start) {
    return BS_BLOCK_DONE;
  }

  /* Fill the window with any remaining input. */
  have = s.window_size - s.strstart;
  if (s.strm.avail_in > have && s.block_start >= s.w_size) {
    /* Slide the window down. */
    s.block_start -= s.w_size;
    s.strstart -= s.w_size;
    //zmemcpy(s->window, s->window + s->w_size, s->strstart);
    s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
    if (s.matches < 2) {
      s.matches++;       /* add a pending slide_hash() */
    }
    have += s.w_size;      /* more space now */
    if (s.insert > s.strstart) {
      s.insert = s.strstart;
    }
  }
  if (have > s.strm.avail_in) {
    have = s.strm.avail_in;
  }
  if (have) {
    read_buf(s.strm, s.window, s.strstart, have);
    s.strstart += have;
    s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
  }
  if (s.high_water < s.strstart) {
    s.high_water = s.strstart;
  }

  /* There was not enough avail_out to write a complete worthy or flushed
   * stored block to next_out. Write a stored block to pending instead, if we
   * have enough input for a worthy block, or if flushing and there is enough
   * room for the remaining input as a stored block in the pending buffer.
   */
  have = (s.bi_valid + 42) >> 3;     /* number of header bytes */
    /* maximum stored block length that will fit in pending: */
  have = s.pending_buf_size - have > 65535/* MAX_STORED */ ? 65535/* MAX_STORED */ : s.pending_buf_size - have;
  min_block = have > s.w_size ? s.w_size : have;
  left = s.strstart - s.block_start;
  if (left >= min_block ||
     ((left || flush === Z_FINISH$3) && flush !== Z_NO_FLUSH$2 &&
     s.strm.avail_in === 0 && left <= have)) {
    len = left > have ? have : left;
    last = flush === Z_FINISH$3 && s.strm.avail_in === 0 &&
         len === left ? 1 : 0;
    _tr_stored_block(s, s.block_start, len, last);
    s.block_start += len;
    flush_pending(s.strm);
  }

  /* We've done all we can with the available input and output. */
  return last ? BS_FINISH_STARTED : BS_NEED_MORE;
};


/* ===========================================================================
 * Compress as much as possible from the input stream, return the current
 * block state.
 * This function does not perform lazy evaluation of matches and inserts
 * new strings in the dictionary only for unmatched strings or for short
 * matches. It is used only for the fast compression options.
 */
const deflate_fast = (s, flush) => {

  let hash_head;        /* head of the hash chain */
  let bflush;           /* set if current block must be flushed */

  for (;;) {
    /* Make sure that we always have enough lookahead, except
     * at the end of the input file. We need MAX_MATCH bytes
     * for the next match, plus MIN_MATCH bytes to insert the
     * string following the next match.
     */
    if (s.lookahead < MIN_LOOKAHEAD) {
      fill_window(s);
      if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) {
        break; /* flush the current block */
      }
    }

    /* Insert the string window[strstart .. strstart+2] in the
     * dictionary, and set hash_head to the head of the hash chain:
     */
    hash_head = 0/*NIL*/;
    if (s.lookahead >= MIN_MATCH) {
      hash_head = INSERT_STRING(s, s.strstart);
    }

    /* Find the longest match, discarding those <= prev_length.
     * At this point we have always match_length < MIN_MATCH
     */
    if (hash_head !== 0/*NIL*/ && ((s.strstart - hash_head) <= (s.w_size - MIN_LOOKAHEAD))) {
      /* To simplify the code, we prevent matches with the string
       * of window index 0 (in particular we have to avoid a match
       * of the string with itself at the start of the input file).
       */
      s.match_length = longest_match(s, hash_head);
      /* longest_match() sets match_start */
    }
    if (s.match_length >= MIN_MATCH) {
      // check_match(s, s.strstart, s.match_start, s.match_length); // for debug only

      /*** _tr_tally_dist(s, s.strstart - s.match_start,
                     s.match_length - MIN_MATCH, bflush); ***/
      bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH);

      s.lookahead -= s.match_length;

      /* Insert new strings in the hash table only if the match length
       * is not too large. This saves time but degrades compression.
       */
      if (s.match_length <= s.max_lazy_match/*max_insert_length*/ && s.lookahead >= MIN_MATCH) {
        s.match_length--; /* string at strstart already in table */
        do {
          s.strstart++;
          hash_head = INSERT_STRING(s, s.strstart);
          /* strstart never exceeds WSIZE-MAX_MATCH, so there are
           * always MIN_MATCH bytes ahead.
           */
        } while (--s.match_length !== 0);
        s.strstart++;
      } else
      {
        s.strstart += s.match_length;
        s.match_length = 0;
        if (s.legacy_hash) {
          s.ins_h = s.window[s.strstart];
          /* UPDATE_HASH(s, s.ins_h, s.window[s.strstart+1]); */
          s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);

//#if MIN_MATCH != 3
//                Call UPDATE_HASH() MIN_MATCH-3 more times
//#endif
          /* If lookahead < MIN_MATCH, ins_h is garbage, but it does not
           * matter since it will be recomputed at next deflate call.
           */
        }
      }
    } else {
      /* No match, output a literal byte */
      //Tracevv((stderr,"%c", s.window[s.strstart]));
      /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/
      bflush = _tr_tally(s, 0, s.window[s.strstart]);

      s.lookahead--;
      s.strstart++;
    }
    if (bflush) {
      /*** FLUSH_BLOCK(s, 0); ***/
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
      /***/
    }
  }
  s.insert = ((s.strstart < (MIN_MATCH - 1)) ? s.strstart : MIN_MATCH - 1);
  if (flush === Z_FINISH$3) {
    /*** FLUSH_BLOCK(s, 1); ***/
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    /***/
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    /*** FLUSH_BLOCK(s, 0); ***/
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
    /***/
  }
  return BS_BLOCK_DONE;
};

/* ===========================================================================
 * Same as above, but achieves better compression. We use a lazy
 * evaluation for matches: a match is finally adopted only if there is
 * no better match at the next window position.
 */
const deflate_slow = (s, flush) => {

  let hash_head;          /* head of hash chain */
  let bflush;              /* set if current block must be flushed */

  let max_insert;

  /* Process the input block. */
  for (;;) {
    /* Make sure that we always have enough lookahead, except
     * at the end of the input file. We need MAX_MATCH bytes
     * for the next match, plus MIN_MATCH bytes to insert the
     * string following the next match.
     */
    if (s.lookahead < MIN_LOOKAHEAD) {
      fill_window(s);
      if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) { break; } /* flush the current block */
    }

    /* Insert the string window[strstart .. strstart+2] in the
     * dictionary, and set hash_head to the head of the hash chain:
     */
    hash_head = 0/*NIL*/;
    if (s.lookahead >= MIN_MATCH) {
      hash_head = INSERT_STRING(s, s.strstart);
    }

    /* Find the longest match, discarding those <= prev_length.
     */
    s.prev_length = s.match_length;
    s.prev_match = s.match_start;
    s.match_length = MIN_MATCH - 1;

    if (hash_head !== 0/*NIL*/ && s.prev_length < s.max_lazy_match &&
        s.strstart - hash_head <= (s.w_size - MIN_LOOKAHEAD)/*MAX_DIST(s)*/) {
      /* To simplify the code, we prevent matches with the string
       * of window index 0 (in particular we have to avoid a match
       * of the string with itself at the start of the input file).
       */
      s.match_length = longest_match(s, hash_head);
      /* longest_match() sets match_start */

      if (s.match_length <= 5 &&
         (s.strategy === Z_FILTERED || (s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096/*TOO_FAR*/))) {

        /* If prev_match is also MIN_MATCH, match_start is garbage
         * but we will ignore the current match anyway.
         */
        s.match_length = MIN_MATCH - 1;
      }
    }
    /* If there was a match at the previous step and the current
     * match is not better, output the previous match:
     */
    if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
      max_insert = s.strstart + s.lookahead - MIN_MATCH;
      /* Do not insert strings in hash table beyond this. */

      //check_match(s, s.strstart-1, s.prev_match, s.prev_length);

      /***_tr_tally_dist(s, s.strstart - 1 - s.prev_match,
                     s.prev_length - MIN_MATCH, bflush);***/
      bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH);
      /* Insert in hash table all strings up to the end of the match.
       * strstart-1 and strstart are already inserted. If there is not
       * enough lookahead, the last two strings are not inserted in
       * the hash table.
       */
      s.lookahead -= s.prev_length - 1;
      s.prev_length -= 2;
      do {
        if (++s.strstart <= max_insert) {
          hash_head = INSERT_STRING(s, s.strstart);
        }
      } while (--s.prev_length !== 0);
      s.match_available = 0;
      s.match_length = MIN_MATCH - 1;
      s.strstart++;

      if (bflush) {
        /*** FLUSH_BLOCK(s, 0); ***/
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
        /***/
      }

    } else if (s.match_available) {
      /* If there was no match at the previous position, output a
       * single literal. If there was a match but the current match
       * is longer, truncate the previous match to a single literal.
       */
      //Tracevv((stderr,"%c", s->window[s->strstart-1]));
      /*** _tr_tally_lit(s, s.window[s.strstart-1], bflush); ***/
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);

      if (bflush) {
        /*** FLUSH_BLOCK_ONLY(s, 0) ***/
        flush_block_only(s, false);
        /***/
      }
      s.strstart++;
      s.lookahead--;
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    } else {
      /* There is no previous match to compare with, wait for
       * the next step to decide.
       */
      s.match_available = 1;
      s.strstart++;
      s.lookahead--;
    }
  }
  //Assert (flush != Z_NO_FLUSH, "no flush?");
  if (s.match_available) {
    //Tracevv((stderr,"%c", s->window[s->strstart-1]));
    /*** _tr_tally_lit(s, s.window[s.strstart-1], bflush); ***/
    bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);

    s.match_available = 0;
  }
  s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
  if (flush === Z_FINISH$3) {
    /*** FLUSH_BLOCK(s, 1); ***/
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    /***/
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    /*** FLUSH_BLOCK(s, 0); ***/
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
    /***/
  }

  return BS_BLOCK_DONE;
};


/* ===========================================================================
 * For Z_RLE, simply look for runs of bytes, generate matches only of distance
 * one.  Do not maintain a hash table.  (It will be regenerated if this run of
 * deflate switches away from Z_RLE.)
 */
const deflate_rle = (s, flush) => {

  let bflush;            /* set if current block must be flushed */
  let prev;              /* byte at distance one to match */
  let scan, strend;      /* scan goes up to strend for length of run */

  const _win = s.window;

  for (;;) {
    /* Make sure that we always have enough lookahead, except
     * at the end of the input file. We need MAX_MATCH bytes
     * for the longest run, plus one for the unrolled loop.
     */
    if (s.lookahead <= MAX_MATCH) {
      fill_window(s);
      if (s.lookahead <= MAX_MATCH && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) { break; } /* flush the current block */
    }

    /* See how many times the previous byte repeats */
    s.match_length = 0;
    if (s.lookahead >= MIN_MATCH && s.strstart > 0) {
      scan = s.strstart - 1;
      prev = _win[scan];
      if (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
        strend = s.strstart + MAX_MATCH;
        do {
          /*jshint noempty:false*/
        } while (prev === _win[++scan] && prev === _win[++scan] &&
                 prev === _win[++scan] && prev === _win[++scan] &&
                 prev === _win[++scan] && prev === _win[++scan] &&
                 prev === _win[++scan] && prev === _win[++scan] &&
                 scan < strend);
        s.match_length = MAX_MATCH - (strend - scan);
        if (s.match_length > s.lookahead) {
          s.match_length = s.lookahead;
        }
      }
      //Assert(scan <= s->window+(uInt)(s->window_size-1), "wild scan");
    }

    /* Emit match if have run of MIN_MATCH or longer, else emit literal */
    if (s.match_length >= MIN_MATCH) {
      //check_match(s, s.strstart, s.strstart - 1, s.match_length);

      /*** _tr_tally_dist(s, 1, s.match_length - MIN_MATCH, bflush); ***/
      bflush = _tr_tally(s, 1, s.match_length - MIN_MATCH);

      s.lookahead -= s.match_length;
      s.strstart += s.match_length;
      s.match_length = 0;
    } else {
      /* No match, output a literal byte */
      //Tracevv((stderr,"%c", s->window[s->strstart]));
      /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/
      bflush = _tr_tally(s, 0, s.window[s.strstart]);

      s.lookahead--;
      s.strstart++;
    }
    if (bflush) {
      /*** FLUSH_BLOCK(s, 0); ***/
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
      /***/
    }
  }
  s.insert = 0;
  if (flush === Z_FINISH$3) {
    /*** FLUSH_BLOCK(s, 1); ***/
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    /***/
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    /*** FLUSH_BLOCK(s, 0); ***/
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
    /***/
  }
  return BS_BLOCK_DONE;
};

/* ===========================================================================
 * For Z_HUFFMAN_ONLY, do not look for matches.  Do not maintain a hash table.
 * (It will be regenerated if this run of deflate switches away from Huffman.)
 */
const deflate_huff = (s, flush) => {

  let bflush;             /* set if current block must be flushed */

  for (;;) {
    /* Make sure that we have a literal to write. */
    if (s.lookahead === 0) {
      fill_window(s);
      if (s.lookahead === 0) {
        if (flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        break;      /* flush the current block */
      }
    }

    /* Output a literal byte */
    s.match_length = 0;
    //Tracevv((stderr,"%c", s->window[s->strstart]));
    /*** _tr_tally_lit(s, s.window[s.strstart], bflush); ***/
    bflush = _tr_tally(s, 0, s.window[s.strstart]);
    s.lookahead--;
    s.strstart++;
    if (bflush) {
      /*** FLUSH_BLOCK(s, 0); ***/
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
      /***/
    }
  }
  s.insert = 0;
  if (flush === Z_FINISH$3) {
    /*** FLUSH_BLOCK(s, 1); ***/
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    /***/
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    /*** FLUSH_BLOCK(s, 0); ***/
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
    /***/
  }
  return BS_BLOCK_DONE;
};

/* Values for max_lazy_match, good_match and max_chain_length, depending on
 * the desired pack level (0..9). The values given below have been tuned to
 * exclude worst case performance for pathological files. Better values may be
 * found for specific files.
 */
function Config(good_length, max_lazy, nice_length, max_chain, func) {

  this.good_length = good_length;
  this.max_lazy = max_lazy;
  this.nice_length = nice_length;
  this.max_chain = max_chain;
  this.func = func;
}

const configuration_table = [
  /*      good lazy nice chain */
  new Config(0, 0, 0, 0, deflate_stored),          /* 0 store only */
  new Config(4, 4, 8, 4, deflate_fast),            /* 1 max speed, no lazy matches */
  new Config(4, 5, 16, 8, deflate_fast),           /* 2 */
  new Config(4, 6, 32, 32, deflate_fast),          /* 3 */

  new Config(4, 4, 16, 16, deflate_slow),          /* 4 lazy matches */
  new Config(8, 16, 32, 32, deflate_slow),         /* 5 */
  new Config(8, 16, 128, 128, deflate_slow),       /* 6 */
  new Config(8, 32, 128, 256, deflate_slow),       /* 7 */
  new Config(32, 128, 258, 1024, deflate_slow),    /* 8 */
  new Config(32, 258, 258, 4096, deflate_slow)     /* 9 max compression */
];


/* ===========================================================================
 * Initialize the "longest match" routines for a new zlib stream
 */
const lm_init = (s) => {

  s.window_size = 2 * s.w_size;

  /*** CLEAR_HASH(s); ***/
  zero(s.head); // Fill with NIL (= 0);

  /* Set the default configuration parameters:
   */
  s.max_lazy_match = configuration_table[s.level].max_lazy;
  s.good_match = configuration_table[s.level].good_length;
  s.nice_match = configuration_table[s.level].nice_length;
  s.max_chain_length = configuration_table[s.level].max_chain;

  s.strstart = 0;
  s.block_start = 0;
  s.lookahead = 0;
  s.insert = 0;
  s.match_length = s.prev_length = MIN_MATCH - 1;
  s.match_available = 0;
  s.ins_h = 0;
};


function DeflateState() {
  this.strm = null;            /* pointer back to this zlib stream */
  this.status = 0;            /* as the name implies */
  this.pending_buf = null;      /* output still pending */
  this.pending_buf_size = 0;  /* size of pending_buf */
  this.pending_out = 0;       /* next pending byte to output to the stream */
  this.pending = 0;           /* nb of bytes in the pending buffer */
  this.wrap = 0;              /* bit 0 true for zlib, bit 1 true for gzip */
  this.gzhead = null;         /* gzip header information to write */
  this.gzindex = 0;           /* where in extra, name, or comment */
  this.method = Z_DEFLATED$2; /* can only be DEFLATED */
  this.last_flush = -1;   /* value of flush param for previous deflate call */

  this.w_size = 0;  /* LZ77 window size (32K by default) */
  this.w_bits = 0;  /* log2(w_size)  (8..16) */
  this.w_mask = 0;  /* w_size - 1 */

  this.window = null;
  /* Sliding window. Input bytes are read into the second half of the window,
   * and move to the first half later to keep a dictionary of at least wSize
   * bytes. With this organization, matches are limited to a distance of
   * wSize-MAX_MATCH bytes, but this ensures that IO is always
   * performed with a length multiple of the block size.
   */

  this.window_size = 0;
  /* Actual size of window: 2*wSize, except when the user input buffer
   * is directly used as sliding window.
   */

  this.prev = null;
  /* Link to older string with same hash index. To limit the size of this
   * array to 64K, this link is maintained only for the last 32K strings.
   * An index in this array is thus a window index modulo 32K.
   */

  this.head = null;   /* Heads of the hash chains or NIL. */

  this.ins_h = 0;       /* hash index of string to be inserted */
  this.legacy_hash = 0; /* use classic zlib hash instead of default ANZAC++ */
  this.hash_size = 0;   /* number of elements in hash table */
  this.hash_bits = 0;   /* log2(hash_size) */
  this.hash_mask = 0;   /* hash_size-1 */

  this.hash_shift = 0;
  /* Number of bits by which ins_h must be shifted at each input
   * step. It must be such that after MIN_MATCH steps, the oldest
   * byte no longer takes part in the hash key, that is:
   *   hash_shift * MIN_MATCH >= hash_bits
   */

  this.block_start = 0;
  /* Window position at the beginning of the current output block. Gets
   * negative when the window is moved backwards.
   */

  this.match_length = 0;      /* length of best match */
  this.prev_match = 0;        /* previous match */
  this.match_available = 0;   /* set if previous match exists */
  this.strstart = 0;          /* start of string to insert */
  this.match_start = 0;       /* start of matching string */
  this.lookahead = 0;         /* number of valid bytes ahead in window */

  this.prev_length = 0;
  /* Length of the best match at previous step. Matches not greater than this
   * are discarded. This is used in the lazy match evaluation.
   */

  this.max_chain_length = 0;
  /* To speed up deflation, hash chains are never searched beyond this
   * length.  A higher limit improves compression ratio but degrades the
   * speed.
   */

  this.max_lazy_match = 0;
  /* Attempt to find a better match only when the current match is strictly
   * smaller than this value. This mechanism is used only for compression
   * levels >= 4.
   */
  // That's alias to max_lazy_match, don't use directly
  //this.max_insert_length = 0;
  /* Insert new strings in the hash table only if the match length is not
   * greater than this length. This saves time but degrades compression.
   * max_insert_length is used only for compression levels <= 3.
   */

  this.level = 0;     /* compression level (1..9) */
  this.strategy = 0;  /* favor or force Huffman coding*/

  this.good_match = 0;
  /* Use a faster search when the previous match is longer than this */

  this.nice_match = 0; /* Stop searching when current match exceeds this */

              /* used by trees.c: */

  /* Didn't use ct_data typedef below to suppress compiler warning */

  // struct ct_data_s dyn_ltree[HEAP_SIZE];   /* literal and length tree */
  // struct ct_data_s dyn_dtree[2*D_CODES+1]; /* distance tree */
  // struct ct_data_s bl_tree[2*BL_CODES+1];  /* Huffman tree for bit lengths */

  // Use flat array of DOUBLE size, with interleaved fata,
  // because JS does not support effective
  this.dyn_ltree  = new Uint16Array(HEAP_SIZE * 2);
  this.dyn_dtree  = new Uint16Array((2 * D_CODES + 1) * 2);
  this.bl_tree    = new Uint16Array((2 * BL_CODES + 1) * 2);
  zero(this.dyn_ltree);
  zero(this.dyn_dtree);
  zero(this.bl_tree);

  this.l_desc   = null;         /* desc. for literal tree */
  this.d_desc   = null;         /* desc. for distance tree */
  this.bl_desc  = null;         /* desc. for bit length tree */

  //ush bl_count[MAX_BITS+1];
  this.bl_count = new Uint16Array(MAX_BITS + 1);
  /* number of codes at each bit length for an optimal tree */

  //int heap[2*L_CODES+1];      /* heap used to build the Huffman trees */
  this.heap = new Uint16Array(2 * L_CODES + 1);  /* heap used to build the Huffman trees */
  zero(this.heap);

  this.heap_len = 0;               /* number of elements in the heap */
  this.heap_max = 0;               /* element of largest frequency */
  /* The sons of heap[n] are heap[2*n] and heap[2*n+1]. heap[0] is not used.
   * The same heap array is used to build all trees.
   */

  this.depth = new Uint16Array(2 * L_CODES + 1); //uch depth[2*L_CODES+1];
  zero(this.depth);
  /* Depth of each subtree used as tie breaker for trees of equal frequency
   */

  this.sym_buf = 0;        /* buffer for distances and literals/lengths */

  this.lit_bufsize = 0;
  /* Size of match buffer for literals/lengths.  There are 4 reasons for
   * limiting lit_bufsize to 64K:
   *   - frequencies can be kept in 16 bit counters
   *   - if compression is not successful for the first block, all input
   *     data is still in the window so we can still emit a stored block even
   *     when input comes from standard input.  (This can also be done for
   *     all blocks if lit_bufsize is not greater than 32K.)
   *   - if compression is not successful for a file smaller than 64K, we can
   *     even emit a stored file instead of a stored block (saving 5 bytes).
   *     This is applicable only for zip (not gzip or zlib).
   *   - creating new Huffman trees less frequently may not provide fast
   *     adaptation to changes in the input data statistics. (Take for
   *     example a binary file with poorly compressible code followed by
   *     a highly compressible string table.) Smaller buffer sizes give
   *     fast adaptation but have of course the overhead of transmitting
   *     trees more frequently.
   *   - I can't count above 4
   */

  this.sym_next = 0;      /* running index in sym_buf */
  this.sym_end = 0;       /* symbol table full when sym_next reaches this */

  this.opt_len = 0;       /* bit length of current block with optimal trees */
  this.static_len = 0;    /* bit length of current block with static trees */
  this.matches = 0;       /* number of string matches in current block */
  this.insert = 0;        /* bytes at end of window left to insert */


  this.bi_buf = 0;
  /* Output buffer. bits are inserted starting at the bottom (least
   * significant bits).
   */
  this.bi_valid = 0;
  /* Number of valid bits in bi_buf.  All bits above the last valid bit
   * are always zero.
   */

  // Used for window memory init. We safely ignore it for JS. That makes
  // sense only for pointers and memory check tools.
  //this.high_water = 0;
  /* High water mark offset in window for initialized bytes -- bytes above
   * this are set to zero in order to avoid memory check warnings when
   * longest match routines access bytes past the input.  This is then
   * updated to the new high water mark.
   */
}


/* =========================================================================
 * Check for a valid deflate stream state. Return 0 if ok, 1 if not.
 */
const deflateStateCheck = (strm) => {

  if (!strm) {
    return 1;
  }
  const s = strm.state;
  if (!s || s.strm !== strm || (s.status !== INIT_STATE &&
//#ifdef GZIP
                                s.status !== GZIP_STATE &&
//#endif
                                s.status !== EXTRA_STATE &&
                                s.status !== NAME_STATE &&
                                s.status !== COMMENT_STATE &&
                                s.status !== HCRC_STATE &&
                                s.status !== BUSY_STATE &&
                                s.status !== FINISH_STATE)) {
    return 1;
  }
  return 0;
};


const deflateResetKeep = (strm) => {

  if (deflateStateCheck(strm)) {
    return err(strm, Z_STREAM_ERROR$2);
  }

  strm.total_in = strm.total_out = 0;
  strm.data_type = Z_UNKNOWN;

  const s = strm.state;
  s.pending = 0;
  s.pending_out = 0;

  if (s.wrap < 0) {
    s.wrap = -s.wrap;
    /* was made negative by deflate(..., Z_FINISH); */
  }
  s.status =
//#ifdef GZIP
    s.wrap === 2 ? GZIP_STATE :
//#endif
    s.wrap ? INIT_STATE : BUSY_STATE;
  strm.adler = (s.wrap === 2) ?
    0  // crc32(0, Z_NULL, 0)
  :
    1; // adler32(0, Z_NULL, 0)
  s.last_flush = -2;
  _tr_init(s);
  return Z_OK$3;
};


const deflateReset = (strm) => {

  const ret = deflateResetKeep(strm);
  if (ret === Z_OK$3) {
    lm_init(strm.state);
  }
  return ret;
};


const deflateSetHeader = (strm, head) => {

  if (deflateStateCheck(strm) || strm.state.wrap !== 2) {
    return Z_STREAM_ERROR$2;
  }
  strm.state.gzhead = head;
  return Z_OK$3;
};


const deflateInit2 = (strm, level, method, windowBits, memLevel, strategy, legacyHash) => {

  if (!strm) { // === Z_NULL
    return Z_STREAM_ERROR$2;
  }
  let wrap = 1;

  if (level === Z_DEFAULT_COMPRESSION$1) {
    level = 6;
  }

  if (windowBits < 0) { /* suppress zlib wrapper */
    wrap = 0;
    windowBits = -windowBits;
  }

  else if (windowBits > 15) {
    wrap = 2;           /* write gzip wrapper instead */
    windowBits -= 16;
  }


  if (memLevel < 1 || memLevel > MAX_MEM_LEVEL || method !== Z_DEFLATED$2 ||
    windowBits < 8 || windowBits > 15 || level < 0 || level > 9 ||
    strategy < 0 || strategy > Z_FIXED || (windowBits === 8 && wrap !== 1)) {
    return err(strm, Z_STREAM_ERROR$2);
  }


  if (windowBits === 8) {
    windowBits = 9;
  }
  /* until 256-byte window bug fixed */

  const s = new DeflateState();

  strm.state = s;
  s.strm = strm;
  s.status = INIT_STATE;     /* to pass state test in deflateReset() */

  s.wrap = wrap;
  s.gzhead = null;
  s.w_bits = windowBits;
  s.w_size = 1 << s.w_bits;
  s.w_mask = s.w_size - 1;

  s.legacy_hash = legacyHash ? 1 : 0;

  s.hash_bits = memLevel + 7;
  /* ANZAC++ hash needs >= 15 hash bits to span its 4 read bytes. */
  if (!s.legacy_hash && s.hash_bits < 15) {
    s.hash_bits = 15;
  }
  s.hash_size = 1 << s.hash_bits;
  s.hash_mask = s.hash_size - 1;
  s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH);

  s.window = new Uint8Array(s.w_size * 2);
  s.head = new Uint16Array(s.hash_size);
  s.prev = new Uint16Array(s.w_size);

  // Don't need mem init magic for JS.
  //s.high_water = 0;  /* nothing written to s->window yet */

  s.lit_bufsize = 1 << (memLevel + 6); /* 16K elements by default */

  /* We overlay pending_buf and sym_buf. This works since the average size
   * for length/distance pairs over any compressed block is assured to be 31
   * bits or less.
   *
   * Analysis: The longest fixed codes are a length code of 8 bits plus 5
   * extra bits, for lengths 131 to 257. The longest fixed distance codes are
   * 5 bits plus 13 extra bits, for distances 16385 to 32768. The longest
   * possible fixed-codes length/distance pair is then 31 bits total.
   *
   * sym_buf starts one-fourth of the way into pending_buf. So there are
   * three bytes in sym_buf for every four bytes in pending_buf. Each symbol
   * in sym_buf is three bytes -- two for the distance and one for the
   * literal/length. As each symbol is consumed, the pointer to the next
   * sym_buf value to read moves forward three bytes. From that symbol, up to
   * 31 bits are written to pending_buf. The closest the written pending_buf
   * bits gets to the next sym_buf symbol to read is just before the last
   * code is written. At that time, 31*(n-2) bits have been written, just
   * after 24*(n-2) bits have been consumed from sym_buf. sym_buf starts at
   * 8*n bits into pending_buf. (Note that the symbol buffer fills when n-1
   * symbols are written.) The closest the writing gets to what is unread is
   * then n+14 bits. Here n is lit_bufsize, which is 16384 by default, and
   * can range from 128 to 32768.
   *
   * Therefore, at a minimum, there are 142 bits of space between what is
   * written and what is read in the overlain buffers, so the symbols cannot
   * be overwritten by the compressed data. That space is actually 139 bits,
   * due to the three-bit fixed-code block header.
   *
   * That covers the case where either Z_FIXED is specified, forcing fixed
   * codes, or when the use of fixed codes is chosen, because that choice
   * results in a smaller compressed block than dynamic codes. That latter
   * condition then assures that the above analysis also covers all dynamic
   * blocks. A dynamic-code block will only be chosen to be emitted if it has
   * fewer bits than a fixed-code block would for the same set of symbols.
   * Therefore its average symbol length is assured to be less than 31. So
   * the compressed data for a dynamic block also cannot overwrite the
   * symbols from which it is being constructed.
   */

  s.pending_buf_size = s.lit_bufsize * 4;
  s.pending_buf = new Uint8Array(s.pending_buf_size);

  // It is offset from `s.pending_buf` (size is `s.lit_bufsize * 2`)
  //s->sym_buf = s->pending_buf + s->lit_bufsize;
  s.sym_buf = s.lit_bufsize;

  //s->sym_end = (s->lit_bufsize - 1) * 3;
  s.sym_end = (s.lit_bufsize - 1) * 3;
  /* We avoid equality with lit_bufsize*3 because of wraparound at 64K
   * on 16 bit machines and because stored blocks are restricted to
   * 64K-1 bytes.
   */

  s.level = level;
  s.strategy = strategy;
  s.method = method;

  return deflateReset(strm);
};

const deflateInit = (strm, level) => {

  return deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1);
};


/* ========================================================================= */
const deflate$2 = (strm, flush) => {

  if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0) {
    return strm ? err(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
  }

  const s = strm.state;

  if (!strm.output ||
      (strm.avail_in !== 0 && !strm.input) ||
      (s.status === FINISH_STATE && flush !== Z_FINISH$3)) {
    return err(strm, (strm.avail_out === 0) ? Z_BUF_ERROR$2 : Z_STREAM_ERROR$2);
  }

  const old_flush = s.last_flush;
  s.last_flush = flush;

  /* Flush as much pending output as possible */
  if (s.pending !== 0) {
    flush_pending(strm);
    if (strm.avail_out === 0) {
      /* Since avail_out is 0, deflate will be called again with
       * more output space, but possibly with both pending and
       * avail_in equal to zero. There won't be anything to do,
       * but this is not an error situation so make sure we
       * return OK instead of BUF_ERROR at next call of deflate:
       */
      s.last_flush = -1;
      return Z_OK$3;
    }

    /* Make sure there is something to do and avoid duplicate consecutive
     * flushes. For repeated and useless calls with Z_FINISH, we keep
     * returning Z_STREAM_END instead of Z_BUF_ERROR.
     */
  } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) &&
    flush !== Z_FINISH$3) {
    return err(strm, Z_BUF_ERROR$2);
  }

  /* User must not provide more input after the first FINISH: */
  if (s.status === FINISH_STATE && strm.avail_in !== 0) {
    return err(strm, Z_BUF_ERROR$2);
  }

  /* Write the header */
  if (s.status === INIT_STATE && s.wrap === 0) {
    s.status = BUSY_STATE;
  }
  if (s.status === INIT_STATE) {
    /* zlib header */
    let header = (Z_DEFLATED$2 + ((s.w_bits - 8) << 4)) << 8;
    let level_flags = -1;

    if (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2) {
      level_flags = 0;
    } else if (s.level < 6) {
      level_flags = 1;
    } else if (s.level === 6) {
      level_flags = 2;
    } else {
      level_flags = 3;
    }
    header |= (level_flags << 6);
    if (s.strstart !== 0) { header |= PRESET_DICT; }
    header += 31 - (header % 31);

    putShortMSB(s, header);

    /* Save the adler32 of the preset dictionary: */
    if (s.strstart !== 0) {
      putShortMSB(s, strm.adler >>> 16);
      putShortMSB(s, strm.adler & 0xffff);
    }
    strm.adler = 1; // adler32(0L, Z_NULL, 0);
    s.status = BUSY_STATE;

    /* Compression must start with an empty pending buffer */
    flush_pending(strm);
    if (s.pending !== 0) {
      s.last_flush = -1;
      return Z_OK$3;
    }
  }
//#ifdef GZIP
  if (s.status === GZIP_STATE) {
    /* gzip header */
    strm.adler = 0;  //crc32(0L, Z_NULL, 0);
    put_byte(s, 31);
    put_byte(s, 139);
    put_byte(s, 8);
    if (!s.gzhead) { // s->gzhead == Z_NULL
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, s.level === 9 ? 2 :
                  (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ?
                   4 : 0));
      put_byte(s, OS_CODE);
      s.status = BUSY_STATE;

      /* Compression must start with an empty pending buffer */
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
    else {
      put_byte(s, (s.gzhead.text ? 1 : 0) +
                  (s.gzhead.hcrc ? 2 : 0) +
                  (!s.gzhead.extra ? 0 : 4) +
                  (!s.gzhead.name ? 0 : 8) +
                  (!s.gzhead.comment ? 0 : 16)
      );
      put_byte(s, s.gzhead.time & 0xff);
      put_byte(s, (s.gzhead.time >> 8) & 0xff);
      put_byte(s, (s.gzhead.time >> 16) & 0xff);
      put_byte(s, (s.gzhead.time >> 24) & 0xff);
      put_byte(s, s.level === 9 ? 2 :
                  (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ?
                   4 : 0));
      put_byte(s, s.gzhead.os & 0xff);
      if (s.gzhead.extra && s.gzhead.extra.length) {
        put_byte(s, s.gzhead.extra.length & 0xff);
        put_byte(s, (s.gzhead.extra.length >> 8) & 0xff);
      }
      if (s.gzhead.hcrc) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending, 0);
      }
      s.gzindex = 0;
      s.status = EXTRA_STATE;
    }
  }
  if (s.status === EXTRA_STATE) {
    if (s.gzhead.extra/* != Z_NULL*/) {
      let beg = s.pending;   /* start of bytes to update crc */
      let left = (s.gzhead.extra.length & 0xffff) - s.gzindex;
      while (s.pending + left > s.pending_buf_size) {
        let copy = s.pending_buf_size - s.pending;
        // zmemcpy(s.pending_buf + s.pending,
        //    s.gzhead.extra + s.gzindex, copy);
        s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending);
        s.pending = s.pending_buf_size;
        //--- HCRC_UPDATE(beg) ---//
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        //---//
        s.gzindex += copy;
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
        beg = 0;
        left -= copy;
      }
      // JS specific: s.gzhead.extra may be TypedArray or Array for backward compatibility
      //              TypedArray.slice and TypedArray.from don't exist in IE10-IE11
      let gzhead_extra = new Uint8Array(s.gzhead.extra);
      // zmemcpy(s->pending_buf + s->pending,
      //     s->gzhead->extra + s->gzindex, left);
      s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending);
      s.pending += left;
      //--- HCRC_UPDATE(beg) ---//
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      //---//
      s.gzindex = 0;
    }
    s.status = NAME_STATE;
  }
  if (s.status === NAME_STATE) {
    if (s.gzhead.name/* != Z_NULL*/) {
      let beg = s.pending;   /* start of bytes to update crc */
      let val;
      do {
        if (s.pending === s.pending_buf_size) {
          //--- HCRC_UPDATE(beg) ---//
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          //---//
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
        }
        // JS specific: little magic to add zero terminator to end of string
        if (s.gzindex < s.gzhead.name.length) {
          val = s.gzhead.name.charCodeAt(s.gzindex++) & 0xff;
        } else {
          val = 0;
        }
        put_byte(s, val);
      } while (val !== 0);
      //--- HCRC_UPDATE(beg) ---//
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      //---//
      s.gzindex = 0;
    }
    s.status = COMMENT_STATE;
  }
  if (s.status === COMMENT_STATE) {
    if (s.gzhead.comment/* != Z_NULL*/) {
      let beg = s.pending;   /* start of bytes to update crc */
      let val;
      do {
        if (s.pending === s.pending_buf_size) {
          //--- HCRC_UPDATE(beg) ---//
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          //---//
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
        }
        // JS specific: little magic to add zero terminator to end of string
        if (s.gzindex < s.gzhead.comment.length) {
          val = s.gzhead.comment.charCodeAt(s.gzindex++) & 0xff;
        } else {
          val = 0;
        }
        put_byte(s, val);
      } while (val !== 0);
      //--- HCRC_UPDATE(beg) ---//
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      //---//
    }
    s.status = HCRC_STATE;
  }
  if (s.status === HCRC_STATE) {
    if (s.gzhead.hcrc) {
      if (s.pending + 2 > s.pending_buf_size) {
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      }
      put_byte(s, strm.adler & 0xff);
      put_byte(s, (strm.adler >> 8) & 0xff);
      strm.adler = 0; //crc32(0L, Z_NULL, 0);
    }
    s.status = BUSY_STATE;

    /* Compression must start with an empty pending buffer */
    flush_pending(strm);
    if (s.pending !== 0) {
      s.last_flush = -1;
      return Z_OK$3;
    }
  }
//#endif

  /* Start a new block or continue the current one.
   */
  if (strm.avail_in !== 0 || s.lookahead !== 0 ||
    (flush !== Z_NO_FLUSH$2 && s.status !== FINISH_STATE)) {
    let bstate = s.level === 0 ? deflate_stored(s, flush) :
                 s.strategy === Z_HUFFMAN_ONLY ? deflate_huff(s, flush) :
                 s.strategy === Z_RLE ? deflate_rle(s, flush) :
                 configuration_table[s.level].func(s, flush);

    if (bstate === BS_FINISH_STARTED || bstate === BS_FINISH_DONE) {
      s.status = FINISH_STATE;
    }
    if (bstate === BS_NEED_MORE || bstate === BS_FINISH_STARTED) {
      if (strm.avail_out === 0) {
        s.last_flush = -1;
        /* avoid BUF_ERROR next call, see above */
      }
      return Z_OK$3;
      /* If flush != Z_NO_FLUSH && avail_out == 0, the next call
       * of deflate should use the same flush parameter to make sure
       * that the flush is complete. So we don't have to output an
       * empty block here, this will be done at next call. This also
       * ensures that for a very small output buffer, we emit at most
       * one empty block.
       */
    }
    if (bstate === BS_BLOCK_DONE) {
      if (flush === Z_PARTIAL_FLUSH) {
        _tr_align(s);
      }
      else if (flush !== Z_BLOCK$1) { /* FULL_FLUSH or SYNC_FLUSH */

        _tr_stored_block(s, 0, 0, false);
        /* For a full flush, this empty block will be recognized
         * as a special marker by inflate_sync().
         */
        if (flush === Z_FULL_FLUSH$1) {
          /*** CLEAR_HASH(s); ***/             /* forget history */
          zero(s.head); // Fill with NIL (= 0);

          if (s.lookahead === 0) {
            s.strstart = 0;
            s.block_start = 0;
            s.insert = 0;
          }
        }
      }
      flush_pending(strm);
      if (strm.avail_out === 0) {
        s.last_flush = -1; /* avoid BUF_ERROR at next call, see above */
        return Z_OK$3;
      }
    }
  }

  if (flush !== Z_FINISH$3) { return Z_OK$3; }
  if (s.wrap <= 0) { return Z_STREAM_END$3; }

  /* Write the trailer */
  if (s.wrap === 2) {
    put_byte(s, strm.adler & 0xff);
    put_byte(s, (strm.adler >> 8) & 0xff);
    put_byte(s, (strm.adler >> 16) & 0xff);
    put_byte(s, (strm.adler >> 24) & 0xff);
    put_byte(s, strm.total_in & 0xff);
    put_byte(s, (strm.total_in >> 8) & 0xff);
    put_byte(s, (strm.total_in >> 16) & 0xff);
    put_byte(s, (strm.total_in >> 24) & 0xff);
  }
  else
  {
    putShortMSB(s, strm.adler >>> 16);
    putShortMSB(s, strm.adler & 0xffff);
  }

  flush_pending(strm);
  /* If avail_out is zero, the application will call deflate again
   * to flush the rest.
   */
  if (s.wrap > 0) { s.wrap = -s.wrap; }
  /* write the trailer only once! */
  return s.pending !== 0 ? Z_OK$3 : Z_STREAM_END$3;
};


const deflateEnd = (strm) => {

  if (deflateStateCheck(strm)) {
    return Z_STREAM_ERROR$2;
  }

  const status = strm.state.status;

  strm.state = null;

  return status === BUSY_STATE ? err(strm, Z_DATA_ERROR$2) : Z_OK$3;
};


/* =========================================================================
 * Initializes the compression dictionary from the given byte
 * sequence without producing any compressed output.
 */
const deflateSetDictionary = (strm, dictionary) => {

  let dictLength = dictionary.length;

  if (deflateStateCheck(strm)) {
    return Z_STREAM_ERROR$2;
  }

  const s = strm.state;
  const wrap = s.wrap;

  if (wrap === 2 || (wrap === 1 && s.status !== INIT_STATE) || s.lookahead) {
    return Z_STREAM_ERROR$2;
  }

  /* when using zlib wrappers, compute Adler-32 for provided dictionary */
  if (wrap === 1) {
    /* adler32(strm->adler, dictionary, dictLength); */
    strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
  }

  s.wrap = 0;   /* avoid computing Adler-32 in read_buf */

  /* if dictionary would fill window, just replace the history */
  if (dictLength >= s.w_size) {
    if (wrap === 0) {            /* already empty otherwise */
      /*** CLEAR_HASH(s); ***/
      zero(s.head); // Fill with NIL (= 0);
      s.strstart = 0;
      s.block_start = 0;
      s.insert = 0;
    }
    /* use the tail */
    // dictionary = dictionary.slice(dictLength - s.w_size);
    let tmpDict = new Uint8Array(s.w_size);
    tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0);
    dictionary = tmpDict;
    dictLength = s.w_size;
  }
  /* insert dictionary into window and hash */
  const avail = strm.avail_in;
  const next = strm.next_in;
  const input = strm.input;
  strm.avail_in = dictLength;
  strm.next_in = 0;
  strm.input = dictionary;
  fill_window(s);
  while (s.lookahead >= MIN_MATCH) {
    let str = s.strstart;
    let n = s.lookahead - (MIN_MATCH - 1);
    do {
      INSERT_STRING(s, str);
      str++;
    } while (--n);
    s.strstart = str;
    s.lookahead = MIN_MATCH - 1;
    fill_window(s);
  }
  s.strstart += s.lookahead;
  s.block_start = s.strstart;
  s.insert = s.lookahead;
  s.lookahead = 0;
  s.match_length = s.prev_length = MIN_MATCH - 1;
  s.match_available = 0;
  strm.next_in = next;
  strm.input = input;
  strm.avail_in = avail;
  s.wrap = wrap;
  return Z_OK$3;
};


var deflateInit_1 = deflateInit;
var deflateInit2_1 = deflateInit2;
var deflateReset_1 = deflateReset;
var deflateResetKeep_1 = deflateResetKeep;
var deflateSetHeader_1 = deflateSetHeader;
var deflate_2$1 = deflate$2;
var deflateEnd_1 = deflateEnd;
var deflateSetDictionary_1 = deflateSetDictionary;
var deflateInfo = 'pako deflate (from Nodeca project)';

/* Not implemented
module.exports.deflateBound = deflateBound;
module.exports.deflateCopy = deflateCopy;
module.exports.deflateGetDictionary = deflateGetDictionary;
module.exports.deflateParams = deflateParams;
module.exports.deflatePending = deflatePending;
module.exports.deflatePrime = deflatePrime;
module.exports.deflateTune = deflateTune;
*/

var deflate_1$2 = {
	deflateInit: deflateInit_1,
	deflateInit2: deflateInit2_1,
	deflateReset: deflateReset_1,
	deflateResetKeep: deflateResetKeep_1,
	deflateSetHeader: deflateSetHeader_1,
	deflate: deflate_2$1,
	deflateEnd: deflateEnd_1,
	deflateSetDictionary: deflateSetDictionary_1,
	deflateInfo: deflateInfo
};

const _has = (obj, key) => {
  return Object.prototype.hasOwnProperty.call(obj, key);
};

var assign = function (obj /*from1, from2, from3, ...*/) {
  const sources = Array.prototype.slice.call(arguments, 1);
  while (sources.length) {
    const source = sources.shift();
    if (!source) { continue; }

    if (typeof source !== 'object') {
      throw new TypeError(source + 'must be non-object');
    }

    for (const p in source) {
      if (_has(source, p)) {
        obj[p] = source[p];
      }
    }
  }

  return obj;
};


// Join array of chunks to single array.
var flattenChunks = (chunks) => {
  // calculate data length
  let len = 0;

  for (let i = 0, l = chunks.length; i < l; i++) {
    len += chunks[i].length;
  }

  // join chunks
  const result = new Uint8Array(len);

  for (let i = 0, pos = 0, l = chunks.length; i < l; i++) {
    let chunk = chunks[i];
    result.set(chunk, pos);
    pos += chunk.length;
  }

  return result;
};

var common = {
	assign: assign,
	flattenChunks: flattenChunks
};

// String encode/decode helpers


// Quick check if we can use fast array to bin string conversion
//
// - apply(Array) can fail on Android 2.2
// - apply(Uint8Array) can fail on iOS 5.1 Safari
//
let STR_APPLY_UIA_OK = true;

try { String.fromCharCode.apply(null, new Uint8Array(1)); } catch (__) { STR_APPLY_UIA_OK = false; }


// Table with utf8 lengths (calculated by first byte of sequence)
// Note, that 5 & 6-byte values and some 4-byte values can not be represented in JS,
// because max possible codepoint is 0x10ffff
const _utf8len = new Uint8Array(256);
for (let q = 0; q < 256; q++) {
  _utf8len[q] = (q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1);
}
_utf8len[254] = _utf8len[255] = 1; // Invalid sequence start


// convert string to array (typed, when possible)
var string2buf = (str) => {
  if (typeof TextEncoder === 'function' && TextEncoder.prototype.encode) {
    return new TextEncoder().encode(str);
  }

  let buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;

  // count binary size
  for (m_pos = 0; m_pos < str_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 0xfc00) === 0xd800 && (m_pos + 1 < str_len)) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        m_pos++;
      }
    }
    buf_len += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }

  // allocate buffer
  buf = new Uint8Array(buf_len);

  // convert
  for (i = 0, m_pos = 0; i < buf_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 0xfc00) === 0xd800 && (m_pos + 1 < str_len)) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        m_pos++;
      }
    }
    if (c < 0x80) {
      /* one byte */
      buf[i++] = c;
    } else if (c < 0x800) {
      /* two bytes */
      buf[i++] = 0xC0 | (c >>> 6);
      buf[i++] = 0x80 | (c & 0x3f);
    } else if (c < 0x10000) {
      /* three bytes */
      buf[i++] = 0xE0 | (c >>> 12);
      buf[i++] = 0x80 | (c >>> 6 & 0x3f);
      buf[i++] = 0x80 | (c & 0x3f);
    } else {
      /* four bytes */
      buf[i++] = 0xf0 | (c >>> 18);
      buf[i++] = 0x80 | (c >>> 12 & 0x3f);
      buf[i++] = 0x80 | (c >>> 6 & 0x3f);
      buf[i++] = 0x80 | (c & 0x3f);
    }
  }

  return buf;
};

// Helper
const buf2binstring = (buf, len) => {
  // On Chrome, the arguments in a function call that are allowed is `65534`.
  // If the length of the buffer is smaller than that, we can use this optimization,
  // otherwise we will take a slower path.
  if (len < 65534) {
    if (buf.subarray && STR_APPLY_UIA_OK) {
      return String.fromCharCode.apply(null, buf.length === len ? buf : buf.subarray(0, len));
    }
  }

  let result = '';
  for (let i = 0; i < len; i++) {
    result += String.fromCharCode(buf[i]);
  }
  return result;
};


// convert array to string
var buf2string = (buf, max) => {
  const len = max || buf.length;

  if (typeof TextDecoder === 'function' && TextDecoder.prototype.decode) {
    return new TextDecoder().decode(buf.subarray(0, max));
  }

  let i, out;

  // Reserve max possible length (2 words per char)
  // NB: by unknown reasons, Array is significantly faster for
  //     String.fromCharCode.apply than Uint16Array.
  const utf16buf = new Array(len * 2);

  for (out = 0, i = 0; i < len;) {
    let c = buf[i++];
    // quick process ascii
    if (c < 0x80) { utf16buf[out++] = c; continue; }

    let c_len = _utf8len[c];
    // skip 5 & 6 byte codes
    if (c_len > 4) { utf16buf[out++] = 0xfffd; i += c_len - 1; continue; }

    // apply mask on first byte
    c &= c_len === 2 ? 0x1f : c_len === 3 ? 0x0f : 0x07;
    // join the rest
    while (c_len > 1 && i < len) {
      c = (c << 6) | (buf[i++] & 0x3f);
      c_len--;
    }

    // terminated by end of string?
    if (c_len > 1) { utf16buf[out++] = 0xfffd; continue; }

    if (c < 0x10000) {
      utf16buf[out++] = c;
    } else {
      c -= 0x10000;
      utf16buf[out++] = 0xd800 | ((c >> 10) & 0x3ff);
      utf16buf[out++] = 0xdc00 | (c & 0x3ff);
    }
  }

  return buf2binstring(utf16buf, out);
};


// Calculate max possible position in utf8 buffer,
// that will not break sequence. If that's not possible
// - (very small limits) return max size as is.
//
// buf[] - utf8 bytes array
// max   - length limit (mandatory);
var utf8border = (buf, max) => {

  max = max || buf.length;
  if (max > buf.length) { max = buf.length; }

  // go back from last position, until start of sequence found
  let pos = max - 1;
  while (pos >= 0 && (buf[pos] & 0xC0) === 0x80) { pos--; }

  // Very small and broken sequence,
  // return max, because we should return something anyway.
  if (pos < 0) { return max; }

  // If we came to start of buffer - that means buffer is too small,
  // return max too.
  if (pos === 0) { return max; }

  return (pos + _utf8len[buf[pos]] > max) ? pos : max;
};

var strings = {
	string2buf: string2buf,
	buf2string: buf2string,
	utf8border: utf8border
};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

function ZStream() {
  /* next input byte */
  this.input = null; // JS specific, because we have no pointers
  this.next_in = 0;
  /* number of bytes available at input */
  this.avail_in = 0;
  /* total number of input bytes read so far */
  this.total_in = 0;
  /* next output byte should be put there */
  this.output = null; // JS specific, because we have no pointers
  this.next_out = 0;
  /* remaining free space at output */
  this.avail_out = 0;
  /* total number of bytes output so far */
  this.total_out = 0;
  /* last error message, NULL if no error */
  this.msg = ''/*Z_NULL*/;
  /* not visible by applications */
  this.state = null;
  /* best guess about the data type: binary or text */
  this.data_type = 2/*Z_UNKNOWN*/;
  /* adler32 value of the uncompressed data */
  this.adler = 0;
}

var zstream = ZStream;

const toString$1 = Object.prototype.toString;

/* Public constants ==========================================================*/
/* ===========================================================================*/

const {
  Z_NO_FLUSH: Z_NO_FLUSH$1, Z_SYNC_FLUSH, Z_FULL_FLUSH, Z_FINISH: Z_FINISH$2,
  Z_OK: Z_OK$2, Z_STREAM_END: Z_STREAM_END$2,
  Z_DEFAULT_COMPRESSION,
  Z_DEFAULT_STRATEGY,
  Z_DEFLATED: Z_DEFLATED$1
} = constants$2;

/* ===========================================================================*/

const defaultOptions$1 = {
  level: Z_DEFAULT_COMPRESSION,
  method: Z_DEFLATED$1,
  chunkSize: 16384,
  windowBits: 15,
  memLevel: 8,
  strategy: Z_DEFAULT_STRATEGY,
  legacyHash: true
};

/**
 * class Deflate
 *
 * Generic JS-style wrapper for zlib calls. If you don't need
 * streaming behaviour - use more simple functions: [[deflate]],
 * [[deflateRaw]] and [[gzip]].
 **/

/* internal
 * Deflate.chunks -> Array
 *
 * Chunks of output data, if [[Deflate#onData]] not overridden.
 **/

/**
 * Deflate.result -> Uint8Array
 *
 * Compressed result, generated by default [[Deflate#onData]]
 * and [[Deflate#onEnd]] handlers. Filled after you push last chunk
 * (call [[Deflate#push]] with `Z_FINISH` / `true` param).
 **/

/**
 * Deflate.err -> Number
 *
 * Error code after deflate finished. 0 (Z_OK) on success.
 * You will not need it in real life, because deflate errors
 * are possible only on wrong options or bad `onData` / `onEnd`
 * custom handlers.
 **/

/**
 * Deflate.msg -> String
 *
 * Error message, if [[Deflate.err]] != 0
 **/


/**
 * new Deflate(options)
 * - options (Object): zlib deflate options.
 *
 * Creates new deflator instance with specified params. Throws exception
 * on bad params. Supported options:
 *
 * - `level`
 * - `windowBits`
 * - `memLevel`
 * - `strategy`
 * - `dictionary`
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information on these.
 *
 * - `legacyHash` (Boolean) - use the classic zlib hash (default), which matches
 *   canonical zlib output byte-for-byte. Set to `false` to use the faster
 *   ANZAC++ hash, which matches recent (chromium) node.js output instead.
 *
 * Additional options, for internal needs:
 *
 * - `chunkSize` - size of generated data chunks (16K by default)
 * - `raw` (Boolean) - do raw deflate
 * - `gzip` (Boolean) - create gzip wrapper
 * - `header` (Object) - custom header for gzip
 *   - `text` (Boolean) - true if compressed data believed to be text
 *   - `time` (Number) - modification time, unix timestamp
 *   - `os` (Number) - operation system code
 *   - `extra` (Array) - array of bytes with extra data (max 65536)
 *   - `name` (String) - file name (binary string)
 *   - `comment` (String) - comment (binary string)
 *   - `hcrc` (Boolean) - true if header crc should be added
 *
 * ##### Example:
 *
 * ```javascript
 * const pako = require('pako')
 *   , chunk1 = new Uint8Array([1,2,3,4,5,6,7,8,9])
 *   , chunk2 = new Uint8Array([10,11,12,13,14,15,16,17,18,19]);
 *
 * const deflate = new pako.Deflate({ level: 3});
 *
 * deflate.push(chunk1, false);
 * deflate.push(chunk2, true);  // true -> last chunk
 *
 * if (deflate.err) { throw new Error(deflate.err); }
 *
 * console.log(deflate.result);
 * ```
 **/
function Deflate$1(options) {
  this.options = common.assign({}, defaultOptions$1, options || {});

  let opt = this.options;

  if (opt.raw && (opt.windowBits > 0)) {
    opt.windowBits = -opt.windowBits;
  }

  else if (opt.gzip && (opt.windowBits > 0) && (opt.windowBits < 16)) {
    opt.windowBits += 16;
  }

  this.err    = 0;      // error code, if happens (0 = Z_OK)
  this.msg    = '';     // error message
  this.ended  = false;  // used to avoid multiple onEnd() calls
  this.chunks = [];     // chunks of compressed data

  this.strm = new zstream();
  this.strm.avail_out = 0;

  let status = deflate_1$2.deflateInit2(
    this.strm,
    opt.level,
    opt.method,
    opt.windowBits,
    opt.memLevel,
    opt.strategy,
    opt.legacyHash
  );

  if (status !== Z_OK$2) {
    throw new Error(messages[status]);
  }

  if (opt.header) {
    deflate_1$2.deflateSetHeader(this.strm, opt.header);
  }

  if (opt.dictionary) {
    let dict;
    // Convert data if needed
    if (typeof opt.dictionary === 'string') {
      // If we need to compress text, change encoding to utf8.
      dict = strings.string2buf(opt.dictionary);
    } else if (toString$1.call(opt.dictionary) === '[object ArrayBuffer]') {
      dict = new Uint8Array(opt.dictionary);
    } else {
      dict = opt.dictionary;
    }

    status = deflate_1$2.deflateSetDictionary(this.strm, dict);

    if (status !== Z_OK$2) {
      throw new Error(messages[status]);
    }

    this._dict_set = true;
  }
}

/**
 * Deflate#push(data[, flush_mode]) -> Boolean
 * - data (Uint8Array|ArrayBuffer|String): input data. Strings will be
 *   converted to utf8 byte sequence.
 * - flush_mode (Number|Boolean): 0..6 for corresponding Z_NO_FLUSH..Z_TREE modes.
 *   See constants. Skipped or `false` means Z_NO_FLUSH, `true` means Z_FINISH.
 *
 * Sends input data to deflate pipe, generating [[Deflate#onData]] calls with
 * new compressed chunks. Returns `true` on success. The last data block must
 * have `flush_mode` Z_FINISH (or `true`). That will flush internal pending
 * buffers and call [[Deflate#onEnd]].
 *
 * On fail call [[Deflate#onEnd]] with error code and return false.
 *
 * ##### Example
 *
 * ```javascript
 * push(chunk, false); // push one of data chunks
 * ...
 * push(chunk, true);  // push last chunk
 * ```
 **/
Deflate$1.prototype.push = function (data, flush_mode) {
  const strm = this.strm;
  const chunkSize = this.options.chunkSize;
  let status, _flush_mode;

  if (this.ended) { return false; }

  if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
  else _flush_mode = flush_mode === true ? Z_FINISH$2 : Z_NO_FLUSH$1;

  // Convert data if needed
  if (typeof data === 'string') {
    // If we need to compress text, change encoding to utf8.
    strm.input = strings.string2buf(data);
  } else if (toString$1.call(data) === '[object ArrayBuffer]') {
    strm.input = new Uint8Array(data);
  } else {
    strm.input = data;
  }

  strm.next_in = 0;
  strm.avail_in = strm.input.length;

  for (;;) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }

    // Make sure avail_out > 6 to avoid repeating markers
    if ((_flush_mode === Z_SYNC_FLUSH || _flush_mode === Z_FULL_FLUSH) && strm.avail_out <= 6) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }

    status = deflate_1$2.deflate(strm, _flush_mode);

    // Ended => flush and finish
    if (status === Z_STREAM_END$2) {
      if (strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
      }
      status = deflate_1$2.deflateEnd(this.strm);
      this.onEnd(status);
      this.ended = true;
      return status === Z_OK$2;
    }

    // Flush if out buffer full
    if (strm.avail_out === 0) {
      this.onData(strm.output);
      continue;
    }

    // Flush if requested and has data
    if (_flush_mode > 0 && strm.next_out > 0) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }

    if (strm.avail_in === 0) break;
  }

  return true;
};


/**
 * Deflate#onData(chunk) -> Void
 * - chunk (Uint8Array): output data.
 *
 * By default, stores data blocks in `chunks[]` property and glue
 * those in `onEnd`. Override this handler, if you need another behaviour.
 **/
Deflate$1.prototype.onData = function (chunk) {
  this.chunks.push(chunk);
};


/**
 * Deflate#onEnd(status) -> Void
 * - status (Number): deflate status. 0 (Z_OK) on success,
 *   other if not.
 *
 * Called once after you tell deflate that the input stream is
 * complete (Z_FINISH). By default - join collected chunks,
 * free memory and fill `results` / `err` properties.
 **/
Deflate$1.prototype.onEnd = function (status) {
  // On success - join
  if (status === Z_OK$2) {
    this.result = common.flattenChunks(this.chunks);
  }
  this.chunks = [];
  this.err = status;
  this.msg = this.strm.msg;
};


/**
 * deflate(data[, options]) -> Uint8Array
 * - data (Uint8Array|ArrayBuffer|String): input data to compress.
 * - options (Object): zlib deflate options.
 *
 * Compress `data` with deflate algorithm and `options`.
 *
 * Supported options are:
 *
 * - level
 * - windowBits
 * - memLevel
 * - strategy
 * - dictionary
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information on these.
 *
 * Sugar (options):
 *
 * - `raw` (Boolean) - say that we work with raw stream, if you don't wish to specify
 *   negative windowBits implicitly.
 *
 * ##### Example:
 *
 * ```javascript
 * const pako = require('pako')
 * const data = new Uint8Array([1,2,3,4,5,6,7,8,9]);
 *
 * console.log(pako.deflate(data));
 * ```
 **/
function deflate$1(input, options) {
  const deflator = new Deflate$1(options);

  deflator.push(input, true);

  // That will never happens, if you don't cheat with options :)
  if (deflator.err) { throw deflator.msg || messages[deflator.err]; }

  return deflator.result;
}


/**
 * deflateRaw(data[, options]) -> Uint8Array
 * - data (Uint8Array|ArrayBuffer|String): input data to compress.
 * - options (Object): zlib deflate options.
 *
 * The same as [[deflate]], but creates raw data, without wrapper
 * (header and adler32 crc).
 **/
function deflateRaw$1(input, options) {
  options = options || {};
  options.raw = true;
  return deflate$1(input, options);
}


/**
 * gzip(data[, options]) -> Uint8Array
 * - data (Uint8Array|ArrayBuffer|String): input data to compress.
 * - options (Object): zlib deflate options.
 *
 * The same as [[deflate]], but create gzip wrapper instead of
 * deflate one.
 **/
function gzip$1(input, options) {
  options = options || {};
  options.gzip = true;
  return deflate$1(input, options);
}


var Deflate_1$1 = Deflate$1;
var deflate_2 = deflate$1;
var deflateRaw_1$1 = deflateRaw$1;
var gzip_1$1 = gzip$1;

var deflate_1$1 = {
	Deflate: Deflate_1$1,
	deflate: deflate_2,
	deflateRaw: deflateRaw_1$1,
	gzip: gzip_1$1};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

// See state defs from inflate.js
const BAD$1 = 16209;       /* got a data error -- remain here until reset */
const TYPE$1 = 16191;      /* i: waiting for type bits, including last-flag bit */

/*
   Decode literal, length, and distance codes and write out the resulting
   literal and match bytes until either not enough input or output is
   available, an end-of-block is encountered, or a data error is encountered.
   When large enough input and output buffers are supplied to inflate(), for
   example, a 16K input buffer and a 64K output buffer, more than 95% of the
   inflate execution time is spent in this routine.

   Entry assumptions:

        state.mode === LEN
        strm.avail_in >= 6
        strm.avail_out >= 258
        start >= strm.avail_out
        state.bits < 8

   On return, state.mode is one of:

        LEN -- ran out of enough output space or enough available input
        TYPE -- reached end of block code, inflate() to interpret next block
        BAD -- error in block data

   Notes:

    - The maximum input bits used by a length/distance pair is 15 bits for the
      length code, 5 bits for the length extra, 15 bits for the distance code,
      and 13 bits for the distance extra.  This totals 48 bits, or six bytes.
      Therefore if strm.avail_in >= 6, then there is enough input to avoid
      checking for available input while decoding.

    - The maximum bytes that a single length/distance pair can output is 258
      bytes, which is the maximum length that can be coded.  inflate_fast()
      requires strm.avail_out >= 258 for each loop to avoid checking for
      output space.
 */
var inffast = function inflate_fast(strm, start) {
  let _in;                    /* local strm.input */
  let last;                   /* have enough input while in < last */
  let _out;                   /* local strm.output */
  let beg;                    /* inflate()'s initial strm.output */
  let end;                    /* while out < end, enough space available */
//#ifdef INFLATE_STRICT
  let dmax;                   /* maximum distance from zlib header */
//#endif
  let wsize;                  /* window size or zero if not using window */
  let whave;                  /* valid bytes in the window */
  let wnext;                  /* window write index */
  // Use `s_window` instead `window`, avoid conflict with instrumentation tools
  let s_window;               /* allocated sliding window, if wsize != 0 */
  let hold;                   /* local strm.hold */
  let bits;                   /* local strm.bits */
  let lcode;                  /* local strm.lencode */
  let dcode;                  /* local strm.distcode */
  let lmask;                  /* mask for first level of length codes */
  let dmask;                  /* mask for first level of distance codes */
  let here;                   /* retrieved table entry */
  let op;                     /* code bits, operation, extra bits, or */
                              /*  window position, window bytes to copy */
  let len;                    /* match length, unused bytes */
  let dist;                   /* match distance */
  let from;                   /* where to copy match from */
  let from_source;


  let input, output; // JS specific, because we have no pointers

  /* copy state to local variables */
  const state = strm.state;
  //here = state.here;
  _in = strm.next_in;
  input = strm.input;
  last = _in + (strm.avail_in - 5);
  _out = strm.next_out;
  output = strm.output;
  beg = _out - (start - strm.avail_out);
  end = _out + (strm.avail_out - 257);
//#ifdef INFLATE_STRICT
  dmax = state.dmax;
//#endif
  wsize = state.wsize;
  whave = state.whave;
  wnext = state.wnext;
  s_window = state.window;
  hold = state.hold;
  bits = state.bits;
  lcode = state.lencode;
  dcode = state.distcode;
  lmask = (1 << state.lenbits) - 1;
  dmask = (1 << state.distbits) - 1;


  /* decode literals and length/distances until end-of-block or not enough
     input data or output space */

  top:
  do {
    if (bits < 15) {
      hold += input[_in++] << bits;
      bits += 8;
      hold += input[_in++] << bits;
      bits += 8;
    }

    here = lcode[hold & lmask];

    dolen:
    for (;;) { // Goto emulation
      op = here >>> 24/*here.bits*/;
      hold >>>= op;
      bits -= op;
      op = (here >>> 16) & 0xff/*here.op*/;
      if (op === 0) {                          /* literal */
        //Tracevv((stderr, here.val >= 0x20 && here.val < 0x7f ?
        //        "inflate:         literal '%c'\n" :
        //        "inflate:         literal 0x%02x\n", here.val));
        output[_out++] = here & 0xffff/*here.val*/;
      }
      else if (op & 16) {                     /* length base */
        len = here & 0xffff/*here.val*/;
        op &= 15;                           /* number of extra bits */
        if (op) {
          if (bits < op) {
            hold += input[_in++] << bits;
            bits += 8;
          }
          len += hold & ((1 << op) - 1);
          hold >>>= op;
          bits -= op;
        }
        //Tracevv((stderr, "inflate:         length %u\n", len));
        if (bits < 15) {
          hold += input[_in++] << bits;
          bits += 8;
          hold += input[_in++] << bits;
          bits += 8;
        }
        here = dcode[hold & dmask];

        dodist:
        for (;;) { // goto emulation
          op = here >>> 24/*here.bits*/;
          hold >>>= op;
          bits -= op;
          op = (here >>> 16) & 0xff/*here.op*/;

          if (op & 16) {                      /* distance base */
            dist = here & 0xffff/*here.val*/;
            op &= 15;                       /* number of extra bits */
            if (bits < op) {
              hold += input[_in++] << bits;
              bits += 8;
              if (bits < op) {
                hold += input[_in++] << bits;
                bits += 8;
              }
            }
            dist += hold & ((1 << op) - 1);
//#ifdef INFLATE_STRICT
            if (dist > dmax) {
              strm.msg = 'invalid distance too far back';
              state.mode = BAD$1;
              break top;
            }
//#endif
            hold >>>= op;
            bits -= op;
            //Tracevv((stderr, "inflate:         distance %u\n", dist));
            op = _out - beg;                /* max distance in output */
            if (dist > op) {                /* see if copy from window */
              op = dist - op;               /* distance back in window */
              if (op > whave) {
                if (state.sane) {
                  strm.msg = 'invalid distance too far back';
                  state.mode = BAD$1;
                  break top;
                }

// (!) This block is disabled in zlib defaults,
// don't enable it for binary compatibility
//#ifdef INFLATE_ALLOW_INVALID_DISTANCE_TOOFAR_ARRR
//                if (len <= op - whave) {
//                  do {
//                    output[_out++] = 0;
//                  } while (--len);
//                  continue top;
//                }
//                len -= op - whave;
//                do {
//                  output[_out++] = 0;
//                } while (--op > whave);
//                if (op === 0) {
//                  from = _out - dist;
//                  do {
//                    output[_out++] = output[from++];
//                  } while (--len);
//                  continue top;
//                }
//#endif
              }
              from = 0; // window index
              from_source = s_window;
              if (wnext === 0) {           /* very common case */
                from += wsize - op;
                if (op < len) {         /* some from window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = _out - dist;  /* rest from output */
                  from_source = output;
                }
              }
              else if (wnext < op) {      /* wrap around window */
                from += wsize + wnext - op;
                op -= wnext;
                if (op < len) {         /* some from end of window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = 0;
                  if (wnext < len) {  /* some from start of window */
                    op = wnext;
                    len -= op;
                    do {
                      output[_out++] = s_window[from++];
                    } while (--op);
                    from = _out - dist;      /* rest from output */
                    from_source = output;
                  }
                }
              }
              else {                      /* contiguous in window */
                from += wnext - op;
                if (op < len) {         /* some from window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = _out - dist;  /* rest from output */
                  from_source = output;
                }
              }
              while (len > 2) {
                output[_out++] = from_source[from++];
                output[_out++] = from_source[from++];
                output[_out++] = from_source[from++];
                len -= 3;
              }
              if (len) {
                output[_out++] = from_source[from++];
                if (len > 1) {
                  output[_out++] = from_source[from++];
                }
              }
            }
            else {
              from = _out - dist;          /* copy direct from output */
              do {                        /* minimum length is three */
                output[_out++] = output[from++];
                output[_out++] = output[from++];
                output[_out++] = output[from++];
                len -= 3;
              } while (len > 2);
              if (len) {
                output[_out++] = output[from++];
                if (len > 1) {
                  output[_out++] = output[from++];
                }
              }
            }
          }
          else if ((op & 64) === 0) {          /* 2nd level distance code */
            here = dcode[(here & 0xffff)/*here.val*/ + (hold & ((1 << op) - 1))];
            continue dodist;
          }
          else {
            strm.msg = 'invalid distance code';
            state.mode = BAD$1;
            break top;
          }

          break; // need to emulate goto via "continue"
        }
      }
      else if ((op & 64) === 0) {              /* 2nd level length code */
        here = lcode[(here & 0xffff)/*here.val*/ + (hold & ((1 << op) - 1))];
        continue dolen;
      }
      else if (op & 32) {                     /* end-of-block */
        //Tracevv((stderr, "inflate:         end of block\n"));
        state.mode = TYPE$1;
        break top;
      }
      else {
        strm.msg = 'invalid literal/length code';
        state.mode = BAD$1;
        break top;
      }

      break; // need to emulate goto via "continue"
    }
  } while (_in < last && _out < end);

  /* return unused bytes (on entry, bits < 8, so in won't go too far back) */
  len = bits >> 3;
  _in -= len;
  bits -= len << 3;
  hold &= (1 << bits) - 1;

  /* update state and return */
  strm.next_in = _in;
  strm.next_out = _out;
  strm.avail_in = (_in < last ? 5 + (last - _in) : 5 - (_in - last));
  strm.avail_out = (_out < end ? 257 + (end - _out) : 257 - (_out - end));
  state.hold = hold;
  state.bits = bits;
  return;
};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

const MAXBITS = 15;
const ENOUGH_LENS$1 = 852;
const ENOUGH_DISTS$1 = 592;
//const ENOUGH = (ENOUGH_LENS+ENOUGH_DISTS);

const CODES$1 = 0;
const LENS$1 = 1;
const DISTS$1 = 2;

const lbase = new Uint16Array([ /* Length codes 257..285 base */
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0, 0
]);

const lext = new Uint8Array([ /* Length codes 257..285 extra */
  16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18,
  19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 199, 75
]);

const dbase = new Uint16Array([ /* Distance codes 0..29 base */
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
  257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
  8193, 12289, 16385, 24577, 0, 0
]);

const dext = new Uint8Array([ /* Distance codes 0..29 extra */
  16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22,
  23, 23, 24, 24, 25, 25, 26, 26, 27, 27,
  28, 28, 29, 29, 64, 64
]);

const inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) =>
{
  const bits = opts.bits;
      //here = opts.here; /* table entry for duplication */

  let len = 0;               /* a code's length in bits */
  let sym = 0;               /* index of code symbols */
  let min = 0, max = 0;          /* minimum and maximum code lengths */
  let root = 0;              /* number of index bits for root table */
  let curr = 0;              /* number of index bits for current table */
  let drop = 0;              /* code bits to drop for sub-table */
  let left = 0;                   /* number of prefix codes available */
  let used = 0;              /* code entries in table used */
  let huff = 0;              /* Huffman code */
  let incr;              /* for incrementing code, index */
  let fill;              /* index for replicating entries */
  let low;               /* low bits for current root entry */
  let mask;              /* mask for low root bits */
  let next;             /* next available space in table */
  let base = null;     /* base value table to use */
//  let shoextra;    /* extra bits table to use */
  let match;                  /* use base and extra for symbol >= match */
  const count = new Uint16Array(MAXBITS + 1); //[MAXBITS+1];    /* number of codes of each length */
  const offs = new Uint16Array(MAXBITS + 1); //[MAXBITS+1];     /* offsets in table for each length */
  let extra = null;

  let here_bits, here_op, here_val;

  /*
   Process a set of code lengths to create a canonical Huffman code.  The
   code lengths are lens[0..codes-1].  Each length corresponds to the
   symbols 0..codes-1.  The Huffman code is generated by first sorting the
   symbols by length from short to long, and retaining the symbol order
   for codes with equal lengths.  Then the code starts with all zero bits
   for the first code of the shortest length, and the codes are integer
   increments for the same length, and zeros are appended as the length
   increases.  For the deflate format, these bits are stored backwards
   from their more natural integer increment ordering, and so when the
   decoding tables are built in the large loop below, the integer codes
   are incremented backwards.

   This routine assumes, but does not check, that all of the entries in
   lens[] are in the range 0..MAXBITS.  The caller must assure this.
   1..MAXBITS is interpreted as that code length.  zero means that that
   symbol does not occur in this code.

   The codes are sorted by computing a count of codes for each length,
   creating from that a table of starting indices for each length in the
   sorted table, and then entering the symbols in order in the sorted
   table.  The sorted table is work[], with that space being provided by
   the caller.

   The length counts are used for other purposes as well, i.e. finding
   the minimum and maximum length codes, determining if there are any
   codes at all, checking for a valid set of lengths, and looking ahead
   at length counts to determine sub-table sizes when building the
   decoding tables.
   */

  /* accumulate lengths for codes (assumes lens[] all in 0..MAXBITS) */
  for (len = 0; len <= MAXBITS; len++) {
    count[len] = 0;
  }
  for (sym = 0; sym < codes; sym++) {
    count[lens[lens_index + sym]]++;
  }

  /* bound code lengths, force root to be within code lengths */
  root = bits;
  for (max = MAXBITS; max >= 1; max--) {
    if (count[max] !== 0) { break; }
  }
  if (root > max) {
    root = max;
  }
  if (max === 0) {                     /* no symbols to code at all */
    //table.op[opts.table_index] = 64;  //here.op = (var char)64;    /* invalid code marker */
    //table.bits[opts.table_index] = 1;   //here.bits = (var char)1;
    //table.val[opts.table_index++] = 0;   //here.val = (var short)0;
    table[table_index++] = (1 << 24) | (64 << 16) | 0;


    //table.op[opts.table_index] = 64;
    //table.bits[opts.table_index] = 1;
    //table.val[opts.table_index++] = 0;
    table[table_index++] = (1 << 24) | (64 << 16) | 0;

    opts.bits = 1;
    return 0;     /* no symbols, but wait for decoding to report error */
  }
  for (min = 1; min < max; min++) {
    if (count[min] !== 0) { break; }
  }
  if (root < min) {
    root = min;
  }

  /* check for an over-subscribed or incomplete set of lengths */
  left = 1;
  for (len = 1; len <= MAXBITS; len++) {
    left <<= 1;
    left -= count[len];
    if (left < 0) {
      return -1;
    }        /* over-subscribed */
  }
  if (left > 0 && (type === CODES$1 || max !== 1)) {
    return -1;                      /* incomplete set */
  }

  /* generate offsets into symbol table for each length for sorting */
  offs[1] = 0;
  for (len = 1; len < MAXBITS; len++) {
    offs[len + 1] = offs[len] + count[len];
  }

  /* sort symbols by length, by symbol order within each length */
  for (sym = 0; sym < codes; sym++) {
    if (lens[lens_index + sym] !== 0) {
      work[offs[lens[lens_index + sym]]++] = sym;
    }
  }

  /*
   Create and fill in decoding tables.  In this loop, the table being
   filled is at next and has curr index bits.  The code being used is huff
   with length len.  That code is converted to an index by dropping drop
   bits off of the bottom.  For codes where len is less than drop + curr,
   those top drop + curr - len bits are incremented through all values to
   fill the table with replicated entries.

   root is the number of index bits for the root table.  When len exceeds
   root, sub-tables are created pointed to by the root entry with an index
   of the low root bits of huff.  This is saved in low to check for when a
   new sub-table should be started.  drop is zero when the root table is
   being filled, and drop is root when sub-tables are being filled.

   When a new sub-table is needed, it is necessary to look ahead in the
   code lengths to determine what size sub-table is needed.  The length
   counts are used for this, and so count[] is decremented as codes are
   entered in the tables.

   used keeps track of how many table entries have been allocated from the
   provided *table space.  It is checked for LENS and DIST tables against
   the constants ENOUGH_LENS and ENOUGH_DISTS to guard against changes in
   the initial root table size constants.  See the comments in inftrees.h
   for more information.

   sym increments through all symbols, and the loop terminates when
   all codes of length max, i.e. all codes, have been processed.  This
   routine permits incomplete codes, so another loop after this one fills
   in the rest of the decoding tables with invalid code markers.
   */

  /* set up for code type */
  // poor man optimization - use if-else instead of switch,
  // to avoid deopts in old v8
  if (type === CODES$1) {
    base = extra = work;    /* dummy value--not used */
    match = 20;

  } else if (type === LENS$1) {
    base = lbase;
    extra = lext;
    match = 257;

  } else {                    /* DISTS */
    base = dbase;
    extra = dext;
    match = 0;
  }

  /* initialize opts for loop */
  huff = 0;                   /* starting code */
  sym = 0;                    /* starting code symbol */
  len = min;                  /* starting code length */
  next = table_index;              /* current table to fill in */
  curr = root;                /* current table index bits */
  drop = 0;                   /* current bits to drop from code for index */
  low = -1;                   /* trigger new sub-table when len > root */
  used = 1 << root;          /* use root table entries */
  mask = used - 1;            /* mask for comparing low */

  /* check available table space */
  if ((type === LENS$1 && used > ENOUGH_LENS$1) ||
    (type === DISTS$1 && used > ENOUGH_DISTS$1)) {
    return 1;
  }

  /* process all codes and make table entries */
  for (;;) {
    /* create table entry */
    here_bits = len - drop;
    if (work[sym] + 1 < match) {
      here_op = 0;
      here_val = work[sym];
    }
    else if (work[sym] >= match) {
      here_op = extra[work[sym] - match];
      here_val = base[work[sym] - match];
    }
    else {
      here_op = 32 + 64;         /* end of block */
      here_val = 0;
    }

    /* replicate for those indices with low len bits equal to huff */
    incr = 1 << (len - drop);
    fill = 1 << curr;
    min = fill;                 /* save offset to next table */
    do {
      fill -= incr;
      table[next + (huff >> drop) + fill] = (here_bits << 24) | (here_op << 16) | here_val |0;
    } while (fill !== 0);

    /* backwards increment the len-bit code huff */
    incr = 1 << (len - 1);
    while (huff & incr) {
      incr >>= 1;
    }
    if (incr !== 0) {
      huff &= incr - 1;
      huff += incr;
    } else {
      huff = 0;
    }

    /* go to next symbol, update count, len */
    sym++;
    if (--count[len] === 0) {
      if (len === max) { break; }
      len = lens[lens_index + work[sym]];
    }

    /* create new sub-table if needed */
    if (len > root && (huff & mask) !== low) {
      /* if first time, transition to sub-tables */
      if (drop === 0) {
        drop = root;
      }

      /* increment past last table */
      next += min;            /* here min is 1 << curr */

      /* determine length of next table */
      curr = len - drop;
      left = 1 << curr;
      while (curr + drop < max) {
        left -= count[curr + drop];
        if (left <= 0) { break; }
        curr++;
        left <<= 1;
      }

      /* check for enough space */
      used += 1 << curr;
      if ((type === LENS$1 && used > ENOUGH_LENS$1) ||
        (type === DISTS$1 && used > ENOUGH_DISTS$1)) {
        return 1;
      }

      /* point entry in root table to sub-table */
      low = huff & mask;
      /*table.op[low] = curr;
      table.bits[low] = root;
      table.val[low] = next - opts.table_index;*/
      table[low] = (root << 24) | (curr << 16) | (next - table_index) |0;
    }
  }

  /* fill in remaining table entry if code is incomplete (guaranteed to have
   at most one remaining entry, since if the code is incomplete, the
   maximum code length that was allowed to get this far is one bit) */
  if (huff !== 0) {
    //table.op[next + huff] = 64;            /* invalid code marker */
    //table.bits[next + huff] = len - drop;
    //table.val[next + huff] = 0;
    table[next + huff] = ((len - drop) << 24) | (64 << 16) |0;
  }

  /* set return parameters */
  //opts.table_index += used;
  opts.bits = root;
  return 0;
};


var inftrees = inflate_table;

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.






const CODES = 0;
const LENS = 1;
const DISTS = 2;

/* Public constants ==========================================================*/
/* ===========================================================================*/

const {
  Z_FINISH: Z_FINISH$1, Z_BLOCK, Z_TREES,
  Z_OK: Z_OK$1, Z_STREAM_END: Z_STREAM_END$1, Z_NEED_DICT: Z_NEED_DICT$1, Z_STREAM_ERROR: Z_STREAM_ERROR$1, Z_DATA_ERROR: Z_DATA_ERROR$1, Z_MEM_ERROR: Z_MEM_ERROR$1, Z_BUF_ERROR: Z_BUF_ERROR$1,
  Z_DEFLATED
} = constants$2;


/* STATES ====================================================================*/
/* ===========================================================================*/


const    HEAD = 16180;       /* i: waiting for magic header */
const    FLAGS = 16181;      /* i: waiting for method and flags (gzip) */
const    TIME = 16182;       /* i: waiting for modification time (gzip) */
const    OS = 16183;         /* i: waiting for extra flags and operating system (gzip) */
const    EXLEN = 16184;      /* i: waiting for extra length (gzip) */
const    EXTRA = 16185;      /* i: waiting for extra bytes (gzip) */
const    NAME = 16186;       /* i: waiting for end of file name (gzip) */
const    COMMENT = 16187;    /* i: waiting for end of comment (gzip) */
const    HCRC = 16188;       /* i: waiting for header crc (gzip) */
const    DICTID = 16189;    /* i: waiting for dictionary check value */
const    DICT = 16190;      /* waiting for inflateSetDictionary() call */
const        TYPE = 16191;      /* i: waiting for type bits, including last-flag bit */
const        TYPEDO = 16192;    /* i: same, but skip check to exit inflate on new block */
const        STORED = 16193;    /* i: waiting for stored size (length and complement) */
const        COPY_ = 16194;     /* i/o: same as COPY below, but only first time in */
const        COPY = 16195;      /* i/o: waiting for input or output to copy stored block */
const        TABLE = 16196;     /* i: waiting for dynamic block table lengths */
const        LENLENS = 16197;   /* i: waiting for code length code lengths */
const        CODELENS = 16198;  /* i: waiting for length/lit and distance code lengths */
const            LEN_ = 16199;      /* i: same as LEN below, but only first time in */
const            LEN = 16200;       /* i: waiting for length/lit/eob code */
const            LENEXT = 16201;    /* i: waiting for length extra bits */
const            DIST = 16202;      /* i: waiting for distance code */
const            DISTEXT = 16203;   /* i: waiting for distance extra bits */
const            MATCH = 16204;     /* o: waiting for output space to copy string */
const            LIT = 16205;       /* o: waiting for output space to write literal */
const    CHECK = 16206;     /* i: waiting for 32-bit check value */
const    LENGTH = 16207;    /* i: waiting for 32-bit length (gzip) */
const    DONE = 16208;      /* finished check, done -- remain here until reset */
const    BAD = 16209;       /* got a data error -- remain here until reset */
const    MEM = 16210;       /* got an inflate() memory error -- remain here until reset */
const    SYNC = 16211;      /* looking for synchronization bytes to restart inflate() */

/* ===========================================================================*/



const ENOUGH_LENS = 852;
const ENOUGH_DISTS = 592;
//const ENOUGH =  (ENOUGH_LENS+ENOUGH_DISTS);

const MAX_WBITS = 15;
/* 32K LZ77 window */
const DEF_WBITS = MAX_WBITS;


const zswap32 = (q) => {

  return  (((q >>> 24) & 0xff) +
          ((q >>> 8) & 0xff00) +
          ((q & 0xff00) << 8) +
          ((q & 0xff) << 24));
};


function InflateState() {
  this.strm = null;           /* pointer back to this zlib stream */
  this.mode = 0;              /* current inflate mode */
  this.last = false;          /* true if processing last block */
  this.wrap = 0;              /* bit 0 true for zlib, bit 1 true for gzip,
                                 bit 2 true to validate check value */
  this.havedict = false;      /* true if dictionary provided */
  this.flags = 0;             /* gzip header method and flags (0 if zlib), or
                                 -1 if raw or no header yet */
  this.dmax = 0;              /* zlib header max distance (INFLATE_STRICT) */
  this.check = 0;             /* protected copy of check value */
  this.total = 0;             /* protected copy of output count */
  // TODO: may be {}
  this.head = null;           /* where to save gzip header information */

  /* sliding window */
  this.wbits = 0;             /* log base 2 of requested window size */
  this.wsize = 0;             /* window size or zero if not using window */
  this.whave = 0;             /* valid bytes in the window */
  this.wnext = 0;             /* window write index */
  this.window = null;         /* allocated sliding window, if needed */

  /* bit accumulator */
  this.hold = 0;              /* input bit accumulator */
  this.bits = 0;              /* number of bits in "in" */

  /* for string and stored block copying */
  this.length = 0;            /* literal or length of data to copy */
  this.offset = 0;            /* distance back to copy string from */

  /* for table and code decoding */
  this.extra = 0;             /* extra bits needed */

  /* fixed and dynamic code tables */
  this.lencode = null;          /* starting table for length/literal codes */
  this.distcode = null;         /* starting table for distance codes */
  this.lenbits = 0;           /* index bits for lencode */
  this.distbits = 0;          /* index bits for distcode */

  /* dynamic table building */
  this.ncode = 0;             /* number of code length code lengths */
  this.nlen = 0;              /* number of length code lengths */
  this.ndist = 0;             /* number of distance code lengths */
  this.have = 0;              /* number of code lengths in lens[] */
  this.next = null;              /* next available space in codes[] */

  this.lens = new Uint16Array(320); /* temporary storage for code lengths */
  this.work = new Uint16Array(288); /* work area for code table building */

  /*
   because we don't have pointers in js, we use lencode and distcode directly
   as buffers so we don't need codes
  */
  //this.codes = new Int32Array(ENOUGH);       /* space for code tables */
  this.lendyn = null;              /* dynamic table for length/literal codes (JS specific) */
  this.distdyn = null;             /* dynamic table for distance codes (JS specific) */
  this.sane = 0;                   /* if false, allow invalid distance too far */
  this.back = 0;                   /* bits back of last unprocessed length/lit */
  this.was = 0;                    /* initial length of match */
}


const inflateStateCheck = (strm) => {

  if (!strm) {
    return 1;
  }
  const state = strm.state;
  if (!state || state.strm !== strm ||
    state.mode < HEAD || state.mode > SYNC) {
    return 1;
  }
  return 0;
};


const inflateResetKeep = (strm) => {

  if (inflateStateCheck(strm)) { return Z_STREAM_ERROR$1; }
  const state = strm.state;
  strm.total_in = strm.total_out = state.total = 0;
  strm.msg = ''; /*Z_NULL*/
  if (state.wrap) {       /* to support ill-conceived Java test suite */
    strm.adler = state.wrap & 1;
  }
  state.mode = HEAD;
  state.last = 0;
  state.havedict = 0;
  state.flags = -1;
  state.dmax = 32768;
  state.head = null/*Z_NULL*/;
  state.hold = 0;
  state.bits = 0;
  //state.lencode = state.distcode = state.next = state.codes;
  state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS);
  state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS);

  state.sane = 1;
  state.back = -1;
  //Tracev((stderr, "inflate: reset\n"));
  return Z_OK$1;
};


const inflateReset = (strm) => {

  if (inflateStateCheck(strm)) { return Z_STREAM_ERROR$1; }
  const state = strm.state;
  state.wsize = 0;
  state.whave = 0;
  state.wnext = 0;
  return inflateResetKeep(strm);

};


const inflateReset2 = (strm, windowBits) => {
  let wrap;

  /* get the state */
  if (inflateStateCheck(strm)) { return Z_STREAM_ERROR$1; }
  const state = strm.state;

  /* extract wrap request from windowBits parameter */
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  }
  else {
    wrap = (windowBits >> 4) + 5;
    if (windowBits < 48) {
      windowBits &= 15;
    }
  }

  /* set number of window bits, free window if different */
  if (windowBits && (windowBits < 8 || windowBits > 15)) {
    return Z_STREAM_ERROR$1;
  }
  if (state.window !== null && state.wbits !== windowBits) {
    state.window = null;
  }

  /* update state and reset the rest of it */
  state.wrap = wrap;
  state.wbits = windowBits;
  return inflateReset(strm);
};


const inflateInit2 = (strm, windowBits) => {

  if (!strm) { return Z_STREAM_ERROR$1; }
  //strm.msg = Z_NULL;                 /* in case we return an error */

  const state = new InflateState();

  //if (state === Z_NULL) return Z_MEM_ERROR;
  //Tracev((stderr, "inflate: allocated\n"));
  strm.state = state;
  state.strm = strm;
  state.window = null/*Z_NULL*/;
  state.mode = HEAD;     /* to pass state test in inflateReset2() */
  const ret = inflateReset2(strm, windowBits);
  if (ret !== Z_OK$1) {
    strm.state = null/*Z_NULL*/;
  }
  return ret;
};


const inflateInit = (strm) => {

  return inflateInit2(strm, DEF_WBITS);
};


/*
 Return state with length and distance decoding tables and index sizes set to
 fixed code decoding.  Normally this returns fixed tables from inffixed.h.
 If BUILDFIXED is defined, then instead this routine builds the tables the
 first time it's called, and returns those tables the first time and
 thereafter.  This reduces the size of the code by about 2K bytes, in
 exchange for a little execution time.  However, BUILDFIXED should not be
 used for threaded applications, since the rewriting of the tables and virgin
 may not be thread-safe.
 */
let virgin = true;

let lenfix, distfix; // We have no pointers in JS, so keep tables separate


const fixedtables = (state) => {

  /* build fixed huffman tables if first call (may not be thread safe) */
  if (virgin) {
    lenfix = new Int32Array(512);
    distfix = new Int32Array(32);

    /* literal/length table */
    let sym = 0;
    while (sym < 144) { state.lens[sym++] = 8; }
    while (sym < 256) { state.lens[sym++] = 9; }
    while (sym < 280) { state.lens[sym++] = 7; }
    while (sym < 288) { state.lens[sym++] = 8; }

    inftrees(LENS,  state.lens, 0, 288, lenfix,   0, state.work, { bits: 9 });

    /* distance table */
    sym = 0;
    while (sym < 32) { state.lens[sym++] = 5; }

    inftrees(DISTS, state.lens, 0, 32,   distfix, 0, state.work, { bits: 5 });

    /* do this just once */
    virgin = false;
  }

  state.lencode = lenfix;
  state.lenbits = 9;
  state.distcode = distfix;
  state.distbits = 5;
};


/*
 Update the window with the last wsize (normally 32K) bytes written before
 returning.  If window does not exist yet, create it.  This is only called
 when a window is already in use, or when output has been written during this
 inflate call, but the end of the deflate stream has not been reached yet.
 It is also called to create a window for dictionary data when a dictionary
 is loaded.

 Providing output buffers larger than 32K to inflate() should provide a speed
 advantage, since only the last 32K of output is copied to the sliding window
 upon return from inflate(), and since all distances after the first 32K of
 output will fall in the output data, making match copies simpler and faster.
 The advantage may be dependent on the size of the processor's data caches.
 */
const updatewindow = (strm, src, end, copy) => {

  let dist;
  const state = strm.state;

  /* if it hasn't been done already, allocate space for the window */
  if (state.window === null) {
    state.window = new Uint8Array(1 << state.wbits);
  }

  /* if window not in use yet, initialize */
  if (state.wsize === 0) {
    state.wsize = 1 << state.wbits;
    state.wnext = 0;
    state.whave = 0;
  }

  /* copy state->wsize or less output bytes into the circular window */
  if (copy >= state.wsize) {
    state.window.set(src.subarray(end - state.wsize, end), 0);
    state.wnext = 0;
    state.whave = state.wsize;
  }
  else {
    dist = state.wsize - state.wnext;
    if (dist > copy) {
      dist = copy;
    }
    //zmemcpy(state->window + state->wnext, end - copy, dist);
    state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext);
    copy -= dist;
    if (copy) {
      //zmemcpy(state->window, end - copy, copy);
      state.window.set(src.subarray(end - copy, end), 0);
      state.wnext = copy;
      state.whave = state.wsize;
    }
    else {
      state.wnext += dist;
      if (state.wnext === state.wsize) { state.wnext = 0; }
      if (state.whave < state.wsize) { state.whave += dist; }
    }
  }
  return 0;
};


const inflate$2 = (strm, flush) => {

  let state;
  let input, output;          // input/output buffers
  let next;                   /* next input INDEX */
  let put;                    /* next output INDEX */
  let have, left;             /* available input and output */
  let hold;                   /* bit buffer */
  let bits;                   /* bits in bit buffer */
  let _in, _out;              /* save starting available input and output */
  let copy;                   /* number of stored or match bytes to copy */
  let from;                   /* where to copy match bytes from */
  let from_source;
  let here = 0;               /* current decoding table entry */
  let here_bits, here_op, here_val; // paked "here" denormalized (JS specific)
  //let last;                   /* parent table entry */
  let last_bits, last_op, last_val; // paked "last" denormalized (JS specific)
  let len;                    /* length to copy for repeats, bits to drop */
  let ret;                    /* return code */
  const hbuf = new Uint8Array(4);    /* buffer for gzip header crc calculation */
  let opts;

  let n; // temporary variable for NEED_BITS

  const order = /* permutation of code lengths */
    new Uint8Array([ 16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15 ]);


  if (inflateStateCheck(strm) || !strm.output ||
      (!strm.input && strm.avail_in !== 0)) {
    return Z_STREAM_ERROR$1;
  }

  state = strm.state;
  if (state.mode === TYPE) { state.mode = TYPEDO; }    /* skip check */


  //--- LOAD() ---
  put = strm.next_out;
  output = strm.output;
  left = strm.avail_out;
  next = strm.next_in;
  input = strm.input;
  have = strm.avail_in;
  hold = state.hold;
  bits = state.bits;
  //---

  _in = have;
  _out = left;
  ret = Z_OK$1;

  inf_leave: // goto emulation
  for (;;) {
    switch (state.mode) {
      case HEAD:
        if (state.wrap === 0) {
          state.mode = TYPEDO;
          break;
        }
        //=== NEEDBITS(16);
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if ((state.wrap & 2) && hold === 0x8b1f) {  /* gzip header */
          if (state.wbits === 0) {
            state.wbits = 15;
          }
          state.check = 0/*crc32(0L, Z_NULL, 0)*/;
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32_1(state.check, hbuf, 2, 0);
          //===//

          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          state.mode = FLAGS;
          break;
        }
        if (state.head) {
          state.head.done = false;
        }
        if (!(state.wrap & 1) ||   /* check if zlib header allowed */
          (((hold & 0xff)/*BITS(8)*/ << 8) + (hold >> 8)) % 31) {
          strm.msg = 'incorrect header check';
          state.mode = BAD;
          break;
        }
        if ((hold & 0x0f)/*BITS(4)*/ !== Z_DEFLATED) {
          strm.msg = 'unknown compression method';
          state.mode = BAD;
          break;
        }
        //--- DROPBITS(4) ---//
        hold >>>= 4;
        bits -= 4;
        //---//
        len = (hold & 0x0f)/*BITS(4)*/ + 8;
        if (state.wbits === 0) {
          state.wbits = len;
        }
        if (len > 15 || len > state.wbits) {
          strm.msg = 'invalid window size';
          state.mode = BAD;
          break;
        }

        // !!! pako patch. Force use `options.windowBits` if passed.
        // Required to always use max window size by default.
        state.dmax = 1 << state.wbits;
        //state.dmax = 1 << len;

        state.flags = 0;               /* indicate zlib header */
        //Tracev((stderr, "inflate:   zlib header ok\n"));
        strm.adler = state.check = 1/*adler32(0L, Z_NULL, 0)*/;
        state.mode = hold & 0x200 ? DICTID : TYPE;
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        break;
      case FLAGS:
        //=== NEEDBITS(16); */
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.flags = hold;
        if ((state.flags & 0xff) !== Z_DEFLATED) {
          strm.msg = 'unknown compression method';
          state.mode = BAD;
          break;
        }
        if (state.flags & 0xe000) {
          strm.msg = 'unknown header flags set';
          state.mode = BAD;
          break;
        }
        if (state.head) {
          state.head.text = ((hold >> 8) & 1);
        }
        if ((state.flags & 0x0200) && (state.wrap & 4)) {
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32_1(state.check, hbuf, 2, 0);
          //===//
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = TIME;
        /* falls through */
      case TIME:
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if (state.head) {
          state.head.time = hold;
        }
        if ((state.flags & 0x0200) && (state.wrap & 4)) {
          //=== CRC4(state.check, hold)
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          hbuf[2] = (hold >>> 16) & 0xff;
          hbuf[3] = (hold >>> 24) & 0xff;
          state.check = crc32_1(state.check, hbuf, 4, 0);
          //===
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = OS;
        /* falls through */
      case OS:
        //=== NEEDBITS(16); */
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if (state.head) {
          state.head.xflags = (hold & 0xff);
          state.head.os = (hold >> 8);
        }
        if ((state.flags & 0x0200) && (state.wrap & 4)) {
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32_1(state.check, hbuf, 2, 0);
          //===//
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = EXLEN;
        /* falls through */
      case EXLEN:
        if (state.flags & 0x0400) {
          //=== NEEDBITS(16); */
          while (bits < 16) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.length = hold;
          if (state.head) {
            state.head.extra_len = hold;
          }
          if ((state.flags & 0x0200) && (state.wrap & 4)) {
            //=== CRC2(state.check, hold);
            hbuf[0] = hold & 0xff;
            hbuf[1] = (hold >>> 8) & 0xff;
            state.check = crc32_1(state.check, hbuf, 2, 0);
            //===//
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
        }
        else if (state.head) {
          state.head.extra = null/*Z_NULL*/;
        }
        state.mode = EXTRA;
        /* falls through */
      case EXTRA:
        if (state.flags & 0x0400) {
          copy = state.length;
          if (copy > have) { copy = have; }
          if (copy) {
            if (state.head) {
              len = state.head.extra_len - state.length;
              if (!state.head.extra) {
                // Use untyped array for more convenient processing later
                state.head.extra = new Uint8Array(state.head.extra_len);
              }
              state.head.extra.set(
                input.subarray(
                  next,
                  // extra field is limited to 65536 bytes
                  // - no need for additional size check
                  next + copy
                ),
                /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                len
              );
              //zmemcpy(state.head.extra + len, next,
              //        len + copy > state.head.extra_max ?
              //        state.head.extra_max - len : copy);
            }
            if ((state.flags & 0x0200) && (state.wrap & 4)) {
              state.check = crc32_1(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            state.length -= copy;
          }
          if (state.length) { break inf_leave; }
        }
        state.length = 0;
        state.mode = NAME;
        /* falls through */
      case NAME:
        if (state.flags & 0x0800) {
          if (have === 0) { break inf_leave; }
          copy = 0;
          do {
            // TODO: 2 or 1 bytes?
            len = input[next + copy++];
            /* use constant limit because in js we should not preallocate memory */
            if (state.head && len &&
                (state.length < 65536 /*state.head.name_max*/)) {
              state.head.name += String.fromCharCode(len);
            }
          } while (len && copy < have);

          if ((state.flags & 0x0200) && (state.wrap & 4)) {
            state.check = crc32_1(state.check, input, copy, next);
          }
          have -= copy;
          next += copy;
          if (len) { break inf_leave; }
        }
        else if (state.head) {
          state.head.name = null;
        }
        state.length = 0;
        state.mode = COMMENT;
        /* falls through */
      case COMMENT:
        if (state.flags & 0x1000) {
          if (have === 0) { break inf_leave; }
          copy = 0;
          do {
            len = input[next + copy++];
            /* use constant limit because in js we should not preallocate memory */
            if (state.head && len &&
                (state.length < 65536 /*state.head.comm_max*/)) {
              state.head.comment += String.fromCharCode(len);
            }
          } while (len && copy < have);
          if ((state.flags & 0x0200) && (state.wrap & 4)) {
            state.check = crc32_1(state.check, input, copy, next);
          }
          have -= copy;
          next += copy;
          if (len) { break inf_leave; }
        }
        else if (state.head) {
          state.head.comment = null;
        }
        state.mode = HCRC;
        /* falls through */
      case HCRC:
        if (state.flags & 0x0200) {
          //=== NEEDBITS(16); */
          while (bits < 16) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          if ((state.wrap & 4) && hold !== (state.check & 0xffff)) {
            strm.msg = 'header crc mismatch';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
        }
        if (state.head) {
          state.head.hcrc = ((state.flags >> 9) & 1);
          state.head.done = true;
        }
        strm.adler = state.check = 0;
        state.mode = TYPE;
        break;
      case DICTID:
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        strm.adler = state.check = zswap32(hold);
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = DICT;
        /* falls through */
      case DICT:
        if (state.havedict === 0) {
          //--- RESTORE() ---
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          //---
          return Z_NEED_DICT$1;
        }
        strm.adler = state.check = 1/*adler32(0L, Z_NULL, 0)*/;
        state.mode = TYPE;
        /* falls through */
      case TYPE:
        if (flush === Z_BLOCK || flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case TYPEDO:
        if (state.last) {
          //--- BYTEBITS() ---//
          hold >>>= bits & 7;
          bits -= bits & 7;
          //---//
          state.mode = CHECK;
          break;
        }
        //=== NEEDBITS(3); */
        while (bits < 3) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.last = (hold & 0x01)/*BITS(1)*/;
        //--- DROPBITS(1) ---//
        hold >>>= 1;
        bits -= 1;
        //---//

        switch ((hold & 0x03)/*BITS(2)*/) {
          case 0:                             /* stored block */
            //Tracev((stderr, "inflate:     stored block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = STORED;
            break;
          case 1:                             /* fixed block */
            fixedtables(state);
            //Tracev((stderr, "inflate:     fixed codes block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = LEN_;             /* decode codes */
            if (flush === Z_TREES) {
              //--- DROPBITS(2) ---//
              hold >>>= 2;
              bits -= 2;
              //---//
              break inf_leave;
            }
            break;
          case 2:                             /* dynamic block */
            //Tracev((stderr, "inflate:     dynamic codes block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = TABLE;
            break;
          case 3:
            strm.msg = 'invalid block type';
            state.mode = BAD;
        }
        //--- DROPBITS(2) ---//
        hold >>>= 2;
        bits -= 2;
        //---//
        break;
      case STORED:
        //--- BYTEBITS() ---// /* go to byte boundary */
        hold >>>= bits & 7;
        bits -= bits & 7;
        //---//
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if ((hold & 0xffff) !== ((hold >>> 16) ^ 0xffff)) {
          strm.msg = 'invalid stored block lengths';
          state.mode = BAD;
          break;
        }
        state.length = hold & 0xffff;
        //Tracev((stderr, "inflate:       stored length %u\n",
        //        state.length));
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = COPY_;
        if (flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case COPY_:
        state.mode = COPY;
        /* falls through */
      case COPY:
        copy = state.length;
        if (copy) {
          if (copy > have) { copy = have; }
          if (copy > left) { copy = left; }
          if (copy === 0) { break inf_leave; }
          //--- zmemcpy(put, next, copy); ---
          output.set(input.subarray(next, next + copy), put);
          //---//
          have -= copy;
          next += copy;
          left -= copy;
          put += copy;
          state.length -= copy;
          break;
        }
        //Tracev((stderr, "inflate:       stored end\n"));
        state.mode = TYPE;
        break;
      case TABLE:
        //=== NEEDBITS(14); */
        while (bits < 14) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.nlen = (hold & 0x1f)/*BITS(5)*/ + 257;
        //--- DROPBITS(5) ---//
        hold >>>= 5;
        bits -= 5;
        //---//
        state.ndist = (hold & 0x1f)/*BITS(5)*/ + 1;
        //--- DROPBITS(5) ---//
        hold >>>= 5;
        bits -= 5;
        //---//
        state.ncode = (hold & 0x0f)/*BITS(4)*/ + 4;
        //--- DROPBITS(4) ---//
        hold >>>= 4;
        bits -= 4;
        //---//
//#ifndef PKZIP_BUG_WORKAROUND
        if (state.nlen > 286 || state.ndist > 30) {
          strm.msg = 'too many length or distance symbols';
          state.mode = BAD;
          break;
        }
//#endif
        //Tracev((stderr, "inflate:       table sizes ok\n"));
        state.have = 0;
        state.mode = LENLENS;
        /* falls through */
      case LENLENS:
        while (state.have < state.ncode) {
          //=== NEEDBITS(3);
          while (bits < 3) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.lens[order[state.have++]] = (hold & 0x07);//BITS(3);
          //--- DROPBITS(3) ---//
          hold >>>= 3;
          bits -= 3;
          //---//
        }
        while (state.have < 19) {
          state.lens[order[state.have++]] = 0;
        }
        // We have separate tables & no pointers. 2 commented lines below not needed.
        //state.next = state.codes;
        //state.lencode = state.next;
        // Switch to use dynamic table
        state.lencode = state.lendyn;
        state.lenbits = 7;

        opts = { bits: state.lenbits };
        ret = inftrees(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;

        if (ret) {
          strm.msg = 'invalid code lengths set';
          state.mode = BAD;
          break;
        }
        //Tracev((stderr, "inflate:       code lengths ok\n"));
        state.have = 0;
        state.mode = CODELENS;
        /* falls through */
      case CODELENS:
        while (state.have < state.nlen + state.ndist) {
          for (;;) {
            here = state.lencode[hold & ((1 << state.lenbits) - 1)];/*BITS(state.lenbits)*/
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          if (here_val < 16) {
            //--- DROPBITS(here.bits) ---//
            hold >>>= here_bits;
            bits -= here_bits;
            //---//
            state.lens[state.have++] = here_val;
          }
          else {
            if (here_val === 16) {
              //=== NEEDBITS(here.bits + 2);
              n = here_bits + 2;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              if (state.have === 0) {
                strm.msg = 'invalid bit length repeat';
                state.mode = BAD;
                break;
              }
              len = state.lens[state.have - 1];
              copy = 3 + (hold & 0x03);//BITS(2);
              //--- DROPBITS(2) ---//
              hold >>>= 2;
              bits -= 2;
              //---//
            }
            else if (here_val === 17) {
              //=== NEEDBITS(here.bits + 3);
              n = here_bits + 3;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              len = 0;
              copy = 3 + (hold & 0x07);//BITS(3);
              //--- DROPBITS(3) ---//
              hold >>>= 3;
              bits -= 3;
              //---//
            }
            else {
              //=== NEEDBITS(here.bits + 7);
              n = here_bits + 7;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              len = 0;
              copy = 11 + (hold & 0x7f);//BITS(7);
              //--- DROPBITS(7) ---//
              hold >>>= 7;
              bits -= 7;
              //---//
            }
            if (state.have + copy > state.nlen + state.ndist) {
              strm.msg = 'invalid bit length repeat';
              state.mode = BAD;
              break;
            }
            while (copy--) {
              state.lens[state.have++] = len;
            }
          }
        }

        /* handle error breaks in while */
        if (state.mode === BAD) { break; }

        /* check for end-of-block code (better have one) */
        if (state.lens[256] === 0) {
          strm.msg = 'invalid code -- missing end-of-block';
          state.mode = BAD;
          break;
        }

        /* build code tables -- note: do not change the lenbits or distbits
           values here (9 and 6) without reading the comments in inftrees.h
           concerning the ENOUGH constants, which depend on those values */
        state.lenbits = 9;

        opts = { bits: state.lenbits };
        ret = inftrees(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
        // We have separate tables & no pointers. 2 commented lines below not needed.
        // state.next_index = opts.table_index;
        state.lenbits = opts.bits;
        // state.lencode = state.next;

        if (ret) {
          strm.msg = 'invalid literal/lengths set';
          state.mode = BAD;
          break;
        }

        state.distbits = 6;
        //state.distcode.copy(state.codes);
        // Switch to use dynamic table
        state.distcode = state.distdyn;
        opts = { bits: state.distbits };
        ret = inftrees(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
        // We have separate tables & no pointers. 2 commented lines below not needed.
        // state.next_index = opts.table_index;
        state.distbits = opts.bits;
        // state.distcode = state.next;

        if (ret) {
          strm.msg = 'invalid distances set';
          state.mode = BAD;
          break;
        }
        //Tracev((stderr, 'inflate:       codes ok\n'));
        state.mode = LEN_;
        if (flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case LEN_:
        state.mode = LEN;
        /* falls through */
      case LEN:
        if (have >= 6 && left >= 258) {
          //--- RESTORE() ---
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          //---
          inffast(strm, _out);
          //--- LOAD() ---
          put = strm.next_out;
          output = strm.output;
          left = strm.avail_out;
          next = strm.next_in;
          input = strm.input;
          have = strm.avail_in;
          hold = state.hold;
          bits = state.bits;
          //---

          if (state.mode === TYPE) {
            state.back = -1;
          }
          break;
        }
        state.back = 0;
        for (;;) {
          here = state.lencode[hold & ((1 << state.lenbits) - 1)];  /*BITS(state.lenbits)*/
          here_bits = here >>> 24;
          here_op = (here >>> 16) & 0xff;
          here_val = here & 0xffff;

          if (here_bits <= bits) { break; }
          //--- PULLBYTE() ---//
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
          //---//
        }
        if (here_op && (here_op & 0xf0) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (;;) {
            here = state.lencode[last_val +
                    ((hold & ((1 << (last_bits + last_op)) - 1))/*BITS(last.bits + last.op)*/ >> last_bits)];
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((last_bits + here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          //--- DROPBITS(last.bits) ---//
          hold >>>= last_bits;
          bits -= last_bits;
          //---//
          state.back += last_bits;
        }
        //--- DROPBITS(here.bits) ---//
        hold >>>= here_bits;
        bits -= here_bits;
        //---//
        state.back += here_bits;
        state.length = here_val;
        if (here_op === 0) {
          //Tracevv((stderr, here.val >= 0x20 && here.val < 0x7f ?
          //        "inflate:         literal '%c'\n" :
          //        "inflate:         literal 0x%02x\n", here.val));
          state.mode = LIT;
          break;
        }
        if (here_op & 32) {
          //Tracevv((stderr, "inflate:         end of block\n"));
          state.back = -1;
          state.mode = TYPE;
          break;
        }
        if (here_op & 64) {
          strm.msg = 'invalid literal/length code';
          state.mode = BAD;
          break;
        }
        state.extra = here_op & 15;
        state.mode = LENEXT;
        /* falls through */
      case LENEXT:
        if (state.extra) {
          //=== NEEDBITS(state.extra);
          n = state.extra;
          while (bits < n) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.length += hold & ((1 << state.extra) - 1)/*BITS(state.extra)*/;
          //--- DROPBITS(state.extra) ---//
          hold >>>= state.extra;
          bits -= state.extra;
          //---//
          state.back += state.extra;
        }
        //Tracevv((stderr, "inflate:         length %u\n", state.length));
        state.was = state.length;
        state.mode = DIST;
        /* falls through */
      case DIST:
        for (;;) {
          here = state.distcode[hold & ((1 << state.distbits) - 1)];/*BITS(state.distbits)*/
          here_bits = here >>> 24;
          here_op = (here >>> 16) & 0xff;
          here_val = here & 0xffff;

          if ((here_bits) <= bits) { break; }
          //--- PULLBYTE() ---//
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
          //---//
        }
        if ((here_op & 0xf0) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (;;) {
            here = state.distcode[last_val +
                    ((hold & ((1 << (last_bits + last_op)) - 1))/*BITS(last.bits + last.op)*/ >> last_bits)];
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((last_bits + here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          //--- DROPBITS(last.bits) ---//
          hold >>>= last_bits;
          bits -= last_bits;
          //---//
          state.back += last_bits;
        }
        //--- DROPBITS(here.bits) ---//
        hold >>>= here_bits;
        bits -= here_bits;
        //---//
        state.back += here_bits;
        if (here_op & 64) {
          strm.msg = 'invalid distance code';
          state.mode = BAD;
          break;
        }
        state.offset = here_val;
        state.extra = (here_op) & 15;
        state.mode = DISTEXT;
        /* falls through */
      case DISTEXT:
        if (state.extra) {
          //=== NEEDBITS(state.extra);
          n = state.extra;
          while (bits < n) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.offset += hold & ((1 << state.extra) - 1)/*BITS(state.extra)*/;
          //--- DROPBITS(state.extra) ---//
          hold >>>= state.extra;
          bits -= state.extra;
          //---//
          state.back += state.extra;
        }
//#ifdef INFLATE_STRICT
        if (state.offset > state.dmax) {
          strm.msg = 'invalid distance too far back';
          state.mode = BAD;
          break;
        }
//#endif
        //Tracevv((stderr, "inflate:         distance %u\n", state.offset));
        state.mode = MATCH;
        /* falls through */
      case MATCH:
        if (left === 0) { break inf_leave; }
        copy = _out - left;
        if (state.offset > copy) {         /* copy from window */
          copy = state.offset - copy;
          if (copy > state.whave) {
            if (state.sane) {
              strm.msg = 'invalid distance too far back';
              state.mode = BAD;
              break;
            }
// (!) This block is disabled in zlib defaults,
// don't enable it for binary compatibility
//#ifdef INFLATE_ALLOW_INVALID_DISTANCE_TOOFAR_ARRR
//          Trace((stderr, "inflate.c too far\n"));
//          copy -= state.whave;
//          if (copy > state.length) { copy = state.length; }
//          if (copy > left) { copy = left; }
//          left -= copy;
//          state.length -= copy;
//          do {
//            output[put++] = 0;
//          } while (--copy);
//          if (state.length === 0) { state.mode = LEN; }
//          break;
//#endif
          }
          if (copy > state.wnext) {
            copy -= state.wnext;
            from = state.wsize - copy;
          }
          else {
            from = state.wnext - copy;
          }
          if (copy > state.length) { copy = state.length; }
          from_source = state.window;
        }
        else {                              /* copy from output */
          from_source = output;
          from = put - state.offset;
          copy = state.length;
        }
        if (copy > left) { copy = left; }
        left -= copy;
        state.length -= copy;
        do {
          output[put++] = from_source[from++];
        } while (--copy);
        if (state.length === 0) { state.mode = LEN; }
        break;
      case LIT:
        if (left === 0) { break inf_leave; }
        output[put++] = state.length;
        left--;
        state.mode = LEN;
        break;
      case CHECK:
        if (state.wrap) {
          //=== NEEDBITS(32);
          while (bits < 32) {
            if (have === 0) { break inf_leave; }
            have--;
            // Use '|' instead of '+' to make sure that result is signed
            hold |= input[next++] << bits;
            bits += 8;
          }
          //===//
          _out -= left;
          strm.total_out += _out;
          state.total += _out;
          if ((state.wrap & 4) && _out) {
            strm.adler = state.check =
                /*UPDATE_CHECK(state.check, put - _out, _out);*/
                (state.flags ? crc32_1(state.check, output, _out, put - _out) : adler32_1(state.check, output, _out, put - _out));

          }
          _out = left;
          // NB: crc32 stored as signed 32-bit int, zswap32 returns signed too
          if ((state.wrap & 4) && (state.flags ? hold : zswap32(hold)) !== state.check) {
            strm.msg = 'incorrect data check';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          //Tracev((stderr, "inflate:   check matches trailer\n"));
        }
        state.mode = LENGTH;
        /* falls through */
      case LENGTH:
        if (state.wrap && state.flags) {
          //=== NEEDBITS(32);
          while (bits < 32) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          if ((state.wrap & 4) && hold !== (state.total & 0xffffffff)) {
            strm.msg = 'incorrect length check';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          //Tracev((stderr, "inflate:   length matches trailer\n"));
        }
        state.mode = DONE;
        /* falls through */
      case DONE:
        ret = Z_STREAM_END$1;
        break inf_leave;
      case BAD:
        ret = Z_DATA_ERROR$1;
        break inf_leave;
      case MEM:
        return Z_MEM_ERROR$1;
      case SYNC:
        /* falls through */
      default:
        return Z_STREAM_ERROR$1;
    }
  }

  // inf_leave <- here is real place for "goto inf_leave", emulated via "break inf_leave"

  /*
     Return from inflate(), updating the total counts and the check value.
     If there was no progress during the inflate() call, return a buffer
     error.  Call updatewindow() to create and/or update the window state.
     Note: a memory error from inflate() is non-recoverable.
   */

  //--- RESTORE() ---
  strm.next_out = put;
  strm.avail_out = left;
  strm.next_in = next;
  strm.avail_in = have;
  state.hold = hold;
  state.bits = bits;
  //---

  if (state.wsize || (_out !== strm.avail_out && state.mode < BAD &&
                      (state.mode < CHECK || flush !== Z_FINISH$1))) {
    if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) ;
  }
  _in -= strm.avail_in;
  _out -= strm.avail_out;
  strm.total_in += _in;
  strm.total_out += _out;
  state.total += _out;
  if ((state.wrap & 4) && _out) {
    strm.adler = state.check = /*UPDATE_CHECK(state.check, strm.next_out - _out, _out);*/
      (state.flags ? crc32_1(state.check, output, _out, strm.next_out - _out) : adler32_1(state.check, output, _out, strm.next_out - _out));
  }
  strm.data_type = state.bits + (state.last ? 64 : 0) +
                    (state.mode === TYPE ? 128 : 0) +
                    (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
  if (((_in === 0 && _out === 0) || flush === Z_FINISH$1) && ret === Z_OK$1) {
    ret = Z_BUF_ERROR$1;
  }
  return ret;
};


const inflateEnd = (strm) => {

  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }

  let state = strm.state;
  if (state.window) {
    state.window = null;
  }
  strm.state = null;
  return Z_OK$1;
};


const inflateGetHeader = (strm, head) => {

  /* check state */
  if (inflateStateCheck(strm)) { return Z_STREAM_ERROR$1; }
  const state = strm.state;
  if ((state.wrap & 2) === 0) { return Z_STREAM_ERROR$1; }

  /* save header structure */
  state.head = head;
  head.done = false;
  return Z_OK$1;
};


const inflateSetDictionary = (strm, dictionary) => {
  const dictLength = dictionary.length;

  let state;
  let dictid;
  let ret;

  /* check state */
  if (inflateStateCheck(strm)) { return Z_STREAM_ERROR$1; }
  state = strm.state;

  if (state.wrap !== 0 && state.mode !== DICT) {
    return Z_STREAM_ERROR$1;
  }

  /* check for correct dictionary identifier */
  if (state.mode === DICT) {
    dictid = 1; /* adler32(0, null, 0)*/
    /* dictid = adler32(dictid, dictionary, dictLength); */
    dictid = adler32_1(dictid, dictionary, dictLength, 0);
    if (dictid !== state.check) {
      return Z_DATA_ERROR$1;
    }
  }
  /* copy dictionary to window using updatewindow(), which will amend the
   existing dictionary if appropriate */
  ret = updatewindow(strm, dictionary, dictLength, dictLength);
  if (ret) {
    state.mode = MEM;
    return Z_MEM_ERROR$1;
  }
  state.havedict = 1;
  // Tracev((stderr, "inflate:   dictionary set\n"));
  return Z_OK$1;
};


var inflateReset_1 = inflateReset;
var inflateReset2_1 = inflateReset2;
var inflateResetKeep_1 = inflateResetKeep;
var inflateInit_1 = inflateInit;
var inflateInit2_1 = inflateInit2;
var inflate_2$1 = inflate$2;
var inflateEnd_1 = inflateEnd;
var inflateGetHeader_1 = inflateGetHeader;
var inflateSetDictionary_1 = inflateSetDictionary;
var inflateInfo = 'pako inflate (from Nodeca project)';

/* Not implemented
module.exports.inflateCodesUsed = inflateCodesUsed;
module.exports.inflateCopy = inflateCopy;
module.exports.inflateGetDictionary = inflateGetDictionary;
module.exports.inflateMark = inflateMark;
module.exports.inflatePrime = inflatePrime;
module.exports.inflateSync = inflateSync;
module.exports.inflateSyncPoint = inflateSyncPoint;
module.exports.inflateUndermine = inflateUndermine;
module.exports.inflateValidate = inflateValidate;
*/

var inflate_1$2 = {
	inflateReset: inflateReset_1,
	inflateReset2: inflateReset2_1,
	inflateResetKeep: inflateResetKeep_1,
	inflateInit: inflateInit_1,
	inflateInit2: inflateInit2_1,
	inflate: inflate_2$1,
	inflateEnd: inflateEnd_1,
	inflateGetHeader: inflateGetHeader_1,
	inflateSetDictionary: inflateSetDictionary_1,
	inflateInfo: inflateInfo
};

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

function GZheader() {
  /* true if compressed data believed to be text */
  this.text       = 0;
  /* modification time */
  this.time       = 0;
  /* extra flags (not used when writing a gzip file) */
  this.xflags     = 0;
  /* operating system */
  this.os         = 0;
  /* pointer to extra field or Z_NULL if none */
  this.extra      = null;
  /* extra field length (valid if extra != Z_NULL) */
  this.extra_len  = 0; // Actually, we don't need it in JS,
                       // but leave for few code modifications

  //
  // Setup limits is not necessary because in js we should not preallocate memory
  // for inflate use constant limit in 65536 bytes
  //

  /* space at extra (only when reading header) */
  // this.extra_max  = 0;
  /* pointer to zero-terminated file name or Z_NULL */
  this.name       = '';
  /* space at name (only when reading header) */
  // this.name_max   = 0;
  /* pointer to zero-terminated comment or Z_NULL */
  this.comment    = '';
  /* space at comment (only when reading header) */
  // this.comm_max   = 0;
  /* true if there was or will be a header crc */
  this.hcrc       = 0;
  /* true when done reading gzip header (not used when writing a gzip file) */
  this.done       = false;
}

var gzheader = GZheader;

const toString = Object.prototype.toString;

/* Public constants ==========================================================*/
/* ===========================================================================*/

const {
  Z_NO_FLUSH, Z_FINISH,
  Z_OK, Z_STREAM_END, Z_NEED_DICT, Z_STREAM_ERROR, Z_DATA_ERROR, Z_MEM_ERROR, Z_BUF_ERROR
} = constants$2;

/* ===========================================================================*/

const defaultOptions = {
  chunkSize: 1024 * 64,
  windowBits: 15,
  to: ''
};

/**
 * class Inflate
 *
 * Generic JS-style wrapper for zlib calls. If you don't need
 * streaming behaviour - use more simple functions: [[inflate]]
 * and [[inflateRaw]].
 **/

/* internal
 * inflate.chunks -> Array
 *
 * Chunks of output data, if [[Inflate#onData]] not overridden.
 **/

/**
 * Inflate.result -> Uint8Array|String
 *
 * Uncompressed result, generated by default [[Inflate#onData]]
 * and [[Inflate#onEnd]] handlers. Filled after you push last chunk
 * (call [[Inflate#push]] with `Z_FINISH` / `true` param).
 **/

/**
 * Inflate.err -> Number
 *
 * Error code after inflate finished. 0 (Z_OK) on success.
 * Should be checked if broken data possible.
 **/

/**
 * Inflate.msg -> String
 *
 * Error message, if [[Inflate.err]] != 0
 **/


/**
 * new Inflate(options)
 * - options (Object): zlib inflate options.
 *
 * Creates new inflator instance with specified params. Throws exception
 * on bad params. Supported options:
 *
 * - `windowBits`
 * - `dictionary`
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information on these.
 *
 * Additional options, for internal needs:
 *
 * - `chunkSize` - size of generated data chunks (16K by default)
 * - `raw` (Boolean) - do raw inflate
 * - `to` (String) - if equal to 'string', then result will be converted
 *   from utf8 to utf16 (javascript) string. When string output requested,
 *   chunk length can differ from `chunkSize`, depending on content.
 *
 * By default, when no options set, autodetect deflate/gzip data format via
 * wrapper header.
 *
 * ##### Example:
 *
 * ```javascript
 * const pako = require('pako')
 * const chunk1 = new Uint8Array([1,2,3,4,5,6,7,8,9])
 * const chunk2 = new Uint8Array([10,11,12,13,14,15,16,17,18,19]);
 *
 * const inflate = new pako.Inflate({ level: 3});
 *
 * inflate.push(chunk1, false);
 * inflate.push(chunk2, true);  // true -> last chunk
 *
 * if (inflate.err) { throw new Error(inflate.err); }
 *
 * console.log(inflate.result);
 * ```
 **/
function Inflate$1(options) {
  this.options = common.assign({}, defaultOptions, options || {});

  const opt = this.options;

  // Force window size for `raw` data, if not set directly,
  // because we have no header for autodetect.
  if (opt.raw && (opt.windowBits >= 0) && (opt.windowBits < 16)) {
    opt.windowBits = -opt.windowBits;
    if (opt.windowBits === 0) { opt.windowBits = -15; }
  }

  // If `windowBits` not defined (and mode not raw) - set autodetect flag for gzip/deflate
  if ((opt.windowBits >= 0) && (opt.windowBits < 16) &&
      !(options && options.windowBits)) {
    opt.windowBits += 32;
  }

  // Gzip header has no info about windows size, we can do autodetect only
  // for deflate. So, if window size not set, force it to max when gzip possible
  if ((opt.windowBits > 15) && (opt.windowBits < 48)) {
    // bit 3 (16) -> gzipped data
    // bit 4 (32) -> autodetect gzip/deflate
    if ((opt.windowBits & 15) === 0) {
      opt.windowBits |= 15;
    }
  }

  this.err    = 0;      // error code, if happens (0 = Z_OK)
  this.msg    = '';     // error message
  this.ended  = false;  // used to avoid multiple onEnd() calls
  this.chunks = [];     // chunks of compressed data

  this.strm   = new zstream();
  this.strm.avail_out = 0;

  let status  = inflate_1$2.inflateInit2(
    this.strm,
    opt.windowBits
  );

  if (status !== Z_OK) {
    throw new Error(messages[status]);
  }

  this.header = new gzheader();

  inflate_1$2.inflateGetHeader(this.strm, this.header);

  // Setup dictionary
  if (opt.dictionary) {
    // Convert data if needed
    if (typeof opt.dictionary === 'string') {
      opt.dictionary = strings.string2buf(opt.dictionary);
    } else if (toString.call(opt.dictionary) === '[object ArrayBuffer]') {
      opt.dictionary = new Uint8Array(opt.dictionary);
    }
    if (opt.raw) { //In raw mode we need to set the dictionary early
      status = inflate_1$2.inflateSetDictionary(this.strm, opt.dictionary);
      if (status !== Z_OK) {
        throw new Error(messages[status]);
      }
    }
  }
}

/**
 * Inflate#push(data[, flush_mode]) -> Boolean
 * - data (Uint8Array|ArrayBuffer): input data
 * - flush_mode (Number|Boolean): 0..6 for corresponding Z_NO_FLUSH..Z_TREE
 *   flush modes. See constants. Skipped or `false` means Z_NO_FLUSH,
 *   `true` means Z_FINISH.
 *
 * Sends input data to inflate pipe, generating [[Inflate#onData]] calls with
 * new output chunks. Returns `true` on success. If end of stream detected,
 * [[Inflate#onEnd]] will be called.
 *
 * `flush_mode` is not needed for normal operation, because end of stream
 * detected automatically. You may try to use it for advanced things, but
 * this functionality was not tested.
 *
 * On fail call [[Inflate#onEnd]] with error code and return false.
 *
 * ##### Example
 *
 * ```javascript
 * push(chunk, false); // push one of data chunks
 * ...
 * push(chunk, true);  // push last chunk
 * ```
 **/
Inflate$1.prototype.push = function (data, flush_mode) {
  const strm = this.strm;
  const chunkSize = this.options.chunkSize;
  const dictionary = this.options.dictionary;
  let status, _flush_mode, last_avail_out;

  if (this.ended) return false;

  if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
  else _flush_mode = flush_mode === true ? Z_FINISH : Z_NO_FLUSH;

  // Convert data if needed
  if (toString.call(data) === '[object ArrayBuffer]') {
    strm.input = new Uint8Array(data);
  } else {
    strm.input = data;
  }

  strm.next_in = 0;
  strm.avail_in = strm.input.length;

  for (;;) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }

    status = inflate_1$2.inflate(strm, _flush_mode);

    if (status === Z_NEED_DICT && dictionary) {
      status = inflate_1$2.inflateSetDictionary(strm, dictionary);

      if (status === Z_OK) {
        status = inflate_1$2.inflate(strm, _flush_mode);
      } else if (status === Z_DATA_ERROR) {
        // Replace code with more verbose
        status = Z_NEED_DICT;
      }
    }

    // Only the gzip format defines concatenated members (RFC 1952: a gzip file
    // is "a series of members"). A zlib stream (RFC 1950) ends after its
    // ADLER32, and a raw DEFLATE stream (RFC 1951) ends after its final block -
    // neither format allows anything to follow, so bytes after the end are not
    // ours to interpret and must be left in the input. Restart decoding only
    // for a gzip member: `state.flags` is non-zero only once a gzip header has
    // actually been decoded (it stays 0 for a zlib member, even when the format
    // was auto-detected and the gzip bit of `wrap` is set). A trailing zero
    // byte is padding, not the start of a member (no member can begin with 0).
    while (strm.avail_in > 0 &&
           status === Z_STREAM_END &&
           (strm.state.wrap & 2) && strm.state.flags !== 0 &&
           strm.input[strm.next_in] !== 0)
    {
      inflate_1$2.inflateReset(strm);
      status = inflate_1$2.inflate(strm, _flush_mode);
    }

    switch (status) {
      case Z_STREAM_ERROR:
      case Z_DATA_ERROR:
      case Z_NEED_DICT:
      case Z_MEM_ERROR:
        this.onEnd(status);
        this.ended = true;
        return false;
    }

    // Remember real `avail_out` value, because we may patch out buffer content
    // to align utf8 strings boundaries.
    last_avail_out = strm.avail_out;

    if (strm.next_out) {
      // Flush output if buffer is full, stream ended, or an explicit flush was
      // requested (e.g. Z_SYNC_FLUSH) - to push out the tail, same as node's zlib.
      if (strm.avail_out === 0 || status === Z_STREAM_END || _flush_mode > 0) {

        if (this.options.to === 'string') {

          let next_out_utf8 = strings.utf8border(strm.output, strm.next_out);

          let tail = strm.next_out - next_out_utf8;
          let utf8str = strings.buf2string(strm.output, next_out_utf8);

          // move tail & realign counters
          strm.next_out = tail;
          strm.avail_out = chunkSize - tail;
          if (tail) strm.output.set(strm.output.subarray(next_out_utf8, next_out_utf8 + tail), 0);

          this.onData(utf8str);

        } else {
          this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));

          // Force a fresh output buffer on next iteration / next push, so the
          // already emitted tail is not sent again.
          strm.avail_out = 0;
          strm.next_out = 0;
        }
      }
    }

    // A full output buffer means there may be more to produce - allocate a new
    // one and call inflate again. The status depends on the flush mode: with
    // Z_NO_FLUSH a full buffer is reported as Z_OK, but with Z_FINISH the same
    // situation is reported as Z_BUF_ERROR ("could not make progress now",
    // non-fatal) even though output is still pending. Both must continue; the
    // distinction that matters is purely "was the output buffer exhausted".
    if ((status === Z_OK || status === Z_BUF_ERROR) && last_avail_out === 0) continue;

    // Finalize if end of stream reached.
    if (status === Z_STREAM_END) {
      status = inflate_1$2.inflateEnd(this.strm);
      this.onEnd(status);
      this.ended = true;
      return true;
    }

    if (strm.avail_in === 0) {
      // Input is exhausted. If the caller declared this the end of the stream
      // (Z_FINISH) but we never saw Z_STREAM_END, the compressed data ended
      // before its terminating marker - i.e. it is truncated/incomplete. That
      // is an error: returning the partial output as success would be
      // indistinguishable from a complete decode, hiding the data loss. Report
      // it via Z_BUF_ERROR. (Reached only when the output buffer still had room
      // - a full buffer is handled by the `continue` above - so this genuinely
      // means "ran out of input", not "ran out of output".)
      if (_flush_mode === Z_FINISH) {
        status = inflate_1$2.inflateEnd(this.strm);
        this.onEnd(status === Z_OK ? Z_BUF_ERROR : status);
        this.ended = true;
        return false;
      }
      break;
    }
  }

  return true;
};


/**
 * Inflate#onData(chunk) -> Void
 * - chunk (Uint8Array|String): output data. When string output requested,
 *   each chunk will be string.
 *
 * By default, stores data blocks in `chunks[]` property and glue
 * those in `onEnd`. Override this handler, if you need another behaviour.
 **/
Inflate$1.prototype.onData = function (chunk) {
  this.chunks.push(chunk);
};


/**
 * Inflate#onEnd(status) -> Void
 * - status (Number): inflate status. 0 (Z_OK) on success,
 *   other if not.
 *
 * Called either after you tell inflate that the input stream is
 * complete (Z_FINISH). By default - join collected chunks,
 * free memory and fill `results` / `err` properties.
 **/
Inflate$1.prototype.onEnd = function (status) {
  // On success - join
  if (status === Z_OK) {
    if (this.options.to === 'string') {
      this.result = this.chunks.join('');
    } else {
      this.result = common.flattenChunks(this.chunks);
    }
  }
  this.chunks = [];
  this.err = status;
  this.msg = this.strm.msg;
};


/**
 * inflate(data[, options]) -> Uint8Array|String
 * - data (Uint8Array|ArrayBuffer): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * Decompress `data` with inflate/ungzip and `options`. Autodetect
 * format via wrapper header by default. That's why we don't provide
 * separate `ungzip` method.
 *
 * Supported options are:
 *
 * - windowBits
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information.
 *
 * Sugar (options):
 *
 * - `raw` (Boolean) - say that we work with raw stream, if you don't wish to specify
 *   negative windowBits implicitly.
 * - `to` (String) - if equal to 'string', then result will be converted
 *   from utf8 to utf16 (javascript) string. When string output requested,
 *   chunk length can differ from `chunkSize`, depending on content.
 *
 *
 * ##### Example:
 *
 * ```javascript
 * const pako = require('pako');
 * const input = pako.deflate(new Uint8Array([1,2,3,4,5,6,7,8,9]));
 * let output;
 *
 * try {
 *   output = pako.inflate(input);
 * } catch (err) {
 *   console.log(err);
 * }
 * ```
 **/
function inflate$1(input, options) {
  const inflator = new Inflate$1(options);

  inflator.push(input, true);

  // That will never happens, if you don't cheat with options :)
  if (inflator.err) throw inflator.msg || messages[inflator.err];

  return inflator.result;
}


/**
 * inflateRaw(data[, options]) -> Uint8Array|String
 * - data (Uint8Array|ArrayBuffer): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * The same as [[inflate]], but creates raw data, without wrapper
 * (header and adler32 crc).
 **/
function inflateRaw$1(input, options) {
  options = options || {};
  options.raw = true;
  return inflate$1(input, options);
}


/**
 * ungzip(data[, options]) -> Uint8Array|String
 * - data (Uint8Array|ArrayBuffer): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * Just shortcut to [[inflate]], because it autodetects format
 * by header.content. Done for convenience.
 **/


var Inflate_1$1 = Inflate$1;
var inflate_2 = inflate$1;
var inflateRaw_1$1 = inflateRaw$1;
var ungzip$1 = inflate$1;

var inflate_1$1 = {
	Inflate: Inflate_1$1,
	inflate: inflate_2,
	inflateRaw: inflateRaw_1$1,
	ungzip: ungzip$1};

const { Deflate, deflate, deflateRaw, gzip } = deflate_1$1;

const { Inflate, inflate, inflateRaw, ungzip } = inflate_1$1;



var Deflate_1 = Deflate;
var deflate_1 = deflate;
var deflateRaw_1 = deflateRaw;
var gzip_1 = gzip;
var Inflate_1 = Inflate;
var inflate_1 = inflate;
var inflateRaw_1 = inflateRaw;
var ungzip_1 = ungzip;
var constants_1 = constants$2;

var pako = {
	Deflate: Deflate_1,
	deflate: deflate_1,
	deflateRaw: deflateRaw_1,
	gzip: gzip_1,
	Inflate: Inflate_1,
	inflate: inflate_1,
	inflateRaw: inflateRaw_1,
	ungzip: ungzip_1,
	constants: constants_1
};

/**
 * Per-device settings for the door entry card: the settings dialog, the chimes, and this browser's
 * device key.
 *
 * Each browser (a wall tablet, a phone's Companion app, a desktop browser) keeps a random device key
 * in localStorage, and its settings are saved in Home Assistant under that key by the integration
 * (see devices.py), so the integration can wake the device when the doorbell rings.
 */


const INTEGRATION_DOMAIN = "unifi_protect_door_entry";
const WS_TYPE_DEVICE_GET = `${INTEGRATION_DOMAIN}/device/get`;
const WS_TYPE_DEVICE_SAVE = `${INTEGRATION_DOMAIN}/device/save`;
const WS_TYPE_DEVICE_OPTIONS = `${INTEGRATION_DOMAIN}/device/options`;
const WS_TYPE_DEVICE_CHECK_WAKE = `${INTEGRATION_DOMAIN}/device/check_wake`;

const PACKAGE_CAMERA_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const PACKAGE_CAMERA_DEFAULT_POSITION = 'bottom-right';
const PACKAGE_CAMERA_POSITION_LABELS = {
  'top-left': 'Top left',
  'top-right': 'Top right',
  'bottom-left': 'Bottom left',
  'bottom-right': 'Bottom right',
};
const DEFAULT_IDLE_TIMEOUT_SECONDS = 120;

// The main camera's resolution: the doorbell's channel for each.
const VIDEO_QUALITY_CHANNELS = { high: 0, medium: 1, low: 2 };
const DEFAULT_VIDEO_QUALITY = 'high';
const VIDEO_QUALITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };
// The package camera: not shown, or at high resolution (its own channel). Asking for it at the other
// channels sends the main camera instead.
const PACKAGE_CAMERA_NONE = 'none';
const PACKAGE_CAMERA_HIGH = 'high';
const PACKAGE_CAMERA_CHANNEL_ID = 3;

/** A device's main camera resolution setting, or the default for a missing or unknown one. */
function videoQuality(quality) {
  return quality in VIDEO_QUALITY_CHANNELS ? quality : DEFAULT_VIDEO_QUALITY;
}

/** A device's package camera setting: none or high. */
function packageCameraQuality(settings) {
  const quality = settings.package_camera
    ?? (settings.show_package_camera ? PACKAGE_CAMERA_HIGH : PACKAGE_CAMERA_NONE);
  return quality == PACKAGE_CAMERA_NONE ? PACKAGE_CAMERA_NONE : PACKAGE_CAMERA_HIGH;
}

// A chime: one of UniFi Protect's ringtones (or none), played 1 to 6 times (as UniFi Chimes allow),
// at a volume in percent of the device's media volume.
const CHIME_REPEAT_MAX = 6;
const NO_CHIME = { ringtone_id: null, repeat_times: 1, volume: 100 };

const DEVICE_KEY_STORAGE = 'unifi-protect-door-entry-device-key';

const MDI_COG = "M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";

/** This browser's device key: made up the first time, then kept in localStorage. */
function getDeviceKey() {
  try {
    let key = window.localStorage.getItem(DEVICE_KEY_STORAGE);
    if (!key || !/^[A-Za-z0-9_-]{8,64}$/.test(key)) {
      key = (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID()
        : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      window.localStorage.setItem(DEVICE_KEY_STORAGE, key);
    }
    return key;
  }
  catch (e) {
    // localStorage unavailable (private browsing): settings can't be kept for this browser.
    return null;
  }
}

/** Running in the Home Assistant Companion app: 'android', 'ios', or null for a browser. */
function companionApp() {
  // Newer Android apps provide externalAppV2, older ones externalApp, as Home Assistant's
  // frontend checks; iOS provides webkit message handlers.
  if (window.externalAppV2 || window.externalApp) {
    return 'android';
  }
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.getExternalAuth) {
    return 'ios';
  }
  return null;
}

/**
 * This device's settings (null if it has none yet), and the chime to use until it has: as the
 * doorbell's UniFi Chime rings.
 */
async function loadDeviceSettings(hass, deviceKey, cameraEntityId) {
  const result = await hass.callWS({
    type: WS_TYPE_DEVICE_GET,
    device_key: deviceKey,
    ...(cameraEntityId ? { camera_entity_id: cameraEntityId } : {}),
  });
  return { settings: result.settings, defaultChime: result.default_chime || null };
}

async function saveDeviceSettings(hass, deviceKey, settings) {
  const result = await hass.callWS({ type: WS_TYPE_DEVICE_SAVE, device_key: deviceKey, settings });
  return result.settings;
}

/**
 * The settings for a device that has none saved yet: the card's YAML options from before
 * per-device settings (show_package_camera, package_camera_position, idle_return_path), and the
 * doorbell's UniFi Chime's ringtone.
 */
function legacySettings(config, defaultChime) {
  config = config || {};
  return {
    video_quality: DEFAULT_VIDEO_QUALITY,
    package_camera: config.show_package_camera ? PACKAGE_CAMERA_HIGH : PACKAGE_CAMERA_NONE,
    package_camera_position: PACKAGE_CAMERA_POSITIONS.includes(config.package_camera_position)
      ? config.package_camera_position : PACKAGE_CAMERA_DEFAULT_POSITION,
    chime: { ...(defaultChime || NO_CHIME) },
    idle_timeout: DEFAULT_IDLE_TIMEOUT_SECONDS,
    idle_return_path: legacyIdleReturnPath(config.idle_return_path),
    auto_wake: false,
    wake_on_motion: false,
    companion_device_id: null,
  };
}

/**
 * The old 'idle_return_path' option: a path, or a map from browser_mod browser ID to path, with an
 * optional 'default'.
 */
function legacyIdleReturnPath(option) {
  if (!option) {
    return '/';
  }
  if (typeof option == 'string') {
    return option;
  }
  let browserId = null;
  try {
    browserId = window.localStorage.getItem('browser_mod-browser-id');
  }
  catch (e) {
    // localStorage unavailable: fall through to the default.
  }
  return (browserId && option[browserId]) || option.default || '/';
}

// Chimes.

const ringtoneUrls = new Map();

function ringtoneUrl(cameraEntityId, ringtoneId) {
  return `/api/${INTEGRATION_DOMAIN}/ringtone/${cameraEntityId}/${ringtoneId}`;
}

/** Fetch a UniFi Protect ringtone (with the user's credentials) into a blob URL, once. */
async function ringtoneBlobUrl(hass, cameraEntityId, ringtoneId) {
  const key = `${cameraEntityId}/${ringtoneId}`;
  if (!ringtoneUrls.has(key)) {
    const promise = (async () => {
      const response = await hass.fetchWithAuth(ringtoneUrl(cameraEntityId, ringtoneId));
      if (!response.ok) {
        throw new Error(`Couldn't fetch the ringtone (${response.status})`);
      }
      return URL.createObjectURL(await response.blob());
    })();
    ringtoneUrls.set(key, promise);
    promise.catch(() => ringtoneUrls.delete(key));
  }
  return ringtoneUrls.get(key);
}

/** Fetch the chime ahead of a ring, so it plays straight away. */
function preloadChime(hass, chime, cameraEntityId) {
  if (chime && chime.ringtone_id && cameraEntityId) {
    ringtoneBlobUrl(hass, cameraEntityId, chime.ringtone_id).catch(() => {});
  }
}

let currentAudio = null;

/**
 * Play a chime: its ringtone, repeat_times times, at its volume. Resolves once it starts; rejects if
 * the browser won't play it (e.g. its autoplay policy, before any interaction with the page) or it
 * can't be loaded.
 *
 * The volume is a share of the device's media volume: a web page can't play louder than that, nor
 * change it. (iOS ignores it, and plays at the media volume.)
 */
async function playChime(hass, chime, cameraEntityId) {
  if (!chime || !chime.ringtone_id) {
    return false;
  }
  const url = await ringtoneBlobUrl(hass, cameraEntityId, chime.ringtone_id);
  stopChime();
  // A standalone Audio object rather than an <audio> element, so it plays while the card is still
  // showing its "connecting" placeholder.
  const audio = new Audio(url);
  audio.volume = Math.max(0, Math.min(100, Number(chime.volume ?? 100))) / 100;
  let plays = Math.max(1, Math.min(CHIME_REPEAT_MAX, Number(chime.repeat_times) || 1));
  audio.addEventListener('ended', () => {
    plays -= 1;
    if (currentAudio !== audio) {
      return;
    }
    if (plays > 0) {
      audio.currentTime = 0;
      audio.play().catch(() => { currentAudio = null; });
    }
    else {
      currentAudio = null;
    }
  });
  currentAudio = audio;
  await audio.play();
  return true;
}

/** Stop the chime, including any repeats still to come. */
function stopChime() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

// The settings dialog.

/**
 * The card's settings dialog for this device. Opens itself when added to the page; fires 'closed'
 * when closed, and 'settings-saved' (detail: the settings as saved) on a save.
 */
class UnifiProtectDoorEntrySettings extends i {

  static get properties() {
    return {
      hass: { attribute: false },
      cameraEntityId: { attribute: false },
      deviceKey: { attribute: false },
      settings: { attribute: false },
      _draft: { state: true },
      _options: { state: true },
      _optionsError: { state: true },
      _saving: { state: true },
      _error: { state: true },
      _checking: { state: true },
      _checks: { state: true },
      _prompt: { state: true },
      _lastTest: { state: true },
    };
  }

  constructor() {
    super();
    this._draft = null;
    this._options = null;
    this._checks = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this._onVisibilityChange = () => {
      // The screen was turned off for the wake test, which can drop the connection and with it the
      // test's progress: the test's result is saved, so show that.
      if (!document.hidden && this._checking) {
        window.setTimeout(() => this._refreshLastTest(), 3000);
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this._stopCheck();
    stopChime();
  }

  willUpdate() {
    if (!this._draft && this.settings) {
      this._draft = {
        ...this.settings,
        video_quality: videoQuality(this.settings.video_quality),
        package_camera: packageCameraQuality(this.settings),
        chime: { ...NO_CHIME, ...(this.settings.chime || {}) },
      };
      delete this._draft.show_package_camera;
      this._lastTest = this.settings.last_wake_test || null;
    }
  }

  firstUpdated() {
    this.shadowRoot.querySelector('dialog').showModal();
    this._loadOptions();
  }

  async _loadOptions() {
    try {
      this._options = await this.hass.callWS({
        type: WS_TYPE_DEVICE_OPTIONS,
        camera_entity_id: this.cameraEntityId,
      });
      const app = companionApp();
      if (app == 'android' && !this._draft.companion_device_id) {
        // Only one Android device: it must be this one.
        const android = this._options.companion_devices.filter(device => device.android);
        if (android.length == 1) {
          this._set({ companion_device_id: android[0].id });
        }
      }
    }
    catch (err) {
      this._optionsError = err.message || String(err);
      this._options = { ringtones: [], chimes: [], companion_devices: [] };
    }
  }

  _set(changes) {
    this._draft = { ...this._draft, ...changes };
  }

  /** Dashboards, as suggestions for the idle return page. */
  _dashboardPaths() {
    const paths = new Set(['/', window.location.pathname]);
    for (const panel of Object.values((this.hass && this.hass.panels) || {})) {
      if (panel.component_name == 'lovelace' && panel.url_path) {
        paths.add(`/${panel.url_path}`);
      }
    }
    return [...paths].sort();
  }

  render() {
    // One <dialog> throughout: it's opened once, in firstUpdated.
    return b`
      <dialog @cancel=${this._onCancel} @close=${this._onClose}>
        ${this._draft ? this._renderContent() : ''}
      </dialog>
    `;
  }

  _renderContent() {
    const draft = this._draft;
    const options = this._options;
    const app = companionApp();
    const canWake = app == 'android';

    return b`
        <h2>Settings for this device</h2>
        <p class="help">These settings apply only to this ${app ? 'device' : 'browser'}.</p>
        ${this._optionsError ? b`<p class="error">Couldn't load the choices: ${this._optionsError}</p>` : ''}

        <section>
          <h3>Video</h3>
          <label class="field">
            Main camera resolution
            <select @change=${ev => this._set({ video_quality: ev.target.value })}>
              ${Object.keys(VIDEO_QUALITY_CHANNELS).map(quality => b`
                <option value=${quality} ?selected=${draft.video_quality == quality}>
                  ${this._qualityLabel(quality, VIDEO_QUALITY_CHANNELS[quality])}
                </option>
              `)}
            </select>
          </label>
          <label class="field">
            Package camera resolution
            <select @change=${ev => this._set({ package_camera: ev.target.value })}>
              <option value=${PACKAGE_CAMERA_NONE} ?selected=${draft.package_camera == PACKAGE_CAMERA_NONE}>None</option>
              <option value=${PACKAGE_CAMERA_HIGH} ?selected=${draft.package_camera == PACKAGE_CAMERA_HIGH}>
                ${this._qualityLabel(PACKAGE_CAMERA_HIGH, PACKAGE_CAMERA_CHANNEL_ID)}
              </option>
            </select>
          </label>
          <p class="help">
            A lower resolution uses less data and suits slower devices. The package camera shows as
            picture-in-picture, on doorbells that have one.
          </p>
          ${draft.package_camera != PACKAGE_CAMERA_NONE ? b`
            <label class="field">
              Package camera position
              <select @change=${ev => this._set({ package_camera_position: ev.target.value })}>
                ${PACKAGE_CAMERA_POSITIONS.map(position => b`
                  <option value=${position} ?selected=${draft.package_camera_position == position}>
                    ${PACKAGE_CAMERA_POSITION_LABELS[position]}
                  </option>
                `)}
              </select>
            </label>
          ` : ''}
        </section>

        <section>
          <h3>Chime</h3>
          ${this._renderChime(draft.chime, options)}
        </section>

        <section>
          <h3>When idle</h3>
          <label class="field">
            Go to another page after (seconds, 0 for never)
            <input type="number" min="0" max="3600" step="1" .value=${String(draft.idle_timeout)}
              @change=${ev => this._set({ idle_timeout: Math.max(0, Math.min(3600, parseInt(ev.target.value, 10) || 0)) })}>
          </label>
          ${draft.idle_timeout > 0 ? b`
            <label class="field">
              Page
              <input type="text" list="dashboard-paths" .value=${draft.idle_return_path || '/'}
                @change=${ev => this._set({ idle_return_path: ev.target.value.trim() })}>
              <datalist id="dashboard-paths">
                ${this._dashboardPaths().map(path => b`<option value=${path}></option>`)}
              </datalist>
            </label>
          ` : ''}
        </section>

        <section>
          <h3>Waking</h3>
          ${canWake ? this._renderWake(draft, options) : b`
            <p class="help">
              Waking the screen and opening this card when the doorbell rings works in the Home Assistant
              Companion app on Android. ${app == 'ios' ? "iOS doesn't let apps wake the screen." : 'Open these settings in the app on the device.'}
            </p>
          `}
        </section>

        ${this._error ? b`<p class="error">${this._error}</p>` : ''}

        <div class="buttons">
          <button type="button" class="secondary" @click=${this._close}>Cancel</button>
          <button type="button" class="primary" ?disabled=${this._saving} @click=${this._saveAndClose}>Save</button>
        </div>
    `;
  }

  /** A resolution's name, with its size if the doorbell's channel is known. */
  _qualityLabel(quality, channelId) {
    const channel = channelId == null ? null
      : ((this._options && this._options.video_channels) || []).find(ch => ch.id == channelId);
    const label = VIDEO_QUALITY_LABELS[quality];
    return channel && channel.width && channel.height
      ? `${label} (${channel.width}×${channel.height})` : label;
  }

  /** The chime: a UniFi Protect ringtone, how many times it plays, and its volume. */
  _renderChime(chime, options) {
    const ringtones = [...((options && options.ringtones) || [])];
    // The ringtone list hasn't loaded yet, or the ringtone was removed from UniFi Protect.
    if (chime.ringtone_id && !ringtones.some(ringtone => ringtone.id == chime.ringtone_id)) {
      ringtones.unshift({ id: chime.ringtone_id, name: options ? `${chime.ringtone_id} (not in UniFi Protect)` : '…' });
    }
    const ringtoneName = id => id ? (ringtones.find(ringtone => ringtone.id == id) || { name: id }).name : 'the default ringtone';
    const chimes = (options && options.chimes) || [];
    const repeats = Array.from({ length: CHIME_REPEAT_MAX }, (_, i) => i + 1);
    return b`
      <label class="field">
        Ringtone
        <select @change=${ev => this._setChime({ ringtone_id: ev.target.value || null })}>
          <option value="" ?selected=${!chime.ringtone_id}>No chime</option>
          ${ringtones.map(ringtone => b`
            <option value=${ringtone.id} ?selected=${chime.ringtone_id == ringtone.id}>${ringtone.name}</option>
          `)}
        </select>
      </label>
      ${chime.ringtone_id ? b`
        <label class="field">
          Repeat
          <select @change=${ev => this._setChime({ repeat_times: parseInt(ev.target.value, 10) })}>
            ${repeats.map(times => b`
              <option value=${times} ?selected=${chime.repeat_times == times}>${times == 1 ? 'Once' : `${times} times`}</option>
            `)}
          </select>
        </label>
        <label class="field">
          Volume: ${chime.volume}%
          <div class="row">
            <input class="grow" type="range" min="0" max="100" step="5" .value=${String(chime.volume)}
              @input=${ev => this._setChime({ volume: parseInt(ev.target.value, 10) })}>
            <button type="button" class="secondary" @click=${this._previewChime}>Play</button>
          </div>
        </label>
        <p class="help">The volume is a share of this device's media volume.</p>
      ` : ''}
      ${chimes.length ? b`
        <p class="help">
          UniFi Protect: ${chimes.map(ring => `${ring.name} plays ${ringtoneName(ring.ringtone_id)} ${ring.repeat_times == 1 ? 'once' : `${ring.repeat_times} times`}`).join('; ')}.
        </p>
      ` : ''}
    `;
  }

  _setChime(changes) {
    stopChime();
    this._set({ chime: { ...this._draft.chime, ...changes } });
  }

  _renderWake(draft, options) {
    const devices = ((options && options.companion_devices) || []).filter(device => device.android);
    const lastTest = this._lastTest;
    return b`
      <label class="field">
        This device is
        <select @change=${ev => this._set({ companion_device_id: ev.target.value || null })}>
          <option value="" ?selected=${!draft.companion_device_id}>Choose…</option>
          ${devices.map(device => b`
            <option value=${device.id} ?selected=${draft.companion_device_id == device.id}>${device.name}</option>
          `)}
        </select>
      </label>
      <label class="check">
        <input type="checkbox" .checked=${draft.auto_wake}
          @change=${ev => this._set({ auto_wake: ev.target.checked })}>
        Wake up and open this card when the doorbell rings
      </label>
      <label class="check">
        <input type="checkbox" .checked=${draft.wake_on_motion}
          @change=${ev => this._set({ wake_on_motion: ev.target.checked })}>
        Also when the doorbell detects motion
      </label>
      <div class="row">
        <button type="button" class="secondary" ?disabled=${this._checking || this._saving}
          @click=${this._checkWake}>Check auto-wake settings</button>
      </div>
      ${this._checks.length || this._prompt ? b`
        <ul class="checks">
          ${this._checks.map(check => b`
            <li class=${check.status}>
              <span class="status">${check.status == 'ok' ? '✓' : check.status == 'warning' ? '!' : '✗'}</span>
              <span>${check.message}</span>
            </li>
          `)}
          ${this._prompt ? b`<li class="prompt"><span class="status">⏻</span><span>${this._prompt}</span></li>` : ''}
        </ul>
      ` : ''}
      ${lastTest && !this._checking ? b`
        <p class="help">
          Last test ${new Date(lastTest.time).toLocaleString()}: ${lastTest.ok ? 'passed' : 'failed'} (${lastTest.summary}).
        </p>
      ` : ''}
    `;
  }

  async _previewChime() {
    this._error = null;
    try {
      await playChime(this.hass, this._draft.chime, this.cameraEntityId);
    }
    catch (err) {
      this._error = `Couldn't play the chime: ${err.message || err}`;
    }
  }

  /** The settings to save: the draft, with this card's dashboard and doorbell. */
  _settingsToSave() {
    const settings = { ...this._draft };
    delete settings.last_wake_test;
    settings.card_path = window.location.pathname;
    settings.camera_entity_id = this.cameraEntityId;
    if (!settings.idle_return_path || !settings.idle_return_path.startsWith('/')) {
      settings.idle_return_path = '/' + (settings.idle_return_path || '');
    }
    return settings;
  }

  async _save() {
    this._saving = true;
    this._error = null;
    try {
      const saved = await saveDeviceSettings(this.hass, this.deviceKey, this._settingsToSave());
      this.dispatchEvent(new CustomEvent('settings-saved', { detail: saved }));
      return saved;
    }
    catch (err) {
      this._error = `Couldn't save: ${err.message || err}`;
      return null;
    }
    finally {
      this._saving = false;
    }
  }

  async _saveAndClose() {
    if (await this._save()) {
      this._close();
    }
  }

  async _checkWake() {
    // The check uses the saved settings, so save first.
    if (!await this._save()) {
      return;
    }
    this._stopCheck();
    this._checks = [];
    this._prompt = null;
    this._checking = true;
    this._checkStarted = Date.now();
    try {
      this._unsubscribeCheck = await this.hass.connection.subscribeMessage(
        message => this._checkMessage(message),
        { type: WS_TYPE_DEVICE_CHECK_WAKE, device_key: this.deviceKey },
      );
    }
    catch (err) {
      this._checking = false;
      this._error = `Couldn't start the check: ${err.message || err}`;
    }
  }

  _checkMessage(message) {
    if (message.check) {
      this._checks = [...this._checks, message];
    }
    else if (message.step == 'turn_off_screen') {
      this._prompt = `Now turn the screen off with the power button. The test wakes it up again (within ${Math.round(message.timeout)} seconds).`;
    }
    else if (message.done) {
      this._prompt = null;
      this._lastTest = { time: message.time, ok: message.ok, summary: message.summary };
      this._checking = false;
      this._stopCheck();
    }
  }

  async _refreshLastTest() {
    if (!this._checking) {
      return;
    }
    try {
      const { settings } = await loadDeviceSettings(this.hass, this.deviceKey);
      const test = settings && settings.last_wake_test;
      if (test && Date.parse(test.time) >= this._checkStarted - 1000) {
        this._checkMessage({ done: true, ...test });
      }
      else {
        // Not finished yet.
        window.setTimeout(() => this._refreshLastTest(), 3000);
      }
    }
    catch (err) {
      window.setTimeout(() => this._refreshLastTest(), 3000);
    }
  }

  _stopCheck() {
    if (this._unsubscribeCheck) {
      const unsubscribe = this._unsubscribeCheck;
      this._unsubscribeCheck = null;
      Promise.resolve(unsubscribe()).catch(() => {});
    }
  }

  _close() {
    const dialog = this.shadowRoot.querySelector('dialog');
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  _onCancel(ev) {
    // Escape: close as Cancel would.
    ev.preventDefault();
    this._close();
  }

  _onClose() {
    this._stopCheck();
    stopChime();
    this.dispatchEvent(new CustomEvent('closed'));
  }

  static get styles() {
    return i$3`
      dialog {
        border: none;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--card-background-color, var(--ha-card-background, white));
        color: var(--primary-text-color);
        padding: 16px 24px;
        width: min(480px, calc(100vw - 32px));
        max-height: calc(100vh - 32px);
        box-sizing: border-box;
        font-family: var(--paper-font-body1_-_font-family, inherit);
      }
      dialog::backdrop {
        background: rgba(0, 0, 0, 0.5);
      }
      h2 {
        margin: 0 0 4px;
        font-size: 1.3em;
        font-weight: 500;
      }
      h3 {
        margin: 0 0 8px;
        font-size: 1em;
        font-weight: 500;
      }
      section {
        border-top: 1px solid var(--divider-color, #ddd);
        padding: 12px 0;
      }
      .help {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        margin: 0 0 8px;
      }
      .error {
        color: var(--error-color, #db4437);
      }
      label.check {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 6px 0;
      }
      label.check input {
        width: 20px;
        height: 20px;
      }
      label.field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 8px 0;
        font-size: 0.9em;
        color: var(--secondary-text-color);
      }
      select, input[type=number], input[type=text] {
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
        background: var(--input-fill-color, var(--secondary-background-color, #f5f5f5));
        border: 1px solid var(--divider-color, #ccc);
        border-radius: 4px;
        padding: 8px;
        min-height: 40px;
        box-sizing: border-box;
      }
      .row {
        display: flex;
        gap: 8px;
        align-items: center;
        margin: 8px 0;
      }
      .grow {
        flex: 1;
        min-width: 0;
      }
      button {
        font: inherit;
        min-height: 40px;
        padding: 0 16px;
        border-radius: 20px;
        border: 1px solid var(--primary-color, #03a9f4);
        cursor: pointer;
      }
      button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, white);
      }
      button.secondary {
        background: transparent;
        color: var(--primary-color, #03a9f4);
      }
      button[disabled] {
        opacity: 0.5;
        cursor: default;
      }
      .buttons {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color, #ddd);
      }
      ul.checks {
        list-style: none;
        padding: 0;
        margin: 8px 0;
      }
      ul.checks li {
        display: flex;
        gap: 8px;
        margin: 6px 0;
        font-size: 0.9em;
      }
      ul.checks .status {
        flex: none;
        width: 1.2em;
        text-align: center;
        font-weight: bold;
      }
      li.ok .status { color: var(--success-color, #43a047); }
      li.warning .status { color: var(--warning-color, #ffa600); }
      li.error .status { color: var(--error-color, #db4437); }
      li.prompt { font-weight: 500; }
    `;
  }
}

customElements.define("unifi-protect-door-entry-settings", UnifiProtectDoorEntrySettings);

/**
 * WebRTC Establishment
 *
 * Phase 1: Initial bootstrapping over WebSocket
 *
 * - open RTCPeerConnection
 *
 * - open 'placeholder' RTCDataChannel
 *
 * - negotiationneeded event is fired:
 *    - create dummy offer (audio=false, video=false)
 *    - setLocalDescription
 *    - send offer over WebSocket
 *
 * - 'answer' received on WebSocket
 *    - setRemoteDescription
 *
 * - icegatheringstate -> complete
 *    - send 'icecomplete' event over WebSocket
 *
 * - 'placeholder' data channel fires 'open' event:
 *    - proceed to Phase 2
 *
 *
 * Phase 2: Complete connection handshake over data channels
 *
 * - open 'signaling', 'api:1' and 'api:2' data channels
 *
 * - send 'livestream' requests for lenses 0 & 2 to get MSIDs for the lenses
 *
 * - open event fires for api1
 *     - send livestream request for lens0 over api1
 *
 * - open event fires for api2
 *     - send livestream request for lens1 over api2
 *
 * - 'offer' received on api1 DataChannel
 *     - set remoteDescription
 *          - track events are fired
 *     - create answer
 *     - send answer over signaling DataChannel
 *
 * - signalingstate -> stable
 *
 */

const DOORBELL_CHIME_WINDOW_MS = 30000;
// How long a ring's chime waits for this device's settings to load, before using the defaults.
const DEVICE_SETTINGS_WAIT_MS = 3000;
// With preview_when_motion_detected, how long the live video stays on after motion ends, after a
// ring, and after tapping the cover to watch.
const MOTION_PREVIEW_LINGER_MS = 15000;
const RING_PREVIEW_MS = 60000;
const WATCH_PREVIEW_MS = 60000;
const WS_TYPE_WEBRTC_BOOTSTRAP = `${INTEGRATION_DOMAIN}/webrtc/bootstrap`;
const WS_TYPE_DOOR_GET = `${INTEGRATION_DOMAIN}/door/get`;
// If the card's door can't be loaded (for example the integration is still starting), try again.
const DOOR_RETRY_MS = 10000;

class UnifiProtectDoorEntryCard extends i {

  configStateholder = new ConfigStateholder();
  serverStateholder = new ServerStateholder();
  webrtcStateholder = new WebrtcStateholder();
  uiStateholder = new UiStateholder();

  static get properties() {
    return {
      hass: {},
      _config: {},
      upCamera: {},
      livestreamStarted: {},
      _deviceSettings: { state: true },
      _settingsOpen: { state: true },
    };
  }

  setConfig(config) {
    this._config = config;
    this.configStateholder.state = CONFIG_STATE.NOT_LOADED;
    this.configStateholder.door = null;
    this.configStateholder.doorRequest = null;
    this.configStateholder.doorFailed = false;
    window.clearTimeout(this._doorRetryTimeout);
  }

  /**
   * The doorbell's camera entity: the door's (the 'door' option, a door's device in the integration),
   * or the 'camera_entity_id' option of cards set up before doors could be chosen.
   */
  get cameraEntityId() {
    return this.configStateholder.cameraEntityId;
  }

  connectedCallback() {
    super.connectedCallback();
    this.uiStateholder.lastInteractionUtc = Date.now();

    this.startIdleTimer();

    this._onViewportResize = () => this.fitVideoToViewport();
    window.addEventListener('resize', this._onViewportResize);

    // Stop the camera stream while the page is hidden (screen off, app in the background), and
    // reconnect when it's shown again.
    this._onVisibilityChange = () => {
      if (document.hidden) {
        this.teardownWebrtc('page hidden');
      }
      else {
        this.requestUpdate();
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    // Back on the page before a pending teardown ran (e.g. the dashboard re-laid out its cards).
    if (this._teardownTimeout) {
      window.clearTimeout(this._teardownTimeout);
      this._teardownTimeout = null;
    }
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.uiStateholder.lastInteractionTimeout);
    window.clearTimeout(this._videoCheckTimeout);
    window.removeEventListener('resize', this._onViewportResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    // Removed from the page (navigated to another view or dashboard): stop the camera stream.
    // Deferred briefly, because dashboards sometimes detach and immediately re-attach cards.
    this._teardownTimeout = window.setTimeout(() => {
      this._teardownTimeout = null;
      this.teardownWebrtc('card removed from page');
    }, 2000);
  }

  /**
   * Close the WebRTC connection and release the camera stream and microphone. The next render
   * (when the card is shown again) starts a fresh connection.
   */
  teardownWebrtc(reason) {
    const ws = this.webrtcStateholder;
    if (ws.state == WEBRTC_STATE.DISCONNECTED && !ws.peerConnection) {
      return;
    }
    console.log("unifi-protect-door-entry-card.teardownWebrtc - closing WebRTC connection.  Reason: " + reason);

    // Hang up and stop talking.
    if (this.uiStateholder.hookHangupTimeout) {
      window.clearTimeout(this.uiStateholder.hookHangupTimeout);
      this.uiStateholder.hookHangupTimeout = null;
    }
    this.uiStateholder.hookState = HOOK_STATE.ON;
    ws.localAudioSeq++;
    ws.localAudioEnabled = false;
    this.releaseLocalAudio();

    // Remove the HA event listeners.
    for (const subscription of ws.eventSubscriptions) {
      subscription.then(unsubscribe => unsubscribe()).catch(() => {});
    }

    // Stop the remote stream and close the connection.
    const remoteVideoElem = this.shadowRoot && this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem) {
      remoteVideoElem.srcObject = null;
    }
    const packageVideoElem = this.shadowRoot && this.shadowRoot.getElementById('package-video');
    if (packageVideoElem) {
      packageVideoElem.srcObject = null;
    }
    if (ws.remoteStream) {
      ws.remoteStream.getTracks().forEach(track => track.stop());
    }
    if (ws.peerConnection) {
      try {
        ws.peerConnection.close();
      }
      catch (e) {
        // Already closed.
      }
    }

    // Start again from scratch next time.
    this.webrtcStateholder = new WebrtcStateholder();
  }

  /**
   * Limit the video's height so the whole card, including the buttons below the video, fits in the
   * visible part of the screen. The video's width then follows from the camera's aspect ratio (see the
   * .livestream-video CSS). Without this, a 4:3 video at full card width overflows landscape tablets.
   */
  fitVideoToViewport() {
    const media = this.shadowRoot && this.shadowRoot.querySelector('.livestream-video, .livestream-placeholder');
    const card = this.shadowRoot && this.shadowRoot.querySelector('ha-card');
    if (!media || !card) {
      return;
    }

    const mediaRect = media.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const belowMedia = cardRect.bottom - mediaRect.bottom;   // buttons, labels and padding
    const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const bottomGap = 8;

    const maxHeight = Math.max(120, Math.floor(viewportHeight - mediaRect.top - belowMedia - bottomGap));
    if (maxHeight != this._videoMaxHeight) {
      this._videoMaxHeight = maxHeight;
      this.style.setProperty('--video-max-height', maxHeight + 'px');
    }
  }

  startIdleTimer() {

    this.uiStateholder.lastInteractionTimeout = window.setTimeout(() => {
      let utc = Date.now();
      const callActive = this.uiStateholder.hookState == HOOK_STATE.OFF || this.webrtcStateholder.localAudioEnabled;
      const idleTimeoutMs = this.getSettings().idle_timeout * 1000;
      if (!callActive && !this._settingsOpen && idleTimeoutMs > 0
        && utc - this.uiStateholder.lastInteractionUtc >= idleTimeoutMs) {
        // A full page load (rather than in-app navigation) also tears down the WebRTC connection.
        document.location.href = this.getIdleReturnPath();
      }
      else {
        this.startIdleTimer();
      }
    }, 5000);

  }

  /** Where to go when left idle: this device's setting. */
  getIdleReturnPath() {
    return this.getSettings().idle_return_path || '/';
  }

  /**
   * This device's settings (see settings.js): as saved in Home Assistant, or until they are, the
   * card's YAML options with the doorbell's UniFi Chime's ringtone.
   */
  getSettings() {
    return this._deviceSettings || legacySettings(this._config, this._defaultChime);
  }

  /** Load this device's settings from Home Assistant, once. */
  loadDeviceSettings() {
    if (this._deviceSettingsRequested || !this.hass) {
      return;
    }
    this._deviceSettingsRequested = true;
    this._deviceKey = getDeviceKey();
    if (!this._deviceKey) {
      return;
    }
    // Settles once the settings are loaded, or failed to: see deviceSettingsReady.
    this._deviceSettingsLoading = loadDeviceSettings(this.hass, this._deviceKey, this.cameraEntityId)
      .then(({ settings, defaultChime }) => {
        this._defaultChime = defaultChime;
        if (settings) {
          this._deviceSettings = settings;
          this.deviceSettingsChanged();
          this.reportCardPath(settings);
        }
        else {
          preloadChime(this.hass, this.getSettings().chime, this.cameraEntityId);
        }
      })
      .catch(error => {
        // The integration isn't loaded, or is older: use the card's options.
        console.warn("unifi-protect-door-entry-card.loadDeviceSettings - using the card's options: ", error);
      });
  }

  /**
   * Resolves once this device's settings have loaded (or failed to), or after DEVICE_SETTINGS_WAIT_MS.
   * A dashboard opened just after a ring checks for the ring straight away, before the settings
   * have come back from Home Assistant: without waiting, it chimed with the defaults.
   */
  deviceSettingsReady() {
    if (!this._deviceSettingsLoading || this._deviceSettings) {
      return Promise.resolve();
    }
    return Promise.race([
      this._deviceSettingsLoading,
      new Promise(resolve => window.setTimeout(resolve, DEVICE_SETTINGS_WAIT_MS)),
    ]);
  }

  deviceSettingsChanged() {
    preloadChime(this.hass, this.getSettings().chime, this.cameraEntityId);
    // A different video quality needs a new connection; the package camera may have been turned on.
    const ws = this.webrtcStateholder;
    const packageCamera = packageCameraQuality(this.getSettings());
    if ((ws.livestream00Stateholder && ws.videoQuality != this.getVideoQuality())
      || (ws.livestream02Stateholder && ws.packageCameraQuality != packageCamera)) {
      this.teardownWebrtc('video quality changed');
    }
    this.requestUpdate();
  }

  /** This device's main camera resolution: high, medium or low. */
  getVideoQuality() {
    return videoQuality(this.getSettings().video_quality);
  }

  /**
   * A device that's woken on a ring is woken to the dashboard its card was on when its settings were
   * saved. Keep that up to date if the card wasn't on a dashboard then.
   */
  reportCardPath(settings) {
    if ((settings.auto_wake || settings.wake_on_motion) && !settings.card_path) {
      saveDeviceSettings(this.hass, this._deviceKey, {
        ...settings,
        card_path: window.location.pathname,
        camera_entity_id: settings.camera_entity_id || this.cameraEntityId,
      })
        .then(saved => { this._deviceSettings = saved; })
        .catch(() => {});
    }
  }

  openSettings(ev) {
    ev.stopPropagation();
    this.uiStateholder.lastInteractionUtc = Date.now();
    if (!this._deviceKey) {
      this._deviceKey = getDeviceKey();
    }
    if (!this._deviceKey) {
      window.alert("This browser can't keep settings (its local storage is unavailable).");
      return;
    }
    this._settingsOpen = true;
  }

  /** The card's title, with the settings button at its far right. */
  renderHeader(title) {
    return b`
      <div class="card-header-row">
        <h1>${title}</h1>
        <div class="settings-button" title="Settings for this device" @click=${(ev) => this.openSettings(ev)}>
          <ha-svg-icon .path=${MDI_COG}></ha-svg-icon>
        </div>
      </div>
    `;
  }

  renderSettings() {
    return b`
      ${this._settingsOpen ? b`
        <unifi-protect-door-entry-settings
          .hass=${this.hass}
          .cameraEntityId=${this.cameraEntityId}
          .deviceKey=${this._deviceKey}
          .settings=${this.getSettings()}
          @settings-saved=${(ev) => { this._deviceSettings = ev.detail; this.deviceSettingsChanged(); }}
          @closed=${() => { this._settingsOpen = false; this.uiStateholder.lastInteractionUtc = Date.now(); }}
        ></unifi-protect-door-entry-settings>
      ` : ''}
    `;
  }

  render() {

    if (!this.hass || !this._config) {
      return b``;
    }
    this.hass;

    // Ensure we are configured correctly.
    if (!this.configStateholder.isLoaded()) {
      this.loadConfig();
      if (this.configStateholder.isError()) {
        return this.renderConfigError();
      }
      if (!this.configStateholder.isLoaded()) {
        // Waiting for the door from the integration.
        return b`<ha-card><h1>${this.getTitle()}</h1></ha-card>`;
      }
    }
    this.loadDeviceSettings();

    // Chime for a recent ring straight away, without waiting for the video to connect.
    this.applyDoorbellStateChanges();

    // Don't connect while the page is hidden or the card isn't on the page (see teardownWebrtc).
    if (document.hidden || !this.isConnected) {
      return this.renderWebrtcState();
    }

    // Ensure we are connected via WebRTC.
    if (!this.webrtcStateholder.isReady()) {
      this.doWebtrcHandshake();
      if (!this.webrtcStateholder.isReady()) {
        return this.renderWebrtcState();
      }
    }

    // Check for any state changes.
    this.applyStateChanges();
    this.requestPackageCameraStream();

    // Render the main UI ...

    const cameraName = this.getTitle();

    const videoVisibility = this.getVideoVisibility(Date.now());
    this.scheduleVideoCheck(videoVisibility.checkAt);

    // Determined the display attributes for the Hook button.
    let hookButtonClass = '', hookButtonIcon = '', hookButtonText = '';
    if (this.uiStateholder.hookState == HOOK_STATE.OFF) {
      hookButtonClass = 'hook-off';
      hookButtonIcon = 'mdi:phone-in-talk';
      hookButtonText = 'hang up';
    }
    else {
      hookButtonClass = 'idle';
      hookButtonIcon = 'mdi:phone';
      hookButtonText = 'pick up';
    }

    // Determined the display attributes for the door release button.
    let doorReleaseButtonClass, doorReleaseButtonIcon, doorReleaseButtonText;
    if (this.uiStateholder.doorReleaseState == DOORRELEASE_STATE.LOCKED) {
      doorReleaseButtonClass = 'unlock';
      doorReleaseButtonIcon = 'mdi:lock-open';
      doorReleaseButtonText = 'open door';
    }
    else {
      doorReleaseButtonClass = 'lock';
      doorReleaseButtonIcon = 'mdi:lock-open';
      doorReleaseButtonText = 'cancel';
    }

    let localAudioButtonIcon, localAudioButtonClass, localAudioButtonText;
    if (this.webrtcStateholder.localAudioEnabled) {
      localAudioButtonIcon = "mdi:microphone";
      localAudioButtonClass = "speaking";
      localAudioButtonText = "speaking";
    }
    else {
      localAudioButtonIcon = "mdi:microphone";
      localAudioButtonClass = "";
      localAudioButtonText = "hold to speak";
    }
    if (this.webrtcStateholder.remoteAudioEnabled) ;

    // Render.
    return b`
      <ha-card>
          <div class="card-content">
            ${this.renderHeader(cameraName)}
            <div class="content-container">

              <div class="livestream-container" style="width: 100%">
                <div class="video-frame" style="${this.webrtcStateholder.cameraAspectRatio ? `--camera-aspect: ${this.webrtcStateholder.cameraAspectRatio};` : ''}">
                  <video id="remote-video" class="livestream-video" autoplay playsinline .muted=${this.uiStateholder.hookState != HOOK_STATE.OFF}></video>
                  ${this.isPackageCameraEnabled() ? b`
                    <video id="package-video" class="package-video ${this.getPackageCameraPosition()}" ?hidden=${!this.getPackageCameraStream()} autoplay playsinline .muted=${true}></video>
                  ` : ''}
                  ${videoVisibility.shown ? '' : b`
                    <div class="video-cover" @click=${() => this.watchVideo()}>
                      <ha-icon icon="mdi:motion-sensor"></ha-icon>
                      <span>The live video shows when someone's at the door.<br>Tap to watch now.</span>
                    </div>
                  `}
                </div>
              </div>

              <div class="livestream-controls">
                <div id="hook-button" class="livestream-control large hook ${hookButtonClass}" @click="${(ev) => this.toggleHookState()}">
                  <div class="control-icon">
                    <ha-icon icon="${hookButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${hookButtonText}</span>
                </div>
                <div class="livestream-control large local-audio ${localAudioButtonClass}"
                  @pointerdown="${(ev) => this.startTalking(ev)}"
                  @pointerup="${(ev) => this.stopTalking()}"
                  @pointercancel="${(ev) => this.stopTalking()}"
                  @pointerleave="${(ev) => this.stopTalking()}"
                  @contextmenu="${(ev) => ev.preventDefault()}">
                  <div class="control-icon">
                    <ha-icon icon="${localAudioButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${localAudioButtonText}</span>
                </div>
                <div class="livestream-control large door-release ${doorReleaseButtonClass}" @click="${(ev) => this.toggleDoorReleaseState()}">
                  <div class="control-icon">
                    <ha-icon icon="${doorReleaseButtonIcon}" class="info-icon"></ha-icon>
                  </div>
                  <span class="control-label">${doorReleaseButtonText}</span>
                </div>
              </div>
            </div>
          </div>
          ${this.talkbackError ? b`<div class="talkback-error-details">Talkback error: ${this.talkbackError.message}</div>` : ''}
          ${this.livestreamError ? b`<div class="livestream-error-details">Live Stream error: ${this.livestreamError.message}</div>` : ''}
          <!--
          <div class="livestream-level">
            <ha-icon icon="mdi:volume-medium"></ha-icon>
            <progress id="remote-audio-level" value="0" max="100"></progress>
          </div>
          <div class="livestream-level">
            <ha-icon icon="mdi:microphone-outline"></ha-icon>
            <progress id="local-audio-level" value="0" max="100"></progress>
          </div>
          -->
          ${this.renderSettings()}
        </ha-card>
    `;
  }

  updated(changedProperties) {

    const remoteVideoElem = this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem && this.webrtcStateholder.remoteStream && remoteVideoElem.srcObject != this.webrtcStateholder.remoteStream) {
      remoteVideoElem.srcObject = this.webrtcStateholder.remoteStream;
    }

    const packageVideoElem = this.shadowRoot.getElementById('package-video');
    if (packageVideoElem) {
      const packageStream = this.getPackageCameraStream();
      if (packageVideoElem.srcObject != packageStream) {
        packageVideoElem.srcObject = packageStream;
      }
    }

    this.fitVideoToViewport();
  }

  isPackageCameraEnabled() {
    return packageCameraQuality(this.getSettings()) != PACKAGE_CAMERA_NONE;
  }

  getPackageCameraPosition() {
    const position = this.getSettings().package_camera_position;
    return PACKAGE_CAMERA_POSITIONS.includes(position) ? position : PACKAGE_CAMERA_DEFAULT_POSITION;
  }

  /**
   * Ask the camera for its package camera (channel 0, lens 2) over the api:2 data channel. This is sent
   * once the main stream is up, so the two renegotiations don't overlap. The camera replies with an
   * msid, then renegotiates to add the track (see the ontrack handler). Cameras without a package
   * camera just never send a track, and the overlay stays hidden. (Lens 2 at channel 1 or 2 sends
   * the main camera, so the package camera is only shown at high resolution.)
   */
  requestPackageCameraStream() {
    const ws = this.webrtcStateholder;
    if (!this.isPackageCameraEnabled() || ws.livestream02Stateholder || !ws.isReady()
      || !ws.api2DcStateholder || !ws.api2DcStateholder.openEndUtc) {
      return;
    }
    ws.packageCameraQuality = packageCameraQuality(this.getSettings());
    ws.livestream02Stateholder = this.sendLivestreamRequest(ws.api2DcStateholder, 0, 2);
  }

  /** The package camera's video as its own MediaStream, once both its msid and its track have arrived. */
  getPackageCameraStream() {
    const ws = this.webrtcStateholder;
    if (ws.packageStream) {
      return ws.packageStream;
    }
    const msid = ws.livestream02Stateholder && ws.livestream02Stateholder.msid;
    if (!msid) {
      return null;
    }

    let videoTrack = null;
    for (const [streamId, stream] of ws.receivedStreams) {
      if (streamId.indexOf(msid) >= 0 && stream.getVideoTracks().length) {
        videoTrack = stream.getVideoTracks()[0];
        break;
      }
    }
    if (!videoTrack && ws.peerConnection) {
      for (const transceiver of ws.peerConnection.getTransceivers()) {
        const track = transceiver.receiver && transceiver.receiver.track;
        if (track && track.kind == 'video' && track.id.indexOf(msid) >= 0) {
          videoTrack = track;
          break;
        }
      }
    }
    if (!videoTrack) {
      return null;
    }

    ws.packageStream = new MediaStream([videoTrack]);
    return ws.packageStream;
  }

  playDoorbell() {

    // This device's chime (see settings.js): none, built in, a doorbell ringtone or a sound file.
    this.deviceSettingsReady()
      .then(() => playChime(this.hass, this.getSettings().chime, this.cameraEntityId))
      .then(played => {
        if (played) {
          this.logToHomeAssistant('info', 'Doorbell chime playing');
        }
      })
      .catch(error => {
        // NotAllowedError: the browser's autoplay policy blocked audio before any user interaction.
        // NotSupportedError / network errors: the sound couldn't be loaded.
        console.warn("unifi-protect-door-entry-card.playDoorbell - unable to play doorbell chime: ", error);
        this.logToHomeAssistant('warning', `Doorbell chime failed: ${error.name}: ${error.message}`);
      });

  }

  /**
   * Write a message to the Home Assistant log (Settings > System > Logs), tagged with this device's
   * browser_mod ID, so behaviour on the wall tablets can be seen without remote debugging.
   */
  logToHomeAssistant(level, message) {
    let browserId = null;
    try {
      browserId = window.localStorage.getItem('browser_mod-browser-id');
    }
    catch (e) {
      // localStorage unavailable.
    }
    if (!this.hass) {
      return;
    }
    this.hass.callService('system_log', 'write', {
      logger: 'unifi_protect_door_entry_card',
      level: level,
      message: `[${browserId ?? 'unknown device'}] ${message}`,
    }).catch(() => {
      // Logging is best effort.
    });
  }

  applyStateChanges() {

    this.applyDoorReleaseStateChanges();

    // NOTE: Doorbell state is checked earlier in render(), before the WebRTC connection is ready.

  }

  /**
   * Whether to show the live video. Without preview_when_motion_detected it always shows. With it,
   * the card stays connected but covers the video until someone's at the door: while the doorbell
   * detects motion and for a short while after, after a ring, during a call, while talking or while
   * the door is released, or after tapping the cover to watch.
   *
   * Returns { shown, checkAt }: checkAt is when the answer next changes by itself, or null.
   */
  getVideoVisibility(now) {
    if (!this.configStateholder.previewWhenMotionDetected) {
      return { shown: true, checkAt: null };
    }

    const ui = this.uiStateholder;
    if (ui.hookState == HOOK_STATE.OFF
      || this.webrtcStateholder.localAudioEnabled
      || ui.doorReleaseState != DOORRELEASE_STATE.LOCKED) {
      return { shown: true, checkAt: null };
    }

    let until = ui.watchVideoUntil;
    const ring = this.configStateholder.doorbellEventLastFired;
    if (ring) {
      until = Math.max(until, ring + RING_PREVIEW_MS);
    }
    const motionEntity = this.configStateholder.motionEntity;
    const motion = motionEntity && this.hass.states[motionEntity.entity_id];
    if (motion && motion.state == 'on') {
      return { shown: true, checkAt: null };
    }
    if (motion && motion.state == 'off') {
      const motionEnded = Date.parse(motion.last_changed);
      if (!isNaN(motionEnded)) {
        until = Math.max(until, motionEnded + MOTION_PREVIEW_LINGER_MS);
      }
    }

    return until > now ? { shown: true, checkAt: until } : { shown: false, checkAt: null };
  }

  /** Re-render when the video's visibility changes by itself, such as when a ring's preview ends. */
  scheduleVideoCheck(checkAt) {
    window.clearTimeout(this._videoCheckTimeout);
    this._videoCheckTimeout = null;
    if (checkAt) {
      this._videoCheckTimeout = window.setTimeout(() => {
        this._videoCheckTimeout = null;
        this.requestUpdate();
      }, Math.max(0, checkAt - Date.now()) + 100);
    }
  }

  /** Tapping the cover over the video: show it for a while. */
  watchVideo() {
    const now = Date.now();
    this.uiStateholder.lastInteractionUtc = now;
    this.uiStateholder.watchVideoUntil = now + WATCH_PREVIEW_MS;
    this.requestUpdate();
  }

  applyDoorbellStateChanges() {

    if (!this.configStateholder.doorbellEventEntity) {
      if (!this.doorbellEntityMissingLogged) {
        this.doorbellEntityMissingLogged = true;
        this.logToHomeAssistant('warning', "No doorbell event entity found on the camera's device; the chime is disabled");
      }
      return;
    }

    let hassState = this.hass.states[this.configStateholder.doorbellEventEntity.entity_id];

    // An event entity's state is the timestamp of its last event, or 'unknown' / 'unavailable'
    // before the first event or while the integration is down. Only a valid timestamp is a ring.
    if (!hassState || hassState.state == 'unavailable' || hassState.state == 'unknown') {
      return;
    }

    let doorbellEventFired = Date.parse(hassState.state);
    if (isNaN(doorbellEventFired) || doorbellEventFired == this.configStateholder.doorbellEventLastFired) {
      return;
    }
    const isFirstCheck = this.configStateholder.doorbellEventLastFired === undefined;
    this.configStateholder.doorbellEventLastFired = doorbellEventFired;

    // Only chime for a recent ring. The window has to cover a tablet waking and loading the whole
    // dashboard after it is woken to this card.
    const ageMs = Date.now() - doorbellEventFired;
    if (ageMs > DOORBELL_CHIME_WINDOW_MS) {
      // On a fresh page load, an old ring is normal; only one from the last couple of minutes is worth
      // reporting (it suggests the page took too long to load after the ring).
      if (!isFirstCheck || ageMs < 120000) {
        this.logToHomeAssistant('warning', `Ring not chimed: ${Math.round(ageMs / 1000)}s old (limit ${DOORBELL_CHIME_WINDOW_MS / 1000}s)`);
      }
      return;
    }
    this.logToHomeAssistant('info', `Ring detected ${Math.round(ageMs / 100) / 10}s after it happened; playing chime`);

    window.setTimeout(()=> {
      this.playDoorbell();
    }, 10);

  }

  applyDoorReleaseStateChanges() {

    if (!this.configStateholder.doorReleaseEntity) {
      return;
    }

    let hassState = this.hass.states[this.configStateholder.doorReleaseEntity.entity_id];
    if (hassState.last_changed == this.configStateholder.doorReleaseEntityLastChanged) {
      return;
    }
    this.configStateholder.doorReleaseEntityLastChanged = hassState.last_changed;

    let now = Date.now();
    if (hassState.state == 'off') {
      console.log("unifi-protect-door-entry-card.applyDoorReleaseStateChanges - changing to LOCKED."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.uiStateholder.doorReleaseState = DOORRELEASE_STATE.LOCKED;
    }
    else {
      console.log("unifi-protect-door-entry-card.applyDoorReleaseStateChanges - changing to UNLOCKED."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.uiStateholder.doorReleaseState = DOORRELEASE_STATE.UNLOCKED;
    }
  }

  /**
   * The card's door, from the integration: its name, doorbell camera and door release. Loaded once
   * (see setConfig), then loadConfig carries on with it.
   */
  loadDoor() {
    const holder = this.configStateholder;
    if (holder.door) {
      return holder.door;
    }
    if (holder.doorRequest || holder.doorFailed) {
      return null;
    }
    const deviceId = this._config.door;
    const request = this.hass.callWS({ type: WS_TYPE_DOOR_GET, device_id: deviceId });
    holder.doorRequest = request;
    request
      .then(door => {
        if (this.configStateholder.doorRequest !== request) {
          return;
        }
        this.configStateholder.door = door;
        this.configStateholder.doorRequest = null;
        this.requestUpdate();
      })
      .catch(error => {
        if (this.configStateholder.doorRequest !== request) {
          return;
        }
        console.warn("unifi-protect-door-entry-card.loadDoor - couldn't load the door: ", error);
        this.configStateholder.doorRequest = null;
        this.configStateholder.doorFailed = true;
        this.configStateholder.errorFeedback = error?.code == 'not_loaded'
          ? "The UniFi Protect Door Entry integration isn't loaded"
          : (error?.message || "Door not found in the UniFi Protect Door Entry integration");
        this.configStateholder.state = CONFIG_STATE.ERROR;
        this.requestUpdate();
        // Try again: the integration may still be starting, or the door being reconfigured.
        window.clearTimeout(this._doorRetryTimeout);
        this._doorRetryTimeout = window.setTimeout(() => {
          this.configStateholder.doorFailed = false;
          this.requestUpdate();
        }, DOOR_RETRY_MS);
      });
    return null;
  }

  loadConfig() {

    // The doorbell camera and door release: the door's, or the card's own options (cards set up
    // before doors could be chosen).
    let cameraEntityId = this._config.camera_entity_id;
    let doorReleaseEntityId = this._config.door_release_entity_id;
    if (this._config.door) {
      const door = this.loadDoor();
      if (!door) {
        return;
      }
      cameraEntityId = door.camera_entity_id;
      doorReleaseEntityId = door.release_entity_id;
    }
    else if (!cameraEntityId) {
      this.configStateholder.errorFeedback = "Choose a door in the card's settings";
      this.configStateholder.state = CONFIG_STATE.ERROR;
      return;
    }
    this.configStateholder.cameraEntityId = cameraEntityId;

    // Load the camera config.
    this.configStateholder.cameraEntity = this.hass.entities[cameraEntityId];
    if (!this.configStateholder.cameraEntity) {
      this.configStateholder.errorFeedback = "Camera not found in Home Assistant";
      this.configStateholder.state = CONFIG_STATE.ERROR;
      return;
    }
    const cameraDeviceId = this.configStateholder.cameraEntity.device_id;
    this.configStateholder.cameraDevice = this.hass.devices[cameraDeviceId];

    this.configStateholder.previewWhenMotionDetected = this._config.preview_when_motion_detected == true;

    // Find the motion detection entity.
    for (let entityId in this.hass.entities) {
      let entity = this.hass.entities[entityId];
      if (entity.device_id != cameraDeviceId) {
        continue;
      }

      if (entityId.indexOf('binary_sensor.') == 0
        && entityId.indexOf('_motion') > 0) {
          this.configStateholder.motionEntity = entity;
      }

      if (entityId.indexOf('event.') == 0
        && entityId.indexOf('_doorbell') > 0) {
          this.configStateholder.doorbellEventEntity = entity;
      }
    }

    // Load the doorbell config.
    // const doorbellEntityId = this._config.doorbell_entity_id;
    // this.configStateholder.doorbellEntity = this.hass.entities[doorbellEntityId];
    // if (!this.configStateholder.doorbellEntity) {
    //   this.configStateholder.errorFeedback = "Doorbell not found in Home Assistant";
    //   this.configStateholder.state = CONFIG_STATE.ERROR;
    //   return;
    // }

    // Load the door release config.
    this.configStateholder.doorReleaseEntity = this.hass.entities[doorReleaseEntityId];
    if (!this.configStateholder.doorReleaseEntity) {
      this.configStateholder.errorFeedback = "Door release not found in Home Assistant";
      this.configStateholder.state = CONFIG_STATE.ERROR;
      return;
    }

    // Done.
    this.configStateholder.state = CONFIG_STATE.LOADED;
  }

  /**
   * The card heading: the 'title' config option if set, otherwise the door's or the camera's name.
   */
  getTitle() {
    const configured = this._config && this._config.title;
    if (typeof configured === 'string' && configured.trim()) {
      return configured;
    }
    if (this.configStateholder.door) {
      return this.configStateholder.door.name;
    }
    const doorDevice = this._config?.door && this.hass?.devices?.[this._config.door];
    if (doorDevice) {
      return doorDevice.name_by_user ?? doorDevice.name;
    }
    const device = this.configStateholder.cameraDevice;
    return device ? (device.name_by_user ?? device.name) : "Unifi Protect Door Entry";
  }

  renderConfigError() {
    return b`
        <ha-card>
          <h1>${this.getTitle()}</h1>
          <div class="serverstate-error-message">Camera configuration error</div>
          <div class="serverstate-error-feedback">${this.configStateholder.errorFeedback}</div>
        </ha-card>
      `;
  }

  doWebtrcHandshake() {

    if (this.webrtcStateholder.state == WEBRTC_STATE.DISCONNECTED) {
      // We haven't started connecting yet:
      // - start the bootstrapping phase
      let now = Date.now();
      console.log("unifi-protect-door-entry-card.openAndRenderWebrtcConnection - starting 'bootstrapping' phase."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      );
      this.startWebrtcBootstrapping();
    }

    if (this.webrtcStateholder.state == WEBRTC_STATE.BOOTSTRAPPING) {
      // We're busy bootstrapping ...

      // Send the webrtc_start_bootstrapping request once the negotiationneeded event is fired.
      if (!this.webrtcStateholder.bootstrapRequestUtc && this.webrtcStateholder.negotiationneededEventUtc) {
        this.continueWebrtcBootstrapping();
      }

      // Proceed to the 'connecting' phase once the 'spdcomplete' message is received from the UFP server:
      else if (this.webrtcStateholder.sdpCompleteReceivedUtc) {
        // The bootstrapping phase is complete:
        // - proceed to the connecting phase
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.openAndRenderWebrtcConnection - proceeding to 'connecting' phase."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        );
        this.webrtcStateholder.state = WEBRTC_STATE.CONNECTING;
        this.endWebrtcBootstrapping();
      }

    }

    if (this.webrtcStateholder.state == WEBRTC_STATE.CONNECTING) {

      // We're busy connecting ...

      // Open the signaling and api data channels if we haven't already done so.
      if (!this.webrtcStateholder.signalingDcStateholder) {
        this.openDataChannels();
      }

      // Send 'livestream' requests once the data channels have opened.
      if (this.webrtcStateholder.api1DcStateholder.openEndUtc && !this.webrtcStateholder.livestream00Stateholder) {
        // The main camera (lens 0) at this device's quality.
        const ws = this.webrtcStateholder;
        ws.videoQuality = this.getVideoQuality();
        const channel = VIDEO_QUALITY_CHANNELS[ws.videoQuality];
        const channelDetails = (ws.cameraChannels || []).find(ch => ch.id == channel);
        if (channelDetails && channelDetails.width && channelDetails.height) {
          ws.cameraAspectRatio = channelDetails.width / channelDetails.height;
        }
        ws.livestream00Stateholder = this.sendLivestreamRequest(ws.api1DcStateholder, channel, 0);
      }
      // if (this.webrtcStateholder.api2DcStateholder.openEndUtc && !this.webrtcStateholder.livestream02Stateholder) {
      //   this.webrtcStateholder.livestream02Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api2DcStateholder, 0, 2);
      // }
      // if (this.webrtcStateholder.api1DcStateholder.openEndUtc && !this.webrtcStateholder.livestream20Stateholder) {
      //   this.webrtcStateholder.livestream20Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api1DcStateholder, 2, 0);
      // }

      // Send a 'talkback' request once we have the MSID for channel 2, lens 0.
      // if (this.webrtcStateholder.livestream20Stateholder && this.webrtcStateholder.livestream20Stateholder.msid && !this.webrtcStateholder.talkbackStateholder) {
      //   this.webrtcStateholder.talkbackStateholder = this.sendTalkbackRequest();
      // }

    }

    // The handshake process ends once a response to the talkback request has been received.
    if (this.webrtcStateholder.livestream00Stateholder && this.webrtcStateholder.livestream00Stateholder.msid) {
      this.webrtcStateholder.state = WEBRTC_STATE.READY;
    }
  }

  renderWebrtcState() {

    const title = this.getTitle();


    let message, feedback = "";
    if (this.webrtcStateholder.state == WEBRTC_STATE.DISCONNECTED) {
      message = "Connecting to Unifi Protect integration ...";
    }
    else if (this.webrtcStateholder.state == WEBRTC_STATE.BOOTSTRAPPING) {
      message = "Connecting to Unifi Protect integration ...";
    }
    else {
      message = "Connecting to camera ...";
    }

    return b`
      <ha-card>
        <div class="card-content">
          ${this.renderHeader(title)}
          <div class="content-container">
            <div class="livestream-container" style="width: 100%">
              <ha-icon class="livestream-placeholder" icon="mdi:camera-off-outline"></ha-icon>
            </div>
            <div class="serverstate-error-message">${message}</div>
            <div class="serverstate-error-feedback">${feedback}</div>
          </div>
        </div>
        ${this.renderSettings()}
      </ha-card>
    `;

  }

  getRetryMessage() {
    if (this.serverStateholder.reconnectUtc <= 0) {
      return "";
    }
    let secondsRemaining = Math.trunc((this.serverStateholder.reconnectUtc - Date.now()) / 1000);
    return secondsRemaining <= 1 ? "Retrying now ..." : "Retrying in " + secondsRemaining + " seconds";

  }

  async startWebrtcBootstrapping() {

    this.webrtcStateholder.state = WEBRTC_STATE.BOOTSTRAPPING;
    this.webrtcStateholder.bootstrappingStartUtc = Date.now();

    // Generate a unique client id.
    const clientId = this.generateUniqueId();
    this.webrtcStateholder.clientId = clientId;

    // Create a RTC Peer Connection.
    const configuration = {
      iceServers: [
        {
          credential: "",
          urls: ["stun:global.stun.twilio.com:3478", "stun:stun.l.google.com:19302"],
          username: ""
        },
      ],
      iceCandidatePoolSize: 10,
    };
    const peerConnection = new RTCPeerConnection(configuration, { "optional": [{ "DtlsSrtpKeyAgreement": true }] });
    this.webrtcStateholder.peerConnection = peerConnection;
    this.webrtcStateholder.remoteStream = new MediaStream();

    // Re-evaluate the WebRTC connection status as various states change.
    peerConnection.addEventListener("negotiationneeded", (evt) => {
      this.webrtcStateholder.negotiationneededEventUtc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - negotiationneeded fired."
        + "  Utc: " + this.webrtcStateholder.negotiationneededEventUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.negotiationneededEventUtc)
      );
      this.requestUpdate();
    });
    peerConnection.addEventListener("connectionstatechange", (evt) => {
      let utc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - connectionstatechange fired."
        + "  connectionState: " + this.webrtcStateholder.peerConnection.connectionState
        + ", utc: " + utc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(utc)
      );
      this.requestUpdate();
    });
    peerConnection.addEventListener("iceconnectionstatechange", (evt) => {
      let utc = Date.now();
      console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - iceconnectionstatechange fired."
        + "  iceConnectionState: " + this.webrtcStateholder.peerConnection.iceConnectionState
        + ", utc: " + utc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(utc)
      );
      this.requestUpdate();
    });

    // Open a 'placeholder' data channel:
    // - this will cause a 'negotiationneeded' event to fire on the peer connection.
    this.webrtcStateholder.placeholderOpenStartUtc = Date.now();
    console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - opening placeholderDC."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
    );
    this.webrtcStateholder.placeholderDcStateholder = this.openDataChannel("placeholder", "placeholder");
  }

  async continueWebrtcBootstrapping() {

    const peerConnection = this.webrtcStateholder.peerConnection;
    const peerConnectionId = this.webrtcStateholder.currentPeerConnectionId;

    // Create a SDP offer:
    // - this is purely to enable data channel communication, so excludes video and audio
    // - audio & video are requested over the signaling data channel once it is connected.
    const offerOptions = {
      iceRestart: true,
      offerToReceiveAudio: 0,
      offerToReceiveVideo: 0,
    };
    const stateholder = this.webrtcStateholder;
    const sdpOffer = await peerConnection.createOffer(offerOptions);
    await peerConnection.setLocalDescription(sdpOffer);

    // Torn down while waiting (see teardownWebrtc): don't touch the new connection's state.
    if (stateholder !== this.webrtcStateholder) {
      return;
    }

    // Store the video and audio streams as they become available.
    peerConnection.ontrack = (event) => {

      if (peerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }

      let track = event.track;
      let kind = track.kind;

      let now = Date.now();
      console.log('unifi-protect-door-entry-card.continueWebrtcBootstrapping - ontrack fired'
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        + ", kind: " + kind
        + ", track: ", track
      );

      for (let str of event.streams) {
        this.webrtcStateholder.receivedStreams.set(str.id, str);
      }

      let stream = null;
      for (let str of event.streams) {
        if (str.id.indexOf(this.webrtcStateholder.livestream00Stateholder.msid) >= 0) {
          stream = str;
          break;
        }
      }
      if (!stream) {
        // Not the main lens: possibly the package camera (see getPackageCameraStream).
        this.requestUpdate();
        return;
      }

      if (kind == 'audio') {
        this.webrtcStateholder.remoteAudioStream = stream;
        event.transceiver.direction = "sendrecv";
      }
      else {
        this.webrtcStateholder.remoteVideoStream = stream;
        event.transceiver.direction = "recvonly";
      }
      this.webrtcStateholder.remoteStream.addTrack(track);

      track.addEventListener('ended', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track ended."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });
      track.addEventListener('mute', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track muted."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });
      track.addEventListener('unmute', evt => {
        let now = Date.now();
        console.log("unifi-protect-door-entry-card.startWebrtcBootstrapping - track unmuted."
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", kind: " + kind
          + ", track: ", track
          + ", evt: ", evt
        );
      });

      // this.checkWebrtcConnectedState();
    };


    // Start the handshake through the UniFi Protect Door Entry integration:
    // - it forwards the SDP offer to the UniFi Protect console
    // - and streams back the camera details ('started'), then the console's answer, ICE
    //   candidates and 'sdpcomplete'.
    // Unsubscribing (endWebrtcBootstrapping, or teardownWebrtc) ends the handshake. The promise is
    // kept in eventSubscriptions so teardownWebrtc() can unsubscribe if we never get that far.
    this.webrtcStateholder.bootstrapRequestUtc = Date.now();
    console.log("unifi-protect-door-entry-card.continueWebrtcBootstrapping - starting the WebRTC handshake."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.bootstrapRequestUtc)
    );
    const subscription = this.hass.connection.subscribeMessage(
      (message) => this.processBootstrapMessage(message),
      {
        type: WS_TYPE_WEBRTC_BOOTSTRAP,
        entity_id: this.cameraEntityId,
        client_id: this.webrtcStateholder.clientId,
        offer: sdpOffer.sdp,
      },
    );
    this.webrtcStateholder.bootstrapSubscription = subscription;
    this.webrtcStateholder.eventSubscriptions.push(subscription);
    subscription.catch(error => {
      // E.g. the integration isn't set up, the camera isn't a UniFi Protect camera, or the console
      // couldn't be reached. error.code and error.message come from the integration.
      console.warn("UnifiProtectDoorEntryCard.continueWebrtcBootstrapping - handshake failed: ", error);
      this.logToHomeAssistant('warning', `WebRTC handshake failed: ${error.code}: ${error.message}`);
    });
  }

  processBootstrapMessage(message) {
    switch (message.event) {
      case "started":
        this.processStartBootstrapResponse(message);
        break;
      case "answer":
        this.processRemoteAnswer(message.client_id, message.answer);
        break;
      case "icecandidate":
        this.processRemoteIceCandidate(message.client_id, message.seq, message.mid, message.mline_index, message.candidate);
        break;
      case "sdpcomplete":
        this.processRemoteSdpComplete(message.client_id, message);
        break;
      case "error":
        console.warn("UnifiProtectDoorEntryCard.processBootstrapMessage - handshake error: ", message);
        this.logToHomeAssistant('warning', `WebRTC handshake error: ${message.code}: ${message.message}`);
        break;
      default:
        console.log("UnifiProtectDoorEntryCard.processBootstrapMessage - ignoring message: ", message);
    }
  }

  async endWebrtcBootstrapping() {
    // Unsubscribing tells the console ICE gathering is complete and closes the signalling
    // websocket. The data channels and media carry on.
    const ws = this.webrtcStateholder;
    const subscription = ws.bootstrapSubscription;
    if (!subscription) {
      return;
    }
    ws.bootstrapSubscription = null;
    ws.eventSubscriptions = ws.eventSubscriptions.filter(s => s !== subscription);
    subscription
      .then(unsubscribe => unsubscribe())
      .catch(error => {
        console.log("UnifiProtectDoorEntryCard.endWebrtcBootstrapping - error: ", error);
      });
  }

  processStartBootstrapResponse(response) {

    this.webrtcStateholder.bootstrapResponseUtc = Date.now();
    console.log("unifi-protect-door-entry-card.processStartBootstrapResponse - webrtc_start_bootstrapping response received."
      + "  Utc: " + this.webrtcStateholder.placeholderOpenStartUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.bootstrapResponseUtc)
      + ", startBootstrapResponse: ", response
    );

    // Store the UFP camera id.
    this.serverStateholder.ufpCameraId = response.camera_id;

    // Calculate the 1st lens' aspect ratio:
    // - this is used to size the video container.
    let channel0 = response.channels[0];
    this.webrtcStateholder.cameraAspectRatio = channel0.width / channel0.height;
    // The other channels, for the aspect ratio at this device's video quality.
    this.webrtcStateholder.cameraChannels = response.channels;
  }

  processRemoteAnswer(clientId, answer) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    const now = Date.now();
    if (this.webrtcStateholder.lastRemoteAnswer == answer) {
      console.log("UnifiProtectDoorEntryCard.processRemoteAnswer - ignoring duplicate answer."
        + "  Utc: " + now
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
        + ", answer: ", answer);
        return;
    }
    this.webrtcStateholder.lastRemoteAnswer = answer;

    // Set the remote description.
    let sessionDescription = new RTCSessionDescription({ sdp: answer, type: "answer" });
    console.log("UnifiProtectDoorEntryCard.processRemoteAnswer - setting remote description."
      + "  Utc: " + now
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      + ", sessionDescription: ", sessionDescription);
    this.webrtcStateholder.peerConnection.setRemoteDescription(sessionDescription);
  }

  processRemoteIceCandidate(clientId, seq, sdpMid, sdpMLineIndex, candidate) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    // Add the ICE candidate.
    const iceCandidate = {
      candidate,
      sdpMid,
      sdpMLineIndex
    };
    const now = Date.now();
    console.log("UnifiProtectDoorEntryCard.processWebrtcIceCandidate - adding ICE candidate."
      + "  Utc: " + now
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
      + ", icecandidate: " , iceCandidate);
    this.webrtcStateholder.peerConnection.addIceCandidate(new RTCIceCandidate(iceCandidate));
  }

  processRemoteSdpComplete(clientId, data) {
    if (clientId != this.webrtcStateholder.clientId) {
      return;
    }

    this.webrtcStateholder.sdpCompleteReceivedUtc = Date.now();
    console.log("unifi-protect-door-entry-card.sdpCompleteReceivedUtc - sdpcomplete received."
      + "  Utc: " + this.webrtcStateholder.sdpCompleteReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.sdpCompleteReceivedUtc)
      + ", data: ", data
    );

    this.requestUpdate();
  }

  checkWebrtcConnectedState() {

    if (this.webrtcStateholder.state == WEBRTC_STATE.CONNECTING) {

      if (this.webrtcStateholder.peerConnection.signalingState == 'stable' && this.webrtcStateholder.remoteVideoStream != null) {
        this.webrtcStateholder.state = WEBRTC_STATE.READY;

        // If we have been waiting for the streams to become available before showing the livestream, then
        // go ahead and show it.
        if (this.webrtcStateholder.pendingWithVideo != null) {
          this.setLivestream(this.webrtcStateholder.pendingWithVideo, this.webrtcStateholder.pendingWithAudio, this.webrtcStateholder.pendingTriggeredBy);
        }
        this.requestUpdate();
      }
    }

  }

  openDataChannels() {
    this.webrtcStateholder.signalingDcStateholder = this.openDataChannel("ws:/api/ws/webrtc/signaling", "signaling", this.processSignalingMessage);
    this.webrtcStateholder.api1DcStateholder = this.openDataChannel("api:1", "api1", this.processApi1Message);
    this.webrtcStateholder.api2DcStateholder = this.openDataChannel("api:2", "api2", this.processApi2Message);
  }

  openDataChannel(label, dcName, messageProcessingFunction) {

    const currentPeerConnectionId = this.webrtcStateholder.currentPeerConnectionId;
    const dcStateholder = new WebrtcDataChannelStateholder(label, dcName);

    dcStateholder.openStartUtc = Date.now();

    const dataChannel = this.webrtcStateholder.peerConnection.createDataChannel(label);
    dcStateholder.dataChannel = dataChannel;

    dataChannel.onopen = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.openEndUtc = Date.now();

      this.requestUpdate();
    };

    dataChannel.onclose = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.closeUtc = Date.now();
    };

    dataChannel.onerror = (e) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.lastError = e;
      dcStateholder.lastErrorUtc = Date.now();
      console.warn("unifi-protect-door-entry-card.openDataChannel - error event fired."
        + "  Utc: " + dcStateholder.lastErrorUtc
        + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(dcStateholder.lastErrorUtc)
        + ", dcName: " + dcName
        + ", error: ", e
      );
    };

    dataChannel.onmessage = (evt) => {
      if (currentPeerConnectionId != this.webrtcStateholder.currentPeerConnectionId) {
        return;
      }
      dcStateholder.lastMessageUtc = Date.now();
      if (messageProcessingFunction instanceof Function) {
        messageProcessingFunction.call(this, evt.data);
      }
    };

    return dcStateholder;

  }

  sendLivestreamRequest(dataChannelStateholder, channel, lens, callback) {

    const requestId = this.generateUniqueId();
    const livestreamStateholder = new LivestreamStateholder(channel, lens, requestId, callback);

    const cameraId = this.serverStateholder.ufpCameraId;
    const sessionId = this.serverStateholder.sessionId;
    const path = `/proxy/protect/api/tcp/livestream?camera=${cameraId}&channel=${channel}&lens=${lens}&requestId=${requestId}&sessionId=${sessionId}&source=ucore&type=fmp4`;
    const body = {
        "id": requestId,
        "type": "httpRequest",
        "path": path,
        "method": "GET",
        "headers": {
            "content-length": 0
        }
    };

    livestreamStateholder.requestSentUtc = Date.now();

    this.sendBinme(dataChannelStateholder.dataChannel, body, BINME_BODY, BINME_JSON, true);
    this.sendBinme(dataChannelStateholder.dataChannel, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

    return livestreamStateholder;
  }

  sendTalkbackRequest(callback) {

    const requestId = this.generateUniqueId();
    const talkbackStateholder = new TalkbackStateholder(2, 0, requestId, callback);
    // talkbackStateholder.requestSentUtc = Date.now();
    // talkbackStateholder.msid = 'xxxx';
    // return talkbackStateholder;
    
    const cameraId = this.serverStateholder.ufpCameraId;
    const talkbackRequestPath = `/proxy/protect/api/tcp/talkback?source=ucore&camera=${cameraId}&msId=${this.webrtcStateholder.livestream20Stateholder.msid}`;
    const talkbackRequestBody = {
      "id": requestId,
      "type": "httpRequest",
      "path": talkbackRequestPath,
      "method": "GET",
      "headers": {
        "content-length": 0
      }
    };
    
    talkbackStateholder.requestSentUtc = Date.now();

    this.sendBinme(this.webrtcStateholder.api1DcStateholder.dataChannel, talkbackRequestBody, BINME_BODY, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.api1DcStateholder.dataChannel, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

    return talkbackStateholder;
  }

  sendRemoveTrackRequest(msid) {

    this.webrtcStateholder.removeSentUtc = Date.now();
    let body = {
      type: "remove",
      msid: msid
    };

    console.log("unifi-protect-door-entry-card.muteAudio - sending remove request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.removeSentUtc)
      + ", msid: ", msid
      + ", body: ", body
    );

    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(body), BINME_BODY, BINME_TEXT, true);
  }

  processSignalingMessage(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.signalingDcStateholder, null, arrayBuffer);
  }

  processApi1Message(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.api1DcStateholder, this.webrtcStateholder.livestream00Stateholder, arrayBuffer);
  }

  processApi2Message(arrayBuffer) {
    this.processDataChannelMessage(this.webrtcStateholder.api2DcStateholder, this.webrtcStateholder.livestream02Stateholder, arrayBuffer);
  }

  processDataChannelMessage(dcStateholder, livestreamStateHolder, arrayBuffer) {
    const uint8Buff = new Uint8Array(arrayBuffer);
    const dataView = new DataView(arrayBuffer);

    let offset = 0;
    let lastHeaderId;

    const now = Date.now();
    while (offset < uint8Buff.length) {
      const type = dataView.getUint8(offset++);
      const format = dataView.getUint8(offset++);
      const isCompressedByte = !!dataView.getUint8(offset++);
      dataView.getUint8(offset++);
      const len = dataView.getUint32(offset);
      offset += 4;

      const payload = uint8Buff.slice(offset, offset+len);
      offset += len;

      const inflated = isCompressedByte ? pako.inflate(payload) : payload;

      let decoded = new TextDecoder('utf-8').decode(inflated);
      if (format == BINME_JSON) {
        decoded = JSON.parse(decoded);
      }

      if (type == BINME_HEADER) {
        lastHeaderId = decoded.id;
      }
      else if (type == BINME_BODY) {
        if (typeof decoded == 'string') {
          decoded = JSON.parse(decoded);
        }

        if (decoded.msid) {
          let msidStateholder;
          if (this.webrtcStateholder.livestream00Stateholder && this.webrtcStateholder.livestream00Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream00Stateholder;
          }
          else if (this.webrtcStateholder.livestream02Stateholder && this.webrtcStateholder.livestream02Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream02Stateholder;
          }
          else if (this.webrtcStateholder.livestream20Stateholder && this.webrtcStateholder.livestream20Stateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.livestream20Stateholder;
          }
          else if (this.webrtcStateholder.talkbackStateholder && this.webrtcStateholder.talkbackStateholder.requestId == lastHeaderId) {
            msidStateholder = this.webrtcStateholder.talkbackStateholder;
          }
          else {
            console.warn("unifi-protect-door-entry-card.processDataChannelMessage - msid response received with unknown request id."
              + "  Utc: " + now
              + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
              + ", dataChannel: " + dcStateholder.name
              , ", data: ", decoded
            );
            return;
          }
          this.processRemoteMsid(dcStateholder, msidStateholder, lastHeaderId, decoded.msid);
        }

        if (decoded.type == 'offer') {
          this.processRemoteOffer(dcStateholder, livestreamStateHolder, lastHeaderId, decoded.offer);
        }
      }
    }

  }

  processRemoteMsid(dcStateholder, msidStateholder, headerId, msid) {

    msidStateholder.responseReceivedUtc = Date.now();
    msidStateholder.msid = msid;

    console.log("unifi-protect-door-entry-card.processRemoteMsid - got msid."
      + "  Utc: " + msidStateholder.responseReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(msidStateholder.responseReceivedUtc)
      + ", dataChannel: " + dcStateholder.name
      + ", stateholder: " + msidStateholder.name
      + ", msid: " + msid
    );

    if (msidStateholder.callback) {
      msidStateholder.callback.call(this, msid);
    }

    this.requestUpdate();

  }

  processRemoteOffer(dcStateholder, livestreamStateHolder, headerId, offer) {

    this.webrtcStateholder.remoteOfferReceivedUtc = Date.now();
    console.log("unifi-protect-door-entry-card.processRemoteOffer - got offer."
      + "  Utc: " + this.webrtcStateholder.remoteOfferReceivedUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.remoteOfferReceivedUtc)
      + ", dataChannel: " + dcStateholder.name
      + ", offer: ", offer
    );

    this.webrtcStateholder.setRemoteDescriptionStartUtc = Date.now();
    this.webrtcStateholder.peerConnection.setRemoteDescription(new RTCSessionDescription({ sdp: offer, type: "offer" }))
        .then(() => {
          this.webrtcStateholder.setRemoteDescriptionEndUtc = Date.now();

          // Tweak the audio tracks.
          this.configureTranceivers(null, 'audio', 'sendrecv');

          // Respond with an answer.
          this.webrtcStateholder.createAnswerStartUtc = Date.now();
          this.webrtcStateholder.peerConnection.createAnswer()
            .then((answer) => {
              this.webrtcStateholder.createAnswerEndUtc = Date.now();
              console.log("unifi-protect-door-entry-card.processRemoteOffer - sending answer."
                + "  Utc: " + this.webrtcStateholder.createAnswerEndUtc
                + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.createAnswerEndUtc)
                + ", dataChannel: " + dcStateholder.name
                + ", answer: ", answer
              );

              this.webrtcStateholder.setLocalDescriptionUtc = Date.now();
              this.webrtcStateholder.peerConnection.setLocalDescription(answer);

              this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
              this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(answer), BINME_BODY, BINME_TEXT, true);
              //this.sendBinme(signalingDc, new ArrayBuffer(0), BINME_BODY, BINME_BINARY, true);

            })
            .catch((e) => {
              const now = Date.now();
              console.log("unifi-protect-door-entry-card.processRemoteOffer - error creating SDP answer to remote offer"
                + "  Utc: " + now
                + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
                + ", error: ", e
              );
            });

        });

  }

  toggleHookState() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    if (this.webrtcStateholder.state != WEBRTC_STATE.READY) {
      return;
    }

    // Clear any auto-hangup timer.
    if (this.uiStateholder.hookHangupTimeout) {
      window.clearTimeout(this.uiStateholder.hookHangupTimeout);
      this.uiStateholder.hookHangupTimeout = null;
    }

    // Toggle the state.
    if (this.uiStateholder.hookState == HOOK_STATE.OFF) {
      this.uiStateholder.hookState = HOOK_STATE.ON;
      this.webrtcStateholder.remoteAudioUserMuted = true;
      this.webrtcStateholder.remoteAudioEchoMuted = true;
      this.configureRemoteVideoAndAudio(false, false);
    }
    else {
      // Answering stops the chime, and any repeats still to come.
      stopChime();
      this.uiStateholder.hookState = HOOK_STATE.OFF;
      this.webrtcStateholder.remoteAudioUserMuted = false;
      this.webrtcStateholder.remoteAudioEchoMuted = false;
      this.configureRemoteVideoAndAudio(true, true);
    }

    // Start a auto-hangup timer if appropriate.
    if (this.uiStateholder.hookState == HOOK_STATE.OFF && this.configStateholder.hookAutoHangupTimeout) {
      this.uiStateholder.hookHangupTimeout = window.setTimeout(() => {
        this.uiStateholder.hookHangupTimeout = null;
        if (this.uiStateholder.hookState != HOOK_STATE.ON) {
          this.toggleHookState();
        }
      }, this.configStateholder.hookAutoHangupTimeout);
    }

    this.requestUpdate();
  }

  startTalking(ev) {

    this.uiStateholder.lastInteractionUtc = Date.now();

    // Primary button / touch / pen only.
    if (ev.button != 0) {
      return;
    }
    ev.preventDefault();

    this.configureLocalAudio(true);
    this.requestUpdate();
  }

  stopTalking() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    if (!this.webrtcStateholder.localAudioEnabled) {
      return;
    }

    this.configureLocalAudio(false);
    this.requestUpdate();
  }

  toggleRemoteAudio() {
    this.webrtcStateholder.remoteAudioUserMuted = !this.webrtcStateholder.remoteAudioUserMuted;
    this.configureRemoteVideoAndAudio(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
    this.requestUpdate();
  }

  toggleDoorReleaseState() {

    this.uiStateholder.lastInteractionUtc = Date.now();

    this.setDoorRelease(this.uiStateholder.doorReleaseState == DOORRELEASE_STATE.LOCKED ? true : false);

    // NOTE: There is no need to call requestUpdate() because of the resulting HASS state change.
  }

  async setDoorRelease(locked) {
    // Clear any existing auto-reset timer. 
    if (this.uiStateholder.doorReleaseResetTimeout) {
      window.clearTimeout(this.uiStateholder.doorReleaseResetTimeout);
      this.uiStateholder.doorReleaseResetTimeout = null;
    }

    // If a door is set up for this doorbell in the integration, it releases the door: with the
    // door's release time, its checks that the release turned off, and its notifications.
    if (this.configStateholder.doorManagedByIntegration !== false) {
      try {
        await this.hass.callService(
          INTEGRATION_DOMAIN,
          locked ? "release_door" : "end_door_release",
          this._config.door ? { door: this._config.door } : { camera_entity_id: this.cameraEntityId },
          undefined,
          false,
        );
        this.configStateholder.doorManagedByIntegration = true;
        return;
      } catch (error) {
        if (error?.translation_key !== "door_not_configured") {
          this.logToHomeAssistant('warning', `Door release failed: ${error?.message ?? error}`);
          return;
        }
        // No door set up for this doorbell: switch the door release directly, as below.
        this.configStateholder.doorManagedByIntegration = false;
      }
    }

    // Ask HA to set the entity state.
    this.hass.callService("homeassistant", locked ? "turn_on" : "turn_off", {
      entity_id: this.configStateholder.doorReleaseEntity.entity_id,
    });

    // Set-up an auto-reset timer if required.
    if (locked && this.configStateholder.doorReleaseAutoResetTimeout) {
      this.uiStateholder.doorReleaseResetTimeout = window.setTimeout(() => {
        this.uiStateholder.doorReleaseResetTimeout = null;
        if (this.uiStateholder.doorReleaseState != DOORRELEASE_STATE.LOCKED) {
          this.toggleDoorReleaseState();
        }
      }, this.configStateholder.doorReleaseAutoResetTimeout);
    }

  }

  async configureRemoteVideoAndAudio(withRemoteVideo, withRemoteAudio) {

    // Store the values and exit if the WebRTC connection isn't ready.
    if (this.webrtcStateholder.state != WEBRTC_STATE.READY) {
      this.webrtcStateholder.pendingWithRemoteVideo = withRemoteVideo;
      this.webrtcStateholder.pendingWithRemoteAudio = withRemoteAudio;
      return;
    }

    // Clear any pending values.
    this.webrtcStateholder.pendingWithRemoteVideo = null;
    this.webrtcStateholder.pendingWithRemoteAudio = null;
    this.webrtcStateholder.pendingWithLocalAudio = null;
    this.webrtcStateholder.pendingTriggeredBy = null;

    // Configure the remote video.
    const remoteVideoElem = this.shadowRoot.getElementById('remote-video');
    if (remoteVideoElem.srcObject != this.webrtcStateholder.remoteStream) {
      remoteVideoElem.srcObject = this.webrtcStateholder.remoteStream;
    }
    if (this.webrtcStateholder.remoteVideoEnabled != withRemoteVideo) {
      this.configureTracks(this.webrtcStateholder.remoteStream, this.webrtcStateholder.livestream00Stateholder.msid, 'video', true);
      this.webrtcStateholder.remoteVideoEnabled = withRemoteVideo;
    }

    // Configure the remote audio.
    // const remoteAudioElem = this.shadowRoot.getElementById('remote-audio');
    // if (remoteAudioElem.srcObject != this.webrtcStateholder.remoteAudioStream) {
    //   remoteAudioElem.srcObject = this.webrtcStateholder.remoteAudioStream;
    // }
    const remoteAudioEnabled = !this.webrtcStateholder.remoteAudioUserMuted && !this.webrtcStateholder.remoteAudioEchoMuted;
    if (remoteAudioEnabled != this.webrtcStateholder.remoteAudioEnabled) {
      this.muteRemoteAudio(!remoteAudioEnabled);
      this.configureTracks(this.webrtcStateholder.remoteStream, this.webrtcStateholder.livestream00Stateholder.msid, 'audio', withRemoteAudio);
      this.webrtcStateholder.remoteAudioEnabled = remoteAudioEnabled;
    }
    this.connectRemoteAudioLevelMeter();

  }

  async configureLocalAudio(withLocalAudio) {

    // Configure the local (talkback) audio.
    //
    // Every press and every release starts a new "talk session" (localAudioSeq). The press path
    // awaits the microphone and then waits for two data-channel responses, so the button can be
    // released (or released and pressed again) at any of those points. Each async step checks it
    // still belongs to the current session before acting, and cleans up after itself if not.
    if (this.webrtcStateholder.localAudioEnabled == withLocalAudio) {
      return;
    }
    this.webrtcStateholder.localAudioEnabled = withLocalAudio;

    if (withLocalAudio) {
      const seq = ++this.webrtcStateholder.localAudioSeq;

      try {
        await this.getLocalAudio();
      }
      catch (error) {
        console.warn("unifi-protect-door-entry-card.configureLocalAudio - unable to open microphone: ", error);
        if (seq == this.webrtcStateholder.localAudioSeq) {
          this.webrtcStateholder.localAudioEnabled = false;
          this.requestUpdate();
        }
        return;
      }

      // Released (and possibly pressed again) while waiting for the microphone.
      if (seq != this.webrtcStateholder.localAudioSeq) {
        if (!this.webrtcStateholder.localAudioEnabled) {
          this.releaseLocalAudio();
        }
        return;
      }

      // The camera's mic is muted while talking to avoid echo.
      this.muteRemoteAudio(true);
      this.webrtcStateholder.remoteAudioMutedForTalkback = true;

      this.webrtcStateholder.livestream20Stateholder = this.sendLivestreamRequest(this.webrtcStateholder.api1DcStateholder, 2, 0, (msid20) => {
        if (seq != this.webrtcStateholder.localAudioSeq) {
          return;
        }
        const talkbackStateholder = this.sendTalkbackRequest((msid) => {
          if (seq != this.webrtcStateholder.localAudioSeq || !this.webrtcStateholder.localAudioStream) {
            // Released before the talkback session was ready: close it straight away.
            this.sendRemoveTrackRequest(msid);
            return;
          }
          const firstLocalAudioTrack = this.webrtcStateholder.localAudioStream.getTracks()[0];
          this.configureTranceivers(msid, 'audio', null, firstLocalAudioTrack);
        });
        talkbackStateholder.seq = seq;
        this.webrtcStateholder.talkbackStateholder = talkbackStateholder;
      });
    }
    else {
      const stoppingSeq = this.webrtcStateholder.localAudioSeq++;

      if (this.webrtcStateholder.remoteAudioMutedForTalkback) {
        this.muteRemoteAudio(false);
        this.webrtcStateholder.remoteAudioMutedForTalkback = false;
      }

      // Close this session's talkback track if it's established. If its response is still pending,
      // the talkback callback sees the session has ended and closes it when it arrives.
      const talkbackStateholder = this.webrtcStateholder.talkbackStateholder;
      if (talkbackStateholder && talkbackStateholder.seq == stoppingSeq && talkbackStateholder.msid) {
        this.configureTranceivers(talkbackStateholder.msid, 'audio', null, null);
        this.sendRemoveTrackRequest(talkbackStateholder.msid);
      }

      // If the microphone is still opening, the press path releases it once it resolves.
      this.releaseLocalAudio();
    }

  }

  releaseLocalAudio() {

    const ws = this.webrtcStateholder;
    if (!ws.localAudioStream) {
      return;
    }

    if (ws.localAudioLevelStateholder) {
      this.disconnectAudioLevel(ws.localAudioLevelStateholder);
      ws.localAudioLevelStateholder = null;
    }
    if (ws.localAudioGainNode) {
      ws.localAudioGainNode.disconnect();
    }
    if (ws.localAudioSource) {
      ws.localAudioSource.disconnect();
    }
    if (ws.localAudioDestination) {
      ws.localAudioDestination.stream.getTracks().forEach(track => track.stop());
    }
    ws.localAudioStream.getTracks().forEach(track => track.stop());

    ws.localAudioStream = null;
    ws.localAudioGainNode = null;
    ws.localAudioSource = null;
    ws.localAudioDestination = null;
  }

  configureTracks(stream, msid, kind, enabled) {
    for (let track of stream.getTracks()) {
      if (msid && track.id.indexOf(msid) < 0) {
        continue;
      }
      if (track.kind != kind) {
        continue;
      }
      track.enabled = enabled;
    }
  }

  configureTranceivers(msid, kind, direction, senderTrack) {

    for (let transceiver of this.webrtcStateholder.peerConnection.getTransceivers()) {
      if (transceiver.stopped) {
        continue;
      }
      let receiverTrack = transceiver.receiver.track;
      if (!receiverTrack || receiverTrack.kind != kind) {
        continue;
      }
      if (msid && receiverTrack.id.indexOf(msid) < 0) {
        continue;
      }
      if (direction) {
        transceiver.direction = direction;
      }
      if (senderTrack !== undefined) {
        transceiver.sender.replaceTrack(senderTrack);
      }
    }

  }

  getLocalAudio() {

    if (this.webrtcStateholder.localAudioStream) {
      return Promise.resolve();
    }

    // Share one in-flight request, so a quick release and re-press doesn't open the mic twice.
    if (!this.webrtcStateholder.localAudioPromise) {
      this.webrtcStateholder.localAudioPromise = this.openLocalAudio()
        .finally(() => {
          this.webrtcStateholder.localAudioPromise = null;
        });
    }
    return this.webrtcStateholder.localAudioPromise;
  }

  async openLocalAudio() {

    this.webrtcStateholder.localAudioStream = await navigator.mediaDevices.getUserMedia({audio: { channelCount: 1, sampleRate: 24000, echoCancellation: false}, video: false});

    if (!this.webrtcStateholder.localAudioContext) {
      this.webrtcStateholder.localAudioContext = new AudioContext();
    }
    this.webrtcStateholder.localAudioGainNode = this.webrtcStateholder.localAudioContext.createGain();
    this.webrtcStateholder.localAudioSource = this.webrtcStateholder.localAudioContext.createMediaStreamSource(this.webrtcStateholder.localAudioStream);
    this.webrtcStateholder.localAudioDestination = this.webrtcStateholder.localAudioContext.createMediaStreamDestination();

    this.webrtcStateholder.localAudioLevelStateholder = this.connectAudioLevel("local", this.webrtcStateholder.localAudioContext, this.webrtcStateholder.localAudioSource, this.webrtcStateholder.localAudioGainNode, this.processLocalAudioLevel);
    this.webrtcStateholder.localAudioGainNode.connect(this.webrtcStateholder.localAudioDestination);

    this.webrtcStateholder.localAudioGainNode.gain.setValueAtTime(this.configStateholder.microphoneGain, this.webrtcStateholder.localAudioContext.currentTime);
  }

  connectRemoteAudioLevelMeter() {
    return;
  }

  connectAudioLevel(name, audioContext, source, destination, levelProcessor) {

    const stateholder = new AudioLevelStateholder(name);

    stateholder.scriptProcessor = audioContext.createScriptProcessor(2048, 1, 1);
    stateholder.scriptProcessor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      let i;
      let sum = 0.0;
      let clipcount = 0;
      for (i = 0; i < input.length; ++i) {
        sum += input[i] * input[i];
        if (Math.abs(input[i]) > 0.99) {
          clipcount += 1;
        }
      }
      stateholder.instant = Math.sqrt(sum / input.length);
      stateholder.slow = 0.6 * stateholder.slow + 0.4 * stateholder.instant;
      stateholder.clip = clipcount / input.length;
      // console.log("Audio level." 
      //   + "  Name: " + name 
      //   + ", instant: " + stateholder.instant 
      //   + ", slow: " + stateholder.slow 
      //   + ", clip: " + stateholder.clip);

      levelProcessor.call(this, stateholder);
    };

    source.connect(stateholder.scriptProcessor);
    stateholder.scriptProcessor.connect(destination);

    return stateholder;

  }

  disconnectAudioLevel(stateholder) {
    stateholder.scriptProcessor.disconnect();
  }

  processLocalAudioLevel(audioLevelStateholder) {

    return;

    /*
    if (audioLevelStateholder.instant > 0.02) {
      if (this.webrtcStateholder.remoteAudioEnabled) {
        const now = Date.now();
        console.log("unifi-protect-door-entry-card.processLocalAudioLevel - echo muting remote mic"
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", instant mic level: " + audioLevelStateholder.instant 
          + ", slow mic level: " + audioLevelStateholder.slow
        );
        this.webrtcStateholder.remoteAudioEchoMuted = true;
        this.configureMedia(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
        //this.toggleRemoteAudio();
        this.requestUpdate();
      }
    }
    else if (audioLevelStateholder.slow < 0.01) {
      if (this.webrtcStateholder.remoteAudioEchoMuted) {
        this.webrtcStateholder.remoteAudioEchoMuted = false;
        const now = Date.now();
        console.log("unifi-protect-door-entry-card.processLocalAudioLevel - echo unmuting remote mic"
          + "  Utc: " + now
          + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(now)
          + ", instant mic level: " + audioLevelStateholder.instant 
          + ", slow mic level: " + audioLevelStateholder.slow
        );
        this.configureMedia(this.webrtcStateholder.remoteVideoEnabled, !this.webrtcStateholder.remoteAudioUserMuted, this.webrtcStateholder.localAudioEnabled);
        //this.toggleRemoteAudio();
        this.requestUpdate();
      }
    }
      */

  }

  processRemoteAudioLevel(audioLevelStateholder) {
    const progressElem = this.shadowRoot.getElementById('remote-audio-level');
    progressElem.value = audioLevelStateholder.instant * 750;
  }

  muteLocalAudio(muted) {

    console.log("unifi-protect-door-entry-card.sendUnmuteRequest - sending local mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", muted: ", muted
    );

    this.muteAudio(this.webrtcStateholder.talkbackStateholder.msid, muted);
  }

  muteRemoteAudio(muted) {

    this.webrtcStateholder.unmuteSentUtc = Date.now();
    console.log("unifi-protect-door-entry-card.sendUnmuteRequest - sending remote mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", muted: ", muted
    );

    this.muteAudio(this.webrtcStateholder.livestream00Stateholder.msid, muted);
  }

  muteAudio(msid, muted) {

    this.webrtcStateholder.unmuteSentUtc = Date.now();
    let body = {
      type: muted ? "mute" : "unmute",
      msid: msid
    };

    console.log("unifi-protect-door-entry-card.muteAudio - sending mute/unmute request"
      + "  Utc: " + this.webrtcStateholder.unmuteSentUtc
      + ", elapsed (ms): " + this.webrtcStateholder.getElapsedMs(this.webrtcStateholder.unmuteSentUtc)
      + ", msid: ", msid
      + ", muted: ", muted
      + ", body: ", body
    );

    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, {type: "message"}, BINME_HEADER, BINME_JSON, true);
    this.sendBinme(this.webrtcStateholder.signalingDcStateholder.dataChannel, JSON.stringify(body), BINME_BODY, BINME_TEXT, true);

  }

  checkTracks() {
    let unmutedLens0VideoTrackFound = false;
    let unmutedLens0AudioTrackFound = false;

    for (let transceiver of this.webrtcStateholder.peerConnection.getTransceivers()) {
      if (!transceiver.receiver || !transceiver.receiver.track) {
        continue;
      }
      let track = transceiver.receiver.track;
      if (track.id.indexOf(this.webrtcStateholder.lens0Msid) < 0) {
        continue;
      }
      if (track.kind == 'video' && !track.muted) {
        unmutedLens0VideoTrackFound = true;
      }
      if (track.kind == 'audio' && !track.muted) {
        unmutedLens0AudioTrackFound = true;
      }
    }

    return unmutedLens0VideoTrackFound && unmutedLens0AudioTrackFound;
  }


  sendBinme(dc, payload, type, format, compressed) {

    let payloadEnc;
    if (format == BINME_JSON) {
      payloadEnc = new TextEncoder('uft-8').encode(JSON.stringify(payload));
      if (compressed) {
        payloadEnc = pako.deflate(payloadEnc);
      }
    }
    else if (format == BINME_BINARY) {
      payloadEnc = payload;
      if (compressed) {
        payloadEnc = pako.deflate(payloadEnc);
      }
    }
    else if (format == BINME_TEXT) {
      if (compressed) {
        payloadEnc = pako.deflate(new TextEncoder('utf-8').encode(payload));
      }
      else {
        payloadEnc = new TextEncoder('utf-8').encode(payload);
      }
    }
    else {
      throw new Error("Unsupported BINME format");
    }

    let sendBuf = new ArrayBuffer(payloadEnc.length + 8);
    let sendDataview = new DataView(sendBuf);
    let sendUint8 = new Uint8Array(sendBuf);

    sendDataview.setUint8(0, 1);
    sendDataview.setUint8(1, format);
    sendDataview.setUint8(2, compressed ? 1 : 0);
    sendDataview.setUint8(3, 0);
    sendDataview.setUint32(4, payloadEnc.length);
    sendUint8.set(payloadEnc, 8);

    dc.send(sendBuf);
  }

  generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  getCardSize() {
    return 2;
  }

  static getConfigElement() {
    return document.createElement("unifi-protect-door-entry-editor");
  }

  static getStubConfig(hass) {
    // A door set up in the integration: each is a device of it.
    const door = Object.values((hass && hass.devices) || {}).find(
      device => device.identifiers?.some(([domain]) => domain == INTEGRATION_DOMAIN)
    );
    if (door) {
      return { door: door.id };
    }
    const entityIds = Object.keys((hass && hass.states) || {});
    const camera = entityIds.find(id => id.startsWith('camera.') && hass.entities?.[id]?.platform == 'unifiprotect');
    const doorRelease = entityIds.find(id => id.startsWith('switch.') && id.includes('door'));
    return {
      camera_entity_id: camera ?? "",
      door_release_entity_id: doorRelease ?? "",
    };
  }

  static get styles() {
    return i$3`

      .card-title {
        margin-top: 0;
      }

      .card-header-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .card-header-row h1 {
        flex: 1;
        min-width: 0;
      }

      .settings-button {
        flex: none;
        padding: 8px;
        line-height: 0;
        color: var(--secondary-text-color);
        cursor: pointer;
        border-radius: 50%;
        --mdc-icon-size: 22px;
      }
      .settings-button:hover {
        background-color: rgba(127, 127, 127, 0.15);
      }

      .serverstate-error-message {
        text-align: center;
      }

      .serverstate-error-feedback {
        text-align: center;
      }

      .hidden {
        display: none !important;
      }

      .livestream-container {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* Full card width, unless that would make it taller than --video-max-height (set by
         fitVideoToViewport so the buttons stay on screen): then the width shrinks to keep the
         camera's aspect ratio. Before the first measurement, assume ~320px of header and controls. */
      .video-frame,
      .livestream-placeholder {
        display: block;
        width: min(100%, calc(var(--video-max-height, calc(100vh - 320px)) * var(--camera-aspect, 1.3333)));
        aspect-ratio: var(--camera-aspect, 1.3333);
      }

      .video-frame {
        position: relative;
      }

      .livestream-video {
        display: block;
        width: 100%;
        height: 100%;
        background-color: black;
      }

      /* Package camera: picture-in-picture in one corner of the main video. */
      .package-video {
        position: absolute;
        width: 33%;
        height: auto;
        background-color: black;
        border: 2px solid rgba(255, 255, 255, 0.85);
        border-radius: 6px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
      }
      .package-video[hidden] {
        display: none;
      }
      .package-video.top-left { top: 3%; left: 3%; }
      .package-video.top-right { top: 3%; right: 3%; }
      .package-video.bottom-left { bottom: 3%; left: 3%; }
      .package-video.bottom-right { bottom: 3%; right: 3%; }

      /* Covers the video until someone's at the door (preview_when_motion_detected). */
      .video-cover {
        position: absolute;
        inset: 0;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.75em;
        padding: 1em;
        box-sizing: border-box;
        background-color: black;
        color: rgba(255, 255, 255, 0.7);
        text-align: center;
        cursor: pointer;
        --mdc-icon-size: 48px;
      }

      .livestream-placeholder {
        --mdc-icon-size: 100%;
        color: gray;
      }

      .livestream-controls {
        display: flex;
        flex-direction: row;
        padding-top: 1em;
      }

      .livestream-control {
        flex-grow: 1;
        content-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }

      .livestream-control .control-icon{
        border: 1px black solid;
        border-radius: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .livestream-control.small .control-icon{
        width: 24px;
        height: 24px;
        padding: 6px;
      }

      .livestream-control.large .control-icon{
        width: 48px;
        height: 32px;
        padding: 8px 16px;
      }

      .hook.idle .control-icon{
        background-color: green;
        color: white;
      }

      .hook.hook-connecting .control-icon{
        background-color: grey;
        color: white;
      }

      .hook.hook-off .control-icon{
        background-color: red;
        color: white;
      }

      .hook.motion-detected .control-icon{
        background-color: orange;
        color: white;
      }

      .door-release.unlock .control-icon{
        background-color: blue;
        color: white;
      }

      .door-release.lock .control-icon{
        background-color: red;
        color: white;
      }

      .livestream-level {
        display: flex;
        padding: 0.5em;
      }

      .livestream-level progress{
        flex-grow: 1;
        margin-left: 0.5em;
      }

      .local-audio {
        /* Hold-to-talk: stop the browser scrolling, selecting text or showing a long-press menu,
           any of which would cancel the press. */
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        cursor: pointer;
      }

      .local-audio.speaking .control-icon{
        background-color: red;
        color: white;
      }

    `;
  }

}


const CONFIG_STATE = {
  NOT_LOADED: 'not_loaded',
  LOADED: 'loaded',
  ERROR: 'error',
};
class ConfigStateholder {
  state = CONFIG_STATE.NOT_LOADED;
  errorFeedback;

  // The card's door, from the integration (see loadDoor), and the request for it.
  door = null;
  doorRequest = null;
  // The door couldn't be loaded: it's tried again after DOOR_RETRY_MS.
  doorFailed = false;
  cameraEntityId;
  cameraDevice;
  doorbellEventEntity;
  doorReleaseEntity;
  doorReleaseAutoResetTimeout = 5000;
  // Whether the integration has a door set up for this doorbell: null until the first release.
  doorManagedByIntegration = null;
  hookAutoHangupTimeout = 300000;
  microphoneGain = 0.5;

  previewWhenMotionDetected = false;
  motionEntity;
  motionEntityLastChanged;

  isLoaded() {
    return this.state == CONFIG_STATE.LOADED;
  }

  isError() {
    return this.state == CONFIG_STATE.ERROR;
  }
}

const SERVER_STATE = {
  DISCONNECTED: 'disconnected',
  CONNECTED: 'connected'};

class ServerStateholder {

  state = SERVER_STATE.DISCONNECTED;
  errorFeedback;

  reconnectUtc = 0;
  reconnectInterval = null;
  socket;
  ufpCameraId;
  sessionId;
  connectionId;
  clientIpAddress;
  cameraAspectRatio;
  cameraConnected;

  isConnected() {
    return this.state == SERVER_STATE.CONNECTED;
  }
}

const WEBRTC_STATE = {
  DISCONNECTED: 'disconnected',
  BOOTSTRAPPING: 'negotiating',
  CONNECTING: 'connecting',
  READY: 'ready'};

class WebrtcStateholder {

  state = WEBRTC_STATE.DISCONNECTED;
  bootstrappingStartUtc = 0;
  negotiationneededEventUtc = 0;
  bootstrapRequestUtc = 0;
  bootstrapResponseUtc = 0;
  sdpCompleteReceivedUtc = 0;
  reconnectInterval = null;

  currentPeerConnectionId;
  peerConnection;
  audioMuted = true;
  unmuteRequestSent = false;

  pendingWithRemoteVideo = null;
  pendingWithRemoteAudio = null;
  pendingWithLocalAudio = null;
  pendingTriggeredBy = null;

  remoteVideoEnabled = false;
  remoteAudioEnabled = false;
  localAudioEnabled = false;
  remoteAudioUserMuted = true;
  remoteAudioEchoMuted = false;

  placeholderDcStateholder;
  signalingDcStateholder;
  api1DcStateholder;
  api2DcStateholder;

  livestream00Stateholder;
  livestream02Stateholder;
  livestream20Stateholder;
  talkbackStateholder;
  // The qualities this connection asked for (see deviceSettingsChanged), and the camera's channels.
  videoQuality;
  packageCameraQuality;
  cameraChannels;

  remoteStream;
  remoteVideoStream;
  remoteAudioStream;
  receivedStreams = new Map();
  packageStream = null;

  localAudioStream;
  localAudioPromise = null;
  localAudioContext;
  localAudioGainNode;
  localAudioSource;
  localAudioDestination;
  localAudioSeq = 0;
  remoteAudioMutedForTalkback = false;

  // Unsubscribe promises from hass.connection, removed by teardownWebrtc().
  eventSubscriptions = [];
  // The handshake's subscription, until endWebrtcBootstrapping() ends it.
  bootstrapSubscription = null;

  isReady() {
    return this.state == WEBRTC_STATE.READY;
  }

  getElapsedMs(toUtc) {
    return toUtc - this.bootstrappingStartUtc;
  }
}

class WebrtcDataChannelStateholder {

  constructor(label, name) {
    this.label = label;
    this.name = name;
  }

  label;
  name;
  dataChannel;

  openStartUtc;
  openEndUtc;
  closeUtc;

  lastError;
  lastErrorUtc;
}

class LivestreamStateholder {

  name;
  channel;
  lens;
  requestId;
  callback;
  requestSentUtc;
  responseReceivedUtc;
  msid;

  constructor(channel, lens, requestId, callback) {
    this.name = "livestream:" + channel + ":" + lens;
    this.channel = channel;
    this.lens = lens;
    this.requestId = requestId;
    this.callback = callback;
  }
}

class TalkbackStateholder {
  name;
  channel;
  lens;
  callback;
  requestId;
  requestSentUtc;
  responseReceivedUtc;
  msid;

  constructor(channel, lens, requestId, callback) {
    this.name = "talkback:" + channel + ":" + lens;
    this.channel = channel;
    this.lens = lens;
    this.requestId = requestId;
    this.callback = callback;
  }
}

class AudioLevelStateholder {

  name;
  scriptProcessor;
  clip = 0;
  instant = 0;
  slow = 0;

  constructor(name) {
    this.name = name;
  }
}

const HOOK_STATE = {
  ON: 'on',
  OFF: 'off'};

const DOORBELL_STATE = {
  IDLE: 'idle'};

const DOORRELEASE_STATE = {
  LOCKED: 'locked',
  UNLOCKED: 'unlocked',
};

class UiStateholder {

  hookState = HOOK_STATE.ON;
  hookHangupTimeout = null;

  remoteAudioMuted = false;
  localAudioMuted = false;

  doorBellState = DOORBELL_STATE.IDLE;

  doorReleaseState = DOORRELEASE_STATE.LOCKED;
  doorReleaseResetTimeout = null;

  // Tapping the cover over the video shows it until this time (preview_when_motion_detected).
  watchVideoUntil = 0;

}

const BINME_HEADER = 1;
const BINME_BODY = 2;
const BINME_JSON = 1;
const BINME_TEXT = 2;
const BINME_BINARY = 3;

customElements.define("unifi-protect-door-entry-card", UnifiProtectDoorEntryCard);


const EDITOR_LABELS = {
  door: "Door",
  title: "Title (leave blank to use the door's name)",
  camera_entity_id: "Camera",
  door_release_entity_id: "Door release switch",
  preview_when_motion_detected: "Only show the live video when someone's at the door (motion or a ring)",
};

// The doors set up in the integration: each is a device of it, with its doorbell and door release.
const EDITOR_DOOR = { name: "door", required: true, selector: { device: { filter: { integration: INTEGRATION_DOMAIN } } } };
const EDITOR_SCHEMA = [
  EDITOR_DOOR,
  { name: "title", selector: { text: {} } },
  { name: "preview_when_motion_detected", selector: { boolean: {} } },
];
// Cards set up before doors could be chosen have the camera and door release instead. They're shown
// until a door is chosen, which replaces them.
const EDITOR_LEGACY_SCHEMA = [
  { ...EDITOR_DOOR, required: false },
  { name: "camera_entity_id", selector: { entity: { filter: { domain: "camera", integration: "unifiprotect" } } } },
  { name: "door_release_entity_id", selector: { entity: { filter: { domain: ["switch", "input_boolean"] } } } },
  ...EDITOR_SCHEMA.slice(1),
];
const LEGACY_KEYS = ['camera_entity_id', 'door_release_entity_id'];

/**
 * Visual editor for the card. The package camera, chime, idle page and waking are set on each device,
 * with the settings button on the card. The card's old options for those (show_package_camera,
 * package_camera_position, idle_return_path) are kept if present: they're used on devices whose
 * settings haven't been saved yet. (doorbell_sound_url is kept too, but no longer used.)
 */
class UnifiProtectDoorEntryEditor extends i {

  static get properties() {
    return {
      hass: {},
      _config: { state: true },
    };
  }

  constructor() {
    super();
    this._config = {};
    this._computeLabel = (schema) => EDITOR_LABELS[schema.name] ?? schema.name;
  }

  setConfig(config) {
    this._config = config || {};
  }

  render() {
    if (!this.hass) {
      return b``;
    }
    const legacy = !this._config.door && LEGACY_KEYS.some(key => this._config[key]);
    return b`
      ${legacy ? b`
        <div class="help legacy">
          This card has its own camera and door release. Choose its door instead: the door's settings
          in the UniFi Protect Door Entry integration then give the camera and door release.
        </div>
      ` : ''}
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${legacy ? EDITOR_LEGACY_SCHEMA : EDITOR_SCHEMA}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
      <div class="help">
        The package camera, chime, idle timeout and waking the screen on a ring are set on each device,
        with the settings button at the right of the card's title.
      </div>
    `;
  }

  _valueChanged(ev) {
    ev.stopPropagation();
    const config = { ...ev.detail.value };
    for (const key of ['door', 'title', ...LEGACY_KEYS]) {
      if (config[key] === "" || config[key] == null) {
        delete config[key];
      }
    }
    // The door gives the camera and door release.
    if (config.door) {
      for (const key of LEGACY_KEYS) {
        delete config[key];
      }
    }
    this._config = config;
    const event = new Event("config-changed", { bubbles: true, composed: true });
    event.detail = { config };
    this.dispatchEvent(event);
  }

  static get styles() {
    return i$3`
      .help {
        margin-top: 16px;
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      .help.legacy {
        margin: 0 0 16px;
      }
    `;
  }
}

customElements.define("unifi-protect-door-entry-editor", UnifiProtectDoorEntryEditor);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "unifi-protect-door-entry-card",
  name: "UniFi Protect Door Entry",
  preview: false,
  description: "A video doorbell for UniFi Protect doorbells, with low-latency video, two-way audio and a door release button",
  documentationURL: "https://github.com/pnoffke/unifi-protect-door-entry",
});
