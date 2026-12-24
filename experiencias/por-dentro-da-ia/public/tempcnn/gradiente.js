// Um pixel, BatchNorm com estatísticas fixas, sem dropout. Mantemos os
// coeficientes nas posições originais [deslocamento, entrada, saída].
function traceLayer(input, b, index){
 const [k,c,n]=b.forma, mid=(k-1)/2
 const [gamma,beta,mean,variance]=b.bn??[]
 const scale=gamma?.map((v,i)=>v/Math.sqrt(variance[i]+b.epsilon))
 const slope=[]
 const output=input.map((_,t)=>{
  const raw=b.b.slice()
  for(let p=0;p<k;p++){
   const src=input[t+p-mid]
   if(!src)continue
   for(let j=0;j<c;j++)for(let f=0;f<n;f++)raw[f]+=src[j]*b.w[(p*c+j)*n+f]
  }
  slope[t]=Array(n).fill(1)
  return raw.map((v,f)=>{
   if(index===7)return v
   // Encoder: normalização antes da ReLU. Decodificador: ordem inversa.
   const z=((index===6?Math.max(0,v):v)-mean[f])*scale[f]+beta[f]
   slope[t][f]=(index===6?v:z)>0?scale[f]:0
   return index===6?z:Math.max(0,z)
  })
 })
 return {input,b,output,slope}
}
function forwardPixel(y,blocks){
 const {media,desvio}=S.scaler
 const z=y.map((v,i)=>(v-media[i])/desvio[i])
 const input=z.map(v=>[v]),layers=[]
 const add=(x,i)=>{layers[i]=traceLayer(x,blocks[i],i);return layers[i].output}
 const paths=[0,2,4].map(i=>add(add(input,i),i+1))
 const joined=z.map((_,t)=>paths.flatMap(path=>path[t]))
 const prediction=add(add(joined,6),7).flat()
 const errors=prediction.map((v,i)=>v-z[i])
 return {z,layers,prediction,errors,mse:sum(errors.map(v=>v*v))/z.length,curve:prediction.map((v,i)=>v*desvio[i]+media[i])}
}
function reverseLayer(layer,incoming){
 const {input,b,slope}=layer,[k,c,n]=b.forma,mid=(k-1)/2
 const grad=Array(b.w.length).fill(0),dx=input.map(()=>Array(c).fill(0))
 const delta=incoming.map((row,t)=>row.map((g,f)=>g*slope[t][f]))
 for(let t=0;t<input.length;t++)for(let p=0;p<k;p++){
  const u=t+p-mid
  if(!input[u])continue
  for(let j=0;j<c;j++)for(let f=0;f<n;f++){
   const q=(p*c+j)*n+f
   grad[q]+=delta[t][f]*input[u][j]
   dx[u][j]+=delta[t][f]*b.w[q]
  }
 }
 return {incoming,delta,grad,dx}
}
function reversePixel(trace,month=-1){
 const back=[]
 const apply=(v,i)=>{back[i]=reverseLayer(trace.layers[i],v);return back[i].dx}
 const seed=trace.errors.map((v,t)=>[month<0||month===t?2*v/trace.errors.length:0])
 const shared=apply(apply(seed,7),6)
 for(const i of [0,2,4]){
  const part=shared.map(row=>row.slice(i*8,i*8+16))
  apply(apply(part,i+1),i)
 }
 return back
}
function weightTerms(trace,back,index,q){
 const {input,b}=trace.layers[index],[k,c,n]=b.forma
 const f=q%n,j=Math.floor(q/n)%c,p=Math.floor(q/(c*n))
 return input.map((_,t)=>(input[t+p-(k-1)/2]?.[j]??0)*back[index].delta[t][f])
}
function newRun(y,epoch){
 const blocks=S.fotos[epoch].blocos.map(b=>({...b,w:b.w.slice()}))
 const zero=()=>blocks.map(b=>Array(b.w.length).fill(0))
 return {blocks,y,epoch,m:zero(),v:zero(),t:0,trace:forwardPixel(y,blocks)}
}
function adamStep(run){
 const {trace,m,v,blocks}=run
 const back=reversePixel(trace),t=++run.t
 const weights=blocks.map((b,i)=>b.w.map((w,j)=>{
  const g=back[i].grad[j]
  m[i][j]=.9*m[i][j]+.1*g
  v[i][j]=.999*v[i][j]+.001*g*g
  const mh=m[i][j]/(1-.9**t),vh=v[i][j]/(1-.999**t)
  return w-.001*mh/(Math.sqrt(vh)+1e-7)
 }))
 run.last={trace,back}
 run.blocks=blocks.map((b,i)=>({...b,w:weights[i]}))
 run.trace=forwardPixel(run.y,run.blocks)
 return run
}
// Decomposição explícita da derivada de um termo mensal para o peso central
// do filtro 15. Somar TODOS os caminhos dá o mesmo valor da passagem reversa.
function tracePaths(trace,m){
 const layers=trace.layers,seed=2*trace.errors[m]/13
 let best=[],total=0,count=0,magnitude=0
 function visit(depth,t,f,signal,chain){
  const index=[7,6,1,0][depth],layer=layers[index]
  const [k,c,n]=layer.b.forma
  const gated=signal*layer.slope[t][f]
  if(!gated)return
  if(depth===3){
   const value=gated*layer.input[t][0]
   total+=value
   if(value!==0)count++
   if(Math.abs(value)>magnitude){
    magnitude=Math.abs(value)
    best=chain.concat({value,t,f,scale:layer.slope[t][f],factor:layer.input[t][0]})
   }
   return
  }
  for(let p=0;p<k;p++){
   const u=t+p-(k-1)/2
   if(!layer.input[u])continue
   // No decodificador, as colunas 0–15 são do ramo de três meses.
   for(let j=0;j<16;j++){
    if(index===1&&j!==14)continue
    const factor=layer.b.w[(p*c+j)*n+f]
    const value=gated*factor
    visit(depth+1,u,j,value,chain.concat({value,t:u,f:j,scale:layer.slope[t][f],factor}))
   }
  }
 }
 visit(0,m,0,seed,[{value:seed,t:m,f:0}])
 return {best,total,count}
}
