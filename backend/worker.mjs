import {api} from './api.mjs';
import {html,app} from './assets.mjs';
export default {async fetch(request,env) {
  const {pathname}=new URL(request.url);
  if(pathname.startsWith('/api/'))return api(request,env);
  if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
  const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'};
  if(pathname==='/')return new Response(request.method==='HEAD'?null:html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
  if(pathname==='/app.js')return new Response(request.method==='HEAD'?null:app,{headers:{...headers,'Content-Type':'text/javascript; charset=utf-8'}});
  return new Response('Not found',{status:404});
}};
