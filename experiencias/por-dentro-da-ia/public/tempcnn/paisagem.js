// Paisagem esquemática. Cada lavoura muda de cor com o índice do exemplo.
function paint(month){
 const c=$('scene'),g=c.getContext('2d'),W=1200,H=340
 c.width=2400;c.height=680;g.scale(2,2)
 let seed=85
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const path=(d,color,w)=>{let p=new Path2D(d);if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=color;g.fill(p)}}
 const blob=(x,y,a,b,col,ang=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,ang,0,Math.PI*2);g.fill()}
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const grad=(y,h,...colors)=>{let t=g.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>t.addColorStop(i/(colors.length-1),v));return t}
 box(0,0,W,H,grad(0,165,'#86c5cf','#cae5d5','#ffe2ab'))
 blob(830,87,52,52,'#ffefb9')
 for(let [x,y,s] of [[102,49,1.3],[466,84,.7],[978,56,.9],[737,61,.32],[200,82,.62],[1170,29,1.25]]){
 for(let j=0;j<55;j++){let n=rnd()*2-1,v=(1-Math.abs(n))*16*s;blob(x+n*81*s,y-rnd()*v,5+rnd()*19*s,1+v*rnd(), '#fff8e3a0')}
 }
 for(let [x,y,s] of [[405,52,1],[430,41,.8],[446,55,.6],[669,70,.5]])path(`M${x} ${y} q${5*s} -2 ${10*s} 3 q${2*s} -6 ${9*s} -7`,'#2c5553',1.6*s)
 path('M0 119L81 93 142 108 200 101 247 104 275 96 350 96 372 111 445 121 567 104 645 110 685 104 736 106 837 120 915 112 973 83 1065 80 1089 97 1200 112V220H0Z','#88aaa0')
 path('M0 103Q160 125 250 118T480 129T725 123Q816 114 916 130T1200 98V200H0Z','#538780')
 path('M0 125Q100 103 246 140T548 145Q767 115 935 140T1200 106V240H0Z','#82a25e')
 path('M0 131Q175 118 350 154L100 151Z M500 166Q788 125 932 140L755 172Z M960 156L1200 120V167Z','#ddbb65')
 for(let i=0;i<460;i++){let x=rnd()*W;blob(x,150+Math.sin(x/108)*9,4+rnd()*15,3+rnd()*9,rnd()<.6?'#356953':'#497849')}
 path('M0 150Q220 146 574 176Q947 140 1200 158V340H0Z','#df9853')
 function tree(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 blob(-13,1,38,3,'#34371944')
 path('M-4 1L-2 -24 -16 -42 -14 -43 0 -31 3 -55 6 -50 4 -29 19 -42 19 -38 3 -22 4 0Z','#593c2a')
 for(let j=0;j<60;j++){let a=rnd()*6.28,r=rnd()*31,xx=Math.sin(a)*r,yy=Math.cos(a)*r*.57-53+xx*.18
 blob(xx,yy,6+rnd()*11,6+rnd()*8,yy>-48?'#12493b':xx<-6?'#296344':'#47753b')}
 for(let j=0;j<55;j++){let t=rnd();blob(t*62-26,-62+18*(t-.42)**2*3+rnd()*14,1+rnd()*5,1+rnd()*3,rnd()<.6?'#8c9c42aa':'#76943f88')}
 g.restore()}
 for(let i=0;i<22;i++)tree(885+rnd()*300,158+rnd()*8,.1+rnd()*.36)
 for(let x of [347,372]){
 box(x,118,22,35,grad(118,152,'#fff2cd','#c2b6a2'))
 box(x,118,8,35,'#839593');path(`M${x-2} 119l13 -9 13 9Z`,'#5e756e')
 for(let i=0;i<6;i++)box(x,121+5*i,22,.8,'#75848188')}
 box(289,136,67,18,'#fbe5bc');box(289,136,19,18,'#ad7956')
 path('M281 138l17 -16 50 0 15 16H307L297 128 287 138Z','#b64726')
 box(294,142,8,12,'#3d4539');for(let i=0;i<4;i++)box(313+i*11,141,7,6,'#386255')
 for(let x of [248,277,394,410,451,823,847])tree(x,157,.3+rnd()*.35)
 // Semeadura em perspectiva nos dois lados da estrada.
 for(let side of [0,1]){
 const v=examples[side][month],h=Math.min(98,18+v*123)
 const col=(l,s=54,a=1)=>`hsla(${h},${s}%,${l}%,${a})`
 g.save()
 let edge=side?'M590 175Q910 144 1200 157V340H680Q553 227 590 175':'M568 175Q176 139 0 150V340H543Q600 215 568 175'
 g.clip(new Path2D(edge));box(0,140,W,200,grad(150,340,col(51),col(34),col(22)))
 for(let k=-23;k<24;k++){
 let x=side?840:345,dx=k*76,x1=x+dx*.17,x2=x+dx*1.4
 path(`M${x1} 143 Q${(x1+x2)/2+38} 245 ${x2} 345h49 Q${(x1+x2)/2+60} 243 ${x1+6} 143Z`,grad(152,340,col(66,62),col(51,63),col(37,65)))
 }
 for(let i=0;i<11500;i++){let x=side*600+rnd()*600,y=150+rnd()*200,s=(y-128)/220;blob(x,y,.7+s*rnd()*6,.2+s*rnd()*2,rnd()<.52?'#ffed7952':'#102d273d',rnd()-.5)}
 g.restore()
 }
 path('M576 175Q606 248 566 340H638Q570 201 584 175Z','#ffce8088')
 for(let i=0;i<320;i++){let y=rnd(),x=rnd();blob(578+44*y*y+(x-.5)*(17+y*y*115),176+161*y,.5+rnd()*3*y,.65,'#883c2138')}
 for(let i=0;i<=9;i++){let p=i/9;let x=570-35*p*p,y=179+153*p*p,s=6+36*p*p;box(x,y-s,s*.14,s,'#66492b');box(x+s*.1,y-s,s*.05,s,'#ffe09b')}
 for(let h of [0,3])path(`M570 ${174+h}Q565 ${202+h} 538 ${293+h*6}`,'#40351bb0',1)
 tree(1075,196,.84);tree(1128,188,.5);tree(85,231,1.63);tree(10,245,1.12)
 for(let i=0;i<1150;i++){let x=rnd()*W,y=347-rnd()*Math.max(0,56-Math.min(x,1200-x)*.14);blob(x,y,2+rnd()*6,4+rnd()*18,rnd()<.5?'#163f32':'#315934',rnd()*1.5-.75)}
 for(let i=0;i<180;i++){let x=rnd()*W;blob(x,342-rnd()*Math.max(0,51-Math.min(x,1200-x)*.15),1+rnd()*2,rnd()*3,'#ffcc51')}
 let im=g.getImageData(0,0,2400,680)
 for(let i=0;i<im.data.length;i+=4){let n=(rnd()-.5)*15;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}
 g.putImageData(im,0,0)
}
