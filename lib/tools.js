/** Strict arithmetic parser: no eval, calls, symbols or executable code. */
export function calculate(input) {
 const s=String(input).replace(/[×✕]/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s/g,'');
 if(!s||s.length>150||!/^[-+*/().%\d^]+$/.test(s)) throw Error('Only arithmetic expressions are supported.');
 let i=0; const peek=()=>s[i];
 function number(){if(peek()==='('){i++; const v=expr();if(peek()!==')')throw Error('Missing )');i++;return v;}const m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error('Expected number');i+=m[0].length;return Number(m[0]);}
 function power(){let v=number();if(peek()==='^'){i++;const exp=unary();if(Math.abs(exp)>1000)throw Error('Exponent too large');v=v**exp;}return v;}
 function unary(){if(peek()==='+'){i++;return unary()}if(peek()==='-'){i++;return -unary()}return power();}
 function term(){let v=unary();while(peek()==='*'||peek()==='/'||peek()==='%'){const op=s[i++],b=unary();v=op==='*'?v*b:op==='/'?v/b:v%b;}return v;}
 function expr(){let v=term();while(peek()==='+'||peek()==='-'){const op=s[i++],b=term();v=op==='+'?v+b:v-b;}return v;}
 const out=expr();if(i!==s.length||!Number.isFinite(out))throw Error('Invalid or non-finite arithmetic result');return out;
}
function clean(s){return String(s??'').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').slice(0,2000)}
export async function searchWeb(query,{tavilyKey=process.env.TAVILY_API_KEY,fetcher=fetch,signal}={}){
 const q=String(query).slice(0,400).trim();if(!q)throw Error('Empty search query');
 const abort=signal?AbortSignal.any([signal,AbortSignal.timeout(8500)]):AbortSignal.timeout(8500);
 if(tavilyKey){const r=await fetcher('https://api.tavily.com/search',{method:'POST',headers:{Authorization:`Bearer ${tavilyKey}`,'Content-Type':'application/json'},body:JSON.stringify({query:q,search_depth:'basic',max_results:5}),signal:abort});if(!r.ok)throw Error('Web search unavailable');const x=await r.json();return (x.results??[]).filter(x=>/^https?:\/\//.test(x.url)).slice(0,5).map(x=>({title:clean(x.title),url:x.url,snippet:clean(x.content)}));}
 const url=new URL('https://en.wikipedia.org/w/api.php');url.search=new URLSearchParams({action:'query',list:'search',srsearch:q,srlimit:'5',format:'json',utf8:'1'});const r=await fetcher(url,{headers:{'User-Agent':'AgenticAI-Portfolio/2.0 (research demo)'},signal:abort});if(!r.ok)throw Error('Wikipedia search unavailable');const x=await r.json();return (x.query?.search??[]).map(x=>({title:clean(x.title),url:`https://en.wikipedia.org/?curid=${x.pageid}`,snippet:clean(x.snippet)}));
}
