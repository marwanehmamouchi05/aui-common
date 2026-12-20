import './build.mjs';
import {createServer} from 'node:http';
const worker=(await import('../dist/server/index.js')).default;
const port=Number(process.env.PORT||8765);
createServer(async(req,res)=>{
  try{
    const chunks=[];let n=0;for await(const chunk of req){n+=chunk.length;if(n>64000){res.writeHead(413);res.end('Request too large');return}chunks.push(chunk)}
    const body=Buffer.concat(chunks);
    const request=new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body})});
    const response=await worker.fetch(request,process.env);
    res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500);res.end('Internal error')}
}).listen(port,'127.0.0.1',()=>console.log('AUI Common: http://localhost:'+port));
