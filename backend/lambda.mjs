import worker from './worker.mjs';
import {makeBedrockRouter} from './bedrock.mjs';
import {BedrockRuntimeClient,ConverseCommand} from '@aws-sdk/client-bedrock-runtime';
import {DynamoDBClient,UpdateItemCommand} from '@aws-sdk/client-dynamodb';
const options={region:process.env.AWS_REGION,maxAttempts:1};
const env={ATLAS_BEDROCK_ROUTE:makeBedrockRouter({ddb:new DynamoDBClient(options),bedrock:new BedrockRuntimeClient(options),UpdateItemCommand,ConverseCommand,table:process.env.ATLAS_QUOTA_TABLE})};
export async function handler(event) {
  const method=event.requestContext?.http?.method||'GET';
  const path=event.rawPath||'/';
  const body=event.body?(event.isBase64Encoded?Buffer.from(event.body,'base64'):event.body):undefined;
  if(body&&Buffer.byteLength(body)>64000)return {statusCode:413,body:'Request too large'};
  const request=new Request('https://aui-common.invalid'+path+(event.rawQueryString?'?'+event.rawQueryString:''),{method,headers:event.headers||{},...(!['GET','HEAD'].includes(method)&&body?{body}:{})});
  const response=await worker.fetch(request,env);
  return {statusCode:response.status,headers:Object.fromEntries(response.headers),body:await response.text(),isBase64Encoded:false};
}
