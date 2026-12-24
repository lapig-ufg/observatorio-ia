// Inferência com os parâmetros exportados pelo SIGEO-PD. Sem treinamento na abertura.
const sum=a=>a.reduce((s,v)=>s+v,0), maxIndex=a=>a.indexOf(Math.max(...a))
function fill(data){
 let ok=data.flatMap((v,i)=>v===null?[]:[i])
 if(!ok.length)return null
 return data.map((v,i)=>{
  if(v!==null)return v
  let left=ok.filter(j=>j<i).pop(),right=ok.find(j=>j>i)
  if(left===undefined)return data[right]
  if(right===undefined)return data[left]
  return data[left]+(data[right]-data[left])*(i-left)/(right-left)
 })
}
function softmax(logits){
 const peak=Math.max(...logits), e=logits.map(v=>Math.exp(v-peak)),total=sum(e)
 return e.map(v=>v/total)
}
function dense(x,[weights,bias]){
 return bias.map((b,j)=>x.reduce((out,v,i)=>out+v*weights[i][j],b))
}
function block(x,B,type='encoder'){
 const k=B.kernel.length,scale=B.gamma?.map((v,i)=>v/Math.sqrt(B.var[i]+B.epsilon))
 return x.map((_,i)=>{
  let y=B.bias.slice()
  B.kernel.forEach((slice,j)=>{
   const row=x[i+j-(k-1)/2]
   if(row)row.forEach((v,c)=>slice[c].forEach((w,f)=>y[f]+=v*w))
  })
  if(type==='linear')return y
  return y.map((v,f)=>{
   if(type==='decoder')v=Math.max(0,v)
   const h=(v-B.mean[f])*scale[f]+B.beta[f]
   return type==='decoder'?h:Math.max(0,h)
  })
 })
}
function encode(z,heads){
 const first=heads.map(h=>block(z.map(v=>[v]),h[0]))
 const second=heads.map((h,i)=>block(first[i],h[1]))
 return {first,latent:z.map((_,i)=>second.flatMap(row=>row[i]))}
}
function run(data){
 const series=fill(data)
 if(!series)return null
 const z=series.map((v,i)=>(v-M.mean[i])/M.scale[i])
 const {first,latent}=encode(z,M.heads)
 const hidden=dense(latent.flat(),M.dense[0]).map(v=>Math.max(0,v))
 const logits=dense(hidden,M.dense[1]),prob=softmax(logits)
 return {series,z,first,latent,hidden,logits,prob,best:maxIndex(prob)}
}
function reconstruct(y,index){
 const {media,desvio}=S.scaler
 const z=y.map((v,i)=>(v-media[i])/desvio[i])
 const blocks=S.fotos[index].blocos.map(({w,b,bn=[],epsilon,forma:[k,c,n]})=>{
  const [gamma,beta,mean,variance]=bn
  return {kernel:Array.from({length:k},(_,j)=>Array.from({length:c},(_,a)=>w.slice((j*c+a)*n,(j*c+a+1)*n))),bias:b,gamma,beta,mean,var:variance,epsilon}
 })
 const {latent}=encode(z,[blocks.slice(0,2),blocks.slice(2,4),blocks.slice(4,6)])
 const out=block(block(latent,blocks[6],'decoder'),blocks[7],'linear').flat()
 return {curve:out.map((v,i)=>v*desvio[i]+media[i]),mse:sum(out.map((v,i)=>(v-z[i])**2))/13}
}
const examples=[M.exemplos[4].slice(),M.exemplos[4].slice(0,4).concat(M.exemplos[1].slice(4))]
const matrix=[[135,8,29,6],[1,106,6,23],[58,19,277,10],[1,19,3,145]]
