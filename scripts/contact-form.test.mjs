import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const code = readFileSync(new URL("../dist/site.js",import.meta.url),"utf8");
function setup({ search = "", response = { ok:true, success:true }, valid = true } = {}) {
  const handlers={},events=[],requests=[];
  const element = (value="") => ({value,hidden:false,focus(){this.focused=true;},addEventListener(type,fn){handlers[`reset:${type}`]=fn;}});
  const fields=element(),success=element(),feedback=element(),button=element();
  success.hidden=feedback.hidden=true;
  button.textContent="Enviar consulta"; button.dataset={submitLabel:"Enviar consulta"};
  const audience=element(),service=element(),source=element(),email=element("test@example.invalid"),reply=element();
  audience.options=["","artist","company","other"].map(value=>({value}));
  service.options=["","advice","production","contracts","payroll"].map(value=>({value}));
  const map={'[data-form-fields]':fields,'[data-form-success]':success,'[data-form-feedback]':feedback,'button[type="submit"]':button,'[data-form-reset]':element(),'[name="audience"]':audience,'[name="service"]':service,'[name="source_page"]':source,'input[name="_replyto"]':reply,'input[name="email"]':email,'input[name="name"]':element()};
  const form={dataset:{endpoint:"https://formsubmit.co/ajax/info@artivalaboral.com",error:"Error",sending:"Enviando"},querySelector:s=>map[s],addEventListener:(type,fn)=>handlers[type]=fn,reportValidity:()=>valid,setAttribute(){},removeAttribute(){},dispatchEvent:e=>events.push(e),reset(){audience.value=service.value=source.value="";}};
  const document={cookie:"artiva_cookie_notice=acknowledged",querySelectorAll:s=>s==="[data-real-contact-form]"?[form]:[],querySelector:()=>null,createElement:()=>({})};
  feedback.append=()=>{};
  runInNewContext(code,{document,window:{location:{search},setTimeout:()=>1,clearTimeout(){}},URLSearchParams,AbortController,CustomEvent,FormData:class{entries(){return [["audience",audience.value],["service",service.value],["source_page",source.value],["email",email.value],["_replyto",reply.value]][Symbol.iterator]();}},fetch:async(url,request)=>{requests.push({url,payload:JSON.parse(request.body)});return {ok:response.ok,json:async()=>response.body??{success:response.success}};}});
  return {handlers,events,requests,fields,success,feedback,audience,service,source,button};
}
test("service context prefills artist profile without copying arbitrary personal query data",()=>{
  const s=setup({search:"?perfil=artist&servicio=advice&origen=%2Fca%2Fgestoria-artistes-barcelona&email=private%40example.invalid"});
  assert.equal(s.audience.value,"artist"); assert.equal(s.service.value,"advice"); assert.equal(s.source.value,"/ca/gestoria-artistes-barcelona");
  const unknown=setup({search:"?perfil=unrecognised&servicio=unknown&origen=https://example.invalid/?secret=1"});
  assert.equal(unknown.audience.value,""); assert.equal(unknown.service.value,""); assert.equal(unknown.source.value,"");
});
test("confirmed delivery includes qualification and emits one non-personal success event",async()=>{
  const s=setup({search:"?perfil=company&servicio=payroll&origen=%2Fnominas-artistas"});
  await s.handlers.submit({preventDefault(){}});
  assert.equal(s.requests.length,1); assert.equal(s.requests[0].payload.audience,"company"); assert.equal(s.requests[0].payload.source_page,"/nominas-artistas");
  assert.equal(s.success.hidden,false); assert.equal(s.fields.hidden,true); assert.equal(s.events.length,1);
  assert.equal(s.events[0].type,"artiva:contact-success"); assert.equal(JSON.stringify(s.events[0].detail),JSON.stringify({audience:"company",service:"payroll"}));
  assert.equal(s.button.disabled,false);
});
test("HTTP failure keeps the form available and does not count a conversion",async()=>{
  const s=setup({response:{ok:false,success:false}}); await s.handlers.submit({preventDefault(){}});
  assert.equal(s.events.length,0); assert.equal(s.fields.hidden,false); assert.equal(s.feedback.hidden,false); assert.equal(s.success.hidden,true);
});
test("a malformed successful HTTP response is not presented as delivered",async()=>{
  const s=setup({response:{ok:true,body:{}}}); await s.handlers.submit({preventDefault(){}});
  assert.equal(s.events.length,0); assert.equal(s.success.hidden,true); assert.equal(s.feedback.hidden,false);
});
test("native validation stops an incomplete form before transmission",async()=>{
  const s=setup({valid:false}); await s.handlers.submit({preventDefault(){}}); assert.equal(s.requests.length,0); assert.equal(s.events.length,0);
});
test("the provider's string success value is accepted",async()=>{
  const s=setup({response:{ok:true,success:"true"}}); await s.handlers.submit({preventDefault(){}}); assert.equal(s.events.length,1);
});
