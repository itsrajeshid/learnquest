/* LearnQuest questions engine (loaded before the app script). Generators + grade bands + no-repeat + Math Kangaroo. */
/* ---------- Brain Puzzles: modeled on Eureka Math + Russian School of Mathematics worksheets ---------- */
const fmt=n=>Number(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NM=['Misha','Anya','Dima','Vera','Chase','Marcy','Brian','Halle','Rose','Leo','Maya','Sam','Nina','Oleg'];
const nm=()=>NM[R(0,NM.length-1)];
const Q=(q,vis,ans,lesson,opts)=>({q,vis,ans:String(ans),opts:opts||numOpts(ans),lesson});
const SYMS=()=>shuf(['<','>','=']),cmpS=(a,b)=>a<b?'<':a>b?'>':'=';
const colv=(a,b,op)=>{const r=op=='+'?a+b:a-b,w=Math.max(String(a).length,String(b).length+2,String(r).length);return `<pre class="colv">${String(a).padStart(w)}\n${op} ${String(b).padStart(w-2)}\n${'─'.repeat(w)}</pre>`};
const fmtT=m=>{m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return `${h%12||12}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const clockSVG=(h,m)=>{const pt=(a,l)=>{const r=(a-90)*Math.PI/180;return[50+l*Math.cos(r),50+l*Math.sin(r)]},H=pt(((h%12)+m/60)*30,26),M=pt(m*6,38);let t='';
 for(let i=0;i<12;i++){const p=pt(i*30,40),q=pt(i*30,46);t+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#141413" stroke-width="2"/>`}
 return `<svg viewBox="0 0 100 100" width="130" height="130" role="img" aria-label="Clock showing ${h}:${String(m).padStart(2,'0')}"><circle cx="50" cy="50" r="48" fill="#fff" stroke="#141413" stroke-width="3"/>${t}<text x="50" y="30" font-size="10" text-anchor="middle" fill="#141413">12</text><text x="75" y="54" font-size="10" text-anchor="middle" fill="#141413">3</text><text x="50" y="80" font-size="10" text-anchor="middle" fill="#141413">6</text><text x="25" y="54" font-size="10" text-anchor="middle" fill="#141413">9</text><line x1="50" y1="50" x2="${H[0]}" y2="${H[1]}" stroke="#141413" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${M[0]}" y2="${M[1]}" stroke="#d97757" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#141413"/></svg>`};
const RULE={1:'one more',[-1]:'one less',2:'two more',[-2]:'two less',5:'five more',[-5]:'five less',10:'ten more',[-10]:'ten less',100:'a hundred more',[-100]:'a hundred less'};
const gOneMore=l=>{const big=l>=4,st=l==1?1:big?[1,10,100][R(0,2)]:[1,10][R(0,1)],n=l==1?R(3,19):big?R(120,890):R(12,89),up=R(0,1),a=up?n+st:n-st;
 return Q(`What is ${st} ${up?'more':'less'} than ${n}?`,`<span class="big">${blocks(n)}</span>`,a,`${st==1?'Count one step':'Change the '+(st==10?'tens':'hundreds')+' digit by 1'}: ${n} ${up?'+':'−'} ${st} = <b>${a}</b>.`)};
const gBond=l=>{const S_=l==1?R(4,10):R(8,20),a=R(1,S_-1),b=S_-a,pr=(x,y)=>`${x} and ${y}`;
 return Q(`${nm()} thought of two numbers. Their sum is ${S_}. Which two numbers could they be?`,'<span class="big">🤔➕</span>',pr(a,b),`The two numbers must add up to ${S_}. ${a} + ${b} = ${S_}.`,shuf([pr(a,b),pr(a+1,b),pr(a,b+2),pr(a+2,b+1)]))};
const gOdd=l=>{if(l<=2){const ev=R(0,1),A=new Set();while(A.size<3)A.add(R(1,20)*2-(ev?0:1));let o;do{o=R(1,40)}while(o%2==(ev?0:1)||A.has(o));
  return Q('Cross out the number that does not belong.',`<span class="big">${shuf([...A,o]).join('  ')}</span>`,o,`${ev?'The others are even numbers':'The others are odd numbers'}. ${o} is ${ev?'odd':'even'}.`,shuf([...A,o].map(String)))}
 const k=R(3,9),A=new Set();while(A.size<3)A.add(k*R(2,12));let o;do{o=R(5,100)}while(o%k==0);
 return Q('Cross out the number that does not belong.',`<span class="big">${shuf([...A,o]).join('  ')}</span>`,o,`The others are all in the ${k} times table. ${o} is not a multiple of ${k}.`,shuf([...A,o].map(String)))};
const gStamps=l=>{const k=l<=2?2:R(2,5),c=R(2,l<=2?7:12);if(R(0,1))return Q(`To send a letter you need ${k} stamps on each envelope. How many stamps do you need for ${c} letters?`,'<span class="big">✉️</span>',c*k,`${c} letters × ${k} stamps = <b>${c*k}</b>. You can also add ${k} again and again.`);
 return Q(`To send a letter you need ${k} stamps on each envelope. How many letters can you send with ${c*k} stamps?`,'<span class="big">✉️</span>',c,`Share ${c*k} stamps into groups of ${k}: ${c*k} ÷ ${k} = <b>${c}</b> letters.`)};
const gFamily=l=>{const a=R(2,l<=2?9:25),b=R(1,l<=2?9:25),S_=a+b,e1=`${S_} − ${b} = ${a}`,e2=`${S_} − ${a} = ${b}`,ans=R(0,1)?e1:e2;
 return Q(`Which number sentence is in the same fact family as ${a} + ${b} = ${S_}?`,'<span class="big">👪</span>',ans,`A fact family uses the same three numbers: ${a}, ${b} and ${S_}. If ${a} + ${b} = ${S_}, then <b>${e1}</b> and <b>${e2}</b> are related.`,shuf([ans,`${Math.max(a,b)} − ${Math.min(a,b)} = ${Math.abs(a-b)}`,`${S_} + ${b} = ${S_+b}`,`${S_+1} − ${b} = ${S_+1-b}`]))};
const tOpts=x=>shuf([fmtT(x),...shuf([30,-30,60,-60,90]).slice(0,3).map(d=>fmtT(x+d))]);
const gClock=l=>{if(l<=1){const h=R(1,12),m=R(0,1)*30,f=(x,y)=>`${x}:${String(y).padStart(2,'0')}`,ans=f(h,m);
  return Q('What time does the clock show?',clockSVG(h,m),ans,`The short hand points to ${h}. The long hand points to ${m?'6, which means 30 minutes':'12, which means o\u2019clock'}. The time is <b>${ans}</b>.`,shuf([ans,f(h,m?0:30),f(h%12+1,m),f((h+10)%12+1,m)]))}
 if(l==2){const n=nm(),h=R(5,9),m=R(0,1)*30,s=h*60+m,d=R(1,2)*60,ans=fmtT(s+d);
  return Q(`${n} wakes up at ${fmtT(s)} and leaves for the pool ${d==60?'one hour':'two hours'} later. What time does ${n} leave?`,'<span class="big">⏰</span>',ans,`${fmtT(s)} plus ${d/60} hour${d>60?'s':''} is <b>${ans}</b>.`,tOpts(s+d))}
 const n=nm(),s=R(7,9)*60,h=R(5,7),m=R(0,1)*30,ans=fmtT(s+h*60+m);
 return Q(`${n} arrives at school at ${fmtT(s)} and stays for ${h} hours${m?' and 30 minutes':''}. What time does ${n} leave school?`,clockSVG(s/60,0),ans,`Add the hours first: ${fmtT(s)} + ${h} hours = ${fmtT(s+h*60)}${m?', then add 30 minutes':''}. The answer is <b>${ans}</b>.`,tOpts(s+h*60+m))};
const gPattern=l=>{const steps=l<=2?[1,-1,10,-10,2,-2]:[5,-5,10,-10,100,-100,2,-2],st=steps[R(0,steps.length-1)],s0=st>0?R(10,60):R(60,150)+(st==-100?400:0),arr=[0,1,2,3,4].map(i=>s0+st*i);
 if(R(0,1))return Q('What is the rule for this pattern?',`<span class="big">${arr.join(', ')}</span>`,RULE[st],`Look at how each number changes. ${arr[0]} → ${arr[1]} is <b>${RULE[st]}</b>.`,shuf([RULE[st],...shuf(Object.values(RULE).filter(x=>x!==RULE[st])).slice(0,3)]));
 const b=R(1,3),sh=arr.map((x,i)=>i==b?'❓':x).join(', ');return Q('Fill in the missing number.',`<span class="big">${sh}</span>`,arr[b],`The rule is <b>${RULE[st]}</b>. So the missing number is ${arr[b]}.`)};
const gCompare=l=>{const t=R(0,3);let L_,R_,a;
 if(t==0){const x=R(10,60),b=R(2,25),c=R(2,25);L_=`${x} + ${b}`;R_=`${x} + ${c}`;a=cmpS(b,c)}
 else if(t==1){const x=R(40,99),b=R(2,30),c=R(2,30);L_=`${x} − ${b}`;R_=`${x} − ${c}`;a=cmpS(c,b)}
 else if(t==2){const x=R(10,60),y=R(2,40);L_=`${x} + ${y}`;R_=`${y} + ${x}`;a='='}
 else{const x=R(10,50),y=R(10,50),s=x+y+R(-3,3);L_=`${x} + ${y}`;R_=String(s);a=cmpS(x+y,s)}
 return Q('Compare. Which sign goes in the circle?',`<span class="big">${L_} ◯ ${R_}</span>`,a,t<3?`Compare without calculating: ${t==2?'adding the same two numbers in any order gives the same total':t==1?'taking away more leaves less':'adding more makes more'}.`:`Work it out: ${L_} = ${x_(L_)}. Then compare with ${R_}.`,SYMS())};
const x_=e=>{const m=e.match(/(\d+) ([+−]) (\d+)/);return m?(m[2]=='+'?+m[1]+ +m[3]:m[1]-m[3]):e};
const gArrow=l=>{const big=l>=4,a=big?R(120,800):R(21,79),ty=R(0,3);let b,q,steps,ans;
 if(ty==0){const t=R(1,big?9:(100-a-9)/10|0||1),u=R(1,4);b=t*10+u;ans=a+b;steps=[`+${t*10}`,`+${u}`];q=`${a} + ${b}`}
 else if(ty==1){const t=R(2,big?9:Math.max(2,(100-a)/10|0));b=t*10-1;ans=a+b;steps=[`+${t*10}`,'−1'];q=`${a} + ${b}`}
 else if(ty==2){const t=R(2,Math.min(9,(a/10|0)||2));b=t*10-1;ans=a-b;steps=[`−${t*10}`,'+1'];q=`${a} − ${b}`}
 else{const t=R(1,Math.min(9,(a/10|0)-1||1)),u=R(1,4);b=t*10+u;ans=a-b;steps=[`−${t*10}`,`−${u}`];q=`${a} − ${b}`}
 if(ans<0||ans>(big?1000:100))return gArrow(l);let mid=ty%2==0&&ty<2?a+ +steps[0]:0;
 const run=[a];steps.forEach(s=>run.push(run[run.length-1]+(s[0]=='−'?-1:1)*parseInt(s.slice(1))));
 return Q(`${q} = ?`,`<div class="arrows"><span>${a}</span> <i>${steps[0]}</i>→ <span>${run[1]}</span> <i>${steps[1]}</i>→ <span>❓</span></div>`,ans,`Use the arrow way. Break the number into easy jumps: ${a} → ${run[1]} → ${run[2]}.<br><b>${q} = ${ans}</b>`)};
const gEasy=l=>{const M=l<=2?40:l<=3?99:900,t=R(0,3);
 if(t==0){const b=R(5,M/2|0||5),a=R(b,M);return Q(`Find the answer the easiest way: ${a} − ${b} + ${b}`,'<span class="big">✨</span>',a,`Taking away ${b} and then adding ${b} back changes nothing. The answer is <b>${a}</b>.`)}
 if(t==1){const b=R(5,M/2|0||5),a=R(5,M);return Q(`Find the answer the easiest way: ${a} + ${b} − ${b}`,'<span class="big">✨</span>',a,`Adding ${b} and then taking away ${b} cancels out. The answer is <b>${a}</b>.`)}
 if(t==2&&l>=3){const a=R(10,M);return Q(`Find the answer the easiest way: ${a} + n − n  (n is any number)`,'<span class="big">🔤</span>',a,`n − n is zero, so ${a} + n − n = <b>${a}</b>.`,shuf([String(a),'n','0',String(a+1)]))}
 const a=R(20,M),x=R(2,6),y=R(2,6);return Q(`${a} + ${x} − ${y} = ?`,'<span class="big">➕➖</span>',a+x-y,`Combine the small steps: +${x} then −${y} is ${x>=y?'+':'−'}${Math.abs(x-y)}. ${a} ${x>=y?'+':'−'} ${Math.abs(x-y)} = <b>${a+x-y}</b>.`)};
const gFindX=l=>{const M=l<=2?20:l<=3?50:150,t=R(0,2),a=R(2,M/2|0||2),x=R(2,M);let q,b,lesson;
 if(t==0){b=x+a;q=`X + ${a} = ${b}`;lesson=`X = ${b} − ${a} = ${x}. Check: ${x} + ${a} = ${b} ✓`}
 else if(t==1){b=x-a;if(b<1){return gFindX(l)}q=`X − ${a} = ${b}`;lesson=`X = ${b} + ${a} = ${x}. Check: ${x} − ${a} = ${b} ✓`}
 else{const A=x+a;b=A-x;q=`${A} − X = ${b}`;return Q(`Find X: ${q}`,'<span class="big">❓</span>',x,`X = ${A} − ${b} = ${x}. Check: ${A} − ${x} = ${b} ✓`)}
 return Q(`Find X: ${q}`,'<span class="big">❓</span>',x,lesson)};
const gMissing=l=>{const t=R(1,6),u1=R(1,5),a=R(1,4)*10+R(0,9),b=t*10+u1,s_=a+b;if(a%10+u1>=10)return gMissing(l);
 return Q(`Find the missing digit: ${a} + ${t}❓ = ${s_}`,`<pre class="colv">${String(a).padStart(4)}\n+ ${t}❓\n────</pre>`,u1,`Look at the ones: ${a%10} + ❓ = ${s_%10}. So the missing digit is <b>${u1}</b>.`)};
const gPerim=l=>{if(l<=3){const n=[3,4,5,6][R(0,3)],s=R(2,l==3?9:5),nmx={3:'triangle',4:'square',5:'pentagon',6:'hexagon'}[n];
  return Q(`A regular ${nmx} has sides of ${s} cm. What is its perimeter?`,`<span class="big">${{3:'🔺',4:'🟦',5:'⬠',6:'⬡'}[n]}</span>`,n*s,`Perimeter means the distance around. ${n} sides of ${s} cm: ${Array(n).fill(s).join(' + ')} = <b>${n*s} cm</b>.`)}
 const a=R(3,15),b=R(2,a);return Q(`A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter?`,'<span class="big">▭</span>',2*(a+b),`Two long sides and two short sides: ${a} + ${b} + ${a} + ${b} = <b>${2*(a+b)} cm</b>.`)};
const gDouble=l=>{const a=R(1,5),k=R(3,5);return Q(`${nm()} gets ${a} point${a>1?'s':''} and moves to Level 2. Each level needs double the points of the level before. How many points to move to Level ${k}?`,'<span class="big">🎮×2</span>',a*2**(k-2),`Level 2: ${a}. Then double each time: ${Array.from({length:k-1},(_,i)=>a*2**i).join(' → ')}. Level ${k} needs <b>${a*2**(k-2)}</b>.`)};
const gColumn=l=>{const sub=R(0,1)&&l>=2;let a,b;
 if(l<=2){a=R(12,59);b=R(12,59)}else if(l==3){a=R(100,600);b=R(2,99)}else{a=R(200,900);b=R(100,999-a+99)}
 if(!sub){const r=a+b;return Q(`${a} + ${b} = ?`,colv(a,b,'+'),r,`Line up the ones, tens and hundreds. Add from the right and regroup (carry) when you reach 10 or more.<br><b>${a} + ${b} = ${r}</b>`)}
 if(a<b)[a,b]=[b,a];if(a==b)a+=7;return Q(`${a} − ${b} = ?`,colv(a,b,'−'),a-b,`Subtract from the right. If the top digit is too small, regroup (borrow) from the next place.<br><b>${a} − ${b} = ${a-b}</b>`)};
const gMartian=l=>{const A=R(1,6)*10+R(1,9),B=R(1,3)*10+R(1,9),sub=l>=3&&R(0,1);
 if(sub&&A>B)return Q('Martian math! Tall bars are tens and small squares are ones. What is the answer?',`${blocks(A)}<span class="op">−</span>${blocks(B)}`,A-B,`${A} has ${Math.floor(A/10)} tens and ${A%10} ones. ${B} has ${Math.floor(B/10)} tens and ${B%10} ones. ${A} − ${B} = <b>${A-B}</b>.`);
 return Q('Martian math! Tall bars are tens and small squares are ones. What is the total?',`${blocks(A)}<span class="op">+</span>${blocks(B)}`,A+B,`Add the tens, then the ones: ${Math.floor(A/10)+Math.floor(B/10)} tens and ${A%10+B%10} ones. <b>${A} + ${B} = ${A+B}</b>.`)};
const gThought=l=>{const M=l<=3?100:l<=4?300:900,add=R(0,1),k=R(3,40),x=R(k+2,M);const r=add?x+k:x-k;
 return Q(`${nm()} thought of a number, ${add?'added':'subtracted'} ${k}, and got ${r}. What was the number?`,'<span class="big">🤔💭</span>',x,`Work backwards. The opposite of ${add?'adding':'subtracting'} ${k} is ${add?'subtracting':'adding'} ${k}: ${r} ${add?'−':'+'} ${k} = <b>${x}</b>.`)};
const gBalance=l=>{const a=R(3,25),x=R(3,30),two=l>=4,c=two?R(2,20):0,b=x+a+c;
 return Q(`The scale is balanced. How heavy is the box X?`,`<div class="bal"><span class="crate">X</span>${[a,c].filter(Boolean).map(w=>`<span class="wt">${w}</span>`).join('')}<span class="fulc">⚖️</span><span class="wt big2">${b}</span></div>`,x,`Both sides weigh the same. X + ${a}${two?' + '+c:''} = ${b}, so X = ${b} − ${a}${two?' − '+c:''} = <b>${x}</b>.`)};
const gFrog=l=>{let s=R(3,18),run=s,steps=[];const n=l>=3?5:4;for(let i=0;i<n;i++){let v=R(1,12);if(R(0,2)==0&&run-v>=0)v=-v;steps.push(v);run+=v}
 const ls=[s];steps.forEach((v,i)=>ls.push(ls[i]+v));
 return Q('The frog starts on the first lily pad and hops along the calculations. Where does it land?',`<div class="arrows"><span>${s}</span> ${steps.map(v=>`<i>${v>0?'+':'−'}${Math.abs(v)}</i>`).join(' ')} <span>❓</span></div>`,run,`Go one hop at a time: ${ls.join(' → ')}. The frog lands on <b>${run}</b>.`)};
const gSquares=l=>{const k=l>=5?R(3,4):R(2,3),ans=Array.from({length:k},(_,i)=>(i+1)**2).reduce((a,b)=>a+b);
 return Q('How many squares of ALL sizes can you find in this grid?',`<div class="sqgrid" style="--k:${k}">${'<i></i>'.repeat(k*k)}</div>`,ans,`Count each size: ${Array.from({length:k},(_,i)=>`${k-i}×${k-i} = ${(k-i)**2} square${(k-i)>1?'s':''} of size ${i+1}`).join(', ')}.<br>Total: <b>${ans}</b>.`)};
const gTriangles=l=>{const n=R(1,3),ans=(n+1)*(n+2)/2,xs=Array.from({length:n},(_,j)=>6+108*(j+1)/(n+1));
 return Q(`The top corner of this triangle is joined to the bottom side by ${n} line${n>1?'s':''}. How many triangles can you count in all?`,`<svg viewBox="0 0 120 86" width="170" height="122" role="img" aria-label="Triangle with ${n} lines from the top corner"><polygon points="60,4 6,80 114,80" fill="none" stroke="#141413" stroke-width="2.5"/>${xs.map(x=>`<line x1="60" y1="4" x2="${x}" y2="80" stroke="#d97757" stroke-width="2.5"/>`).join('')}</svg>`,ans,`Every triangle uses 2 of the ${n+2} points on the bottom side. That makes ${n+2}×${n+1}÷2 = <b>${ans}</b> triangles.`)};
const gSumDiff=l=>{const sm=R(5,40),d=R(2,20),L_=sm+d;return Q(`Two numbers add up to ${L_+sm}. One is ${d} more than the other. What is the bigger number?`,'<span class="big">➕➖</span>',L_,`Take away the difference: ${L_+sm} − ${d} = ${sm*2}. Share equally: ${sm} each. The bigger number is ${sm} + ${d} = <b>${L_}</b>.`)};
const gWord=l=>{const hi=l<=2?50:l<=3?100:l<=4?200:900,n1=nm(),Tm=[];
 Tm.push(()=>{const a=R(10,Math.min(50,hi)),b=R(10,Math.min(49,hi));return Q(`${a} markers were in the bin. ${n1} added ${b} more. How many markers are in the bin now?`,'<span class="big">🖍️</span>',a+b,`Add: ${a} + ${b} = <b>${a+b}</b>.`)});
 Tm.push(()=>{const L_=R(30,hi),d=R(5,L_-5);return Q(`There are ${d} fewer big stickers than little stickers. There are ${L_} little stickers. How many big stickers are there?`,'<span class="big">⭐</span>',L_-d,`"Fewer" means subtract: ${L_} − ${d} = <b>${L_-d}</b>.`)});
 Tm.push(()=>{const a=R(40,hi),b=R(10,a-5);return Q(`${n1} had $${a} in the bank. ${n1} took out $${b}. How much is left?`,'<span class="big">🏦</span>',a-b,`${a} − ${b} = <b>${a-b}</b>.`)});
 Tm.push(()=>{const a=R(5,12),d=R(1,4);return Q(`Rex is ${a} years old. He is ${d} year${d>1?'s':''} older than Hector. How old is Hector?`,'<span class="big">🐶</span>',a-d,`Older means Rex has more years, so Hector has fewer: ${a} − ${d} = <b>${a-d}</b>.`)});
 Tm.push(()=>{const a=R(20,hi),d=R(5,30);return Q(`The blue ribbon is ${a} cm. The green ribbon is ${d} cm longer. How long is the green ribbon?`,'<span class="big">🎀</span>',a+d,`Longer means add: ${a} + ${d} = <b>${a+d}</b> cm.`)});
 if(l>=3){Tm.push(()=>{const a=R(12,Math.min(60,hi)),o=R(2,a-3),on=R(2,15);return Q(`${a} passengers are in a train car. At the station ${o} passengers get off and ${on} get on. How many passengers are in the train car now?`,'<span class="big">🚆</span>',a-o+on,`${a} − ${o} = ${a-o}. Then ${a-o} + ${on} = <b>${a-o+on}</b>.`)});
  Tm.push(()=>{const a=R(10,40+l*10),d=R(5,30);return Q(`${n1} bought a shirt for $${a} and shoes for $${d} more than the shirt. How much did ${n1} spend in all?`,'<span class="big">👕👟</span>',2*a+d,`The shoes cost ${a} + ${d} = $${a+d}. In all: ${a} + ${a+d} = <b>$${2*a+d}</b>.`)})}
 if(l>=4)Tm.push(()=>{const a=R(60,hi),b=R(10,a-10),c=R(2,b-2);return Q(`Brian cuts a ${b} cm piece from ${a} cm of rope. He needs another piece that is ${c} cm shorter than the piece he cut. How long is the other piece?`,'<span class="big">🧵</span>',b-c,`Shorter means subtract: ${b} − ${c} = <b>${b-c}</b> cm.`)});
 return Tm[R(0,Tm.length-1)]()};
/* --- Original Grade 2 Curriculum Generators (inspired by public Common Core Grade 2 topic list) --- */
const gPlaceVal=l=>{const big=l>=3,n=big?R(123,987):R(21,98),s=String(n),idx=R(0,s.length-1),placeNames=s.length===3?['hundreds','tens','ones']:['tens','ones'],mult=10**(s.length-1-idx),dig=+s[idx],val=dig*mult;
 const hl=s.split('').map((c,i)=>i===idx?`<u style="color:#d97757">${c}</u>`:c).join('');
 const otherDig=+s.split('').find(c=>+c!==dig&&+c>0)||1;
 const raw=[val,dig,dig*10,dig*100,otherDig,otherDig*10,otherDig*100,val+10,Math.max(0,val-10)];
 const uniq=[...new Set(raw.map(String))];
 const opts=shuf([String(val),...uniq.filter(x=>x!==String(val)).slice(0,3)]);
 return Q(`What is the VALUE of the underlined digit in ${n}?`,`<span class="big" style="letter-spacing:3px">${hl}</span>`,val,`The underlined digit <b>${dig}</b> is in the <b>${placeNames[idx]}</b> place, so its value is ${dig} × ${mult} = <b>${val}</b>.`,opts)};
const gRound10=l=>{const n=l>=3?R(105,895):R(12,96);if(n%10===0)return gRound10(l);
 const lo=Math.floor(n/10)*10,hi=lo+10,ans=(n%10>=5)?hi:lo;
 return Q(`Round ${n} to the nearest ten.`,`<span class="big">${lo} ··· <b>${n}</b> ··· ${hi}</span>`,ans,`Look at the ones digit (<b>${n%10}</b>). ${n%10>=5?'5 or more? Round UP':'4 or less? Round DOWN'} to <b>${ans}</b>.`,shuf([...new Set([ans,ans===hi?lo:hi,lo-10>=0?lo-10:hi+10,hi+10])].slice(0,4).map(String)))};
const gBetween=l=>{const max=l>=3?990:95,a=R(10,max),mode=R(0,2);
 if(mode===0)return Q(`Which number comes just BEFORE ${a}?`,`<span class="big">❓, ${a}, ${a+1}</span>`,a-1,`Count back 1 from ${a}: <b>${a-1}</b>.`);
 if(mode===1)return Q(`Which number comes just AFTER ${a}?`,`<span class="big">${a-1}, ${a}, ❓</span>`,a+1,`Count forward 1 from ${a}: <b>${a+1}</b>.`);
 return Q(`Which number is RIGHT BETWEEN ${a} and ${a+2}?`,`<span class="big">${a}, ❓, ${a+2}</span>`,a+1,`The number between ${a} and ${a+2} is <b>${a+1}</b>.`)};
const ORD_NM=['1st','2nd','3rd','4th','5th','6th','7th','8th'];
const ORD_EM=['🐢','🐰','🦊','🐼','🐸','🦁','🐧','🐶'];
const gOrdinal=l=>{const count=l<=2?5:7,arr=shuf(ORD_EM).slice(0,count),pick=R(0,count-1),ans=ORD_NM[pick];
 return Q(`Starting from the left, what position is ${arr[pick]} in line?`,`<span class="big" style="letter-spacing:4px">${arr.join(' ')}</span>`,ans,`Count from the left: ${arr.map((e,i)=>`${e}=${ORD_NM[i]}`).join(', ')}. So ${arr[pick]} is <b>${ans}</b>.`,shuf([ans,...shuf(ORD_NM.slice(0,count).filter(x=>x!==ans)).slice(0,3)]))};
const gCoins=l=>{const q=R(0,l>=3?3:2),d=R(1,3),n=R(0,3),p=R(0,4),tot=q*25+d*10+n*5+p;
 if(tot===0)return gCoins(l);
 const vis=[...Array(q).fill('25¢'),...Array(d).fill('10¢'),...Array(n).fill('5¢'),...Array(p).fill('1¢')].map(v=>`<span class="pill" style="font-size:1rem;padding:6px 10px">${v}</span>`).join(' ');
 return Q('How much money is shown altogether?',`<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${vis}</div>`,`${tot}¢`,`Add the coins from biggest to smallest: ${q}×25¢ + ${d}×10¢ + ${n}×5¢ + ${p}×1¢ = <b>${tot}¢</b>.`,shuf([`${tot}¢`,`${tot+5}¢`,`${Math.max(1,tot-5)}¢`,`${tot+10}¢`]))};
const gBarGraph=l=>{const labels=shuf([['🍎','Apples'],['🍌','Bananas'],['🍓','Berries'],['🍊','Oranges'],['🍇','Grapes']]).slice(0,4);
 const vals=labels.map(()=>R(2,9));const uniqCheck=new Set(vals);if(uniqCheck.size<3)return gBarGraph(l);
 const mx=Math.max(...vals),mode=R(0,2);
 const bars=labels.map(([e,nm],i)=>`<g><rect x="${30+i*62}" y="${110-vals[i]*10}" width="38" height="${vals[i]*10}" rx="4" fill="${['#d97757','#6a9bcc','#788c5d','#e8c36a'][i]}"/><text x="${49+i*62}" y="128" font-size="14" text-anchor="middle">${e}</text><text x="${49+i*62}" y="${104-vals[i]*10}" font-size="11" font-weight="700" text-anchor="middle" fill="#141413">${vals[i]}</text></g>`).join('');
 const svg=`<svg viewBox="0 0 280 140" width="280" height="140" role="img" aria-label="Bar graph">${bars}<line x1="18" y1="110" x2="268" y2="110" stroke="#141413" stroke-width="2"/></svg>`;
 if(mode===0){const pick=R(0,3);return Q(`According to the bar graph, how many ${labels[pick][1].toLowerCase()} were counted?`,svg,vals[pick],`Follow the ${labels[pick][1]} bar up to its label: <b>${vals[pick]}</b>.`)}
 if(mode===1){const i=R(0,3),j=(i+1)%4,diff=Math.abs(vals[i]-vals[j]);return Q(`How many MORE ${vals[i]>=vals[j]?labels[i][1].toLowerCase():labels[j][1].toLowerCase()} than ${vals[i]>=vals[j]?labels[j][1].toLowerCase():labels[i][1].toLowerCase()}?`,svg,diff,`Subtract the shorter bar from the taller bar: ${Math.max(vals[i],vals[j])} − ${Math.min(vals[i],vals[j])} = <b>${diff}</b>.`)}
 const sum=vals.reduce((a,b)=>a+b,0);return Q('How many fruits were counted in ALL on the bar graph?',svg,sum,`Add every bar together: ${vals.join(' + ')} = <b>${sum}</b>.`)};
const gAmPm=()=>{const items=[['eating breakfast before school','A.M.'],['watching the stars at bedtime','P.M.'],['seeing the sunrise','A.M.'],['eating dinner with family','P.M.'],['waking up in the morning','A.M.'],['reading a bedtime story','P.M.']];
 const [act,ans]=items[R(0,items.length-1)];
 return Q(`When do you usually spend time ${act}?`,'<span class="big">🌅🌙</span>',ans,`A.M. is morning (midnight to noon). P.M. is afternoon and night (noon to midnight). So <b>${ans}</b>!`,shuf(['A.M.','P.M.','Both always','Neither']))};
const gArray=l=>{const r=R(2,5),c=R(2,5),em=['⭐','🍪','🌸','🍎','🎈'][R(0,4)],grid=Array.from({length:r},()=>`<div>${em.repeat(c)}</div>`).join('');
 return Q(`Look at the array (${r} rows of ${c}). Which multiplication sentence matches?`,`<div style="line-height:1.25;font-size:1.55rem">${grid}</div>`,`${r} × ${c} = ${r*c}`,`${r} equal rows with ${c} in each row means <b>${r} × ${c} = ${r*c}</b>.`,shuf([`${r} × ${c} = ${r*c}`,`${r} + ${c} = ${r+c}`,`${r} × ${c+1} = ${r*(c+1)}`,`${r+1} × ${c} = ${(r+1)*c}`]))};
const gShapes23=()=>{const bank=[['How many flat faces does a cube have?','🧊','6','4,8,12','A cube has 6 equal square faces!'],['How many corners (vertices) does a pentagon have?','⬠','5','4,6,8','A pentagon has 5 sides and 5 corners!'],['How many sides does an octagon have?','🛑','8','6,7,9','A stop sign is an octagon with 8 sides!'],['Which shape has NO corners and rolls smoothly?','⚽','Sphere','Cube,Pyramid,Rectangular prism','A sphere is completely round like a ball!'],['How many lines of symmetry does a square have?','🟦','4','1,2,3','You can fold a square vertically, horizontally, or diagonally either way — 4 lines!'],['How many equal faces does a rectangular prism (cereal box) have?','📦','6','4,5,8','A box has top, bottom, front, back, left, and right — 6 faces!']];
 const [q,em,ans,dis,les]=bank[R(0,bank.length-1)];return Q(q,`<span class="big">${em}</span>`,ans,les,shuf([ans,...dis.split(',')]))};

/* --- Original K-1 Curriculum Generators (inspired by public Common Core K-1 topic list) --- */
const K_EM=['🍎','⭐','🐸','🐞','🌸','🍪','🦆','🎈'];
const gCountObj=l=>{const n=l<=1?R(3,10):R(7,16),em=K_EM[R(0,K_EM.length-1)],rows=n<=5?em.repeat(n):`${em.repeat(Math.ceil(n/2))}<br>${em.repeat(Math.floor(n/2))}`;
 return Q(`Count carefully! How many ${em} are there?`,`<div style="font-size:2rem;line-height:1.4">${rows}</div>`,n,`Point and count each ${em} one by one: there are <b>${n}</b>!`,shuf([...new Set([n,n+1,Math.max(1,n-1),n+2])].slice(0,4).map(String)))};
const gMake10=()=>{const a=R(1,9),b=10-a,cells=Array.from({length:10},(_,i)=>`<span style="display:inline-flex;width:28px;height:28px;border:2px solid #5e4633;border-radius:6px;align-items:center;justify-content:center;background:${i<a?'#d97757':'#fff'};color:#fff;font-size:.9rem">${i<a?'●':''}</span>`).join('');
 return Q(`How many more dots do you need to MAKE 10?`,`<div style="display:grid;grid-template-columns:repeat(5,28px);gap:5px;justify-content:center">${cells}</div>`,b,`There are <b>${a}</b> filled squares. Count the empty squares: ${a} + <b>${b}</b> = <b>10</b>!`,shuf([...new Set([b,b+1,Math.max(0,b-1),a])].slice(0,4).map(String)))};
const DAYS_W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const gDaysWeek=()=>{const i=R(0,6),next=R(0,1),ans=DAYS_W[(i+(next?1:6))%7];
 return Q(`Which day of the week comes ${next?'RIGHT AFTER':'RIGHT BEFORE'} ${DAYS_W[i]}?`,'<span class="big">📅</span>',ans,`In order: ${DAYS_W.map(d=>d.slice(0,3)).join(' → ')}. ${next?'After':'Before'} ${DAYS_W[i]} is <b>${ans}</b>!`,shuf([ans,...shuf(DAYS_W.filter(d=>d!==ans&&d!==DAYS_W[i])).slice(0,3)]))};
const gCompareObj=()=>{const a=R(1,10),b=R(1,10),e1=K_EM[R(0,3)],e2=K_EM[R(4,7)],more=R(0,1);
 const ans=a===b?'They are equal':(more?a>b:a<b)?`Group A (${e1})`:`Group B (${e2})`;
 return Q(`Which group has ${more?'MORE':'FEWER'}?`,`<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center"><div><small><b>Group A</b></small><div style="font-size:1.45rem;max-width:160px">${e1.repeat(a)}</div></div><div><small><b>Group B</b></small><div style="font-size:1.45rem;max-width:160px">${e2.repeat(b)}</div></div></div>`,ans,`Group A has <b>${a}</b> and Group B has <b>${b}</b>. So <b>${ans}</b>${a===b?'!':` has ${more?'more':'fewer'}!`}`,shuf([`Group A (${e1})`,`Group B (${e2})`,'They are equal']))};

/* --- Original Grade 3-4 Curriculum Generators (inspired by public Common Core Grade 3-4 topic list) --- */
const gRound100=l=>{const n=l>=4?R(1050,8950):R(108,988);if(n%100===0)return gRound100(l);
 const lo=Math.floor(n/100)*100,hi=lo+100,ans=(n%100>=50)?hi:lo;
 return Q(`Round ${fmt(n)} to the nearest hundred.`,`<span class="big">${fmt(lo)} ··· <b>${fmt(n)}</b> ··· ${fmt(hi)}</span>`,fmt(ans),`Look at the tens digit (<b>${Math.floor((n%100)/10)}</b>). ${n%100>=50?'50 or more? Round UP':'Less than 50? Round DOWN'} to <b>${fmt(ans)}</b>.`,shuf([...new Set([ans,ans===hi?lo:hi,Math.max(0,lo-100),hi+100])].slice(0,4).map(fmt)))};
const gArea=l=>{const w=R(2,l>=4?9:6),h=R(2,l>=4?7:5),ans=w*h,cw=24;
 const rects=[];for(let r=0;r<h;r++)for(let c=0;c<w;c++)rects.push(`<rect x="${12+c*cw}" y="${12+r*cw}" width="${cw}" height="${cw}" fill="#f6e3c8" stroke="#d97757" stroke-width="1.5"/>`);
 const svg=`<svg viewBox="0 0 ${24+w*cw} ${24+h*cw}" width="${Math.min(240,24+w*cw)}" role="img" aria-label="${w} by ${h} unit grid">${rects.join('')}</svg>`;
 return Q(`What is the area of this ${w} × ${h} rectangle (in square units)?`,svg,ans,`Multiply length × width: ${w} × ${h} = <b>${ans}</b> square units!`,shuf([...new Set([ans,2*(w+h),ans+w,Math.max(1,ans-h)])].slice(0,4).map(String)))};
const gDivRem=l=>{const d=R(2,l>=4?9:6),q=R(2,9),rem=l>=3?R(1,d-1):0,n=d*q+rem,ans=rem?`${q} R ${rem}`:`${q}`;
 const rawOpts=rem?[ans,`${q+1} R ${rem}`,`${Math.max(1,q-1)} R ${rem}`,`${q} R ${(rem+1)%d}`,`${q+2} R ${rem}`,`${q} R 0`]:numOpts(q);
 const opts=shuf([...new Set(rawOpts)].slice(0,4));
 return Q(`${n} ÷ ${d} = ?`,`<div class="drill-eq"><span>${n}</span><b>÷</b><span>${d}</span><b>=</b><span class="drill-box">?</span></div>`,ans,rem?`${d} × ${q} = ${d*q}, and ${n} − ${d*q} = ${rem} left over → <b>${q} R ${rem}</b>!`:`${d} × ${q} = ${n}, so ${n} ÷ ${d} = <b>${q}</b>!`,opts)};
const gAngles=()=>{const spec=shuf([['Acute','35°','M 40 90 L 120 90 M 40 90 L 104 42','Smaller than a square corner (less than 90°).'],['Right','90°','M 40 90 L 120 90 M 40 90 L 40 20','Forms an exact square corner (exactly 90°).'],['Obtuse','130°','M 60 90 L 130 90 M 60 90 L 18 32','Wider than a square corner (between 90° and 180°).'],['Straight','180°','M 16 70 L 134 70','Opens all the way into a flat straight line (180°).']])[0];
 const svg=`<svg viewBox="0 0 150 110" width="160" height="110" role="img" aria-label="${spec[1]} angle"><path d="${spec[2]}" fill="none" stroke="#d97757" stroke-width="5" stroke-linecap="round"/><text x="75" y="106" font-size="12" font-weight="700" text-anchor="middle" fill="#5e4633">${spec[1]}</text></svg>`;
 return Q('What type of angle is shown?',svg,spec[0],`<b>${spec[0]} angle:</b> ${spec[3]}`,shuf(['Acute','Right','Obtuse','Straight']))};
const gDecCompare=()=>{const a=R(10,99),b=R(10,99),da=(a/100).toFixed(R(0,1)?2:1),db=(b/100).toFixed(R(0,1)?2:1),va=Number(da),vb=Number(db),ans=va<vb?'<':va>vb?'>':'=';
 return Q('Compare the decimals. Which sign fits?',`<div class="drill-eq"><span>${da}</span><span class="drill-box">◯</span><span>${db}</span></div>`,ans,`Line up the decimal points: ${va.toFixed(2)} is ${ans==='<'?'less than':ans==='>'?'greater than':'equal to'} ${vb.toFixed(2)}. So <b>${ans}</b>!`,shuf(['<','>','=']))};
const gFactors=()=>{const primes=[7,11,13,17,19,23,29,31],comps=[9,12,15,16,18,21,24,25,27,28];
 if(R(0,1)){const p=primes[R(0,primes.length-1)],ds=shuf(comps).slice(0,3);return Q('Which number is PRIME (only factors are 1 and itself)?','<span class="big">🔍</span>',p,`<b>${p}</b> has only 2 factors: 1 and ${p}. All the others can be divided evenly by smaller numbers!`,shuf([p,...ds].map(String)))}
 const n=[12,16,18,20,24,30][R(0,5)],allF=[];for(let i=1;i<=n;i++)if(n%i===0)allF.push(i);
 const f=allF[R(1,allF.length-2)],bad=[];for(let i=2;i<n;i++)if(n%i!==0)bad.push(i);
 return Q(`Which number is a FACTOR of ${n}?`,'<span class="big">🧩</span>',f,`${n} ÷ ${f} = <b>${n/f}</b> with zero left over! So ${f} is a factor of ${n}.`,shuf([f,...shuf(bad).slice(0,3)].map(String)))};
const gMult2x1=()=>{const t=R(1,6),o=R(2,9),a=t*10+o,b=R(2,6),ans=a*b;
 return Q(`${a} × ${b} = ?`,`<div class="drill-eq"><span>${a}</span><b>×</b><span>${b}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Break apart ${a} into ${t*10} + ${o}:<br>${t*10} × ${b} = ${t*10*b}, and ${o} × ${b} = ${o*b}.<br>Add: ${t*10*b} + ${o*b} = <b>${ans}</b>!`,numOpts(ans))};
const gVolume=()=>{const l=R(2,6),w=R(2,5),h=R(2,4),ans=l*w*h;
 const opts=shuf([...new Set([`${ans} cm³`,`${l+w+h} cm³`,`${l*w+h} cm³`,`${ans+l} cm³`,`${ans+w*h} cm³`,`${Math.max(1,ans-l)} cm³`])].slice(0,4));
 return Q(`Find the volume of a rectangular box: length ${l} cm, width ${w} cm, height ${h} cm.`,'<span class="big">📦</span>',`${ans} cm³`,`Volume = length × width × height = ${l} × ${w} × ${h} = <b>${ans} cm³</b>!`,opts)};

/* --- Original Grade 5 Curriculum Generators (inspired by public Common Core Grade 5 topic list) --- */
const gPEMDAS=()=>{const a=R(2,9),b=R(2,6),c=R(2,6),ans=a+b*c,wrong=(a+b)*c;
 if(R(0,1))return Q(`Use order of operations: ${a} + ${b} × ${c} = ?`,`<div class="drill-eq"><span>${a}</span><b>+</b><span>${b}</span><b>×</b><span>${c}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Multiply before adding! First ${b} × ${c} = ${b*c}. Then ${a} + ${b*c} = <b>${ans}</b>!`,shuf([...new Set([ans,wrong,ans+b,Math.max(1,ans-c)])].slice(0,4).map(String)));
 const p=(a+b)*c;return Q(`Solve with parentheses first: (${a} + ${b}) × ${c} = ?`,`<div class="drill-eq"><span>(${a} + ${b})</span><b>×</b><span>${c}</span><b>=</b><span class="drill-box">?</span></div>`,p,`Parentheses go first! ${a} + ${b} = ${a+b}. Then ${a+b} × ${c} = <b>${p}</b>!`,shuf([...new Set([p,a+b*c,p+c,Math.max(1,p-c)])].slice(0,4).map(String)))};
const gMeanRange=()=>{const mean=R(5,12),d1=R(1,3),d2=R(1,3),arr=shuf([mean-d1,mean-d2,mean+d1,mean+d2]);
 if(R(0,1))return Q(`Find the MEAN (average) of: ${arr.join(', ')}`,`<span class="big">📊 ${arr.join(' · ')}</span>`,mean,`Add all four numbers (${arr.reduce((x,y)=>x+y,0)}) and divide by 4 → <b>${mean}</b>!`,numOpts(mean));
 const mx=Math.max(...arr),mn=Math.min(...arr),rng=mx-mn;
 return Q(`Find the RANGE of: ${arr.join(', ')}`,`<span class="big">📏 ${arr.join(' · ')}</span>`,rng,`Range = biggest − smallest = ${mx} − ${mn} = <b>${rng}</b>!`,numOpts(rng))};
const gPercent=()=>{const base=[20,40,60,80,100,120,200][R(0,6)],pct=[10,20,25,50,75][R(0,4)],ans=base*pct/100;
 if(!Number.isInteger(ans))return gPercent();
 return Q(`What is ${pct}% of ${base}?`,`<div class="drill-eq"><span>${pct}%</span><b>of</b><span>${base}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`${pct}% means ${pct}/100. ${base} × ${pct} ÷ 100 = <b>${ans}</b>!`,shuf([...new Set([ans,ans+5,Math.max(1,ans-5),base-ans===ans?ans+10:base-ans])].slice(0,4).map(String)))};
const gFracUnlike=()=>{const pairs=[[1,2,1,4,'3/4','1/4'],[1,2,1,3,'5/6','1/6'],[2,3,1,6,'5/6','1/2'],[3,4,1,2,'5/4','1/4'],[1,3,1,6,'1/2','1/6'],[3,4,1,8,'7/8','5/8']];
 const [n1,d1,n2,d2,sum,diff]=pairs[R(0,pairs.length-1)],add=R(0,1),ans=add?sum:diff;
 const pool=['1/2','1/4','3/4','5/6','1/6','7/8','5/8','5/4','1/3','2/3'].filter(x=>x!==ans);
 return Q(`${n1}/${d1} ${add?'+':'−'} ${n2}/${d2} = ?`,`<div class="drill-eq"><span>${n1}/${d1}</span><b>${add?'+':'−'}</b><span>${n2}/${d2}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Find a common denominator first, then ${add?'add':'subtract'} the top numbers and simplify → <b>${ans}</b>!`,shuf([ans,...shuf(pool).slice(0,3)]))};

/* --- Original Slide / Flip / Turn Geometry Generator --- */
const gSlideFlipTurn=()=>{
 const modes=['Slide (translation)','Flip (reflection)','Turn (rotation)'];
 const mode=modes[R(0,2)];
 let shapes='',les='';
 if(mode.startsWith('Slide')){
  shapes=`<polygon points="30,78 30,28 70,78" fill="#6a9bcc" stroke="#2c4a6b" stroke-width="2"/><line x1="78" y1="53" x2="112" y2="53" stroke="#d97757" stroke-width="3" stroke-dasharray="5 3"/><polygon points="112,53 102,46 102,60" fill="#d97757"/><polygon points="122,78 122,28 162,78" fill="#e89a7a" stroke="#9e472a" stroke-width="2"/>`;
  les='A <b>slide (translation)</b> moves a shape to a new spot without flipping or turning it — it faces the exact same way!';
 } else if(mode.startsWith('Flip')){
  shapes=`<polygon points="44,78 44,26 84,78" fill="#6a9bcc" stroke="#2c4a6b" stroke-width="2"/><line x1="98" y1="14" x2="98" y2="90" stroke="#5e4633" stroke-width="2.5" stroke-dasharray="6 4"/><polygon points="152,78 152,26 112,78" fill="#e89a7a" stroke="#9e472a" stroke-width="2"/>`;
  les='A <b>flip (reflection)</b> mirrors a shape across a line so it faces the opposite direction — just like in a mirror!';
 } else {
  shapes=`<polygon points="40,78 40,30 76,78" fill="#6a9bcc" stroke="#2c4a6b" stroke-width="2"/><path d="M 86 38 A 24 24 0 0 1 114 48" fill="none" stroke="#d97757" stroke-width="3"/><polygon points="116,52 106,46 115,38" fill="#d97757"/><polygon points="120,38 168,38 120,74" fill="#e89a7a" stroke="#9e472a" stroke-width="2"/>`;
  les='A <b>turn (rotation)</b> spins a shape around a point, changing which way it points!';
 }
 const svg=`<svg viewBox="0 0 200 100" width="240" height="120" role="img" aria-label="Shape transformation from blue to coral">${shapes}<text x="54" y="96" font-size="9" text-anchor="middle" fill="#2c4a6b">Before</text><text x="142" y="96" font-size="9" text-anchor="middle" fill="#9e472a">After</text></svg>`;
 return Q('How did the blue shape move to become the coral shape?',svg,mode,les,shuf([...modes,'Stretch (resize)']))};

/* --- 21 Original K / Grade 1 / Grade 2 Math Generators --- */
const gSkip10s=()=>{const st=R(1,5)*10,seq=[0,1,2,3,4].map(i=>st+i*10),miss=R(1,3),ans=seq[miss];
 const disp=seq.map((v,i)=>i===miss?'<span class="drill-box">?</span>':`<span>${v}</span>`).join('<b>,</b>');
 return Q('Count by 10s! What number is missing?',`<div class="drill-eq" style="font-size:1.9rem">${disp}</div>`,ans,`Each jump adds <b>10</b>: ${seq.join(', ')}. The missing number is <b>${ans}</b>!`,shuf([...new Set([ans,ans+10,Math.max(0,ans-10),ans+5,ans+20])].slice(0,4).map(String)))};
const gCount100=()=>{const st=R(11,92),seq=[0,1,2,3,4].map(i=>st+i),miss=R(0,4),ans=seq[miss];
 const disp=seq.map((v,i)=>i===miss?'<span class="drill-box">?</span>':`<span>${v}</span>`).join('<b>,</b>');
 return Q('Count forward by 1s to 100! Which number fits?',`<div class="drill-eq" style="font-size:1.9rem">${disp}</div>`,ans,`Counting one by one: ${seq.join(', ')}. So the missing number is <b>${ans}</b>!`,shuf([...new Set([ans,ans+1,Math.max(1,ans-1),ans+2,ans+10])].slice(0,4).map(String)))};
const gBase10=l=>{const n=l<=1?R(11,20):R(12,68);
 return Q('Count the base-ten blocks! Tall bars are tens, little cubes are ones.',blocks(n),n,`There ${Math.floor(n/10)===1?'is':'are'} <b>${Math.floor(n/10)}</b> ten${Math.floor(n/10)===1?'':'s'} (${Math.floor(n/10)*10}) and <b>${n%10}</b> one${n%10===1?'':'s'}. Total = <b>${n}</b>!`,shuf([...new Set([n,n+1,Math.max(1,n-1),n+10,Math.max(1,n-10)])].slice(0,4).map(String)))};
const CLS_SHAPES=[['Circle','🍪','Cookie','Pizza slice,Book,Door'],['Circle','🕐','Clock face','Triangle sign,Notebook,Brick'],['Square','🧇','Square waffle','Banana,Traffic cone,Globe'],['Triangle','🍕','Pizza slice','Ball,Book,Clock'],['Triangle','⚠️','Yield sign','Cookie,Door,Coin'],['Rectangle','🚪','Door','Ball,Orange,Wheel'],['Rectangle','📒','Notebook','Donut,Pyramid,Sphere']];
const gClassifyShape=()=>{const pool=shuf(CLS_SHAPES),pick=pool[0],target=pick[0];
 const others=['Cookie','Pizza slice','Door','Clock face','Square waffle','Notebook','Basketball','Traffic cone','Coin','Book'].filter(x=>x!==pick[2]&&!CLS_SHAPES.some(c=>c[0]===target&&c[2]===x));
 const opts=shuf([pick[2],...[...new Set([...shuf(pick[3].split(',')),...others].filter(x=>x!==pick[2]&&!CLS_SHAPES.some(c=>c[0]===target&&c[2]===x)))].slice(0,3)]);
 return Q(`Which real-world object is shaped like a ${target.toUpperCase()}?`,`<span class="big">🔍 ${target}</span>`,pick[2],`A <b>${pick[2]}</b> has the shape of a <b>${target.toLowerCase()}</b>!`,opts)};
const FLAT_SOLID=[['Circle','Flat (2D)','<circle cx="50" cy="50" r="32" fill="#e89a7a" stroke="#5e4633" stroke-width="3"/>'],['Square','Flat (2D)','<rect x="20" y="20" width="60" height="60" fill="#6a9bcc" stroke="#5e4633" stroke-width="3"/>'],['Triangle','Flat (2D)','<polygon points="50,16 16,80 84,80" fill="#788c5d" stroke="#5e4633" stroke-width="3"/>'],['Cube','Solid (3D)','<polygon points="22,36 56,36 56,74 22,74" fill="#d97757" stroke="#5e4633" stroke-width="2.5"/><polygon points="22,36 42,20 76,20 56,36" fill="#f0b090" stroke="#5e4633" stroke-width="2.5"/><polygon points="56,36 76,20 76,58 56,74" fill="#b4593d" stroke="#5e4633" stroke-width="2.5"/>'],['Sphere','Solid (3D)','<defs><radialGradient id="spG" cx="35%" cy="32%" r="65%"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#7eb3e0"/><stop offset="1" stop-color="#35628a"/></radialGradient></defs><circle cx="50" cy="50" r="34" fill="url(#spG)" stroke="#2c4a6b" stroke-width="2.5"/>'],['Cylinder','Solid (3D)','<rect x="26" y="26" width="48" height="48" fill="#89b572" stroke="#425d36" stroke-width="2.5"/><ellipse cx="50" cy="74" rx="24" ry="9" fill="#6f9c58" stroke="#425d36" stroke-width="2.5"/><ellipse cx="50" cy="26" rx="24" ry="9" fill="#a8cf91" stroke="#425d36" stroke-width="2.5"/>']];
const gFlatSolid=()=>{const [nm,ans,svgIn]=FLAT_SOLID[R(0,FLAT_SOLID.length-1)];
 const svg=`<svg viewBox="0 0 100 100" width="120" height="120" role="img" aria-label="${nm}">${svgIn}</svg>`;
 return Q(`Is a ${nm} a FLAT (2D) shape or a SOLID (3D) shape?`,svg,ans,ans==='Flat (2D)'?`A <b>${nm}</b> is completely flat (2D) — you can draw it on paper!`:`A <b>${nm}</b> is a solid (3D) shape — you can hold it in your hand!`,shuf(['Flat (2D)','Solid (3D)']))};
const gEqualParts=()=>{const eq=R(0,1),horiz=R(0,1),ans=eq?'Yes, equal halves':'No, NOT equal';
 const line=eq?(horiz?'<line x1="16" y1="46" x2="124" y2="46" stroke="#141413" stroke-width="3"/>':'<line x1="70" y1="12" x2="70" y2="80" stroke="#141413" stroke-width="3"/>'):(horiz?'<line x1="16" y1="28" x2="124" y2="28" stroke="#141413" stroke-width="3"/>':'<line x1="42" y1="12" x2="42" y2="80" stroke="#141413" stroke-width="3"/>');
 const fill=eq?(horiz?'<rect x="16" y="12" width="108" height="34" fill="#f2b89b"/>':'<rect x="16" y="12" width="54" height="68" fill="#f2b89b"/>'):(horiz?'<rect x="16" y="12" width="108" height="16" fill="#f2b89b"/>':'<rect x="16" y="12" width="26" height="68" fill="#f2b89b"/>');
 const svg=`<svg viewBox="0 0 140 92" width="175" height="115" role="img" aria-label="${eq?'Equal halves':'Unequal parts'}"><rect x="16" y="12" width="108" height="68" rx="4" fill="#fff" stroke="#141413" stroke-width="3"/>${fill}${line}</svg>`;
 return Q('Does this shape show EQUAL halves?',svg,ans,eq?'Both parts are the EXACT same size — those are equal halves!':'One piece is bigger than the other, so those are NOT equal halves!',shuf(['Yes, equal halves','No, NOT equal']))};
const gTallShort=()=>{const h1=R(36,88);let h2=R(36,88);while(Math.abs(h1-h2)<18)h2=R(36,88);const askTall=R(0,1);
 const ans=(askTall?h1>h2:h1<h2)?'Tree A':'Tree B';
 const svg=`<svg viewBox="0 0 180 110" width="210" height="128" role="img" aria-label="Comparing two bar heights"><rect x="34" y="${96-h1}" width="38" height="${h1}" rx="6" fill="#6a9bcc" stroke="#2c4a6b" stroke-width="2"/><text x="53" y="108" font-size="11" font-weight="700" text-anchor="middle" fill="#141413">A</text><rect x="108" y="${96-h2}" width="38" height="${h2}" rx="6" fill="#788c5d" stroke="#3c4c2a" stroke-width="2"/><text x="127" y="108" font-size="11" font-weight="700" text-anchor="middle" fill="#141413">B</text><line x1="16" y1="96" x2="164" y2="96" stroke="#5e4633" stroke-width="2"/></svg>`;
 return Q(`Which one is ${askTall?'TALLER':'SHORTER'}?`,svg,ans,`Compare the tops! Bar <b>${ans.slice(-1)}</b> is ${askTall?'taller':'shorter'}.`,shuf(['Tree A','Tree B','Same height']))};
const gNumBondSVG=l=>{const maxW=l<=1?5:10,w=R(2,maxW),a=R(0,w),b=w-a,miss=R(0,2);
 const tW=miss===0?'?':w,tA=miss===1?'?':a,tB=miss===2?'?':b,ans=miss===0?w:miss===1?a:b;
 const svg=`<svg viewBox="0 0 180 116" width="210" height="135" role="img" aria-label="Number bond whole ${tW}, parts ${tA} and ${tB}"><line x1="90" y1="30" x2="46" y2="86" stroke="#5e4633" stroke-width="4"/><line x1="90" y1="30" x2="134" y2="86" stroke="#5e4633" stroke-width="4"/><circle cx="90" cy="30" r="22" fill="${miss===0?'#fff3e6':'#d97757'}" stroke="#5e4633" stroke-width="3"/><text x="90" y="37" font-size="20" font-weight="800" text-anchor="middle" fill="${miss===0?'#d97757':'#fff'}">${tW}</text><circle cx="46" cy="86" r="21" fill="${miss===1?'#fff3e6':'#6a9bcc'}" stroke="#5e4633" stroke-width="3"/><text x="46" y="93" font-size="20" font-weight="800" text-anchor="middle" fill="${miss===1?'#d97757':'#fff'}">${tA}</text><circle cx="134" cy="86" r="21" fill="${miss===2?'#fff3e6':'#788c5d'}" stroke="#5e4633" stroke-width="3"/><text x="134" y="93" font-size="20" font-weight="800" text-anchor="middle" fill="${miss===2?'#d97757':'#fff'}">${tB}</text></svg>`;
 const q=miss===0?`Number bond! ${a} and ${b} make what whole number?`:`Number bond! ${miss===1?b:a} + ? = ${w}`;
 return Q(q,svg,ans,`The two bottom parts add up to the top whole: <b>${a} + ${b} = ${w}</b>!`,shuf([...new Set([ans,ans+1,Math.max(0,ans-1),ans+2,w+1])].slice(0,4).map(String)))};
const gFactDrill5=()=>{const add=R(0,1);
 if(add){const a=R(0,5),b=R(0,5-a),ans=a+b;return Q(`${a} + ${b} = ?`,`<div class="drill-eq"><span>${a}</span><b>+</b><span>${b}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Count together: <b>${a} + ${b} = ${ans}</b>!`,shuf([...new Set([ans,ans+1,Math.max(0,ans-1),ans+2,Math.max(0,ans-2)])].slice(0,4).map(String)))}
 const a=R(1,5),b=R(0,a),ans=a-b;return Q(`${a} − ${b} = ?`,`<div class="drill-eq"><span>${a}</span><b>−</b><span>${b}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Start at ${a}, take away ${b}: <b>${a} − ${b} = ${ans}</b>!`,shuf([...new Set([ans,ans+1,Math.max(0,ans-1),ans+2,Math.max(0,a)])].slice(0,4).map(String)))};
const gPicGraph=()=>{const rows=shuf([['☀️','Sunny'],['🌧️','Rainy'],['☁️','Cloudy'],['❄️','Snowy']]).slice(0,3);
 const cnts=[R(1,6),R(1,6),R(1,6)];if(new Set(cnts).size<3)return gPicGraph();
 const table=`<div style="display:grid;gap:6px;text-align:left;background:#fff;padding:10px 14px;border-radius:10px;border:2px solid #e6ddd0">${rows.map((r,i)=>`<div style="display:flex;align-items:center;gap:10px"><b style="width:68px;font-size:.95rem">${r[1]}</b><span style="font-size:1.35rem;letter-spacing:3px">${r[0].repeat(cnts[i])}</span></div>`).join('')}</div>`;
 const mode=R(0,2);
 if(mode===0){const k=R(0,2);return Q(`Picture graph: How many ${rows[k][1].toLowerCase()} days?`,table,cnts[k],`Count the ${rows[k][0]} symbols in the ${rows[k][1]} row: <b>${cnts[k]}</b>!`,numOpts(cnts[k]))}
 if(mode===1){const mx=Math.max(...cnts),k=cnts.indexOf(mx);return Q('Picture graph: Which kind of weather happened the MOST?',table,rows[k][1],`The ${rows[k][1]} row has the most pictures (<b>${mx}</b>)!`,shuf([...rows.map(r=>r[1]),'All equal']))}
 const i=0,j=1,diff=Math.abs(cnts[i]-cnts[j]);return Q(`How many MORE ${cnts[i]>cnts[j]?rows[i][1].toLowerCase():rows[j][1].toLowerCase()} days than ${cnts[i]>cnts[j]?rows[j][1].toLowerCase():rows[i][1].toLowerCase()} days?`,table,diff,`Subtract the shorter row from the longer row: ${Math.max(cnts[i],cnts[j])} − ${Math.min(cnts[i],cnts[j])} = <b>${diff}</b>!`,numOpts(diff))};
const gSizeOrder=()=>{const em=['🐸','🍎','⭐','🧸','🎈','🚗'][R(0,5)],askBig=R(0,1);
 const sizes=shuf([['Small','1.2rem'],['Medium','2.1rem'],['Big','3.4rem']]);
 const labels=['A','B','C'];
 const vis=`<div style="display:flex;align-items:flex-end;justify-content:center;gap:28px">${sizes.map((s,i)=>`<div style="text-align:center"><div style="font-size:${s[1]};line-height:1.1">${em}</div><small><b>${labels[i]}</b></small></div>`).join('')}</div>`;
 const target=askBig?'Big':'Small',idx=sizes.findIndex(s=>s[0]===target);
 return Q(`Which ${em} is the ${askBig?'BIGGEST':'SMALLEST'}?`,vis,labels[idx],`Look at the sizes side by side: <b>${labels[idx]}</b> is the ${askBig?'biggest':'smallest'}!`,shuf(['A','B','C','All the same']))};
const gSkip2510=l=>{const step=[2,5,10][R(0,2)],back=l>=2&&R(0,2)===0;
 const start=l<=1?step*R(1,4):R(10,55);
 const seq=[0,1,2,3,4].map(i=>start+(back?-step:step)*i);if(seq.some(v=>v<0))return gSkip2510(1);
 const miss=R(1,3),ans=seq[miss],disp=seq.map((v,i)=>i===miss?'<span class="drill-box">?</span>':`<span>${v}</span>`).join('<b>,</b>');
 return Q(`Skip count by ${step}s ${back?'backward':'forward'}!`, `<div class="drill-eq" style="font-size:1.85rem">${disp}</div>`,ans,`Each step ${back?'subtracts':'adds'} <b>${step}</b>: ${seq.join(', ')}. Answer = <b>${ans}</b>!`,shuf([...new Set([ans,ans+step,Math.max(0,ans-step),ans+1,Math.max(0,ans-1)])].slice(0,4).map(String)))};
const gFracSet=()=>{const tot=R(3,6),part=R(1,tot-1),ans=`${part}/${tot}`;
 const row=shuf([...Array(part).fill('🟠'),...Array(tot-part).fill('⚪')]).join(' ');
 const opts=shuf([...new Set([ans,`${tot-part}/${tot}`,`${part}/${tot+1}`,`${Math.min(tot,part+1)}/${tot}`,`1/${tot}`])].slice(0,4));
 return Q('What fraction of the circles are ORANGE?',`<div style="font-size:2rem;letter-spacing:6px">${row}</div>`,ans,`There are <b>${part}</b> orange circles out of <b>${tot}</b> circles total → <b>${ans}</b>!`,opts)};
const gFracShape=()=>{const d=[2,3,4,5,6,8][R(0,5)],n=R(1,d-1),ans=`${n}/${d}`,cw=32;
 const rects=Array.from({length:d},(_,i)=>`<rect x="${12+i*cw}" y="16" width="${cw}" height="46" fill="${i<n?'#d97757':'#fff'}" stroke="#5e4633" stroke-width="2.5"/>`).join('');
 const svg=`<svg viewBox="0 0 ${24+d*cw} 78" width="${Math.min(280,24+d*cw)}" role="img" aria-label="${n} of ${d} shaded">${rects}</svg>`;
 const opts=shuf([...new Set([ans,`${d-n}/${d}`,`${n}/${d+1}`,`${Math.min(d,n+1)}/${d}`,`1/${d}`])].slice(0,4));
 return Q('What fraction of the shape is shaded?',svg,ans,`Count shaded parts (<b>${n}</b>) over ALL equal parts (<b>${d}</b>) → <b>${ans}</b>!`,opts)};
const ONES_W=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS_W=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const numToWords=n=>{if(n<20)return ONES_W[n];const h=Math.floor(n/100),r=n%100;const hw=h?ONES_W[h]+' hundred':'';const rw=r===0?'':r<20?ONES_W[r]:TENS_W[Math.floor(r/10)]+(r%10?'-'+ONES_W[r%10]:'');return [hw,rw].filter(Boolean).join(' ')};
const gNumWords=()=>{const n=R(105,989),w=numToWords(n);
 if(R(0,1)){const ds=shuf([n+10,Math.max(100,n-10),n+100<1000?n+100:n-100,Math.floor(n/10)*10+(n%10===0?5:0)]);
  return Q(`Which number matches "${w}"?`,`<span class="big">🔤→🔢</span>`,String(n),`"${w}" = <b>${Math.floor(n/100)}</b> hundreds, <b>${Math.floor((n%100)/10)}</b> tens, <b>${n%10}</b> ones → <b>${n}</b>!`,shuf([...new Set([n,...ds])].slice(0,4).map(String)))}
 const ws=[numToWords(n+10<1000?n+10:n-10),numToWords(Math.max(100,n-100)),numToWords(n+1<1000?n+1:n-1)];
 return Q(`How do you write ${n} in words?`,`<span class="big">${n}</span>`,w,`Break it into hundreds, tens, and ones: <b>${w}</b>!`,shuf([...new Set([w,...ws])].slice(0,4)))};
const gAssocProp=()=>{const a=R(1,8),b=R(1,8),c=R(1,8),ans=b;
 return Q('Associative property! Fill in the missing number.',`<div class="drill-eq" style="font-size:1.6rem"><span>(${a} + ${b}) + ${c} = ${a} + (</span><span class="drill-box">?</span><span>+ ${c})</span></div>`,ans,`Grouping numbers in different ways does NOT change the sum! The missing number is <b>${ans}</b>!`,shuf([...new Set([ans,a,c,ans+1,ans+2])].slice(0,4).map(String)))};
const gAddRegroup=()=>{const o1=R(5,9),o2=R(10-o1,9),t1=R(1,4),t2=R(1,4),a=t1*10+o1,b=t2*10+o2,ans=a+b,os=o1+o2;
 return Q(`Add WITH regrouping (carry the 1): ${a} + ${b} = ?`,colv(a,b,'+'),ans,`1) <b>Ones:</b> ${o1} + ${o2} = <b>${os}</b> → write <b>${os%10}</b>, carry <b>1</b> ten!<br>2) <b>Tens:</b> ${t1} + ${t2} + 1 = <b>${t1+t2+1}</b><br>Total: <b>${a} + ${b} = ${ans}</b>!`,numOpts(ans))};
const gMissAdd100=()=>{const a=R(12,68),b=R(10,99-a),tot=a+b,missA=R(0,1),ans=missA?a:b;
 return Q('Find the missing number to make the equation true!',missA?`<div class="drill-eq"><span class="drill-box">?</span><b>+</b><span>${b}</span><b>=</b><span>${tot}</span></div>`:`<div class="drill-eq"><span>${a}</span><b>+</b><span class="drill-box">?</span><b>=</b><span>${tot}</span></div>`,ans,`Subtract to find the missing part: ${tot} − ${missA?b:a} = <b>${ans}</b>!`,numOpts(ans))};
const gRepAdd=()=>{const a=R(2,5),b=R(2,5),sumStr=Array(a).fill(b).join(' + '),ans=`${a} × ${b}`;
 const swapped=`${b} × ${a}`;
 const ds=[`${a} + ${b}`,`${a+1} × ${b}`,`${a} × ${b+1}`,`${Math.max(1,a-1)} × ${b}`,`${b+1} × ${b}`].filter(x=>x!==ans&&x!==swapped);
 const opts=shuf([ans,...[...new Set(ds)].slice(0,3)]);
 return Q('Which multiplication matches this repeated addition?',`<div class="drill-eq" style="font-size:1.85rem"><span>${sumStr}</span></div>`,ans,`We added <b>${b}</b> together <b>${a}</b> times → <b>${a} × ${b} = ${a*b}</b>!`,opts)};
const gMulDrill5=()=>{const a=R(0,5),b=R(0,5),ans=a*b;
 return Q(`Multiply quickly: ${a} × ${b} = ?`,`<div class="drill-eq"><span>${a}</span><b>×</b><span>${b}</span><b>=</b><span class="drill-box">?</span></div>`,ans,`Count ${a} groups of ${b} → <b>${ans}</b>!`,shuf([...new Set([ans,a+b,ans+b||1,Math.max(0,ans-1),ans+2])].slice(0,4).map(String)))};
const gCommProp=()=>{const a=R(2,9);let b=R(2,9);while(b===a)b=R(2,9);
 return Q('Multiply in any order! Fill in the missing number.',`<div class="drill-eq"><span>${a} × ${b}</span><b>=</b><span>${b} ×</span><span class="drill-box">?</span></div>`,a,`Commutative property: swapping the numbers gives the same product! <b>${a} × ${b} = ${b} × ${a}</b>.`,shuf([...new Set([a,b,a+1,Math.max(1,a-1),a+b])].slice(0,4).map(String)))};

const RSM=[
 [1,gSkip10s],[1,gCount100],[1,gBase10],[1,gClassifyShape],[1,gFlatSolid],[1,gEqualParts],[1,gTallShort],[1,gNumBondSVG],[1,gFactDrill5],[1,gPicGraph],[1,gSizeOrder],[1,gSkip2510],
 [1,gCountObj],[1,gMake10],[1,gDaysWeek],[1,gCompareObj],[1,gOneMore],[1,gBond],[1,gOdd],[1,gStamps],[1,gFamily],[1,gClock],[1,gBetween],[1,gOrdinal],[1,gAmPm],
 [2,gFracSet],[2,gFracShape],[2,gNumWords],[2,gAssocProp],[2,gAddRegroup],[2,gMissAdd100],[2,gRepAdd],[2,gMulDrill5],[2,gCommProp],
 [2,gPlaceVal],[2,gRound10],[2,gCoins],[2,gBarGraph],[2,gArray],[2,gShapes23],[2,gSlideFlipTurn],[2,gPattern],[2,gCompare],[2,gArrow],[2,gMartian],[2,gFindX],[2,gMissing],[2,gWord],[2,gEasy],[2,gDouble],[2,gColumn],[2,gFrog],[2,gPerim],
 [3,gRound100],[3,gArea],[3,gDivRem],[3,gAngles],[3,gThought],[3,gBalance],
 [4,gDecCompare],[4,gFactors],[4,gMult2x1],[4,gVolume],[4,gSquares],[4,gTriangles],[4,gSumDiff],[4,gPEMDAS],[4,gMeanRange],[4,gPercent],[4,gFracUnlike]
];
function rsmQ(l){const p=RSM.filter(x=>l>=x[0]&&l<=x[0]+3);return p[R(0,p.length-1)][1](l)}

/* ---------- Weights & Lengths (balance scales, rulers, units) ---------- */
const HEAVY=[['🐘','elephant','🐭','mouse'],['🐻','bear','🐰','rabbit'],['🚛','truck','🚲','bicycle'],['🐄','cow','🐔','chicken'],['🍉','watermelon','🍓','strawberry'],['🪨','big rock','🍃','leaf'],['🐳','whale','🐟','small fish'],['🧱','brick','🪶','feather']];
const LONGP=[['🚌','bus','✏️','pencil'],['🦒','giraffe','🐭','mouse'],['🚂','train','🚗','car'],['🌳','tree','🌱','seedling'],['🐍','snake','🐛','caterpillar'],['🛣️','road','🧵','thread']];
const LUNIT=[['a pencil','cm'],['a classroom','m'],['the road to another city','km'],['your thumb','cm'],['a football field','m'],['a flight to another country','km'],['a swimming pool','m'],['a crayon','cm']];
const MUNIT=[['an apple','g'],['a school bag','kg'],['a paper clip','g'],['a grown-up','kg'],['a feather','g'],['a bag of potatoes','kg'],['a cookie','g'],['a loaded truck','t']];
const rulerSVG=(a,b,mx,u)=>{const W=Math.max(300,mx*30),x=i=>10+i*(W-20)/mx;let t='';
 for(let i=0;i<=mx;i++)t+=`<line x1="${x(i)}" y1="38" x2="${x(i)}" y2="${i%5==0?58:52}" stroke="#141413" stroke-width="1.5"/><text x="${x(i)}" y="76" font-size="11" text-anchor="middle" fill="#141413">${i}</text>`;
 return `<svg viewBox="0 0 ${W} 84" width="100%" style="max-width:${W+20}px" role="img" aria-label="A ruler in ${u}. The object starts at ${a} and ends at ${b}."><rect x="2" y="36" width="${W-4}" height="30" rx="4" fill="#f5e6b8" stroke="#141413"/><rect x="${x(a)}" y="8" width="${x(b)-x(a)}" height="18" rx="5" fill="#d97757" stroke="#141413"/>${t}</svg>`};
const balV=(a,b,c,r,u)=>`<div class="bal"><span class="crate">X</span>${[a,c].filter(Boolean).map(w=>`<span class="wt">${w} ${u}</span>`).join('')}<span class="fulc">⚖️</span><span class="wt big2">${r} ${u}</span></div>`;
const mHeavy=l=>{const p=HEAVY[R(0,HEAVY.length-1)],h=R(0,1),ans=h?p[1]:p[3],o=h?p[3]:p[1];
 return Q(`Which one is ${h?'heavier':'lighter'}?`,`<span class="big">${p[0]} ${p[2]}</span>`,ans,`The ${p[1]} is heavier than the ${p[3]}. So the ${ans} is ${h?'heavier':'lighter'}.`,shuf([ans,o,'They weigh the same']))};
const mLonger=l=>{const p=LONGP[R(0,LONGP.length-1)],h=R(0,1),ans=h?p[1]:p[3],o=h?p[3]:p[1];
 return Q(`Which one is ${h?'longer':'shorter'}?`,`<span class="big">${p[0]} ${p[2]}</span>`,ans,`The ${p[1]} is longer than the ${p[3]}. So the ${ans} is ${h?'longer':'shorter'}.`,shuf([ans,o,'They are the same length']))};
const mClips=l=>{const a=R(4,10),b=R(2,a-1);return Q(`A pencil is ${a} paper clips long. A crayon is ${b} paper clips long. How many more clips long is the pencil?`,`<div class="clips">✏️ ${'📎'.repeat(a)}<br>🖍️ ${'📎'.repeat(b)}</div>`,a-b,`Compare the two rows: ${a} − ${b} = <b>${a-b}</b> more clips.`)};
const mChicks=l=>{const r=R(2,5),m=R(r+1,r+5);return Q(`The rooster balances ${r} chicks. The lamb balances ${m} chicks. How many more chicks does the lamb weigh than the rooster?`,`<div class="clips">🐓 = ${'🐥'.repeat(r)}<br>🐑 = ${'🐥'.repeat(m)}</div>`,m-r,`The lamb weighs ${m} chicks and the rooster weighs ${r} chicks. ${m} − ${r} = <b>${m-r}</b> chicks.`)};
const mRuler=l=>{const s=l>=3?R(1,5):0,n=R(2,l>=3?8:12),e=s+n,mx=Math.max(10,e+2);
 return Q('How long is the object? Use the ruler (in centimeters).',rulerSVG(s,e,mx,'centimeters'),n,s?`The object does not start at 0. It starts at ${s} and ends at ${e}. Length = end − start = ${e} − ${s} = <b>${n} cm</b>.`:`The object starts at 0 and ends at ${e}, so it is <b>${n} cm</b> long.`)};
const mUnit=l=>{const mass=R(0,1),L=(mass?MUNIT:LUNIT).filter(x=>l>=4||x[1]!='t'),it=L[R(0,L.length-1)],all=mass?['g','kg','t','mg']:['cm','m','km','mm'];
 return Q(`Which unit is best for measuring ${mass?'the mass of':'the length of'} ${it[0]}?`,`<span class="big">${mass?'⚖️':'📏'}</span>`,it[1],`${mass?'Small things use grams (g). Heavier things use kilograms (kg). Very heavy things use tonnes (t)':'Small things use centimeters (cm). Rooms and fields use meters (m). Long trips use kilometers (km)'}. For ${it[0]} the best unit is <b>${it[1]}</b>.`,shuf(all))};
const mBalX=l=>{const a=R(2,l<=2?10:20),c=l>=4?R(2,15):0,x=R(2,l<=2?12:30),r=x+a+c;
 return Q('The scale is balanced. How many kilograms does box X weigh?',balV(a,0,c,r,'kg'),x,`Both sides weigh the same. X + ${a}${c?' + '+c:''} = ${r}, so X = ${r} − ${a}${c?' − '+c:''} = <b>${x} kg</b>.`)};
const mLenWord=l=>{const n1=nm(),n2=nm(),a=R(10,l<=2?40:90),d=R(3,20),T_=[
 ()=>Q(`${n1}'s ribbon is ${a} cm long. ${n2}'s ribbon is ${d} cm longer. How long is ${n2}'s ribbon?`,'<span class="big">🎀</span>',a+d,`Longer means add: ${a} + ${d} = <b>${a+d} cm</b>.`),
 ()=>{const b=R(3,Math.floor(a/2)),c=R(2,Math.floor(a/3));return Q(`A rope is ${a} cm long. ${n1} cuts off ${b} cm and then ${c} cm more. How many cm of rope are left?`,'<span class="big">🪢</span>',a-b-c,`Take away both pieces: ${a} − ${b} − ${c} = <b>${a-b-c} cm</b>.`)},
 ()=>Q(`A path has two parts. The first part is ${a} m long and the second part is ${d} m long. How long is the whole path?`,'<span class="big">🛤️</span>',a+d,`Add the two parts: ${a} + ${d} = <b>${a+d} m</b>.`)];return T_[R(0,T_.length-1)]()};
const mSticks=l=>{let a,b,t,ex,ans,opts;for(let k=0;k<50;k++){b=R(2,6);a=R(b+2,12);const ty=R(0,3);
  if(ty==0){t=a+b;ex=`${a} + ${b}`}else if(ty==1){t=a-b;ex=`${a} − ${b}`}else if(ty==2){t=2*b;ex=`${b} + ${b}`}else{t=a-2*b;ex=`${a} − ${b} − ${b}`}
  const E=[[`${a} + ${b}`,a+b],[`${a} − ${b}`,a-b],[`${b} + ${b}`,2*b],[`${a} − ${b} − ${b}`,a-2*b]];
  if(t>0&&E.filter(e=>e[1]==t).length==1){ans=ex;opts=E.map(e=>e[0]);break}}
 if(!ans){a=9;b=4;t=5;ans='9 − 4';opts=['9 + 4','9 − 4','4 + 4','9 − 4 − 4']}
 return Q(`You have a ${a} cm stick and a ${b} cm stick. How can you measure ${t} cm?`,`<div class="clips">▬▬▬ ${a} cm<br>▬▬ ${b} cm</div>`,ans,`Use the sticks together or one against the other. <b>${ans} = ${t}</b>, so that is how to measure ${t} cm.`,shuf(opts))};
const mConvert=l=>{const t=R(0,3),n=R(2,9);if(t==0)return Q(`${n} m = ? cm`,'<span class="big">📏</span>',n*100,`1 meter = 100 centimeters. ${n} × 100 = <b>${n*100}</b>.`);
 if(t==1)return Q(`${n*100} cm = ? m`,'<span class="big">📏</span>',n,`100 centimeters = 1 meter. ${n*100} ÷ 100 = <b>${n}</b>.`);
 if(t==2)return Q(`${n} kg = ? g`,'<span class="big">⚖️</span>',n*1000,`1 kilogram = 1,000 grams. ${n} × 1,000 = <b>${fmt(n*1000)}</b>.`);
 return Q(`${fmt(n*1000)} g = ? kg`,'<span class="big">⚖️</span>',n,`1,000 grams = 1 kilogram. ${fmt(n*1000)} ÷ 1,000 = <b>${n}</b>.`)};
const mMassWord=l=>{const n1=nm(),g=R(2,9)*50,k=R(2,5),a=R(2,9),d=R(2,9),T_=[
 ()=>Q(`A bag of rice weighs ${g} g. How many grams do ${k} bags weigh?`,'<span class="big">🍚</span>',g*k,`${k} bags × ${g} g = <b>${fmt(g*k)} g</b>.`),
 ()=>Q(`A melon weighs ${a} kg. A pumpkin weighs ${d} kg more than the melon. How many kg does the pumpkin weigh?`,'<span class="big">🍈🎃</span>',a+d,`More means add: ${a} + ${d} = <b>${a+d} kg</b>.`),
 ()=>Q(`${n1} carries ${a} kg of books and ${d} kg of toys. How many kg does ${n1} carry in all?`,'<span class="big">🎒</span>',a+d,`${a} kg + ${d} kg = <b>${a+d} kg</b>.`)];return T_[R(0,T_.length-1)]()};
const mMixed=l=>{const a=R(1,9),b=R(5,95),t=R(0,2);
 if(t==0)return Q(`${a} m ${b} cm = ? cm`,'<span class="big">📏</span>',a*100+b,`${a} m = ${a*100} cm. Add ${b} cm: <b>${a*100+b} cm</b>.`);
 if(t==1)return Q(`${a} kg ${b*10} g = ? g`,'<span class="big">⚖️</span>',a*1000+b*10,`${a} kg = ${fmt(a*1000)} g. Add ${b*10} g: <b>${fmt(a*1000+b*10)} g</b>.`);
 const v=a*100+b,ans=`${a} m ${b} cm`;const wr=[...new Set([`${b} m ${a} cm`,`${a} m ${b+10<100?b+10:b-10} cm`,`${a*10} m ${b} cm`,`${a} m ${b+1} cm`,`${a+1} m ${b} cm`,`${a} m ${b+20} cm`])].filter(x=>x!==ans).slice(0,3);
 return Q(`${v} cm = ? m ? cm`,'<span class="big">📏</span>',ans,`${v} cm is ${a} full meters (${a*100} cm) and ${b} cm left over: <b>${ans}</b>.`,shuf([ans,...wr]))};
const US=[['foot','feet','inches',12],['yard','yards','feet',3],['pound','pounds','ounces',16]];
const mUS=l=>{const u=US[R(0,2)],k=R(2,6);return Q(`There are ${u[3]} ${u[2]} in 1 ${u[0]}. How many ${u[2]} are in ${k} ${u[1]}?`,'<span class="big">📐</span>',u[3]*k,`${k} × ${u[3]} = <b>${u[3]*k} ${u[2]}</b>.`)};
const mCompare=l=>{const mass=R(0,1),s=new Set();while(s.size<4)s.add(R(12,26)*10);const v=[...s],mx=R(0,1)?Math.max(...v):Math.min(...v),w=mass?'heaviest':'lightest',z=mass?'longest':'shortest';
 const f=(x,i)=>mass?(i%2?`${fmt(x*10)} g`:`${Math.floor(x*10/1000)} kg ${(x*10)%1000} g`):(i%2?`${x} cm`:`${Math.floor(x/100)} m ${x%100} cm`);
 const sh=v.map((x,i)=>[x,f(x,i)]),big=mx==Math.max(...v),ans=sh.find(x=>x[0]==mx)[1];
 return Q(`Which is the ${mass?(big?'heaviest':'lightest'):(big?'longest':'shortest')}?`,`<span class="big">${mass?'⚖️':'📏'}</span>`,ans,`Change everything to the same unit (${mass?'grams':'centimeters'}) and compare: ${sh.map(x=>x[0]*(mass?10:1)+(mass?' g':' cm')).join(', ')}. The ${mass?(big?'heaviest':'lightest'):(big?'longest':'shortest')} is <b>${ans}</b>.`,shuf(sh.map(x=>x[1])))};
const mFruit=l=>{const a=R(4,12)*10,k=R(2,5);if(R(0,1))return Q(`On a balance, 1 melon balances ${k} apples. Each apple weighs ${a} g. How many grams does the melon weigh?`,`<div class="clips">🍈 = ${'🍎'.repeat(k)}</div>`,a*k,`${k} apples × ${a} g = <b>${a*k} g</b>.`);
 const p=R(2,5)*20;return Q(`2 pears balance 3 apples. Each apple weighs ${p*2} g. How many grams does one pear weigh?`,'<div class="clips">🍐🍐 = 🍎🍎🍎</div>',p*3,`3 apples weigh 3 × ${p*2} = ${p*6} g. That is the weight of 2 pears, so 1 pear is ${p*6} ÷ 2 = <b>${p*3} g</b>.`)};
const mDec=l=>{const t=R(0,3),n=R(2,9),h=R(1,9);
 if(t==0)return Q(`${n}.${h} km = ? m`,'<span class="big">🛣️</span>',n*1000+h*100,`1 km = 1,000 m. ${n}.${h} × 1,000 = <b>${fmt(n*1000+h*100)} m</b>.`);
 if(t==1)return Q(`${n}.${h} kg = ? g`,'<span class="big">⚖️</span>',n*1000+h*100,`1 kg = 1,000 g. ${n}.${h} × 1,000 = <b>${fmt(n*1000+h*100)} g</b>.`);
 if(t==2)return Q(`${n}.${h} m = ? cm`,'<span class="big">📏</span>',n*100+h*10,`1 m = 100 cm. ${n}.${h} × 100 = <b>${n*100+h*10} cm</b>.`);
 const ans=`${n}.${h}`;return Q(`${n*1000+h*100} m = ? km`,'<span class="big">🛣️</span>',ans,`1,000 m = 1 km. ${fmt(n*1000+h*100)} ÷ 1,000 = <b>${ans} km</b>.`,shuf([ans,`${n}${h}`,`0.${n}${h}`,`${n}.${h}0${h}`]))};
const mMap=l=>{const k=R(2,9)*5,n=R(3,12);return Q(`On a map, 1 cm stands for ${k} km. A road measures ${n} cm on the map. How long is the real road?`,'<span class="big">🗺️</span>',n*k,`${n} × ${k} = <b>${n*k} km</b>.`)};
const mRate=l=>{const c=R(2,9),m=R(5,12),t=R(0,1);return t?Q(`A snail crawls ${c} cm every minute. How many cm does it crawl in 1 hour?`,'<span class="big">🐌</span>',c*60,`1 hour = 60 minutes. ${c} × 60 = <b>${c*60} cm</b>.`):Q(`A snail crawls ${c} cm every minute. How many minutes does it need to crawl ${c*m} cm?`,'<span class="big">🐌</span>',m,`${c*m} ÷ ${c} = <b>${m} minutes</b>.`)};
const mSub=l=>{const a=R(2,5),b=R(1,9)*100,c=R(2,9)*50;return Q(`A box weighs ${a} kg ${b} g. ${nm()} takes out ${c} g of toys. How many grams does the box weigh now?`,'<span class="big">📦</span>',a*1000+b-c,`${a} kg ${b} g = ${fmt(a*1000+b)} g. Take away ${c} g: <b>${fmt(a*1000+b-c)} g</b>.`)};
const MEAS=[[1,mHeavy],[1,mLonger],[1,mClips],[1,mChicks],[2,mRuler],[2,mUnit],[2,mBalX],[2,mLenWord],[3,mSticks],[3,mConvert],[3,mMassWord],[3,mRuler],[4,mMixed],[4,mUS],[4,mCompare],[4,mFruit],[5,mDec],[5,mMap],[5,mRate],[5,mSub]];
function measQ(l){const p=MEAS.filter(x=>l>=x[0]&&l<=x[0]+1);return p[R(0,p.length-1)][1](l)}
/* ---------- Grammar (by grade) ---------- */
const GRAMQ=[[1, "Which sentence starts with a capital letter?", "The cat sat.", "the cat sat.|tHe cat sat.|the Cat sat.", "A sentence starts with a capital (big) letter."], [1, "Which mark goes at the end of this question? \"Where is my hat\"", "?", ".|!|,", "A question ends with a question mark."], [1, "Which sentence ends the right way?", "I like pizza.", "I like pizza?|I like pizza,|I like pizza", "A telling sentence ends with a period."], [1, "Which word is a noun (a person, place or thing)?", "dog", "run|jump|quickly", "A noun names a person, place or thing. A dog is a thing."], [1, "Which word is a verb (an action word)?", "jump", "table|green|happy", "A verb tells what someone does. We can jump."], [1, "One cat, two ___.", "cats", "cat|cates|catss", "To make most words mean more than one, add s."], [1, "One box, two ___.", "boxes", "boxs|boxen|box", "Words that end in x add es to mean more than one."], [1, "Which word goes in the blank? ___ apple", "an", "a|and|at", "Use an before a word that starts with a vowel sound."], [1, "Which word goes in the blank? ___ dog", "a", "an|and|on", "Use a before a word that starts with a consonant sound."], [1, "Which word names a place?", "park", "ran|blue|slowly", "A place noun names where something is. A park is a place."], [1, "Which word means the opposite of big?", "small", "huge|tall|large", "Opposites mean things that are very different."], [1, "Which word rhymes with cat?", "hat", "cup|dog|pen", "Rhyming words end with the same sound."], [1, "Which is a complete sentence?", "The bird sings.", "The bird|Sings loudly|In the tree", "A complete sentence tells who or what and what happens."], [1, "Which name is written correctly?", "Maya", "maya|mAya|MAYA", "Names start with a capital letter and the rest are small letters."], [1, "Which word means only ONE?", "frog", "frogs|ducks|pigs", "Most words that mean more than one end in s."], [1, "Which sentence shows excitement?", "We won!", "We won.|We won,|We won?", "An exclamation mark shows a strong feeling."], [2, "Yesterday I ___ to school. (walk)", "walked", "walk|walking|walks", "Add ed to many verbs to tell about the past."], [2, "Yesterday we ___ pizza. (eat)", "ate", "eat|eated|eaten", "Eat is an irregular verb. The past is ate."], [2, "Yesterday he ___ home. (go)", "went", "goed|go|gone", "Go is an irregular verb. The past is went."], [2, "Which word describes the noun? \"The red ball bounced.\"", "red", "ball|bounced|The", "An adjective describes a noun. Red tells what kind of ball."], [2, "Which word fits? ___ (Maya) is happy.", "She", "He|It|We", "Use she for a girl or woman."], [2, "Which word fits? ___ (the boys) are playing.", "They", "He|She|It", "Use they for more than one person."], [2, "One mouse, two ___.", "mice", "mouses|mices|mouse", "Some words change spelling to mean more than one. Mouse becomes mice."], [2, "One foot, two ___.", "feet", "foots|feets|foot", "Foot becomes feet."], [2, "Which is the short way to write \"do not\"?", "don't", "dont|do'nt|d'not", "A contraction joins two words. The apostrophe takes the place of the missing letter."], [2, "Which is the short way to write \"it is\"?", "it's", "its|it'is|i'ts", "It is becomes it’s. The apostrophe takes the place of the i."], [2, "Which word means the opposite of hot?", "cold", "warm|boiling|sunny", "Cold is the opposite of hot."], [2, "Which word means the same as happy?", "glad", "sad|angry|tired", "Words that mean almost the same are synonyms."], [2, "Which sentence is a question?", "Where is the dog?", "The dog is here.|Look at the dog!|The dog ran.", "A question asks something and ends with a question mark."], [2, "Today I jump. Yesterday I ___.", "jumped", "jump|jumping|jumps", "Add ed to jump to tell about the past."], [2, "Which word is the verb? \"The baby laughs.\"", "laughs", "baby|The|happy", "The verb tells the action. Who laughs? The baby."], [2, "We ___ playing outside.", "are", "is|am|be", "Use are with we, you and they."], [2, "I ___ a student.", "am", "is|are|be", "Use am with I."], [3, "Every day, the dogs ___ loudly.", "bark", "barks|barking|is bark", "A plural subject (dogs) uses the verb without s."], [3, "Every morning, Sam ___ his teeth.", "brushes", "brush|brushing|brushed", "A singular subject (Sam) needs a verb that ends in s or es."], [3, "Which phrase shows the bone belongs to the dog?", "the dog's bone", "the dogs bone|the dog bone's|the dogs's bone", "Add an apostrophe and s to show who owns something."], [3, "Which word fits? ___ going to the park. (They are)", "They're", "Their|There|Thier", "They’re means they are."], [3, "Which word fits? That is ___ house.", "their", "there|they’re|thare", "Their shows that something belongs to them."], [3, "Which word fits? I want to come ___!", "too", "to|two|tow", "Too means also."], [3, "Which word fits? ___ going to be late. (You are)", "You're", "Your|Youre|Yore", "You’re means you are."], [3, "Which word fits? The cat licked ___ paw.", "its", "it’s|its’|it is’s", "Its (no apostrophe) shows that something belongs to it."], [3, "Which sentence uses commas in a list correctly?", "I bought apples, pears, and plums.", "I bought, apples pears and plums.|I bought apples pears, and plums,|I, bought apples pears and plums.", "Use commas to separate three or more things in a list."], [3, "Which word tells HOW she sang? \"She sang softly.\"", "softly", "She|sang|loudly", "An adverb tells how, when or where. Many end in ly."], [3, "What does \"unhappy\" mean?", "not happy", "very happy|happy again|full of happy", "The prefix un- means not."], [3, "What does \"rebuild\" mean?", "build again", "build before|not build|build badly", "The prefix re- means again."], [3, "What does \"careless\" mean?", "without care", "full of care|care again|more care", "The suffix -less means without."], [3, "Which two words make \"sunflower\"?", "sun + flower", "son + flour|sun + flow|sunny + flower", "A compound word joins two smaller words."], [3, "Tomorrow we ___ visit Grandma.", "will", "did|was|have", "Use will to talk about the future."], [3, "Which sentence is written correctly?", "My sister lives in Paris.", "my sister lives in paris.|My Sister lives in Paris.|My sister lives in paris.", "Names of places (Paris) start with a capital letter. Sister does not unless it is a name."], [3, "One city, two ___.", "cities", "citys|cityes|citis", "When a word ends in a consonant plus y, change y to i and add es."], [3, "Which word is an adjective? \"The tall tree fell.\"", "tall", "tree|fell|The", "Tall describes the tree."], [4, "I wanted to play outside, ___ it was raining.", "but", "so|or|because", "But shows a surprise or a problem."], [4, "It was raining, ___ we stayed inside.", "so", "but|or|although", "So shows the result of something."], [4, "We were late ___ the bus broke down.", "because", "but|so|or", "Because gives the reason."], [4, "Which word is a preposition? \"The cat hid under the bed.\"", "under", "cat|hid|bed", "A preposition shows where something is. Under tells where the cat hid."], [4, "Which is a complete sentence?", "The children walked to the park.", "Walked to the park.|The children in the park.|Because the children walked.", "A complete sentence has a subject and a verb and makes sense on its own."], [4, "Which one is NOT a run-on sentence?", "I like soup, and I like bread.", "I like soup I like bread.|We went home we ate dinner we slept.|She ran he walked.", "A run-on joins sentences with no punctuation or joining word."], [4, "My brother is ___ than me. (tall)", "taller", "tallest|more tall|tall", "Add er to compare two things."], [4, "This is the ___ cake I ever ate. (good)", "best", "better|goodest|most good", "Good is irregular: good, better, best."], [4, "She is ___ than her sister. (beautiful)", "more beautiful", "beautifuler|most beautiful|beautifuller", "Use more with long words when you compare two things."], [4, "Which sentence uses quotation marks correctly?", "“Let’s go,” said Mia.", "“Let’s go, said Mia.|Let’s go,” said Mia.|“Lets go,” said Mia.", "Quotation marks go around the exact words someone says."], [4, "She has ___ her lunch. (eat)", "eaten", "ate|eat|eated", "Use eaten after has or have."], [4, "We have ___ that movie before. (see)", "seen", "saw|see|seed", "Use seen after has or have."], [4, "Which sentence has correct capital letters?", "We visited Chicago in July.", "We visited chicago in July.|We visited Chicago in july.|we visited Chicago in July.", "Capitalize the first word, names of places and months."], [4, "What is the subject? \"The little bird sang a song.\"", "The little bird", "sang|a song|sang a song", "The subject tells who or what the sentence is about."], [4, "Which phrase shows the toys belong to the children?", "the children's toys", "the childrens toys|the childrens' toys|the children toys's", "Children is already plural, so add an apostrophe and s."], [4, "The wind ___ the leaves around.", "blew", "blue|blow|blewed", "Blew is the past of blow. Blue is a color."], [4, "Which sentence uses \"an\" correctly?", "She ate an orange.", "She ate an banana.|She ate a orange.|She ate an cookie.", "Use an before a vowel sound."], [4, "Which sentence stays in the past tense?", "She opened the door and walked in.", "She opened the door and walks in.|She opens the door and walked in.|She open the door and walked in.", "Keep all the verbs in the same tense."], [5, "Before the bell rang, we ___ finished our test.", "had", "have|has|will have", "Use had + a verb for something finished before another past event."], [5, "She ___ lived here for ten years.", "has", "have|are|did", "Use has with she, he and it."], [5, "The loud noise will ___ the baby’s sleep.", "affect", "effect|affected|effects", "Affect is usually a verb meaning to change something."], [5, "The medicine had a good ___.", "effect", "affect|affects|effected", "Effect is usually a noun meaning a result."], [5, "She is taller ___ her brother.", "than", "then|that|them", "Use than to compare."], [5, "First we ate, ___ we played.", "then", "than|that|them", "Use then to say what happened next."], [5, "Everyone ___ Tom came to the party.", "except", "accept|expect|exempt", "Except means leaving out."], [5, "Please ___ my apology.", "accept", "except|expect|excerpt", "Accept means to agree to receive."], [5, "Which sentence is in the passive voice?", "The window was broken by the ball.", "The ball broke the window.|The ball is breaking the window.|The ball will break the window.", "In the passive voice the subject receives the action."], [5, "The girl ___ won the race is my cousin.", "who", "whom|which|whose", "Use who for a person who does the action."], [5, "This is the book ___ I read last summer.", "that", "who|whom|whose", "Use that for things."], [5, "Which sentence has a simile?", "She runs like the wind.", "She is the wind.|The wind whispered.|She ran a million miles.", "A simile compares two things using like or as."], [5, "Which sentence has a metaphor?", "Time is a thief.", "Time passes like a river.|The clock was as loud as thunder.|The clock ticked.", "A metaphor says one thing IS another."], [5, "Which sentence has personification?", "The wind whispered through the trees.", "The wind blew hard.|The wind is like a ghost.|I have told you a million times.", "Personification gives human actions to things that are not human."], [5, "Which sentence has a hyperbole (a big exaggeration)?", "I am so hungry I could eat a horse.", "I am very hungry.|I am hungry like a wolf.|My stomach is a bear.", "A hyperbole stretches the truth on purpose."], [5, "She likes swimming, running, and ___.", "biking", "to bike|bike riding fast|she bikes", "Keep a list in the same form (all end in ing)."], [5, "Which sentence uses a semicolon correctly?", "I love soccer; my brother loves tennis.", "I love soccer; and my brother loves tennis.|I love; soccer my brother loves tennis.|I love soccer, my brother loves tennis.", "A semicolon joins two complete sentences that are closely related."], [5, "In \"The quick fox jumped swiftly,\" which word is the adverb?", "swiftly", "quick|fox|jumped", "An adverb tells how an action is done."], [5, "Which sentence is correct?", "I do not have any money.", "I do not have no money.|I don’t have nothing.|I ain’t got no money.", "Do not use two negative words in one sentence."], [5, "I do not want to ___ my keys.", "lose", "loose|loss|loosen", "Lose means to not be able to find something."], [5, "Which word is an interjection? \"Wow! That was amazing.\"", "Wow", "That|was|amazing", "An interjection shows sudden feeling."]];
function gramQ(l){const a=GRAMQ.filter(x=>x[0]==l),x=a[R(0,a.length-1)];return{q:x[1],vis:'<span class="big">✏️</span>',ans:x[2],opts:shuf([x[2],...x[3].split('|')]),lesson:x[4]}}

/* ---------- question generators (harder + varied) ---------- */
function makeQLegacy(t){
  const l=S.st[t].lvl;let q=null,tries=0;
  do{
    if(t=='add'){
      const mx=diffMax(l,[10,20,40,80,200,600]);
      const style=Math.random();
      if(l===1&&style<0.28)q=gFactDrill5();
      else if(l<=2&&style<0.44)q=gNumBondSVG(l);
      else if(l>=2&&style<0.56)q=gAddRegroup();
      else if(l>=2&&style<0.66)q=gAssocProp();
      else if(l>=2&&style<0.75)q=gMissAdd100();
      else if(l<=3&&style<0.84){
        // Crisp horizontal fact drill (mental fluency, sums up to 20 at early levels)
        const hi=l===1?9:l===2?10:15;
        const a=R(0,hi),b=R(1,hi),ans=a+b;
        const big=Math.max(a,b),sm=Math.min(a,b);
        q={q:`${a} + ${b} = ?`,vis:`<div class="drill-eq"><span>${a}</span><b>+</b><span>${b}</span><b>=</b><span class="drill-box">?</span></div>`,ans:String(ans),opts:numOpts(ans),
        lesson:`Count up from the bigger number: start at <b>${big}</b> and add <b>${sm}</b> → <b>${ans}</b>.<br><small>${a} + ${b} = ${ans}</small>`}
      } else if(l>=2&&style<0.90){
        // Three-addend drill (pairs that make 10 when possible)
        const a=R(1,9),b=10-a,c=R(1,9),order=shuf([a,b,c]),ans=a+b+c;
        q={q:`${order[0]} + ${order[1]} + ${order[2]} = ?`,vis:`<div class="drill-eq"><span>${order[0]}</span><b>+</b><span>${order[1]}</span><b>+</b><span>${order[2]}</span><b>=</b><span class="drill-box">?</span></div>`,ans:String(ans),opts:numOpts(ans),
        lesson:`Spot the friendly pair first! <b>${a} + ${b} = 10</b>, then 10 + ${c} = <b>${ans}</b>.`}
      } else if(l>=2&&style<0.96){
        // Vertical 2-digit addition WITHOUT regrouping (ones sum < 10, clear tens/ones place-value alignment)
        const t1=R(1,l>=4?7:5),o1=R(0,8),t2=R(1,Math.min(8-t1,5)),o2=R(1,9-o1);
        const a=t1*10+o1,b=t2*10+o2,ans=a+b;
        q={q:`Add the ones, then the tens: ${a} + ${b} = ?`,vis:colv(a,b,'+'),ans:String(ans),opts:numOpts(ans),
        lesson:`Line up the columns:<br>1) <b>Ones:</b> ${o1} + ${o2} = <b>${o1+o2}</b><br>2) <b>Tens:</b> ${t1} + ${t2} = <b>${t1+t2}</b> (${(t1+t2)*10})<br>Put them together: <b>${a} + ${b} = ${ans}</b>!`}
      } else {
        const a=R(1,mx-1),b=R(1,mx-a),ans=a+b;
        q={q:`${a} + ${b} = ?`,vis:`${blocks(a)}<span class="op">➕</span>${blocks(b)}`,ans:String(ans),opts:numOpts(ans),
        lesson:`Put them together! Tens are tall bars, ones are little squares.<div class="vis">${blocks(a)}<span class="op">+</span>${blocks(b)}<span class="op">=</span>${blocks(ans)}</div><b>${a} + ${b} = ${ans}</b><br><small>Trick: start at the bigger number and count up.</small>`}
      }
    }
    if(t=='sub'){
      const mx=diffMax(l,[10,20,40,80,200,600]);
      if(l===1&&Math.random()<0.3)q=gFactDrill5();
      else if(l<=2&&Math.random()<0.25)q=gNumBondSVG(l);
      else if(l>=3&&Math.random()<(0.25+0.1*Math.min(l,5))){
        const a=R(Math.floor(mx/3),mx),b=R(1,a-1),ans=a-b;
        const miss=R(0,2);
        if(miss==0)q={q:`? − ${b} = ${ans}`,vis:`❓ ➖ ${b} = ${ans}`,ans:String(a),opts:numOpts(a),lesson:`What number minus ${b} leaves ${ans}?<br><b>${a} − ${b} = ${ans}</b>`};
        else if(miss==1)q={q:`${a} − ? = ${ans}`,vis:`${a} ➖ ❓ = ${ans}`,ans:String(b),opts:numOpts(b),lesson:`${a} minus what leaves ${ans}?<br><b>${a} − ${b} = ${ans}</b>`};
        else q={q:`${a} − ${b} = ?`,vis:`${blocks(a)}<span class="op">➖</span>${blocks(b)}`,ans:String(ans),opts:numOpts(ans),lesson:`Start with ${a}, take away ${b}.<br><b>${a} − ${b} = ${ans}</b>`};
      } else {
        const a=R(2,mx),b=R(1,a-1),ans=a-b;
        q={q:`${a} − ${b} = ?`,vis:`${blocks(a)}<span class="op">➖</span>${blocks(b)}`,ans:String(ans),opts:numOpts(ans),
        lesson:`Start with ${a}, then take away ${b}.<div class="vis">${blocks(a)}<span class="op">−</span>${blocks(b)}<span class="op">=</span>${blocks(ans)}</div><b>${a} − ${b} = ${ans}</b><br><small>Trick: count backwards ${b} steps from ${a}.</small>`}
      }
    }
    if(t=='mul'){
      const mr=Math.random();
      if(l<=3&&mr<0.22)q=gRepAdd();
      else if(l<=2&&mr<0.44)q=gMulDrill5();
      else if(l<=4&&mr<0.58)q=gCommProp();
      else {
      const mx=diffMax(l,[5,8,10,12,14,16]);
      let a,b;
      if(l>=5){a=R(6,mx+2);b=R(4,12)}
      else if(l>=4){a=R(4,mx);b=R(4,mx)}
      else if(l>=3){a=R(2,mx);b=R(2,Math.min(mx,10))}
      else{a=R(2,mx);b=R(2,mx)}
      const ans=a*b,d=l>=3?'11px':'16px';
      const g=l>=5?`${blocks(a)}<span class="op">× ${b}</span>`:`<div class="grid" style="--d:${d};grid-template-columns:repeat(${b},var(--d))">${'<span></span>'.repeat(a*b)}</div>`;
      q={q:`${a} × ${b} = ?`,vis:g,ans:String(ans),opts:numOpts(ans),
      lesson:l>=5?`Break it apart! ${a} = ${a-a%10} + ${a%10}.<br>${a-a%10} × ${b} = ${(a-a%10)*b} and ${a%10} × ${b} = ${a%10*b}<br><b>${(a-a%10)*b} + ${a%10*b} = ${ans}</b>`:`Times means equal rows! ${a} rows with ${b} in each.<div class="vis">${g}</div>Skip count by ${b}: ${Array.from({length:a},(_,i)=>b*(i+1)).join(', ')}<br><b>${a} × ${b} = ${ans}</b>`}
      }
    }
    if(t=='frac'&&l>=4)q=fracHard(l);
    if(t=='frac'&&l<4){
      const fr=Math.random();
      if(l===1&&fr<0.38)q=gEqualParts();
      else if(fr<0.34)q=gFracSet();
      else if(fr<0.62)q=gFracShape();
      else {
      const d=[[2,4],[2,3,4,6],[3,4,5,6,8]][l-1];const dd=d[R(0,d.length-1)],n=R(1,dd-1);
      const all=[];for(let i=1;i<dd;i++)all.push(`${i}/${dd}`);
      const alt=[`${n}/${dd+1}`,`${n+1}/${dd}`,`${dd}/${n}`].filter(x=>x!==`${n}/${dd}`);
      const o=new Set([`${n}/${dd}`]);for(const x of shuf(all.concat(alt))){if(o.size>=4)break;o.add(x)}
      q={q:'What fraction is colored?',vis:pie(n,dd),ans:`${n}/${dd}`,opts:shuf([...o]),
      lesson:`The circle is cut into <b>${dd}</b> equal parts. <b>${n}</b> parts are colored.<div class="vis">${pie(n,dd)}</div><b>${n}/${dd}</b> — "${n} out of ${dd}"`}
      }
    }
    if(t=='pat'){
      const E=shuf(['🍎','🍌','🍇','⭐','🐶','🐱','🚗','🌈','🔵','🟢']);
      const pr=Math.random();
      if(l===1&&pr<0.32)q=gSkip10s();
      else if(l===1&&pr<0.55)q=gCount100();
      else if(l<=3&&pr<0.38)q=gSkip2510(l);
      else if(l<3){
        const u=l==1?[E[0],E[1]]:shuf([[E[0],E[1],E[2]],[E[0],E[0],E[1]],[E[0],E[1],E[1]]])[0];
        const len=u.length*2+R(1,u.length-1);const seq=Array.from({length:len},(_,i)=>u[i%u.length]);const ans=u[len%u.length];
        let opts=shuf([...new Set([ans,...u,...E.slice(3)])].slice(0,4));if(!opts.includes(ans))opts[0]=ans;
        q={q:'What comes next?',vis:seq.join(' ')+' ❓',ans,opts,lesson:`Find the part that repeats: <div class="vis">${u.join(' ')}</div>Next is <b>${ans}</b>!`}
      } else if(l>=4)q=patHard(l);
      else {
        const k=[2,3,5,10][R(0,3)],s=R(0,3)*k,arr=[0,1,2,3].map(i=>s+k*i),a=s+k*4;
        q={q:'What number comes next?',vis:arr.join(', ')+', ❓',ans:String(a),opts:numOpts(a),
        lesson:`Each jump adds <b>${k}</b>.<div class="vis">${arr.join(' → ')} → ${a}</div>${arr[3]} + ${k} = <b>${a}</b>`}
      }
    }
    if(t=='word'){
      const rg=[[0,3],[3,5],[4,6],[5,8],[6,12]][l-1];
      let pool=WORDS.filter(w=>w[1].length>=rg[0]&&w[1].length<=rg[1]);
      if(!pool.length)pool=WORDS;
      const [e,w]=pool[R(0,pool.length-1)];
      q={q:'Which spelling is right?',vis:`<span class="big">${e.length<=2?e:e}</span>`,ans:w,opts:shuf([w,...misspell(w)]),
      lesson:`Say it slowly and tap each sound:<div class="vis"><b>${w.split('').join(' · ')}</b></div>${e} = <b>${w}</b>`}
    }
    if(t=='vow'||t=='dig')q=phon(t,l);
    if(t=='rsm')q=rsmQ(l);
    if(t=='meas')q=measQ(l);
    if(t=='gram')q=gramQ(l);
    if(t=='sci')q=sci(l);
    tries++;
  } while(q && seenQ(t,qSig(q)) && tries<8);
  if(q){q.t=t;rememberQ(t,qSig(q))}
  return q
}

/* ---------- language + science banks ---------- */
const PH={vow:[
['🐱 c[a]t','🐶 d[o]g','🌞 s[u]n','🐷 p[i]g','🐔 h[e]n','🛏️ b[e]d','🚌 b[u]s','🦊 f[o]x'],
['🎂 c[a]ke','🚲 b[i]ke','🪁 k[i]te','🦴 b[o]ne','🧊 c[u]be','🐍 sn[a]ke','🏠 h[o]me','🌹 r[o]se'],
['⛵ b[oa]t','🌳 tr[ee]','🌧️ r[ai]n','🌙 m[oo]n','🍃 l[ea]f','🦶 f[ee]t','🐐 g[oa]t','🐝 b[ee]'],
['🚗 c[ar]','🐦 b[ir]d','⭐ st[ar]','🍴 f[or]k','🐢 t[ur]tle','🌽 c[or]n','👕 sh[ir]t','🦈 sh[ar]k'],
['🏠 h[ou]se','🐮 c[ow]','🪙 c[oi]n','🧸 t[oy]','🐾 p[aw]','🐭 m[ou]se','🤡 cl[ow]n','👦 b[oy]']],
dig:[
['🚢 [sh]ip','🪑 [ch]air','👍 [th]umb','🐋 [wh]ale','👟 [sh]oe','🧀 [ch]eese'],
['🐟 fi[sh]','🍽️ di[sh]','🦷 tee[th]','🍱 lun[ch]','🍑 pea[ch]','🦆 du[ck]','🕐 clo[ck]','🛁 ba[th]'],
['🐬 dol[ph]in','🦵 [kn]ee','✍️ [wr]ite','💍 ri[ng]','🪢 [kn]ot','🎁 [wr]ap','🐘 ele[ph]ant','👻 [gh]ost'],
['⌚ wa[tch]','🌉 bri[dge]','💡 l[igh]t','🍊 ora[nge]','🏅 ba[dge]','🌃 n[igh]t'],
['3️⃣ [thr]ee','🥤 [str]aw','🌸 [spr]ing','🦐 [shr]imp','🔩 [scr]ew','💦 [spl]ash']]};
const PP={vow:[['a','e','i','o','u'],['a','e','i','o','u'],['ai','ee','oa','oo','ea','ie'],['ar','er','ir','or','ur'],['ou','ow','oi','oy','aw','au']],
dig:[['sh','ch','th','wh'],['sh','ch','th','ck','ng'],['ph','kn','wr','ng','gh'],['tch','dge','igh','nge'],['thr','str','spr','shr','scr','spl']]};
const PHINT={vow:['Short vowels are quick sounds: a, e, i, o, u.','Magic e! The silent e at the end makes the vowel say its name.','When two vowels go walking, the first one does the talking!','A vowel plus r makes a new sound, like ar in car.','These letter pairs glide into one sound, like ow in cow.'],
dig:['Two letters, one sound! Like sh in ship.','Digraphs can come at the end of a word, too.','Sneaky pairs: the k in kn and the w in wr are silent!','tch says "ch" and dge says "j". Three letters, one sound.','Three letters can blend together: str, spr, thr.']};
function phon(t,l){const A=PH[t][l-1],[em,w]=A[R(0,A.length-1)].split(' '),m=w.match(/^([^\[]*)\[([^\]]+)\](.*)$/);
 if(!m)return phon(t,1);
 const a=m[2],n=a.length;
 // Only offer distractors of the same length when available so options match the number of dashes!
 const poolAll=PP[t][l-1].filter(x=>x!==a);
 const sameLen=poolAll.filter(x=>x.length===n);
 const extraSameLen=n===1?['a','e','i','o','u','y','r','s','t'].filter(x=>x!==a&&!sameLen.includes(x))
  :n===2?['sh','ch','th','wh','ck','ng','ph','ai','ee','oa','oo','ea','ou','ow'].filter(x=>x!==a&&!sameLen.includes(x))
  :n===3?['tch','dge','igh','thr','str','spr','shr','scr','spl','ore','are','air'].filter(x=>x!==a&&!sameLen.includes(x)):[];
 const o=shuf([...sameLen,...extraSameLen]).slice(0,3);
 const opts=o.length===3?shuf([a,...o]):shuf([a,...poolAll.slice(0,3)]);
 const blanks=Array.from({length:n},()=>`<span class="ltr-blank" aria-hidden="true"></span>`).join('');
 const qTxt=n===1?'Look at the picture. Which letter finishes the word?':`Look at the picture. Which ${n} letters finish the word?`;
 return{q:qTxt,vis:`<span class="big">${em}</span><b class="ltr-word" aria-label="${esc(m[1])}${' blank'.repeat(n)}${esc(m[3])}">${esc(m[1])}${blanks}${esc(m[3])}</b>`,ans:a,opts,
 lesson:`${PHINT[t][l-1]}<div class="vis"><span class="big">${em}</span><b style="font-size:2.2rem">${esc(m[1])}<u>${esc(a)}</u>${esc(m[3])}</b></div>Say it slowly: <b>${(m[1]+a+m[3]).split('').join(' · ')}</b>`}}

const SC=[
[1,'🐦🐶🐟','Which animal can fly?','Bird','Dog,Fish,Cow','Birds have wings and feathers, so they can fly.'],
[1,'☀️','What gives us light and heat in the day?','The Sun','The Moon,A cloud,A tree','The Sun is a star. Its light and heat warm the Earth.'],
[1,'🌧️','What falls from clouds when it rains?','Water','Sand,Leaves,Rocks','Rain is drops of water that fall from clouds.'],
[1,'🌱','What do plants need to grow?','Water and sunlight','Candy,Soda,Only sand','Plants drink water and use sunlight to make their food.'],
[1,'👃','Which body part do we smell with?','Nose','Ear,Eye,Hand','Your nose senses smells. Ears hear and eyes see.'],
[1,'🧊☀️','What happens to ice in the sun?','It melts','It grows,It turns blue,It floats away','Heat turns ice back into water. That is melting.'],
[1,'👁️','Which body part helps us see?','Eyes','Ears,Nose,Tongue','Eyes take in light so the brain can make a picture.'],
[1,'🌙','When is the Moon usually brightest?','At night','At noon,In the morning,Never','The Moon reflects sunlight and is easiest to see at night.'],
[2,'🐛','A caterpillar grows into a...','Butterfly','Beetle,Bee,Bird','A caterpillar makes a chrysalis and changes into a butterfly.'],
[2,'🌍','What planet do we live on?','Earth','Mars,Jupiter,The Moon','Earth is the third planet from the Sun.'],
[2,'🧲','What do magnets pick up?','Iron paper clips','Paper,Wood,Plastic cups','Magnets attract things made of iron or steel.'],
[2,'🌡️','Which tool tells how hot or cold it is?','Thermometer','Ruler,Clock,Scale','A thermometer measures temperature.'],
[2,'🦴','What do our bones do?','Hold up our body','Help us smell,Make light,Grow leaves','Your skeleton gives your body shape and protects your insides.'],
[2,'🌈','What two things make a rainbow?','Sunlight and rain','Wind and snow,Moon and stars,Ice and fire','Sunlight bends through raindrops and splits into colors.'],
[2,'🫁','What do we breathe in that our body needs?','Oxygen','Smoke,Sugar,Sand','Air has oxygen. Our lungs take it in so our body can work.'],
[2,'🧊','What is frozen water called?','Ice','Steam,Cloud,Salt','When water gets very cold it freezes into solid ice.'],
[3,'🧊💧💨','Solid, liquid and ___ are the 3 states of matter.','Gas','Sound,Light,Metal','A gas, like steam or air, spreads out to fill its space.'],
[3,'🌙','The Moon travels around the...','Earth','Sun,Mars,Stars','The Moon orbits Earth about once a month.'],
[3,'🌿☀️','How do plants make their food?','Photosynthesis','Evaporation,Hibernation,Migration','Leaves use sunlight, water and air to make sugar.'],
[3,'🐸','Baby frogs are called...','Tadpoles','Caterpillars,Cubs,Chicks','Tadpoles live in water and grow legs to become frogs.'],
[3,'💧☀️','Water turning into vapor is called...','Evaporation','Freezing,Melting,Digging','Heat makes liquid water rise into the air as vapor.'],
[3,'🦁🥩','An animal that eats only meat is a...','Carnivore','Herbivore,Omnivore,Producer','Carnivores eat meat. Herbivores eat plants.'],
[3,'🦷','What do we use to chew food?','Teeth','Hair,Nails,Ears','Teeth cut and grind food so we can swallow and digest it.'],
[3,'🌊','Most of Earth is covered by...','Water (oceans)','Desert,Ice only,Cities','Oceans cover about 70% of our planet.'],
[4,'🪐','Which planet is closest to the Sun?','Mercury','Venus,Mars,Earth','Mercury is the smallest planet and the closest to the Sun.'],
[4,'⚡','Which material lets electricity flow easily?','Copper wire','Rubber,Plastic,Wood','Metals like copper are conductors. Rubber and plastic are insulators.'],
[4,'🍎⬇️','Gravity is a force that...','Pulls things toward Earth','Pushes things into space,Makes things glow,Stops the wind','Gravity is why dropped things fall down.'],
[4,'🌬️🌍','The layer of gases around Earth is the...','Atmosphere','Ocean,Crust,Volcano','The atmosphere gives us air to breathe and protects us.'],
[4,'🌋','Rock made from cooled lava is called...','Igneous','Sedimentary,Metamorphic,Fossil','Igneous rocks form when melted rock cools and hardens.'],
[4,'🌳💨','Plants take in ___ from the air.','Carbon dioxide','Oxygen,Helium,Smoke','Plants breathe in carbon dioxide and give out oxygen.'],
[4,'🔬','A tool that makes tiny things look bigger is a...','Microscope','Telescope,Ruler,Thermometer','Microscopes help scientists see cells and tiny living things.'],
[4,'🐝','Why are bees important to plants?','They help pollinate flowers','They eat leaves,They make shade,They dig holes','Bees carry pollen so plants can make seeds and fruit.'],
[5,'⚛️','What is at the center of an atom?','Nucleus','Cell,Orbit,Shell','The nucleus holds protons and neutrons.'],
[5,'🧬','The "powerhouse" of the cell is the...','Mitochondria','Nucleus,Cell wall,Vacuole','Mitochondria release energy the cell can use.'],
[5,'🛷','Which force slows a sliding object?','Friction','Magnetism,Light,Sound','Rubbing surfaces create friction, which slows things down.'],
[5,'☀️🔋','Energy that comes from the Sun is called...','Solar energy','Nuclear energy,Wind energy,Coal','Solar panels turn sunlight into electricity.'],
[5,'🌱🐛🦅','A food chain always starts with a...','Plant (producer)','Predator,Decomposer,Herbivore','Plants make their own food, so they are the first link.'],
[5,'🌍📐','What causes the seasons on Earth?','Earth is tilted','The Moon,Earth speed,Clouds','Earth tilts as it orbits the Sun, so sunlight changes through the year.'],
[5,'🧪','A good scientist always...','Tests ideas carefully','Guesses only once,Ignores results,Never changes mind','Scientists observe, test, and update ideas when evidence changes.'],
[5,'♻️','Recycling helps Earth by...','Reusing materials instead of throwing them away','Making more trash,Using more oil,Blocking the sun','Recycling saves energy and reduces waste.']
];
const SCI_ADD=[[1, "🐟", "Which animal lives in water?", "Fish", "Dog,Bird,Cat", "Fish have gills so they can breathe underwater."], [1, "🐻", "Which animal has fur?", "Bear", "Fish,Frog,Snake", "Mammals like bears have fur to stay warm."], [1, "⭐", "What can we see in the sky at night?", "Stars", "Sunshine,Rainbows,Shadows", "Stars shine in the night sky. We see them when the sky is dark."], [1, "👂", "Which body part do we hear with?", "Ears", "Eyes,Nose,Feet", "Your ears collect sounds."], [1, "👁️", "Which body part helps us see?", "Eyes", "Ears,Hands,Knees", "Eyes let light in so we can see."], [1, "❄️", "Which season is usually the coldest?", "Winter", "Summer,Spring,Autumn", "In winter it is cold and snow may fall."], [1, "🌳", "What do tree roots do?", "Take in water", "Make flowers,Catch bugs,Make sounds", "Roots hold the tree in the ground and take in water."], [1, "🛒", "What do we call a push or a pull?", "A force", "A color,A sound,A shadow", "A push or a pull is a force that makes things move."], [1, "🪨", "Which one is a solid?", "A rock", "Water,Juice,Milk", "A solid keeps its own shape."], [1, "🥛", "Which one is a liquid?", "Milk", "A rock,A brick,A book", "A liquid flows and takes the shape of its container."], [1, "🦆", "Which animal has feathers?", "Duck", "Cat,Fish,Turtle", "Birds have feathers."], [1, "🌞", "What helps protect your skin from too much sun?", "Sunscreen", "A blanket,A scarf,Mittens", "Sunscreen protects your skin from the Sun."], [2, "🐣", "What comes out of a hen egg?", "A chick", "A puppy,A kitten,A tadpole", "A chick hatches from an egg."], [2, "🌵", "Which plant lives in a hot dry desert?", "Cactus", "Water lily,Seaweed,Pine tree", "A cactus stores water in its thick stem."], [2, "🐠", "Where does a clownfish live?", "In the ocean", "In a desert,On a mountain top,In a nest", "Clownfish live in warm ocean water."], [2, "🔊", "What makes a sound?", "Vibrations", "Shadows,Colors,Magnets", "Sound comes from things that vibrate (shake back and forth)."], [2, "💡", "Which one is a source of light?", "A lamp", "A mirror,A book,A chair", "A lamp makes its own light."], [2, "🌧️", "What tool measures how much rain falls?", "Rain gauge", "Thermometer,Ruler,Clock", "A rain gauge collects rain so we can measure it."], [2, "🌊", "Which state of matter is water?", "Liquid", "Solid,Gas,Powder", "Water flows, so it is a liquid."], [2, "🧲", "Which object will a magnet pick up?", "A steel nail", "A wooden stick,A rubber band,A plastic spoon", "Magnets attract iron and steel."], [2, "🌱", "What does a seed need to start to grow?", "Water", "Candy,Plastic,Paint", "Seeds need water and warmth to sprout."], [2, "🌙", "What does the Moon do?", "It reflects sunlight", "It makes its own light,It makes wind,It makes rain", "The Moon does not make light. It reflects light from the Sun."], [2, "🌷", "Which part of a plant makes seeds?", "Flower", "Root,Stem,Soil", "Flowers make seeds that grow into new plants."], [2, "🪵", "Which one is a natural resource?", "Water", "A toy car,A pencil,A phone", "Natural resources come from nature, like water, air and trees."], [2, "🌬️", "What do we call moving air?", "Wind", "Rain,Fog,Frost", "Wind is air that moves."], [3, "🦊", "What does a predator do?", "Hunts other animals", "Makes its own food,Eats only plants,Sleeps all winter", "Predators hunt prey for food."], [3, "🐻", "What is hibernation?", "A long winter sleep", "Moving to a warm place,Building a nest,Hunting at night", "Some animals sleep through winter to save energy."], [3, "🦎", "How does camouflage help an animal?", "It helps it hide", "It helps it fly,It makes it faster,It keeps it warm", "Camouflage means colors that blend in with the surroundings."], [3, "⚖️", "Which tool is a lever?", "A seesaw", "A ball,A cloud,A leaf", "A lever is a bar that turns on a point called a fulcrum."], [3, "🌍", "Which layer of Earth do we live on?", "The crust", "The core,The mantle,The ocean", "The crust is Earth’s thin outer layer."], [3, "🦴", "What are fossils?", "Remains of ancient life", "New seeds,Soft clay,Fresh bones", "Fossils are traces of plants or animals that lived long ago."], [3, "🔥", "Which one is a form of energy?", "Light", "Rock,Sand,Soil", "Light, heat and sound are forms of energy."], [3, "🔌", "Which material is an electrical conductor?", "Copper", "Rubber,Wood,Glass", "Conductors let electricity flow through them."], [3, "🥶", "What happens to water when it freezes?", "It becomes ice", "It becomes steam,It disappears,It turns into sand", "Below 0 °C water freezes into solid ice."], [3, "🌿", "What do we call an animal that eats only plants?", "Herbivore", "Carnivore,Omnivore,Predator", "Herbivores eat plants."], [3, "👪", "Why do children look like their parents?", "Inherited traits", "They eat the same food,They wear the same clothes,They live in one house", "Traits like eye color are passed from parents to children."], [3, "🧂", "What happens when salt is stirred into water?", "It dissolves", "It becomes a gas,It explodes,It turns blue", "The salt breaks into tiny pieces that mix evenly into the water."], [4, "🌱", "Which part of a food chain makes its own food?", "Producer", "Consumer,Decomposer,Predator", "Plants are producers. They make food from sunlight."], [4, "🍄", "What do decomposers do?", "Break down dead things", "Hunt prey,Make food from sunlight,Pump water", "Mushrooms and bacteria return nutrients to the soil."], [4, "⚡", "What does a complete circuit need?", "A closed loop", "A broken wire,An empty gap,A switch left open", "Electricity only flows in a closed loop."], [4, "🌊", "What is erosion?", "Wearing away of rock and soil", "Making new mountains,Freezing water,Growing plants", "Wind and water carry away bits of rock and soil."], [4, "🌍", "How long does Earth take to orbit the Sun?", "One year", "One day,One month,One week", "Earth takes about 365 days to go around the Sun."], [4, "🌗", "What causes the phases of the Moon?", "We see different parts of its lit side", "Earth’s shadow covers it,Clouds,The Moon changes size", "As the Moon orbits Earth we see more or less of its sunlit half."], [4, "🥁", "What does a higher pitch mean?", "Faster vibrations", "Slower vibrations,Louder sound,Softer sound", "High pitch sounds come from faster vibrations."], [4, "🪞", "What happens when light hits a mirror?", "It bounces back", "It disappears,It turns to sound,It freezes", "Reflection is light bouncing off a surface."], [4, "🍳", "Frying an egg is an example of what?", "A chemical change", "A physical change,Melting,Freezing", "The egg becomes a new substance and cannot go back."], [4, "🫁", "Which body system brings oxygen into the body?", "Respiratory system", "Digestive system,Skeletal system,Nervous system", "Your lungs bring in oxygen."], [4, "🐬", "Which animal is a vertebrate?", "Dolphin", "Jellyfish,Spider,Snail", "Vertebrates have a backbone."], [4, "🌋", "What is hot melted rock under Earth’s crust called?", "Magma", "Sand,Granite,Coal", "Magma becomes lava when it flows out of a volcano."], [4, "🧭", "What does a compass needle point to?", "Magnetic north", "The Sun,The Moon,The nearest town", "Earth acts like a giant magnet."], [5, "🔬", "What is the smallest unit of life?", "Cell", "Atom,Organ,Tissue", "All living things are made of cells."], [5, "⚛️", "A substance made of only one kind of atom is called...", "An element", "A compound,A mixture,A solution", "Oxygen and gold are elements."], [5, "🧪", "Water is made of hydrogen and oxygen joined together. What is it called?", "A compound", "An element,A mixture,A metal", "A compound has two or more elements joined together."], [5, "⛵", "Why does a boat float?", "It weighs less than the water it pushes aside", "It is made of air only,Water is lighter,Boats are magnets", "Water pushes up on floating objects. This is called buoyancy."], [5, "🔋", "Which is a renewable energy source?", "Wind", "Coal,Oil,Natural gas", "Wind and sunshine keep coming back."], [5, "🦅", "In a food web the arrows show...", "The flow of energy", "Which animal is bigger,Which animal is faster,Where animals sleep", "Arrows point from the food to the eater."], [5, "🧬", "What carries the instructions for traits inside a cell?", "Genes", "Bones,Muscles,Skin", "Genes are parts of DNA."], [5, "🌙", "Your mass on the Moon compared with on Earth is...", "The same", "Smaller,Bigger,Zero", "Mass is the amount of matter in you. It does not change. Only your weight changes."], [5, "🧯", "Which is a sign of a chemical reaction?", "New gas or a color change", "Ice melts,Sugar dissolves,Paper is cut", "Bubbles or a new color often show a new substance formed."], [5, "💧", "In salt water, the salt is the...", "Solute", "Solvent,Solid,Solar", "The solute dissolves in the solvent (the water)."], [5, "🌊", "What mainly causes ocean tides?", "The Moon’s gravity", "Wind,Whales,Fish", "The Moon pulls on Earth’s oceans."], [5, "🚗", "Speed is distance divided by...", "Time", "Mass,Force,Volume", "Speed = distance ÷ time."], [5, "🌡️", "Heat moves from...", "Hot objects to cold objects", "Cold to hot,Dark to light,Big to small", "Heat flows from warmer things to cooler things."], [5, "🦠", "Which living things are too small to see without a microscope?", "Bacteria", "Birds,Trees,Frogs", "Bacteria are tiny one-celled living things."]];
(function(){const have=new Set(SC.map(x=>x[2]));SCI_ADD.forEach(x=>{if(!have.has(x[2])){SC.push(x);have.add(x[2])}})})();
function sci(l){const a=SC.filter(x=>x[0]==l);const x=a.length?a[R(0,a.length-1)]:SC[R(0,SC.length-1)];
 return{q:x[2],vis:`<span class="big">${x[1]}</span>`,ans:x[3],opts:shuf([x[3],...x[4].split(',')]),lesson:`🔬 ${x[5]}`}}



/* =====================================================================
   LearnQuest question engine
   - grade bands: each grade only gets its own difficulty range
   - no repeats: every question is fingerprinted and remembered (per child)
   - Math Kangaroo style five-choice problems, split into 3 age groups
   ===================================================================== */
const QE_BAND=[{min:1,max:2},{min:1,max:3},{min:2,max:3},{min:2,max:4},{min:3,max:5},{min:4,max:5}]; // index = grade (K,1,2,3,4,5), aligned with fl(g)..MAXL[g]
const QE_SEEN_MAX=800;
const qeGrade=()=>S.grade==null?5:Math.max(0,Math.min(5,S.grade));
const qeCleanAns=v=>String(v||'').replace(/^[A-E]\)\s*/i,'').trim();
const qeSig=q=>(String(q.q)+'|'+qeCleanAns(q.ans)+'|'+[...q.opts].map(qeCleanAns).sort().join(',')).replace(/<[^>]+>/g,'').toLowerCase().slice(0,400);
const qePromptKey=(t,q)=>((t||q.t||'')+'|'+String(q.q||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()+'|'+String(q.vis||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim().slice(0,80)+'|'+qeCleanAns(q.ans)).toLowerCase();
function qeSeenHas(sig){return (S.seen||[]).indexOf(sig)>=0}
function qeRemember(sig){S.seen=S.seen||[];S.seen.push(sig);if(S.seen.length>QE_SEEN_MAX)S.seen.splice(0,S.seen.length-QE_SEEN_MAX)}
function qeBand(t){const b=QE_BAND[qeGrade()];const l=S.st[t]?S.st[t].lvl:b.min;return Math.max(b.min,Math.min(b.max,l))}
/* --- Math Kangaroo --- */
const KL=g=>g<=1?1:g<=3?2:3;                 // K-G1 -> 1, G2-G3 -> 2, G4-G5 -> 3
const KLET=['A','B','C','D','E'];
function kOpts(ans,dis){const s=new Set([String(ans)]);for(const d of dis.map(String)){if(s.size>=5)break;if(d!==String(ans))s.add(d)}
 const base=+ans;let k=1;while(s.size<5&&k<200){const c=isNaN(base)?null:String(base+(k%2?k:-k)*((k%3)+1));if(c!==null&&c!=='NaN'&&c!==String(ans)&&!c.startsWith('-'))s.add(c);k++}
 const arr=shuf([...s]).slice(0,5);return arr.map((v,i)=>KLET[i]+') '+v)}
const kAns=(opts,ans)=>opts.find(o=>o.slice(3)===String(ans));
const kDis=a=>[a+1,a-1,a+2,a-2,a*2,Math.floor(a/2),a+10,a-10].filter(x=>x>0&&x!==a);
function kangPool(kl){
 const P=[];
 if(kl===1){
  P.push(()=>{const c=R(2,6),d=R(2,6),ans=c*4+d*2;return{q:`A farm has ${c} cows and ${d} hens. How many legs are there in all?`,ans:ans,lesson:`Cows have 4 legs and hens have 2 legs. ${c} × 4 + ${d} × 2 = ${ans}.`}});
  P.push(()=>{const b=R(2,5),r=R(2,6),bl=R(1,5),ans=b*(r+bl);return{q:`${b} boxes each hold ${r} red balls and ${bl} blue balls. How many balls are in all the boxes?`,ans,lesson:`One box has ${r} + ${bl} = ${r+bl} balls. ${b} boxes: ${b} × ${r+bl} = ${ans}.`}});
  P.push(()=>{const n=R(5,9),p=R(1,n-2),ans=n-p-1;return{q:`${n} children stand in a line. Mia is number ${p+1} from the front. How many children are behind her?`,ans,lesson:`Children behind Mia are the ones after her: ${n} − ${p+1} = ${ans}.`}});
  P.push(()=>{const a=R(4,9),b=R(1,a-1),ans=a+(a-b);return{q:`Sam has ${a} stickers. Ben has ${b} fewer than Sam. How many stickers do they have together?`,ans,lesson:`Ben has ${a} − ${b} = ${a-b}. Together: ${a} + ${a-b} = ${ans}.`}});
 } else if(kl===2){
  P.push(()=>{const x=R(3,9),y=x*2,z=y+6,ans=x+y+z;return{q:`Three numbers add up to a total. The second number is double the first. The third is 6 more than the second. The first number is ${x}. What is the total?`,ans,lesson:`Second = ${y}, third = ${z}. Total = ${x} + ${y} + ${z} = ${ans}.`}});
  P.push(()=>{const h=R(2,9),m=R(10,55),d=R(10,35);const tot=h*60+m+d;const t2=`${Math.floor(tot/60)}:${String(tot%60).padStart(2,'0')}`;const ans=`${Math.floor(tot/60)}:${String(tot%60).padStart(2,'0')}`;return{q:`A film starts at ${h}:${String(m).padStart(2,'0')} and lasts ${d} minutes. What time does it end?`,ans,lesson:`Add ${d} minutes to ${h}:${String(m).padStart(2,'0')} to get ${ans}.`,dis:[5,10,15,20,-15,-30].map(x=>{const mm=tot+x;return `${Math.floor(mm/60)}:${String(((mm%60)+60)%60).padStart(2,'0')}`})}});
  P.push(()=>{const ways=[];for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)if(i*5+j*10===30)ways.push(`${i} five-cent and ${j} ten-cent`);const ans=ways.length;return{q:`You have 5-cent and 10-cent coins, and you use at least one of each. How many different ways can you make exactly 30 cents?`,ans,lesson:`The ways are: ${ways.join('; ')}. That makes ${ans} ways.`}});
  P.push(()=>{const n=R(3,7),k=R(2,4),ans=n*(k+1);return{q:`${n} bags hold ${k} apples each. Then one more apple is put in every bag. How many apples are there now?`,ans,lesson:`Each bag now has ${k} + 1 = ${k+1} apples. ${n} × ${k+1} = ${ans}.`}});
 } else {
  P.push(()=>{const m=R(2,5),n=R(2,5),ans=(m*(m+1)/2)*(n*(n+1)/2);return{q:`A grid has ${m} rows and ${n} columns of unit squares (its outline is ${m+1} lines high and ${n+1} lines wide). How many rectangles of all sizes are in the grid?`,ans,lesson:`Choose 2 of the ${m+1} horizontal lines and 2 of the ${n+1} vertical lines: C(${m+1},2) × C(${n+1},2) = ${(m*(m+1)/2)} × ${(n*(n+1)/2)} = ${ans}.`}});
  P.push(()=>{const ans=[...Array(100)].map((_,i)=>i+1).filter(v=>v%3===0||v%5===0).length;return{q:`How many whole numbers from 1 to 100 are divisible by 3 or by 5?`,ans,lesson:`Multiples of 3: 33. Multiples of 5: 20. Multiples of 15 (counted twice): 6. Total = 33 + 20 − 6 = ${ans}.`}});
  P.push(()=>{let c=0;for(let v=100;v<=999;v++){const d=String(v).split('').reduce((a,b)=>a+ +b,0);if(d===9)c++}return{q:`How many 3-digit numbers have digits that add up to 9?`,ans:c,lesson:`Count systematically by the first digit. The total is ${c}.`}});
  P.push(()=>{const n=R(6,20),ans=n*(n+1)/2;return{q:`What is the sum of all the whole numbers from 1 to ${n}?`,ans,lesson:`Use the trick n × (n + 1) ÷ 2 = ${n} × ${n+1} ÷ 2 = ${ans}.`}});
 }
 return P}
function kangQ(l){const kl=KL(qeGrade()),P=kangPool(kl),g=P[R(0,P.length-1)]();
 const dis=g.dis||kDis(+g.ans);const opts=kOpts(g.ans,dis);
 return{q:g.q,vis:`<span class="big">🦘</span>`,ans:kAns(opts,g.ans),opts,lesson:`🦘 Math Kangaroo: ${g.lesson}`,kang:true,tag:'Math Kangaroo · '+['','Grades K–1','Grades 2–3','Grades 4–5'][kl]}}
/* --- the engine entry point --- */
function makeQDirect(t){
 const g=qeGrade();
 if(t==='kang')return kangQ();
 if(t==='geo')return geoQ(g);
 if(t==='nat')return natQ(g);
 if(t==='scioly')return sciolyQ(g);
 if(t==='moems')return moemsQ(g);
 if(t==='nlmc')return nlmcQ(g);
 if(t==='invent')return inventQ(g);
 if(t==='explora')return exploraQ(g);
 if(t==='sci')return sci(g===0?1:Math.min(5,Math.max(1,g)));
 return null;
}
function genCand(t){
 const b=QE_BAND[qeGrade()];
 if(!S.st[t])S.st[t]={lvl:b.min,rec:[],run:0};
 const direct=makeQDirect(t);
 if(direct)return direct;
 const saved=S.st[t].lvl;
 S.st[t].lvl=Math.max(b.min,Math.min(b.max,Math.random()<0.6?qeBand(t):R(b.min,b.max)));
 try{return makeQLegacy(t)}finally{S.st[t].lvl=saved}
}
/* --- Live AI & Daily Crawled Question Bank (Supabase-backed + offline-safe) --- */
const QE_LIVE_KEY='lq_dyn_qbank_v1';
const QE_LIVE_TTL=6*60*60*1000; // Refresh silently every 6 hours
const QE_LIVE_TOPICS=new Set(['geo','nat','sci','scioly','moems','nlmc','invent','explora','gram','rsm','kang']);
const QE_LIVE={rows:[],lastRun:null,at:0,loading:false};
const QE_SRC_LABEL={
 ai_gemini:'🤖 AI Fresh',
 ai_openai:'🤖 AI Fresh',
 countriesnow:'🌍 Daily Atlas',
 datamuse:'✏️ Daily Vocab',
 opentdb:'🌐 Public Quiz',
 trivia_api:'🌐 Daily Trivia',
 curated:'✨ Fresh Pack'
};
function qeLoadCache(){
 try{
  const raw=localStorage.getItem(QE_LIVE_KEY);
  if(!raw)return;
  const obj=JSON.parse(raw);
  if(obj&&Array.isArray(obj.rows)){QE_LIVE.rows=obj.rows;QE_LIVE.lastRun=obj.lastRun||null;QE_LIVE.at=Number(obj.at)||0}
 }catch(e){}
}
function qeSaveCache(){
 try{localStorage.setItem(QE_LIVE_KEY,JSON.stringify({at:QE_LIVE.at,lastRun:QE_LIVE.lastRun,rows:QE_LIVE.rows.slice(0,450)}))}catch(e){}
}
async function qeLoadLiveBank(force){
 qeLoadCache();
 if(QE_LIVE.loading)return QE_LIVE.rows.length;
 if(!force&&QE_LIVE.rows.length&&Date.now()-QE_LIVE.at<QE_LIVE_TTL)return QE_LIVE.rows.length;
 const url=(typeof SB_URL==='string'?SB_URL:'').replace(/\/$/,'');
 const key=(typeof SB_KEY==='string'?SB_KEY:'');
 if(!url||!key)return QE_LIVE.rows.length;
 QE_LIVE.loading=true;
 try{
  const headers={apikey:key,Authorization:'Bearer '+key};
  const [qRes,rRes]=await Promise.all([
   fetch(`${url}/rest/v1/question_bank?select=id,topic,min_grade,max_grade,prompt,visual,answer,options,lesson,source,difficulty,refreshed_at&active=eq.true&order=refreshed_at.desc&limit=450`,{headers}),
   fetch(`${url}/rest/v1/question_refresh_runs?select=source,fetched_count,inserted_count,status,note,created_at&order=created_at.desc&limit=1`,{headers})
  ]);
  if(qRes&&qRes.ok){
   const rows=await qRes.json();
   if(Array.isArray(rows)&&rows.length){
    QE_LIVE.rows=rows.filter(r=>r&&r.topic&&r.prompt&&r.answer&&Array.isArray(r.options)&&r.options.length>=3);
    QE_LIVE.at=Date.now();
   }
  }
  if(rRes&&rRes.ok){
   const runs=await rRes.json();
   if(Array.isArray(runs)&&runs[0])QE_LIVE.lastRun=runs[0];
  }
  qeSaveCache();
 }catch(e){}finally{QE_LIVE.loading=false}
 return QE_LIVE.rows.length;
}
function qeLiveStats(){
 const byTopic={};
 for(const r of QE_LIVE.rows){byTopic[r.topic]=(byTopic[r.topic]||0)+1}
 return {total:QE_LIVE.rows.length,byTopic,lastRun:QE_LIVE.lastRun,at:QE_LIVE.at};
}
function qeStreakFor(t){
 const topicRun=(S.st&&S.st[t]&&S.st[t].run)||0;
 const sessRun=(typeof G!=='undefined'&&G&&G.frogStreak)||0;
 return Math.max(topicRun,sessRun);
}
function qeFormatLive(r,isStretch){
 const opts=shuf([...new Set(r.options.map(String))]);
 return{
  q:r.prompt,
  vis:r.visual||'<span class="big">✨</span>',
  ans:String(r.answer),
  opts,
  lesson:r.lesson||`Great thinking! The answer is <b>${esc(r.answer)}</b>.`,
  live:true,
  source:r.source||'crawler',
  sourceLabel:isStretch?'🔥 Stretch Challenge':(QE_SRC_LABEL[r.source]||'✨ Daily Fresh'),
  diff:r.difficulty||2
 };
}
function qeLiveCandidate(topic,usedSet){
 if(!QE_LIVE.rows.length||!QE_LIVE_TOPICS.has(topic))return null;
 const g=qeGrade();
 const pool=QE_LIVE.rows.filter(r=>r.topic===topic&&g>=r.min_grade&&g<=r.max_grade);
 if(!pool.length)return null;
 const b=QE_BAND[g];
 const streak=qeStreakFor(topic);
 const isStretch=streak>=3;
 const targetDiff=Math.max(b.min,Math.min(b.max,qeBand(topic)+(isStretch?1:0)));
 // Rank unseen first, then closest adaptive difficulty to child's current band/streak
 const ranked=shuf(pool).map(r=>{
  const cand=qeFormatLive(r,isStretch&&r.difficulty>=targetDiff);
  const pk=qePromptKey(topic,cand);
  const sig=qeSig(cand);
  const inSess=usedSet.has(pk);
  const seen=qeSeenHas(sig);
  const diffGap=Math.abs((r.difficulty||2)-targetDiff);
  const score=(inSess?1000:0)+(seen?100:0)+diffGap*4+(isStretch&&r.difficulty>=targetDiff?-3:0);
  return {q:cand,sig,pk,t:topic,inSess,score};
 }).filter(x=>!x.inSess).sort((a,b)=>a.score-b.score);
 return ranked[0]||null;
}
function qeRefreshMeta(cand,topic){
 if(!cand||cand.sourceLabel)return cand;
 const streak=qeStreakFor(topic);
 if(streak>=3&&!cand.live){cand.sourceLabel='🔥 Stretch Challenge'}
 // Re-shuffle multiple-choice options dynamically so positions are never memorized
 if(Array.isArray(cand.opts)&&cand.opts.length>=3&&!cand.kang){
  cand.opts=shuf(cand.opts);
 }
 return cand;
}
qeLoadCache();

function makeQ(t,sessionUsed){
 const usedArr=Array.isArray(sessionUsed)?sessionUsed:((typeof G!=='undefined'&&G&&Array.isArray(G.usedSigs))?G.usedSigs:null);
 const usedSet=new Set(usedArr||[]);
 const pickFrom=(topic)=>{
  // Blend ~65% live daily/AI questions (when available for this topic & grade) with procedural generators
  const tryLiveFirst=QE_LIVE.rows.length>0&&QE_LIVE_TOPICS.has(topic)&&Math.random()<0.65;
  if(tryLiveFirst){
   const live=qeLiveCandidate(topic,usedSet);
   if(live)return live;
  }
  let sessionFresh=null;
  // Pass 1: unseen both in THIS session AND across recent history
  for(let tries=0;tries<100;tries++){
   const cand=qeRefreshMeta(genCand(topic),topic);
   if(!cand||!cand.opts)continue;
   const pk=qePromptKey(topic,cand);
   if(usedSet.has(pk))continue;
   const sig=qeSig(cand);
   if(!qeSeenHas(sig))return {q:cand,sig,pk,t:topic};
   if(!sessionFresh)sessionFresh={q:cand,sig,pk,t:topic};
  }
  // Pass 2: if local bank ran low on unseen items, pull from live Supabase bank before repeating
  const liveFallback=qeLiveCandidate(topic,usedSet);
  if(liveFallback)return liveFallback;
  // Pass 3: still NEVER repeat within this session!
  if(sessionFresh)return sessionFresh;
  return null;
 };
 let picked=pickFrom(t);
 // Pass 4: if a single topic literally exhausted all unique grade-appropriate questions this session, pull an unseen question from another grade-allowed topic
 if(!picked&&typeof AV==='function'){
  const alts=shuf(AV().filter(k=>k!==t));
  for(const alt of alts){picked=pickFrom(alt);if(picked)break}
 }
 if(!picked){
  const fallback=qeRefreshMeta(genCand(t),t);
  picked={q:fallback,sig:fallback?qeSig(fallback):'',pk:fallback?qePromptKey(t,fallback):'',t};
 }
 const q=picked.q;
 if(q){
  q.t=picked.t;
  if(picked.sig)qeRemember(picked.sig);
  if(usedArr&&picked.pk&&!usedSet.has(picked.pk))usedArr.push(picked.pk);
 }
 save();
 return q}

/* more words so phonics questions do not repeat for a long time */
const PH_EXTRA={vow:[
['🧢 c[a]p','🥭 m[a]ngo','🐸 fr[o]g','🦔 h[e]dgehog','🍭 l[o]lly','🛶 c[a]noe'],
['🍰 c[a]ke','🐚 sh[e]ll','🐍 sn[a]ke','🌽 c[o]b','🎈 b[a]lloon','🐝 b[ee]'],
['🌊 w[a]ve','🥜 p[ea]nut','🛏️ b[e]d','🎣 f[i]sh','🍇 gr[a]pe','🚿 sh[ow]er'],
['🌃 n[igh]t','🦉 [ow]l','🔑 k[ey]','🪁 k[i]te','🧭 c[o]mpass','🧊 i[ce]'],
['📌 n[ai]l','🪵 w[oo]d','🧶 y[ar]n','🎂 c[a]ke','🦅 [ea]gle','🏊 sw[i]m']],
dig:[
['🦈 [sh]ark','🍄 mu[sh]room','🛒 [ch]op','🐟 [sh]ell','🧁 [th]ree','🤔 [wh]y'],
['📸 [ph]oto','🐥 [ch]ick','🧽 [sh]ell','🦷 [th]ree','😊 [ch]eek','🦵 [kn]ee'],
['🔔 [ri]ng','🎒 ba[ck]pack','🎵 [ch]ord','📷 [ph]oto','🦆 du[ck]','🧱 blo[ck]'],
['🐋 [wh]ale','🏫 [ch]urch','👻 [gh]ost','🔒 lo[ck]','✅ [ch]eck','📱 [ph]one'],
['🍨 [ch]ill','🧵 [thr]ead','🌐 [sph]ere','🐱 [scr]atch','🍉 [spl]ash','🟥 [squ]are']]};

for(const k of ["vow","dig"])PH[k].forEach((a,i)=>{if(PH_EXTRA[k]&&PH_EXTRA[k][i])a.push(...PH_EXTRA[k][i])});


/* =====================================================================
   World & Maps (geo) + Nature & Space (nat) with strict grade filtering
   Grades: 0=Kindergarten, 1=Grade 1, 2=Grade 2, 3=Grade 3, 4=Grade 4, 5=Grade 5
   ===================================================================== */
let MAP_SEQ=0;
// Stylized 50-state US tile/region polygons (viewBox 0 0 600 370) — contiguous US + AK/HI insets
// Each entry: [code, name, tier(2..5), polygonPointsString, labelX, labelY, callout(1=small)]
const US_STATES=[
 ['WA','Washington',2,'62,48 118,46 118,86 64,86 58,66',90,68,0],
 ['OR','Oregon',3,'60,86 118,86 118,128 50,128 54,102',84,108,0],
 ['CA','California',2,'50,128 96,128 110,192 108,228 84,234 56,192 48,158',76,178,0],
 ['ID','Idaho',3,'118,46 140,46 140,98 158,98 158,136 118,136',136,106,0],
 ['NV','Nevada',3,'96,128 142,128 142,196 110,192',120,162,0],
 ['AZ','Arizona',3,'110,192 162,196 162,250 112,246 108,228',136,222,0],
 ['MT','Montana',3,'140,46 232,46 232,98 140,98',186,72,0],
 ['WY','Wyoming',4,'158,98 232,98 232,146 158,146',195,122,0],
 ['UT','Utah',3,'142,136 184,136 184,196 142,196',163,166,0],
 ['CO','Colorado',3,'184,146 244,146 244,196 184,196',214,171,0],
 ['NM','New Mexico',3,'162,196 224,196 224,254 162,250',193,225,0],
 ['ND','North Dakota',4,'232,46 292,46 294,86 232,86',262,66,0],
 ['SD','South Dakota',4,'232,86 294,86 296,124 232,124',263,105,0],
 ['NE','Nebraska',4,'232,124 300,124 304,160 244,160 232,146',268,142,0],
 ['KS','Kansas',4,'244,160 310,160 310,198 244,198',277,179,0],
 ['OK','Oklahoma',4,'224,198 312,198 312,232 252,232 252,208 224,208',278,215,0],
 ['TX','Texas',2,'224,208 252,208 252,232 312,232 316,268 286,296 266,320 250,298 232,278 212,274 202,252 224,252',262,268,0],
 ['MN','Minnesota',3,'292,46 338,48 332,96 340,118 296,118',314,82,0],
 ['IA','Iowa',4,'296,118 344,118 348,154 302,154',322,136,0],
 ['MO','Missouri',4,'302,154 352,154 362,204 310,204',332,178,0],
 ['AR','Arkansas',4,'312,204 358,204 352,246 312,246',334,225,0],
 ['LA','Louisiana',3,'312,246 348,246 346,274 366,282 358,298 312,294',334,272,0],
 ['WI','Wisconsin',4,'336,78 370,84 374,126 340,126',354,104,0],
 ['IL','Illinois',3,'344,126 376,126 376,184 358,196 344,162',360,158,0],
 ['MI','Michigan',2,'362,68 394,76 382,88 362,82 M382,92 406,96 410,136 382,136',394,114,0],
 ['IN','Indiana',4,'376,126 404,126 404,176 376,180',390,153,0],
 ['KY','Kentucky',4,'376,178 430,164 436,188 368,196',406,180,0],
 ['TN','Tennessee',4,'364,196 442,190 434,214 358,216',400,204,0],
 ['MS','Mississippi',4,'348,216 376,216 376,268 348,270',362,243,0],
 ['AL','Alabama',4,'376,216 408,216 414,264 388,270 376,266',394,242,0],
 ['OH','Ohio',3,'404,126 440,122 440,162 404,168',422,145,0],
 ['WV','West Virginia',4,'434,158 462,148 462,174 438,186 430,174',446,168,0],
 ['VA','Virginia',3,'440,174 494,162 500,190 438,192',470,178,0],
 ['NC','North Carolina',3,'436,192 504,190 492,216 426,216',466,204,0],
 ['SC','South Carolina',4,'434,216 476,216 462,244 436,232',456,227,0],
 ['GA','Georgia',3,'408,216 442,216 460,248 446,270 412,268',432,244,0],
 ['FL','Florida',2,'412,268 456,266 474,308 468,334 452,328 438,292 408,282',450,298,0],
 ['PA','Pennsylvania',3,'440,120 498,116 502,146 440,150',470,134,0],
 ['NY','New York',2,'450,116 458,86 498,74 504,116 518,124 498,128 498,116',482,98,0],
 ['NJ','New Jersey',4,'502,124 516,124 516,154 502,150',509,139,1],
 ['MD','Maryland',4,'462,150 502,148 506,168 478,162',486,157,1],
 ['DE','Delaware',5,'502,148 514,152 514,168 504,166',509,159,1],
 ['CT','Connecticut',5,'506,108 528,106 528,122 506,122',517,114,1],
 ['RI','Rhode Island',5,'528,106 538,106 538,120 528,120',533,113,1],
 ['MA','Massachusetts',4,'504,92 536,92 544,104 504,106',522,99,1],
 ['VT','Vermont',4,'500,66 516,66 516,92 502,92',509,79,1],
 ['NH','New Hampshire',4,'516,64 530,66 532,92 516,92',523,78,1],
 ['ME','Maine',2,'524,36 550,42 546,74 530,80 524,62',536,58,0],
 ['AK','Alaska',2,'34,274 96,268 106,316 86,328 60,318 32,336 24,316',68,298,0],
 ['HI','Hawaii',2,'146,314 156,312 158,320 148,322 M166,318 178,316 180,326 168,328 M188,326 204,326 206,340 190,342',178,328,1]
];
const US_BY_CODE={};US_STATES.forEach(s=>US_BY_CODE[s[0]]=s);
function usMapSVG(targetCode){const uid='usm'+(++MAP_SEQ);
 const shapes=US_STATES.map(s=>{const on=s[0]===targetCode,parts=s[3].split(' M').map(p=>'M'+p+'Z').join(' ');
  const fill=on?'#d97757':'#f4efe3',stroke=on?'#7a3119':'#b4ab9a',sw=on?2.4:1.1;
  return `<path d="${parts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`}).join('');
 const t=US_BY_CODE[targetCode];
 const callout=t?`<circle cx="${t[4]}" cy="${t[5]}" r="${t[6]?15:10}" fill="none" stroke="#141413" stroke-width="2" stroke-dasharray="4 3"/><text x="${t[4]}" y="${t[5]+4}" font-size="11" font-weight="800" text-anchor="middle" fill="#fff">?</text>`:'';
 return `<div class="mapvis"><svg viewBox="0 0 580 364" role="img" aria-label="United States map with one highlighted state">`
  +`<defs><linearGradient id="${uid}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6dfee"/><stop offset="1" stop-color="#deedf6"/></linearGradient></defs>`
  +`<rect width="580" height="364" rx="12" fill="url(#${uid}o)"/>`
  +`<rect x="14" y="256" width="112" height="94" rx="8" fill="#b8d5e7" stroke="#99b9cd" stroke-width="1"/>`
  +`<rect x="134" y="294" width="84" height="56" rx="8" fill="#b8d5e7" stroke="#99b9cd" stroke-width="1"/>`
  +`${shapes}${callout}`
  +`<g transform="translate(546,324)"><circle r="16" fill="rgba(255,253,248,.9)" stroke="#b4ab9a" stroke-width="1"/><path d="M0-11 L4,2 L0-1 L-4,2 Z" fill="#d97757"/><text y="12" font-size="8" font-weight="700" text-anchor="middle" fill="#141413">N</text></g>`
  +`</svg></div>`}

// Stylized World Continents & Oceans map (viewBox 0 0 600 308)
const WORLD_CONT=[
 ['NA','North America','M42,58 L98,38 L168,42 L190,68 L170,98 L152,118 L142,140 L122,146 L108,132 L82,116 L60,96 Z',116,90],
 ['SA','South America','M140,152 L176,154 L208,184 L198,218 L174,254 L156,256 L146,216 L132,184 Z',168,200],
 ['EU','Europe','M272,56 L326,50 L350,74 L344,98 L312,102 L278,98 L266,80 Z',308,78],
 ['AF','Africa','M266,112 L322,108 L352,132 L364,166 L342,216 L316,232 L292,196 L282,158 L260,138 Z',314,162],
 ['AS','Asia','M344,50 L452,44 L518,64 L526,102 L488,132 L456,156 L422,158 L398,134 L362,130 L344,98 Z',434,98],
 ['AU','Australia','M474,196 L526,192 L542,226 L516,246 L474,234 Z',508,218],
 ['AN','Antarctica','M120,278 L480,278 L496,298 L104,298 Z',300,289]
];
const WORLD_OCEAN=[
 ['PAC','Pacific Ocean',42,172],
 ['ATL','Atlantic Ocean',228,150],
 ['IND','Indian Ocean',416,196],
 ['ARC','Arctic Ocean',300,24],
 ['SOU','Southern Ocean',300,262]
];
function worldMapSVG(targetCode){const uid='wm'+(++MAP_SEQ);
 const isOcean=WORLD_OCEAN.some(o=>o[0]===targetCode);
 const shapes=WORLD_CONT.map(c=>{const on=!isOcean&&c[0]===targetCode;
  return `<path d="${c[2]}" fill="${on?'#d97757':'#e9e2d2'}" stroke="${on?'#7a3119':'#afa693'}" stroke-width="${on?2.4:1.2}" stroke-linejoin="round"/>`}).join('');
 const cHit=WORLD_CONT.find(c=>c[0]===targetCode),oHit=WORLD_OCEAN.find(o=>o[0]===targetCode);
 const marker=oHit?`<circle cx="${oHit[2]}" cy="${oHit[3]}" r="24" fill="rgba(217,119,87,.28)" stroke="#d97757" stroke-width="2.5" stroke-dasharray="5 3"/><circle cx="${oHit[2]}" cy="${oHit[3]}" r="11" fill="#d97757"/><text x="${oHit[2]}" y="${oHit[3]+4}" font-size="12" font-weight="800" text-anchor="middle" fill="#fff">?</text>`
  :(cHit?`<circle cx="${cHit[3]}" cy="${cHit[4]}" r="12" fill="#141413" opacity=".82"/><text x="${cHit[3]}" y="${cHit[4]+4}" font-size="12" font-weight="800" text-anchor="middle" fill="#fff">?</text>`:'');
 return `<div class="mapvis"><svg viewBox="0 0 600 308" role="img" aria-label="World map highlighting one ${isOcean?'ocean':'continent'}">`
  +`<defs><linearGradient id="${uid}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7d8eb"/><stop offset=".5" stop-color="#cfe6f4"/><stop offset="1" stop-color="#b7d8eb"/></linearGradient></defs>`
  +`<rect width="600" height="308" rx="12" fill="url(#${uid}o)"/>`
  +`${shapes}${marker}`
  +`<g transform="translate(566,34)"><circle r="16" fill="rgba(255,253,248,.92)" stroke="#b4ab9a" stroke-width="1"/><path d="M0-11 L4,2 L0-1 L-4,2 Z" fill="#d97757"/><text y="12" font-size="8" font-weight="700" text-anchor="middle" fill="#141413">N</text></g>`
  +`</svg></div>`}

function usMapQ(g){
 const pool=US_STATES.filter(s=>s[2]<=g);
 if(!pool.length)return null;
 const pick=pool[R(0,pool.length-1)];
 const disPool=shuf(US_STATES.filter(s=>s[0]!==pick[0]&&s[2]<=Math.min(5,g+1))).slice(0,3).map(s=>s[1]);
 const tierNote=g<=2?'a famous US state':g<=3?'a US state':'a state on the US map';
 return{q:`Look at the US map. Which state is highlighted in orange?`,vis:usMapSVG(pick[0]),ans:pick[1],opts:shuf([pick[1],...disPool]),lesson:`🗺️ That is <b>${pick[1]}</b> (${pick[0]}) — ${tierNote}!`}}

function worldMapQ(g){
 if(g<=1){
  const t=WORLD_CONT.filter(c=>['NA','AF','AN','AU'].includes(c[0]));
  const pick=t[R(0,t.length-1)];
  const dis=shuf(WORLD_CONT.filter(c=>c[0]!==pick[0]).map(c=>c[1])).slice(0,3);
  return{q:'Look at the world map. Which continent is highlighted in orange?',vis:worldMapSVG(pick[0]),ans:pick[1],opts:shuf([pick[1],...dis]),lesson:`🌍 That continent is <b>${pick[1]}</b>!`}}
 const useOcean=Math.random()<0.4;
 if(useOcean){
  const oPool=WORLD_OCEAN.filter(o=>g>=4||o[0]!=='SOU');
  const pick=oPool[R(0,oPool.length-1)];
  const dis=shuf(WORLD_OCEAN.filter(o=>o[0]!==pick[0]).map(o=>o[1])).slice(0,3);
  return{q:'Look at the world map. Which ocean is marked with "?"?',vis:worldMapSVG(pick[0]),ans:pick[1],opts:shuf([pick[1],...dis]),lesson:`🌊 That is the <b>${pick[1]}</b>!`}}
 const pick=WORLD_CONT[R(0,WORLD_CONT.length-1)];
 const dis=shuf(WORLD_CONT.filter(c=>c[0]!==pick[0]).map(c=>c[1])).slice(0,3);
 return{q:'Look at the world map. Which continent is highlighted in orange?',vis:worldMapSVG(pick[0]),ans:pick[1],opts:shuf([pick[1],...dis]),lesson:`🌍 That continent is <b>${pick[1]}</b>!`}}

/* --- Grade-tagged World, Continents, Countries, Capitals, US States, Lakes, Oceans & Landmarks --- */
// [minG, maxG, emoji, question, answer, wrongCommaList, lesson]
const GEO_BANK=[
 // Kindergarten – Grade 1 (basic maps, land/water, directions, continents intro, iconic landmarks)
 [0,1,'🌎','What color is usually used for oceans and lakes on a map?','Blue','Green,Red,Yellow','Maps use blue to show water like oceans, lakes, and rivers.'],
 [0,1,'🧭','On a map, which direction is usually at the top?','North','South,East,West','A compass rose shows North at the top of most maps.'],
 [0,1,'☀️','The Sun rises in which direction?','East','West,North,South','The Sun rises in the East every morning and sets in the West.'],
 [0,1,'🌍','Most of Earth is covered by...','Water','Sand,Forests,Cities','Oceans cover about 70% of our whole planet!'],
 [0,1,'🇺🇸','What country do we live in when we look at a US map?','United States','Canada,France,Australia','The United States is a big country in North America.'],
 [0,1,'🗽','Where can you see the Statue of Liberty?','New York City','Paris,London,Tokyo','The Statue of Liberty welcomes visitors to New York Harbor!'],
 [0,1,'🗺️','What do we call a big area of land like North America?','Continent','Ocean,Island,River','Earth has 7 large land areas called continents.'],
 [0,1,'❄️','Which continent is covered in ice and home to penguins?','Antarctica','Africa,Asia,Europe','Antarctica sits at the South Pole and is the coldest continent!'],
 [0,1,'🏝️','Land with water all around it is called an...','Island','Ocean,Mountain,Desert','An island is surrounded on every side by water, like Hawaii.'],
 [0,1,'🏜️','Which landform is very dry and gets very little rain?','Desert','Ocean,Rainforest,Lake','Deserts are dry places where plants like cactus grow.'],
 [0,1,'⛰️','What is a very tall hill that rises high into the sky?','Mountain','Valley,Lake,Island','Mountains are the tallest landforms on Earth.'],
 [0,1,'🌊','Which is much bigger: an ocean or a lake?','Ocean','Lake,Pond,River','Oceans are huge bodies of salty water between continents.'],
 // Grade 1 – Grade 2 (7 continents, oceans, biggest continent, famous landmarks)
 [1,2,'🌍','How many continents are there on Earth?','7','5,4,10','The 7 continents are Asia, Africa, North America, South America, Antarctica, Europe, and Australia.'],
 [1,2,'🌊','How many oceans are there on Earth?','5','3,2,8','Earth has 5 oceans: Pacific, Atlantic, Indian, Southern, and Arctic.'],
 [1,2,'🌏','Which is the BIGGEST continent on Earth?','Asia','Africa,Europe,Australia','Asia is the largest continent by both land size and population!'],
 [1,2,'🦘','Which continent is home to kangaroos and koalas?','Australia','Europe,South America,Antarctica','Australia is both a continent and a country where kangaroos live.'],
 [1,2,'🔺','Where are the famous Great Pyramids?','Egypt','France,Japan,Canada','The ancient Pyramids of Giza stand in Egypt, in Africa.'],
 [1,2,'🗼','The Eiffel Tower is a famous landmark in...','France','Italy,Egypt,United States','The Eiffel Tower sparkles in Paris, the capital of France.'],
 [1,2,'🧱','Which famous wall stretches across northern China?','Great Wall of China','Berlin Wall,Golden Gate,Grand Canyon','The Great Wall of China was built over hundreds of years!'],
 [1,2,'🌊','Which is the BIGGEST ocean on Earth?','Pacific Ocean','Atlantic Ocean,Indian Ocean,Arctic Ocean','The Pacific Ocean is so big it covers nearly one-third of Earth!'],
 [1,2,'🌅','The Sun sets in which direction?','West','East,North,South','The Sun rises in the East and sets in the West.'],
 [1,2,'🧭','Which direction is opposite of North?','South','East,West,Up','North and South are opposite directions on a compass.'],
 [1,2,'🐻','Which ocean is at the very top of Earth near the North Pole?','Arctic Ocean','Indian Ocean,Pacific Ocean,Southern Ocean','The Arctic Ocean is the coldest and smallest ocean.'],
 [1,2,'🌴','Which US state is made up of tropical islands?','Hawaii','Texas,Maine,Ohio','Hawaii is an island state in the Pacific Ocean!'],
 // Grade 2 – Grade 3 (biggest country, US capital, iconic states & specialties, landmarks, lakes)
 [2,3,'🗺️','Which is the BIGGEST country in the world by land size?','Russia','Canada,United States,China','Russia stretches across Europe and Asia and is the largest country on Earth.'],
 [2,3,'🇺🇸','What is the capital city of the United States?','Washington, D.C.','New York City,Los Angeles,Chicago','Washington, D.C. is the US capital where the President lives.'],
 [2,3,'🍊','Which US state is known as the Sunshine State and grows lots of oranges?','Florida','Alaska,Ohio,Maine','Florida has warm sunny weather and famous orange groves!'],
 [2,3,'🐻‍❄️','Which is the LARGEST US state by land area?','Alaska','Texas,California,Montana','Alaska is huge — more than twice as big as Texas!'],
 [2,3,'🌉','Where is the famous red Golden Gate Bridge?','California','Florida,New York,Texas','The Golden Gate Bridge stands in San Francisco, California.'],
 [2,3,'⭐','Which US state is nicknamed the Lone Star State?','Texas','Nevada,Georgia,Oregon','Texas has a single star on its flag and is the second-largest state.'],
 [2,3,'🗽','Which US state is home to the Statue of Liberty?','New York','California,Texas,Alaska','The Statue of Liberty stands in New York Harbor.'],
 [2,3,'🏔️','Which country is the second biggest in the world?','Canada','Brazil,Australia,Mexico','Canada sits north of the United States and is the 2nd-largest country.'],
 [2,3,'🌍','Which is the smallest continent on Earth?','Australia','Europe,South America,Africa','Australia is the smallest of the 7 continents.'],
 [2,3,'💧','The Great Lakes lie between the US and...','Canada','Mexico,Brazil,Russia','The 5 Great Lakes (HOMES) border the US and Canada.'],
 [2,3,'🌊','Which ocean lies between North America and Europe?','Atlantic Ocean','Pacific Ocean,Indian Ocean,Arctic Ocean','Ships and planes cross the Atlantic Ocean between the US and Europe.'],
 [2,3,'💦','What famous waterfall lies between New York and Canada?','Niagara Falls','Grand Canyon,Mount Rushmore,Crater Lake','Millions of visitors watch the rushing water of Niagara Falls every year!'],
 [2,3,'🕌','The white marble Taj Mahal is located in...','India','Egypt,China,Italy','The Taj Mahal stands in Agra, India.'],
 [2,3,'🕒','Big Ben is a famous clock tower in...','London (England)','Paris (France),Rome (Italy),Tokyo (Japan)','Big Ben rings beside the River Thames in London!'],
 [2,3,'🎭','The Sydney Opera House with sail-shaped roofs is in...','Australia','Japan,Brazil,Spain','Sydney Opera House sits right on Sydney Harbour in Australia.'],
 [2,3,'🏞️','Which continent is the Sahara Desert in?','Africa','Asia,Europe,South America','The Sahara in northern Africa is the largest hot desert on Earth.'],
 [2,3,'🐧','Which continent has the fewest people living on it?','Antarctica','Australia,Europe,South America','Only scientists stay at research stations in icy Antarctica.'],
 [2,3,'🇨🇦','What is the capital city of Canada?','Ottawa','Toronto,Vancouver,Montreal','Ottawa is Canada’s capital city, even though Toronto is bigger!'],
 // Grade 3 – Grade 4 (world capitals, US states & what they're special for, rivers/lakes, landmarks)
 [3,4,'🇫🇷','What is the capital of France?','Paris','London,Rome,Berlin','Paris is the capital of France and home to the Eiffel Tower and Louvre.'],
 [3,4,'🇬🇧','What is the capital of the United Kingdom?','London','Paris,Dublin,Madrid','London is the capital of the United Kingdom.'],
 [3,4,'🇯🇵','What is the capital of Japan?','Tokyo','Beijing,Seoul,Bangkok','Tokyo is the capital of Japan and one of the largest cities in the world.'],
 [3,4,'🇮🇹','What is the capital of Italy?','Rome','Venice,Milan,Athens','Rome is the capital of Italy and home to the ancient Colosseum.'],
 [3,4,'🇲🇽','What is the capital of Mexico?','Mexico City','Cancun,Ottawa,Madrid','Mexico City is the busy capital of Mexico.'],
 [3,4,'🇨🇳','What is the capital of China?','Beijing','Shanghai,Tokyo,Hong Kong','Beijing is the capital of China and home to the Forbidden City.'],
 [3,4,'🇮🇳','What is the capital of India?','New Delhi','Mumbai,Kolkata,Cairo','New Delhi is the capital city of India.'],
 [3,4,'🇪🇬','What is the capital of Egypt?','Cairo','Alexandria,Nairobi,Athens','Cairo sits near the Nile River and the Great Pyramids.'],
 [3,4,'🇦🇺','What is the capital of Australia?','Canberra','Sydney,Melbourne,Perth','Canberra was specially built to be Australia’s capital!'],
 [3,4,'🏜️','Which US state is famous for the Grand Canyon?','Arizona','Colorado,Utah,Nevada','The Colorado River carved the giant Grand Canyon across Arizona.'],
 [3,4,'🗿','Which US state has Mount Rushmore with four presidents carved in stone?','South Dakota','North Dakota,Wyoming,Montana','Mount Rushmore is in the Black Hills of South Dakota.'],
 [3,4,'🥔','Which US state is famous for growing potatoes?','Idaho','Florida,Kansas,Maine','Idaho’s rich volcanic soil grows more potatoes than any other state.'],
 [3,4,'🦞','Which northeastern US state is famous for lobsters and rocky coastlines?','Maine','Oregon,Texas,Georgia','Maine catches more lobster than any other US state!'],
 [3,4,'🍑','Which US state is nicknamed the Peach State?','Georgia','Alabama,Virginia,California','Georgia is famous for sweet summer peaches.'],
 [3,4,'🍁','Which New England state is famous for maple syrup?','Vermont','Ohio,Iowa,Utah','Vermont makes more maple syrup than any other US state!'],
 [3,4,'🌋','Yellowstone National Park is mostly in which US state?','Wyoming','Arizona,Alaska,Virginia','Wyoming holds most of Yellowstone, home to Old Faithful geyser!'],
 [3,4,'✈️','Where did the Wright brothers fly the first airplane in 1903?','North Carolina','Ohio,Florida,Texas','Orville and Wilbur Wright flew at Kitty Hawk, North Carolina.'],
 [3,4,'🔔','Which state is home to the Liberty Bell in Philadelphia?','Pennsylvania','New York,Virginia,Massachusetts','The Liberty Bell is displayed in Philadelphia, Pennsylvania.'],
 [3,4,'🌊','Which is the largest of the five Great Lakes?','Lake Superior','Lake Michigan,Lake Huron,Lake Erie','Lake Superior is the biggest freshwater lake in the world by surface area!'],
 [3,4,'💧','Which continent is the Amazon Rainforest in?','South America','Africa,Asia,Australia','The Amazon Rainforest grows across Brazil and neighboring South American countries.'],
 [3,4,'🏞️','Which is the longest river in the United States?','Missouri River','Mississippi River,Colorado River,Hudson River','The Missouri River is slightly longer than the Mississippi River!'],
 [3,4,'🌊','Which warm ocean sits south of India and east of Africa?','Indian Ocean','Atlantic Ocean,Arctic Ocean,Pacific Ocean','The Indian Ocean is the third-largest ocean on Earth.'],
 [3,4,'🏛️','The ancient Colosseum stands in which city?','Rome','Athens,Paris,Cairo','Gladiators and huge crowds once filled the Colosseum in Rome, Italy.'],
 [3,4,'🏔️','Machu Picchu, an ancient Inca city in the clouds, is in...','Peru','Mexico,Egypt,Greece','Machu Picchu sits high in the Andes Mountains of Peru.'],
 [3,4,'🎷','Which US state is famous for jazz music and Mardi Gras in New Orleans?','Louisiana','Mississippi,Florida,Tennessee','New Orleans, Louisiana is the birthplace of jazz!'],
 [3,4,'🌲','Which US state is nicknamed the Evergreen State?','Washington','Colorado,Michigan,Maine','Washington has lush green evergreen forests and Mount Rainier.'],
 [3,4,'🏞️','Which state touches four of the five Great Lakes?','Michigan','Ohio,Wisconsin,New York','Michigan borders Lakes Superior, Michigan, Huron, and Erie!'],
 // Grade 4 – Grade 5 (deeper capitals, smallest country, deepest lake/ocean, US state capitals, world landmarks)
 [4,5,'🇻🇦','Which is the SMALLEST country in the world?','Vatican City','Monaco,Luxembourg,Singapore','Vatican City is inside Rome, Italy, and is less than 1 square kilometer!'],
 [4,5,'🇧🇷','What is the capital of Brazil?','Brasília','Rio de Janeiro,São Paulo,Lima','Brasília became Brazil’s planned capital city in 1960.'],
 [4,5,'🇩🇪','What is the capital of Germany?','Berlin','Munich,Hamburg,Vienna','Berlin is the capital and largest city of Germany.'],
 [4,5,'🇪🇸','What is the capital of Spain?','Madrid','Barcelona,Lisbon,Rome','Madrid sits right in the middle of Spain.'],
 [4,5,'🇰🇷','What is the capital of South Korea?','Seoul','Tokyo,Beijing,Taipei','Seoul is the bustling capital of South Korea.'],
 [4,5,'🇬🇷','What is the capital of Greece?','Athens','Rome,Istanbul,Cairo','Athens is one of the world’s oldest cities and home to the Parthenon.'],
 [4,5,'🇰🇪','What is the capital of Kenya?','Nairobi','Cairo,Lagos,Cape Town','Nairobi is Kenya’s capital in East Africa.'],
 [4,5,'🇦🇷','What is the capital of Argentina?','Buenos Aires','Santiago,Lima,Bogotá','Buenos Aires sits on the coast of Argentina in South America.'],
 [4,5,'🇵🇪','What is the capital of Peru?','Lima','Cusco,Quito,La Paz','Lima is the coastal capital of Peru.'],
 [4,5,'🇨🇭','What is the capital of Switzerland?','Bern','Zurich,Geneva,Vienna','Even though Zurich is bigger, Bern is Switzerland’s federal capital!'],
 [4,5,'🇳🇴','What is the capital of Norway?','Oslo','Stockholm,Copenhagen,Helsinki','Oslo is the capital of Norway on the Oslo Fjord.'],
 [4,5,'🇳🇿','What is the capital of New Zealand?','Wellington','Auckland,Sydney,Canberra','Wellington is the southernmost national capital in the world!'],
 [4,5,'💧','Which is the DEEPEST lake in the world?','Lake Baikal','Lake Superior,Lake Victoria,Crater Lake','Lake Baikal in Russia is over a mile deep (about 1,642 meters)!'],
 [4,5,'🇺🇸','Which is the deepest lake in the United States?','Crater Lake','Lake Tahoe,Lake Superior,Great Salt Lake','Crater Lake in Oregon formed inside a collapsed volcano!'],
 [4,5,'🧂','Which large US lake is famous for being much saltier than the ocean?','Great Salt Lake','Lake Michigan,Lake Tahoe,Lake Erie','Utah’s Great Salt Lake has no outlet to the ocean, so salt builds up.'],
 [4,5,'🌊','What is the deepest known spot in Earth’s oceans?','Mariana Trench','Grand Canyon,Bermuda Triangle,Red Sea','The Mariana Trench in the Pacific Ocean is nearly 11 km deep!'],
 [4,5,'🌍','Which continent has the most countries?','Africa','Asia,Europe,South America','Africa has 54 recognized countries — more than any other continent!'],
 [4,5,'🏛️','The ancient stone city of Petra carved into pink cliffs is in...','Jordan','Egypt,Greece,Peru','Petra is a famous UNESCO landmark in southern Jordan.'],
 [4,5,'🪨','Stonehenge, a circle of giant standing stones, is in...','England','Ireland,France,Germany','Stonehenge was built over 4,000 years ago in southern England.'],
 [4,5,'🛕','Angkor Wat, the world’s largest temple complex, is in...','Cambodia','India,Thailand,Japan','Angkor Wat is a famous ancient landmark in Cambodia.'],
 [4,5,'🚢','Which man-made waterway connects the Atlantic and Pacific Oceans?','Panama Canal','Suez Canal,Erie Canal,Grand Canal','The Panama Canal lets ships shortcut across Central America!'],
 [4,5,'🏔️','Which is the tallest mountain peak above sea level?','Mount Everest','Mount Kilimanjaro,Mount Rainier,Denali','Mount Everest in the Himalayas rises 8,849 meters above sea level.'],
 [4,5,'🏛️','What is the capital of California?','Sacramento','Los Angeles,San Francisco,San Diego','Sacramento is California’s state capital!'],
 [4,5,'⭐','What is the capital of Texas?','Austin','Houston,Dallas,San Antonio','Austin is the state capital of Texas.'],
 [4,5,'🗽','What is the capital of New York state?','Albany','New York City,Buffalo,Rochester','Albany — not New York City — is New York’s state capital!'],
 [4,5,'🍊','What is the capital of Florida?','Tallahassee','Miami,Orlando,Tampa','Tallahassee sits in northern Florida and is the state capital.'],
 [4,5,'🌽','What is the capital of Illinois?','Springfield','Chicago,Peoria,Rockford','Springfield is Illinois’s state capital, where Abraham Lincoln once lived.'],
 [4,5,'🌊','Which ocean surrounds Antarctica?','Southern Ocean','Arctic Ocean,Indian Ocean,Atlantic Ocean','The Southern Ocean circles icy Antarctica.'],
 [4,5,'🌊','Which river is famously known as one of the longest in the world, flowing through Egypt?','Nile River','Amazon River,Yangtze River,Danube River','The Nile flows north through northeastern Africa into the Mediterranean Sea.']
];

/* --- Grade-tagged Nature & Space: Planets, Plants, Animals & Birds --- */
// [minG, maxG, emoji, question, answer, wrongCommaList, lesson]
const NAT_BANK=[
 // Kindergarten – Grade 1 (basic planets, plants, animals, birds)
 [0,1,'🌍','Which planet do we live on?','Earth','Mars,Saturn,Jupiter','Earth is our home planet — the only one known to have life!'],
 [0,1,'☀️','What gives Earth light and warmth during the day?','The Sun','The Moon,Clouds,Stars','The Sun is a star right at the center of our solar system.'],
 [0,1,'🪐','Which planet is famous for its big bright rings?','Saturn','Earth,Mars,Mercury','Saturn’s rings are made of ice and rock circling the planet!'],
 [0,1,'🌱','Which part of a plant drinks up water from the soil?','Roots','Flower,Leaf,Fruit','Roots hold the plant in the ground and soak up water.'],
 [0,1,'🌼','Which colorful part of a plant makes seeds?','Flower','Root,Stem,Bark','Flowers grow seeds so new plants can sprout!'],
 [0,1,'🌳','What grows from an acorn?','Oak tree','Apple tree,Pine tree,Sunflower','Acorns are the seeds of mighty oak trees.'],
 [0,1,'🦒','Which land animal has the longest neck?','Giraffe','Elephant,Lion,Horse','A giraffe’s long neck helps it reach high leaves in trees!'],
 [0,1,'🐘','Which is the BIGGEST animal that walks on land?','Elephant','Giraffe,Hippo,Bear','African elephants are the largest land animals on Earth.'],
 [0,1,'🐋','Which is the BIGGEST animal in the whole world?','Blue whale','Elephant,Shark,Giraffe','The blue whale swims in the ocean and is even bigger than dinosaurs were!'],
 [0,1,'🐧','Which black-and-white bird swims well but cannot fly?','Penguin','Eagle,Robin,Parrot','Penguins use their wings like flippers to glide through icy water.'],
 [0,1,'🦉','Which bird is famous for being awake at night?','Owl','Duck,Flamingo,Chicken','Owls have big eyes and quiet wings for hunting at night!'],
 [0,1,'🦆','Which bird has webbed feet for swimming on ponds?','Duck','Eagle,Owl,Ostrich','Webbed feet act like paddles to help ducks swim.'],
 [0,1,'🦩','Which tall bird is famous for its bright pink feathers?','Flamingo','Crow,Penguin,Hawk','Flamingos get their pink color from the tiny shrimp and algae they eat!'],
 [0,1,'🪶','What covers every bird’s body?','Feathers','Fur,Scales,Shells','Only birds have feathers — they help keep birds warm and help most birds fly.'],
 // Grade 1 – Grade 2 (planets, plants, animals, birds)
 [1,2,'🪐','How many planets travel around our Sun?','8','6,10,5','Our solar system has 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.'],
 [1,2,'🔴','Which planet is nicknamed the Red Planet?','Mars','Venus,Jupiter,Neptune','Rusty iron dust on Mars’s surface gives it a reddish color!'],
 [1,2,'🪐','Which is the BIGGEST planet in our solar system?','Jupiter','Saturn,Earth,Mars','Jupiter is so huge that over 1,300 Earths could fit inside it!'],
 [1,2,'🌵','Which plant stores water in its thick stem to live in the desert?','Cactus','Fern,Oak tree,Water lily','A cactus has spines instead of flat leaves to save water.'],
 [1,2,'🐝','Why do bees visit bright flowers?','To drink nectar and spread pollen','To make rain,To hide from snow,To eat roots','When bees collect nectar, they help flowers make seeds!'],
 [1,2,'🍁','What do we call trees that keep their green leaves all winter?','Evergreens','Cacti,Vines,Mosses','Pine and fir trees stay green all year long.'],
 [1,2,'🐆','Which is the FASTEST land animal on Earth?','Cheetah','Lion,Horse,Kangaroo','A cheetah can sprint up to 60–70 mph in short bursts!'],
 [1,2,'🦘','Which animal carries its baby in a pouch?','Kangaroo','Bear,Wolf,Giraffe','Kangaroos and koalas are marsupials that carry joeys in a pouch.'],
 [1,2,'🦎','What helps a chameleon blend in with leaves?','Camouflage','Hibernation,Migration,Gills','Camouflage helps animals hide from predators and sneak up on food.'],
 [1,2,'🦅','Which bird is the national symbol of the United States?','Bald eagle','Penguin,Flamingo,Robin','The bald eagle has a white head and tail and represents freedom in the US.'],
 [1,2,'🐦','Which tiny bird can hover in place and fly backwards?','Hummingbird','Eagle,Crow,Goose','A hummingbird flaps its wings super fast to sip nectar while hovering!'],
 [1,2,'🦤','Which is the BIGGEST living bird on Earth?','Ostrich','Eagle,Penguin,Turkey','Ostriches are too heavy to fly, but they can run faster than a horse!'],
 [1,2,'🦚','Which bird is famous for fanning out colorful eye-spotted tail feathers?','Peacock','Duck,Owl,Sparrow','Male peacocks spread their dazzling tail feathers to show off!'],
 // Grade 2 – Grade 3 (planet order, plant food, animal classes, bird migration)
 [2,3,'☀️','Which planet is closest to the Sun?','Mercury','Venus,Mars,Earth','Mercury zooms around the Sun in just 88 Earth days!'],
 [2,3,'💙','Which planet is the farthest major planet from the Sun?','Neptune','Uranus,Saturn,Mars','Neptune is a cold, windy blue ice giant at the edge of our solar system.'],
 [2,3,'🔥','Which is the HOTTEST planet in our solar system?','Venus','Mercury,Mars,Jupiter','Venus’s thick clouds trap heat like a blanket, making it hotter than Mercury!'],
 [2,3,'🌿','What process do green leaves use to make food from sunlight?','Photosynthesis','Migration,Pollination,Hibernation','Plants combine sunlight, water, and carbon dioxide to make sugar.'],
 [2,3,'🪰','Which unusual plant traps and digests insects with snapping leaves?','Venus flytrap','Sunflower,Oak tree,Dandelion','Venus flytraps grow in poor soil and catch bugs for extra nutrients!'],
 [2,3,'🍂','What do we call trees that drop their leaves every autumn?','Deciduous','Evergreen,Desert,Aquatic','Maples and oaks drop their leaves to save water in winter.'],
 [2,3,'🐸','Animals that live in water as babies and on land as adults are...','Amphibians','Reptiles,Mammals,Birds','Frogs and salamanders are amphibians!'],
 [2,3,'🐍','Animals with dry scaly skin that are cold-blooded are...','Reptiles','Mammals,Amphibians,Insects','Snakes, turtles, lizards, and crocodiles are reptiles.'],
 [2,3,'🐻','What do we call a bear’s long deep sleep during winter?','Hibernation','Camouflage,Migration,Metamorphosis','Animals slow their heartbeat and sleep to save energy when food is scarce.'],
 [2,3,'✈️','Why do many birds fly south every autumn?','To find warmer weather and food','To learn to swim,To lose feathers,To sleep on ice','Flying to a warmer home each season is called migration.'],
 [2,3,'🪵','Which bird taps tree trunks with its strong beak to find bugs?','Woodpecker','Flamingo,Penguin,Pelican','Woodpeckers have cushioned skulls to protect their brains while pecking!'],
 [2,3,'🦆','Which bird has a giant throat pouch for scooping up fish?','Pelican','Robin,Owl,Hummingbird','A pelican can hold gallons of water and fish in its stretchy pouch!'],
 [2,3,'🌊','Which animal group feeds milk to its babies and has warm blood?','Mammals','Reptiles,Fish,Amphibians','Dogs, whales, bats, and humans are all mammals!'],
 // Grade 3 – Grade 4 (rocky vs gas giants, rainforests, animal adaptations, fastest birds)
 [3,4,'🪨','Which four planets are small and rocky?','Mercury · Venus · Earth · Mars','Jupiter · Saturn · Uranus · Neptune,Earth · Mars · Jupiter · Saturn,Venus · Saturn · Neptune · Mars','The four inner planets are rocky; the four outer ones are gas and ice giants.'],
 [3,4,'🌀','What is the giant storm on Jupiter that has raged for centuries?','Great Red Spot','Ring of Fire,Solar Flare,Dark Vortex','The Great Red Spot is bigger than the entire planet Earth!'],
 [3,4,'🪨','Where is the main asteroid belt in our solar system?','Between Mars and Jupiter','Between Earth and Moon,Inside Saturn’s rings,Past Pluto','Millions of rocky asteroids orbit between the inner and outer planets.'],
 [3,4,'🌲','Which trees are the tallest living things on Earth?','Coast redwoods','Oak trees,Cacti,Palm trees','California coast redwoods can grow taller than the Statue of Liberty!'],
 [3,4,'💧','What tiny leaf openings let plants breathe in carbon dioxide?','Stomata','Roots,Petals,Bark','Stomata open and close to let gases in and water vapor out.'],
 [3,4,'🦇','How do bats and dolphins “see” objects in the dark using sound?','Echolocation','Photosynthesis,Hibernation,Migration','They send out sound clicks and listen for the echoes bouncing back!'],
 [3,4,'🦈','Which fish has a skeleton made of flexible cartilage instead of bone?','Shark','Salmon,Trout,Goldfish','Sharks and rays are lighter and bendier thanks to cartilage skeletons.'],
 [3,4,'🐙','How many hearts does an octopus have?','3','1,2,5','Two hearts pump blood to the gills, and one pumps it to the rest of the body!'],
 [3,4,'⚡','Which is the FASTEST bird in the world when diving?','Peregrine falcon','Ostrich,Eagle,Hummingbird','A diving peregrine falcon can top 200 mph!'],
 [3,4,'🧭','Which bird makes the longest migration on Earth — pole to pole?','Arctic tern','Bald eagle,Penguin,Peacock','Arctic terns fly from the Arctic to Antarctica and back every single year!'],
 [3,4,'🦉','What special feature lets owls fly almost silently at night?','Soft fringed feather edges','Webbed feet,Hollow rocks,Heavy tails','Comb-like feather edges break up air swirls so prey cannot hear them coming.'],
 [3,4,'🦋','The change from caterpillar to chrysalis to butterfly is called...','Metamorphosis','Pollination,Camouflage,Erosion','Metamorphosis means a big change in body form as an animal grows.'],
 // Grade 4 – Grade 5 (deeper astronomy, plant transport, ecosystems, rare birds)
 [4,5,'🪐','Which planet spins sideways almost flat on its orbit?','Uranus','Mars,Venus,Neptune','Uranus has an axial tilt of about 98°, likely from an ancient giant impact!'],
 [4,5,'🌌','What is the name of the spiral galaxy that holds our solar system?','Milky Way','Andromeda,Orion,Polaris','Our Sun is one of hundreds of billions of stars in the Milky Way!'],
 [4,5,'🧊','What is the icy region past Neptune where Pluto orbits?','Kuiper Belt','Asteroid Belt,Ozone Layer,Milky Way','The Kuiper Belt holds Pluto and many icy dwarf planets and comets.'],
 [4,5,'🌙','Which is the largest moon of Saturn, famous for its thick atmosphere?','Titan','Europa,Luna,Phobos','Titan even has lakes and rain made of liquid methane!'],
 [4,5,'🔄','What happens during a solar eclipse?','The Moon passes between Earth and the Sun','Earth blocks the Moon,The Sun passes behind Mars,Clouds hide the stars','The Moon casts a shadow across part of Earth during a solar eclipse.'],
 [4,5,'🌿','Which plant tissue carries water UP from the roots to the leaves?','Xylem','Phloem,Bark,Pollen','Remember: xylem moves water up; phloem carries food sugars down!'],
 [4,5,'🌱','Plants that make seeds inside flowers or fruits are called...','Angiosperms','Gymnosperms,Ferns,Mosses','Apple trees and roses are angiosperms; pine trees with cones are gymnosperms.'],
 [4,5,'🍄','Why are fungi like mushrooms important to forest ecosystems?','They decompose dead matter into nutrients','They make food using sunlight,They hunt insects,They cause wind','Decomposers recycle nutrients back into the soil for new plants to grow.'],
 [4,5,'🐺','A species that keeps a whole ecosystem in balance (like sea otters) is a...','Keystone species','Invasive species,Producer,Nocturnal animal','Removing a keystone species can dramatically change an entire habitat!'],
 [4,5,'🤝','When a clownfish lives safely in an anemone and cleans it, that is...','Mutualism','Parasitism,Competition,Extinction','In mutualism, both living things help each other survive.'],
 [4,5,'🌊','Which seabird has the longest wingspan of any living bird?','Wandering albatross','Bald eagle,Pelican,Flamingo','Its wings can span up to 11 feet, letting it glide for hours over the ocean!'],
 [4,5,'🥝','Which flightless bird with nostrils at the tip of its beak lives only in New Zealand?','Kiwi','Penguin,Emu,Ostrich','The shy nocturnal kiwi is New Zealand’s famous national symbol!'],
 [4,5,'🏔️','Which bird flies high over the snowy Himalayas during migration?','Bar-headed goose','Flamingo,Penguin,Toucan','Bar-headed geese have special blood that grabs oxygen in thin mountain air!'],
 [4,5,'🌿','Which tiny green plants like moss do not have true roots or xylem?','Nonvascular plants','Conifers,Angiosperms,Trees','Nonvascular plants soak up water directly like little sponges!']
];

function geoQ(g){
 g=Math.max(0,Math.min(5,g==null?2:g));
 // Grade K–1: strictly world map basics + K–1 bank (never individual US states!)
 const roll=Math.random();
 if(g>=2&&roll<0.28){const mq=usMapQ(g);if(mq)return mq}
 if(roll<(g>=2?0.48:0.35)){const wq=worldMapQ(g);if(wq)return wq}
 const pool=GEO_BANK.filter(x=>g>=x[0]&&g<=x[1]);
 const x=pool[R(0,pool.length-1)];
 return{q:x[3],vis:`<span class="big">${x[2]}</span>`,ans:x[4],opts:shuf([x[4],...x[5].split(',')]),lesson:`🗺️ ${x[6]}`}}

function natQ(g){
 g=Math.max(0,Math.min(5,g==null?2:g));
 const pool=NAT_BANK.filter(x=>g>=x[0]&&g<=x[1]);
 const x=pool[R(0,pool.length-1)];
 return{q:x[3],vis:`<span class="big">${x[2]}</span>`,ans:x[4],opts:shuf([x[4],...x[5].split(',')]),lesson:`🌍 ${x[6]}`}}


/* =====================================================================
   STEM & Math Contest Question Engines (strictly grade-filtered!)
   1. Science Olympiad (scioly) - K to 5
   2. MOEMS Division E Style (moems) - Grades 3, 4, 5
   3. Noetic Learning Math Contest Style (nlmc) - Grades 2, 3, 4, 5
   4. Invention Convention (invent) - K to 5
   5. ExploraVision (explora) - K to 5
   ===================================================================== */

// Helper for 4 unique clean numeric options (no negatives, no NaN, always includes ans)
function mcNumOpts(ans, extras){
 const s=new Set([String(ans)]);
 if(Array.isArray(extras)){for(const v of extras){if(s.size>=4)break;const n=String(v);if(n!==String(ans)&&n!=='NaN'&&n!=='undefined'&&!(Number(n)<0))s.add(n)}}
 const base=Number(ans);let step=1;
 while(s.size<4&&step<100){
  if(!isNaN(base)){const cand=base+(step%2?step:-step)*(base>50?5:base>20?2:1);if(cand>=0&&String(cand)!==String(ans))s.add(String(cand))}
  else break;
  step++;
 }
 return shuf([...s]).slice(0,4);
}
function mcTextOpts(ans, wrongStr){
 const ws=wrongStr.split(',').map(x=>x.trim()).filter(x=>x&&x!==ans);
 return shuf([ans,...ws.slice(0,3)]);
}

/* ---------- 1. Science Olympiad (K-5, event-style) ---------- */
// [minG, maxG, emoji, question, answer, wrongCommaList, lesson]
const SCIOLY_BANK=[
 // K–1 (Simple Machines, Sink/Float, Magnets, Sturdy Shapes, Weather, Observing)
 [0,1,'🧲','In a magnet test, which object sticks to a magnet?','Steel paper clip','Wooden block,Plastic spoon,Rubber eraser','Magnets attract iron and steel — not wood, plastic, or rubber!'],
 [0,1,'🛶','In a sink-or-float event, which object usually floats on water?','Cork stopper','Iron nail,Glass marble,Heavy rock','Objects less dense than water float, while dense metal and rock sink.'],
 [0,1,'🔺','When building a strong paper tower, which shape is the sturdiest?','Triangle','Flat line,Loose circle,Open square','Triangles do not wobble easily, so engineers love them in towers and bridges!'],
 [0,1,'🛞','Which simple machine helps you roll a heavy toy wagon easily?','Wheel and axle','Magnet,Mirror,Thermometer','Wheels and axles turn rubbing into rolling so heavy loads move smoothly!'],
 [0,1,'🛝','A playground slide or ramp is which simple machine?','Inclined plane','Pulley,Compass,Battery','An inclined plane (ramp) makes it easier to lift or slide heavy things.'],
 [0,1,'⚖️','A seesaw on the playground works just like a...','Lever','Wheel,Ramp,Magnet','A lever lifts a load by pushing down on the opposite side of a fulcrum!'],
 [0,1,'🌡️','Which Science Olympiad weather tool measures how hot or cold the air is?','Thermometer','Ruler,Scale,Stopwatch','A thermometer measures temperature in degrees.'],
 [0,1,'📏','Which tool measures how long a toy car track is?','Ruler','Thermometer,Magnet,Dropping pipette','Rulers and meter sticks measure length and distance!'],
 [0,1,'👀','What is the FIRST thing a young scientist does when testing a mystery object?','Observe carefully with senses','Guess without looking,Throw it away,Paint it','Scientists look closely, measure, and record properties before guessing!'],
 [0,1,'🧊','If you leave an ice cube on a warm desk, what happens?','It melts into liquid water','It turns into a rock,It glows in the dark,It grows taller','Heat energy turns solid ice into liquid water — that is melting.'],
 // Grade 2–3 (Aerodynamics, Bridges, Circuits, Fossils, Mystery Powders, Crime Busters, Astronomy)
 [2,3,'✈️','Which force pushes a paper airplane UP into the air?','Lift','Gravity,Drag,Friction','Curved wings and moving air create lift to fight gravity!'],
 [2,3,'🪂','Which force slows down a falling paper helicopter or parachute?','Drag (air resistance)','Gravity,Magnetism,Thrust','Wide blades catch air and create drag so the fall is slow and gentle.'],
 [2,3,'🌉','Why do real bridges use triangular criss-cross bars called trusses?','To spread out heavy loads without bending','To make the bridge heavier,To block sunlight,To collect rain','Trusses lock forces into sturdy triangles so bridges hold much more weight!'],
 [2,3,'💡','In a circuit event, what happens if there is a gap (open switch) in the wire loop?','The bulb turns OFF','The bulb gets brighter,The battery freezes,The wire melts','Electricity can only flow around a complete closed loop!'],
 [2,3,'🔌','Which material will complete a circuit so the lightbulb turns ON?','Aluminum foil','Dry yarn,Plastic straw,Rubber band','Metals like copper and aluminum are conductors; plastic and rubber are insulators.'],
 [2,3,'🧪','In Mystery Powders, which liquid makes baking soda fizz and bubble?','Vinegar','Plain water,Vegetable oil,Sugar water','Baking soda (a base) reacts with vinegar (an acid) to release CO₂ bubbles!'],
 [2,3,'🔍','In Crime Busters, what are the 3 main fingerprint patterns?','Loops · whorls · arches','Circles · squares · stars,Stripes · dots · waves,Lines · boxes · triangles','Every person has unique loops, whorls, or arches on their fingertips!'],
 [2,3,'🦴','In a Fossil event, which layer of undisturbed rock holds the OLDEST fossils?','The bottom layer','The top layer,The middle layer,They are all the same age','Newer layers pile on top of older ones, so deeper means older!'],
 [2,3,'🪐','In Solar System events, which planet has the shortest year (orbits fastest)?','Mercury','Neptune,Saturn,Jupiter','Mercury is closest to the Sun and finishes an orbit in just 88 days!'],
 [2,3,'🧭','In Road Scholar/Map events, which direction is directly between North and East?','Northeast','Southwest,Northwest,Southeast','Compass directions combine halfway points like Northeast (NE).'],
 [2,3,'⚖️','In a Mass event, which metric unit measures the mass of a pencil or paper clip?','Grams (g)','Liters (L),Meters (m),Seconds (s)','Grams measure mass, meters measure length, and liters measure volume!'],
 [2,3,'🌱','In a Leaf/Botany event, what do the rings inside a cut tree trunk tell you?','About how old the tree is','How many birds lived in it,How loud the wind blew,What color the roots are','Each ring usually shows one year of tree growth!'],
 // Grade 4–5 (Buoyancy/Barge, Gliders, Rockets, Series/Parallel, Chromatography, Metric, Dynamic Planet, Meteorology, Disease Detectives)
 [4,5,'⛵','In Barge Building, why does a wide flat foil boat hold more pennies than a crumpled ball of the same foil?','It displaces more water, creating greater buoyant force','It weighs less than air,Water pulls it upward with magnets,Flat foil is stronger than steel','Buoyancy equals the weight of displaced water — a hollow hull pushes away much more water!'],
 [4,5,'🚀','In Bottle Rockets, water blasting DOWN pushes the rocket UP because of...','Newton’s Third Law (action–reaction)','Static electricity,Gravity alone,Thermal conduction','Every action has an equal and opposite reaction!'],
 [4,5,'🛩️','If a balsa glider keeps pitching its nose UP and stalling, where should you add a tiny bit of clay?','At the nose','At the tail,On one wingtip only,On top of the stabilizer','Moving the center of gravity slightly forward helps stabilize pitch!'],
 [4,5,'💡','In a Circuit Lab, if one bulb burns out in a PARALLEL circuit, what happens to the other bulb?','It stays ON','It turns OFF too,Both bulbs explode,The battery reverses','Parallel circuits give each bulb its own separate path to the battery!'],
 [4,5,'🎨','In Crime Busters chromatography, why do ink colors separate up wet filter paper?','Different dyes dissolve and travel at different speeds','The paper is magnetic,Only black ink floats,Gravity pulls colors downward','Water carries smaller, more soluble ink molecules farther up the paper strip!'],
 [4,5,'📏','In Metric Mastery, how many milliliters (mL) equal 2.5 liters (L)?','2500 mL','25 mL,250 mL,25000 mL','1 liter = 1,000 milliliters, so 2.5 × 1,000 = 2,500 mL!'],
 [4,5,'🌍','In Dynamic Planet, what happens at a transform plate boundary like the San Andreas Fault?','Two plates slide past each other','Two plates melt completely,An ocean evaporates,A planet stops spinning','Sliding plates build stress that releases suddenly as earthquakes!'],
 [4,5,'🌬️','In Meteorology, which instrument measures air pressure?','Barometer','Anemometer,Thermometer,Hygrometer','Falling barometer pressure often warns that stormy weather is approaching!'],
 [4,5,'💨','Which Meteorology tool measures wind speed?','Anemometer','Barometer,Rain gauge,Seismograph','Spinning cups on an anemometer measure how fast the wind blows!'],
 [4,5,'🦠','In Disease Detectives, what is the group that does NOT get the test treatment (used for comparison)?','Control group','Variable group,Hypothesis group,Data table','A control group lets scientists prove the test treatment caused the difference!'],
 [4,5,'🔬','In an experiment testing fertilizer height, what is the DEPENDENT variable?','Plant height measured','Brand of fertilizer chosen,Amount of sunlight kept equal,Color of the flower pot','The dependent variable is what you measure as the result!'],
 [4,5,'⚡','In Density events, a block has mass 60 g and volume 20 cm³. What is its density?','3 g/cm³','40 g/cm³,80 g/cm³,1200 g/cm³','Density = mass ÷ volume = 60 ÷ 20 = 3 g/cm³ (so it sinks in water, 1 g/cm³)!']
];
function sciolyQ(g){
 g=Math.max(0,Math.min(5,g==null?2:g));
 const pool=SCIOLY_BANK.filter(x=>g>=x[0]&&g<=x[1]);
 const x=pool[R(0,pool.length-1)];
 return{q:x[3],vis:`<span class="big">${x[2]}</span>`,ans:x[4],opts:mcTextOpts(x[4],x[5]),lesson:`🏅 Science Olympiad: ${x[6]}`}}

/* ---------- 2. MOEMS Division E Style (Grades 3, 4, 5 ONLY) ---------- */
function moemsQ(g){
 g=Math.max(3,Math.min(5,g==null?3:g));
 const gens=[];
 if(g===3){
  // Gauss pairing sum
  gens.push(()=>{const n=[10,12,14,16,20][R(0,4)],ans=n*(n+1)/2;
   return{q:`Compute the sum: 1 + 2 + 3 + … + ${n}.`,ans,lesson:`Pair the ends: (1 + ${n}) = ${n+1}. There are ${n/2} pairs, so ${n/2} × ${n+1} = <b>${ans}</b>.`}});
  // Working backwards
  gens.push(()=>{const x=R(4,15),add=R(3,9),res=x*2+add;
   return{q:`Maya thinks of a number. She doubles it, then adds ${add}, and gets ${res}. What was her starting number?`,ans:x,lesson:`Work backwards! Undo +${add}: ${res} − ${add} = ${res-add}. Undo ×2: ${res-add} ÷ 2 = <b>${x}</b>.`}});
  // Perimeter of joined identical squares
  gens.push(()=>{const k=R(3,6),s=R(2,5),ans=(2*k+2)*s;
   return{q:`${k} identical squares, each with side ${s} cm, are placed side-by-side in a single row to make a rectangle. What is the perimeter of the rectangle?`,ans,dis:[k*4*s,(k+1)*s,(2*k+1)*s],lesson:`The rectangle is ${k*s} cm long and ${s} cm wide. Perimeter = 2 × (${k*s} + ${s}) = <b>${ans} cm</b>.`}});
  // Day of week mod 7
  gens.push(()=>{const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],st=R(0,6),jump=R(15,30),ans=days[(st+jump)%7];
   return{q:`Today is ${days[st]}. What day of the week will it be ${jump} days from today?`,ans,opts:shuf([ans,...shuf(days.filter(d=>d!==ans)).slice(0,3)]),lesson:`Days repeat every 7 days! ${jump} ÷ 7 leaves remainder ${jump%7}. Count ${jump%7} days past ${days[st]} → <b>${ans}</b>.`}});
  // Small pairings
  gens.push(()=>{const n=R(4,6),ans=n*(n-1)/2;
   return{q:`${n} friends each play one chess game against every other friend. How many games are played in total?`,ans,dis:[n*n,n*(n-1),n+1],lesson:`Each of the ${n} friends plays ${n-1} games, but that counts every game twice: (${n} × ${n-1}) ÷ 2 = <b>${ans}</b>.`}});
 } else if(g===4){
  // Age-difference stays constant
  gens.push(()=>{const kid=R(6,11),diff=R(22,30),dad=kid+diff,later=R(4,9),sum=dad+kid+2*later;
   return{q:`Today, Leo is ${diff} years younger than his dad. In ${later} years, their ages will add up to ${sum}. How old is Leo today?`,ans:kid,lesson:`Subtract ${2*later} years to get today’s sum: ${sum-2*later}. Since dad is ${diff} older, Leo = (${sum-2*later} − ${diff}) ÷ 2 = <b>${kid}</b>.`}});
  // Venn diagram overlap
  gens.push(()=>{const tot=R(24,36),a=R(15,24),b=R(12,22),none=R(0,4),both=a+b-(tot-none);
   if(both<=0)return null;
   return{q:`In a class of ${tot} students, ${a} play soccer, ${b} play piano, and ${none} play neither. How many students play BOTH?`,ans:both,dis:[both+2,both+4,Math.max(1,both-2)],lesson:`Students playing at least one = ${tot} − ${none} = ${tot-none}. Overlap = ${a} + ${b} − ${tot-none} = <b>${both}</b>.`}});
  // Bikes and tricycles
  gens.push(()=>{const tr=R(4,10),bk=R(5,12),heads=tr+bk,wheels=tr*3+bk*2;
   return{q:`A bike shop has ${heads} bicycles and tricycles in all, with a total of ${wheels} wheels. How many tricycles are there?`,ans:tr,dis:[bk,tr+2,Math.max(1,tr-2)],lesson:`If all ${heads} were bikes, there’d be ${heads*2} wheels. Extra wheels = ${wheels-heads*2}, so there are <b>${tr}</b> tricycles!`}});
  // Divisibility by 9 digit puzzle
  gens.push(()=>{const a=R(1,8),b=R(1,8),c=R(1,8),rem=(a+b+c)%9,ans=rem===0?9:9-rem;
   return{q:`What non-zero digit D makes the 4-digit number ${a}${b}${c}D divisible by 9?`,ans,dis:[ans===9?4:ans+1,Math.max(1,ans-1),ans===5?7:5],lesson:`A number is divisible by 9 when its digits add to a multiple of 9. ${a}+${b}+${c}=${a+b+c}, so D = <b>${ans}</b>.`}});
  // Tiled rectangle area
  gens.push(()=>{const w=R(4,8),h=R(4,8),sq=R(2,3),ans=w*h*sq*sq;
   return{q:`A rectangle is covered with ${w} rows and ${h} columns of square tiles. Each tile has a perimeter of ${4*sq} cm. What is the area of the rectangle in cm²?`,ans,dis:[w*h*sq,2*(w+h)*sq,w*h*4*sq],lesson:`Each tile side is ${4*sq} ÷ 4 = ${sq} cm, so tile area is ${sq*sq} cm². Total area = ${w*h} × ${sq*sq} = <b>${ans} cm²</b>.`}});
 } else {
  // Handshakes larger n
  gens.push(()=>{const n=R(8,14),ans=n*(n-1)/2;
   return{q:`At a math meet, ${n} students shake hands with every other student once. How many handshakes happen?`,ans,dis:[n*(n-1),n*n,n*(n-2)],lesson:`Handshake formula: n(n−1) ÷ 2 = (${n} × ${n-1}) ÷ 2 = <b>${ans}</b>.`}});
  // Remainder / modular arithmetic
  gens.push(()=>{const pairs=[[4,5,21],[3,5,16],[4,6,13],[5,6,31],[3,7,22]],p=pairs[R(0,pairs.length-1)],ans=p[2];
   return{q:`What is the smallest whole number greater than 1 that leaves a remainder of 1 when divided by BOTH ${p[0]} and ${p[1]}?`,ans,dis:[p[0]*p[1],p[0]+p[1]+1,ans+p[0]],lesson:`Find the LCM of ${p[0]} and ${p[1]} (${ans-1}), then add 1 → <b>${ans}</b>.`}});
  // Painted cube corners/edges/faces
  gens.push(()=>{const n=R(3,5),ans=6*(n-2)*(n-2);
   return{q:`A ${n}×${n}×${n} cube is painted blue on the outside and cut into ${n*n*n} unit cubes. How many unit cubes have EXACTLY ONE face painted?`,ans,dis:[8,12*(n-2),(n-2)*(n-2)*(n-2)],lesson:`Only middle cubes on each of the 6 faces have 1 painted side: 6 × (${n}−2)² = 6 × ${(n-2)*(n-2)} = <b>${ans}</b>.`}});
  // Fraction of remainder
  gens.push(()=>{const rem=R(3,9)*4,leftAfter1=rem*2,start=leftAfter1*3/2;
   return{q:`Sam spent 1/3 of his coins on a game, then spent 1/2 of the REMAINING coins on a toy. He has ${rem} coins left. How many coins did he start with?`,ans:start,dis:[rem*3,rem*2,start+rem],lesson:`Work backwards! Before the toy he had 2 × ${rem} = ${leftAfter1} (which is 2/3 of the start). Start = ${leftAfter1} × 3 ÷ 2 = <b>${start}</b>.`}});
  // Last digit of powers of 2 or 3
  gens.push(()=>{const b=[2,3,7][R(0,2)],exp=R(15,43),cyc={2:[2,4,8,6],3:[3,9,7,1],7:[7,9,3,1]}[b],ans=cyc[(exp-1)%4];
   return{q:`What is the ones (last) digit of ${b}^${exp}?`,ans,dis:cyc.filter(v=>v!==ans),lesson:`Ones digits of powers of ${b} cycle every 4: ${cyc.join(', ')}. ${exp} mod 4 = ${exp%4||4} → <b>${ans}</b>.`}});
 }
 for(let tries=0;tries<10;tries++){
  const res=gens[R(0,gens.length-1)]();
  if(!res)continue;
  return{q:res.q,vis:'<span class="big">🏆</span>',ans:String(res.ans),opts:res.opts||mcNumOpts(res.ans,res.dis),lesson:`🏆 MOEMS Strategy (Grade ${g}): ${res.lesson}`,tag:`MOEMS · Grade ${g}`};
 }
 return{q:'Compute 1 + 2 + 3 + … + 20.',vis:'<span class="big">🏆</span>',ans:'210',opts:mcNumOpts(210,[200,190,220]),lesson:`🏆 MOEMS Strategy (Grade ${g}): Pair ends: 10 × 21 = <b>210</b>.`};
}

/* ---------- 3. Noetic Learning Math Contest Style (Grades 2, 3, 4, 5 ONLY) ---------- */
function nlmcQ(g){
 g=Math.max(2,Math.min(5,g==null?2:g));
 const gens=[];
 if(g===2){
  // Skip-counting pattern
  gens.push(()=>{const st=R(3,9),step=[3,4,5,6][R(0,3)],seq=[0,1,2,3].map(i=>st+i*step),ans=st+4*step;
   return{q:`What number comes next in the pattern? ${seq.join(', ')}, ___`,ans,lesson:`Each jump adds ${step}. ${seq[3]} + ${step} = <b>${ans}</b>.`}});
  // Coins value
  gens.push(()=>{const q=R(1,3),d=R(1,4),n=R(1,3),ans=q*25+d*10+n*5;
   return{q:`Noah has ${q} quarter${q>1?'s':''}, ${d} dime${d>1?'s':''}, and ${n} nickel${n>1?'s':''}. How many cents does he have in all?`,ans,dis:[ans+5,ans-5,ans+10],lesson:`${q}×25 + ${d}×10 + ${n}×5 = ${q*25} + ${d*10} + ${n*5} = <b>${ans}¢</b>.`}});
  // 2-step sharing
  gens.push(()=>{const a=R(12,24),give=R(3,8),get=R(4,9),ans=a-give+get;
   return{q:`Zoe had ${a} stickers. She gave ${give} to her brother and then earned ${get} more. How many stickers does she have now?`,ans,lesson:`${a} − ${give} = ${a-give}. Then ${a-give} + ${get} = <b>${ans}</b>.`}});
  // Balance scale
  gens.push(()=>{const w=R(2,8),k=R(2,4),tot=k*w;
   return{q:`${k} identical apples balance exactly ${tot} ounces on a scale. How many ounces does 1 apple weigh?`,ans:w,lesson:`Divide equally: ${tot} ÷ ${k} = <b>${w}</b> ounces.`}});
  // Equal groups with leftovers
  gens.push(()=>{const bags=R(3,5),per=R(3,6),left=R(1,3),ans=bags*per+left;
   return{q:`Ben puts ${per} marbles in each of ${bags} bags and has ${left} marbles left over. How many marbles does Ben have altogether?`,ans,lesson:`${bags} × ${per} = ${bags*per}, plus ${left} left over = <b>${ans}</b>.`}});
 } else if(g===3){
  // Fencepost / intervals
  gens.push(()=>{const trees=R(5,10),gap=R(3,8),ans=(trees-1)*gap;
   return{q:`${trees} trees are planted in a straight row. Every tree is ${gap} meters from the next tree. How far is it from the FIRST tree to the LAST tree?`,ans,dis:[trees*gap,(trees+1)*gap,(trees-2)*gap],lesson:`Fencepost rule: ${trees} trees have ${trees-1} gaps! ${trees-1} × ${gap} = <b>${ans} meters</b>.`}});
  // Magic sum row
  gens.push(()=>{const sum=R(18,30),a=R(4,9),b=R(4,9),ans=sum-a-b;
   return{q:`Three numbers in a magic-square row add up to ${sum}. Two of them are ${a} and ${b}. What is the missing number?`,ans,lesson:`${a} + ${b} = ${a+b}. Subtract from ${sum}: ${sum} − ${a+b} = <b>${ans}</b>.`}});
  // Store change
  gens.push(()=>{const items=R(2,4),cost=R(3,7),paid=Math.ceil((items*cost+2)/5)*5,ans=paid-items*cost;
   return{q:`Ava buys ${items} notebooks for $${cost} each and pays with $${paid}. How much change should she get back?`,ans,lesson:`Total cost = ${items} × $${cost} = $${items*cost}. Change = $${paid} − $${items*cost} = <b>$${ans}</b>.`}});
  // Doubling backwards
  gens.push(()=>{const s=R(3,9),end=s*4;
   return{q:`A number is doubled, and then doubled again, giving ${end}. What was the starting number?`,ans:s,dis:[s*2,Math.max(1,s-1),s+2],lesson:`Halve twice! ${end} ÷ 2 = ${end/2}, then ${end/2} ÷ 2 = <b>${s}</b>.`}});
  // Elapsed time
  gens.push(()=>{const h=R(1,6),m=[0,15,30,45][R(0,3)],dur=R(4,9)*10,tot=h*60+m+dur,eh=Math.floor(tot/60),em=tot%60,ans=`${eh}:${String(em).padStart(2,'0')}`;
   const dis=[10,-10,20].map(x=>{const t2=tot+x;return`${Math.floor(t2/60)}:${String(((t2%60)+60)%60).padStart(2,'0')}`});
   return{q:`Soccer practice starts at ${h}:${String(m).padStart(2,'0')} PM and lasts ${dur} minutes. What time does practice end?`,ans,opts:shuf([ans,...dis]),lesson:`Add ${dur} minutes to ${h}:${String(m).padStart(2,'0')} → <b>${ans} PM</b>.`}});
 } else if(g===4){
  // Target average (mean)
  gens.push(()=>{const s1=R(76,94),s2=R(76,94),s3=R(76,94),avg=R(85,92),need=avg*4-(s1+s2+s3);
   if(need<50||need>105)return null;
   return{q:`Mia scored ${s1}, ${s2}, and ${s3} on her first 3 quizzes. What score does she need on the 4th quiz to average ${avg}?`,ans:need,lesson:`Total needed = 4 × ${avg} = ${avg*4}. First 3 sum to ${s1+s2+s3}. Needed = <b>${need}</b>.`}});
  // Consecutive numbers sum
  gens.push(()=>{const mid=R(10,35),ans=mid-1,sum=3*mid;
   return{q:`Three consecutive whole numbers add up to ${sum}. What is the SMALLEST of the three numbers?`,ans,dis:[mid,mid+1,mid-2],lesson:`The middle number is the average: ${sum} ÷ 3 = ${mid}. So the numbers are ${mid-1}, ${mid}, ${mid+1}. Smallest = <b>${ans}</b>.`}});
  // Outfit combinations
  gens.push(()=>{const sh=R(3,6),pt=R(2,5),ans=sh*pt;
   return{q:`Kai has ${sh} different shirts and ${pt} different pairs of shorts. How many different shirt-and-shorts outfits can he make?`,ans,dis:[sh+pt,sh*pt+2,Math.max(2,sh*pt-2)],lesson:`Multiply choices: ${sh} × ${pt} = <b>${ans}</b> outfits.`}});
  // Recipe ratio
  gens.push(()=>{const base=R(2,4),flour=R(2,5),mult=R(2,4),ans=flour*mult;
   return{q:`A pancake recipe for ${base} people uses ${flour} cups of flour. How many cups of flour are needed for ${base*mult} people?`,ans,lesson:`${base*mult} is ${mult} times ${base}, so multiply flour by ${mult}: ${flour} × ${mult} = <b>${ans}</b> cups.`}});
  // Prime counting in range
  gens.push(()=>{const ranges=[[1,10,4],[10,20,4],[1,15,6],[10,25,5]],r=ranges[R(0,ranges.length-1)];
   return{q:`How many prime numbers are between ${r[0]} and ${r[1]} (inclusive)?`,ans:r[2],dis:[r[2]-1,r[2]+1,r[2]+2],lesson:`A prime has only 2 factors (1 and itself). Count them carefully between ${r[0]} and ${r[1]} → <b>${r[2]}</b>.`}});
 } else {
  // LCM meeting problem
  gens.push(()=>{const pairs=[[4,6,12],[6,8,24],[4,10,20],[6,9,18],[5,8,40]],p=pairs[R(0,pairs.length-1)],ans=p[2];
   return{q:`A red bus stops every ${p[0]} minutes and a blue bus stops every ${p[1]} minutes. If both arrive together at noon, how many minutes later will they arrive together again?`,ans,dis:[p[0]+p[1],p[0]*p[1],ans*2],lesson:`Find the Least Common Multiple (LCM) of ${p[0]} and ${p[1]} → <b>${ans} minutes</b>.`}});
  // Percent discount
  gens.push(()=>{const price=[40,60,80,100,120][R(0,4)],pct=[10,20,25,50][R(0,3)],ans=price*(100-pct)/100;
   return{q:`A backpack normally costs $${price}. It is on sale for ${pct}% off. What is the sale price?`,ans,dis:[price*pct/100,price-pct,ans+10],lesson:`Discount = ${pct}% of $${price} = $${price*pct/100}. Sale price = $${price} − $${price*pct/100} = <b>$${ans}</b>.`}});
  // Speed / distance
  gens.push(()=>{const sp=R(4,9)*5,hr=R(2,5),ans=sp*hr;
   return{q:`A cyclist rides at a steady speed of ${sp} km/h for ${hr} hours. How far does the cyclist travel in km?`,ans,dis:[sp+hr,sp*(hr+1),sp*(hr-1)],lesson:`Distance = Speed × Time = ${sp} × ${hr} = <b>${ans} km</b>.`}});
  // Volume of stacked unit cubes
  gens.push(()=>{const l=R(3,6),w=R(2,5),h=R(2,4),ans=l*w*h;
   return{q:`A rectangular box is built from unit cubes: ${l} cubes long, ${w} cubes wide, and ${h} cubes tall. How many unit cubes are in the box?`,ans,dis:[l+w+h,2*(l*w+w*h+l*h),l*w*(h+1)],lesson:`Volume = length × width × height = ${l} × ${w} × ${h} = <b>${ans}</b> unit cubes.`}});
  // Marble probability
  gens.push(()=>{const r=R(2,5),b=R(3,6),tot=r+b,ans=`${r}/${tot}`;
   const pool=[`${r}/${b}`,`${b}/${tot}`,`1/${tot}`,`${Math.max(1,r-1)}/${tot}`,`${Math.min(tot-1,r+1)}/${tot}`,`${r}/${tot+1}`];
   const dis=[...new Set(pool.filter(x=>x!==ans))].slice(0,3);
   return{q:`A bag has ${r} red marbles and ${b} blue marbles. If you pick one without looking, what is the probability it is red?`,ans,opts:shuf([ans,...dis]),lesson:`Favorable ÷ total = ${r} ÷ (${r}+${b}) = <b>${ans}</b>.`}});
 }
 for(let tries=0;tries<10;tries++){
  const res=gens[R(0,gens.length-1)]();
  if(!res)continue;
  return{q:res.q,vis:'<span class="big">🔢</span>',ans:String(res.ans),opts:res.opts||mcNumOpts(res.ans,res.dis),lesson:`🔢 Noetic Math Strategy (Grade ${g}): ${res.lesson}`,tag:`Noetic · Grade ${g}`};
 }
 return{q:'What number comes next? 5, 10, 15, 20, ___',vis:'<span class="big">🔢</span>',ans:'25',opts:mcNumOpts(25,[24,30,22]),lesson:`🔢 Noetic Math Strategy (Grade ${g}): Count by 5s → <b>25</b>.`};
}

/* ---------- 4. Invention Convention (K-5) ---------- */
const INVENT_BANK=[
 // K–1
 [0,1,'💡','Which one is a human-made INVENTION?','Bicycle','Oak tree,Cloud,River','Inventions are created by people to solve problems or make life easier!'],
 [0,1,'🌧️','You want to invent a hat that keeps hair dry in the rain. Which material works best?','Waterproof plastic','Tissue paper,Dry sponge,Cotton ball','Inventors pick materials whose properties match the job!'],
 [0,1,'🤔','What is the FIRST thing an inventor looks for?','A problem to solve','A trophy to buy,A secret password,A brand-new name','Every great invention starts by noticing an everyday problem!'],
 [0,1,'🩹','Why were Band-Aids invented?','To cover and protect small cuts','To cook food,To light a room,To measure rain','Earle Dickson invented Band-Aids so his family could bandage cuts easily!'],
 [0,1,'👓','What problem do eyeglasses solve?','Helping people see clearly','Keeping feet warm,Stopping the rain,Catching fish','Eyeglasses bend light so people can read and see clearly!'],
 [0,1,'🧪','After you build your first invention idea, what should you do next?','Test it to see if it works','Throw it away right away,Never touch it again,Hide it under a bed','Testing shows what works well and what you can make even better!'],
 [0,1,'🤐','A zipper is an invention that helps us...','Close jackets and bags quickly','Water plants,Hear music,Fly to space','Simple everyday inventions often save us lots of time!'],
 [0,1,'✏️','If your first try doesn’t work perfectly, what does a good inventor do?','Change it and try again','Give up forever,Blame the glue,Stop thinking','Mistakes are clues that help inventors improve their ideas!'],
 // Grade 2–3
 [2,3,'🛠️','In Invention Convention, what is a PROTOTYPE?','A first working model you build and test','The final TV commercial,A library book,A store receipt','Prototypes let inventors test and improve a design before making the final version!'],
 [2,3,'📓','Why do inventors keep an Inventor’s Logbook?','To record ideas, sketches, tests, and changes','To write down grocery lists,To keep secret jokes only,To replace the prototype','A logbook proves how you developed your idea step by step!'],
 [2,3,'🧊','Which famous sweet treat was accidentally invented by 11-year-old Frank Epperson in 1905?','The Popsicle','Chocolate cake,Peanut butter,Ice cream cone','He left a cup of soda with a stirring stick outside on a freezing night!'],
 [2,3,'👂','Who invented earmuffs at age 15 because his ears got cold while ice skating?','Chester Greenwood','Thomas Edison,Alexander Graham Bell,Albert Einstein','Kid inventors notice real problems and build creative solutions!'],
 [2,3,'🌿','What natural burr stuck to a dog’s fur inspired the invention of Velcro?','Hook-and-loop seed burrs','Bird feathers,Fish scales,Tree bark','Copying clever designs from nature is called biomimicry!'],
 [2,3,'📖','Who invented the raised-dot Braille reading system as a teenager?','Louis Braille','Benjamin Franklin,Wright brothers,Isaac Newton','Louis Braille made reading possible for blind and low-vision people worldwide!'],
 [2,3,'🔄','What is the correct order in the Engineering Design Process?','Identify → Design → Build → Test → Improve','Test → Quit → Name → Sell,Build → Forget → Guess → Draw,Sell → Draw → Eat → Test','Inventors repeat Build–Test–Improve until the solution really works!'],
 [2,3,'✨','Improving an existing invention (like turning a corded phone into a smartphone) is called...','Innovation','Extinction,Evaporation,Gravity','An invention is something brand new; an innovation makes something existing better!'],
 // Grade 4–5
 [4,5,'📜','What legal document protects an inventor’s original idea so others cannot copy and sell it without permission?','A patent','A dictionary,A blueprint,A receipt','A patent rewards inventors for sharing new, useful, non-obvious designs!'],
 [4,5,'🔍','Why do inventors search for “prior art” before building a final product?','To check if a similar invention already exists','To copy someone else’s poster,To find museum paintings,To skip testing','Checking existing patents and products helps you make yours truly unique!'],
 [4,5,'⚖️','In engineering, limits like budget, materials, weight, and safety rules are called...','Constraints','Hypotheses,Variables,Captions','Great inventors design creatively within real-world constraints!'],
 [4,5,'🚄','Which bird’s streamlined beak inspired engineers to redesign Japan’s Shinkansen bullet train nose?','Kingfisher','Penguin,Ostrich,Pelican','The kingfisher dives silently without a splash — inspiring a quieter, faster train!'],
 [4,5,'🧪','When testing two prototype wing shapes, why should you keep the wing weight and launch force the same?','So the test is fair and shows which shape caused the difference','To make the test take longer,To waste clay,Because rules forbid changing wings','Changing only ONE independent variable produces trustworthy test results!'],
 [4,5,'❤️','Talking to the real people who will use your invention to understand their needs is called...','User empathy','Random guessing,Blind testing,Marketing only','Empathy makes sure your invention is comfortable, accessible, and genuinely helpful!'],
 [4,5,'🎤','In an Invention Convention pitch, what three points should you ALWAYS explain clearly?','The problem, your solution, and who it helps','Your favorite movie, snack, and pet','Judges love a crisp story backed by real testing evidence!'],
 [4,5,'♻️','Designing a product so it can be repaired, reused, or recycled considers its...','Sustainability','Magnetic field,Boiling point,Gravity','Thoughtful inventors reduce waste across a product’s entire life cycle!']
];
function inventQ(g){
 g=Math.max(0,Math.min(5,g==null?2:g));
 const pool=INVENT_BANK.filter(x=>g>=x[0]&&g<=x[1]);
 const x=pool[R(0,pool.length-1)];
 return{q:x[3],vis:`<span class="big">${x[2]}</span>`,ans:x[4],opts:mcTextOpts(x[4],x[5]),lesson:`💡 Invention Convention: ${x[6]}`}}

/* ---------- 5. ExploraVision (K-5, past → present → future STEM) ---------- */
const EXPLORA_BANK=[
 // K–1
 [0,1,'☀️','Which helpful technology turns sunlight into electricity for homes?','Solar panel','Snow shovel,Wooden chair,Paper towel','Solar panels catch sunshine and turn it into clean electric power!'],
 [0,1,'📞','Long ago, people waited weeks for letters. What lets us see and talk to family far away right now?','Video calling','Candles,Horse wagons,Stone wheels','Communication technology keeps getting faster and easier!'],
 [0,1,'🤖','Which robot helps scientists explore the rocky red planet Mars?','Mars rover','Lawn mower,Blender,Toaster','Rovers roll across Mars taking pictures and testing rocks for us!'],
 [0,1,'💡','Which modern light bulb uses way less electricity than old hot bulbs and candles?','LED bulb','Campfire,Candle,Oil lamp','LEDs stay cooler, shine brightly, and save energy!'],
 [0,1,'♻️','Turning old plastic bottles into new park benches helps protect the...','Earth','Moon,Sun,Mars','Recycling technology keeps trash out of oceans and parks!'],
 [0,1,'🔭','Which tool helps scientists see faraway planets and twinkling stars?','Telescope','Spoon,Magnet,Pillow','Telescopes gather starlight so distant space objects look close and clear!'],
 [0,1,'🚗','Which type of car runs on rechargeable batteries instead of gasoline?','Electric car','Horse cart,Steam train,Paddle boat','Electric cars produce no exhaust smoke while driving!'],
 [0,1,'🚀','In ExploraVision, kids imagine helpful future technology that could exist in...','10 or more years','100 years ago,Yesterday,Only in fairy tales','ExploraVision challenges teams to dream up real science-based inventions for the future!'],
 // Grade 2–3
 [2,3,'🛰️','How do weather apps know a big storm is coming toward your town?','Weather satellites watch clouds from space','Fish jump in rivers,Balloons carry mail,Birds call phones','Satellites track clouds, wind, and ocean temperatures 24/7!'],
 [2,3,'🖨️','How does a 3D printer build a toy or prosthetic hand?','By adding thin layers one on top of another','By carving a giant rock,By painting on paper,By freezing bubbles','Additive 3D printing builds custom shapes layer by layer from a computer file!'],
 [2,3,'🦾','What kind of helpful device replaces a missing arm or leg so people can walk or grab things?','Prosthetic limb','Thermometer,Compass,Battery pack','Modern prosthetics are lighter, stronger, and sometimes controlled by sensors!'],
 [2,3,'🗺️','Which space-based system helps maps on a phone know exactly where you are?','GPS (Global Positioning System)','AM radio,Compass magnet,Candlelight','GPS satellites orbit Earth and time signals to pinpoint your location!'],
 [2,3,'⚖️','Before launching a new invention, ExploraVision teams think about both good effects AND...','Possible problems or safety risks','Only the box color,Only the price of candy,Only sports scores','Great scientists weigh benefits and risks — like cost, safety, and the environment!'],
 [2,3,'🌱','Growing healthy vegetables indoors using stacked trays and water (without soil) is called...','Hydroponics','Astronomy,Volcanology,Origami','Hydroponic vertical farms save space and use up to 90% less water!'],
 [2,3,'⚡','Which renewable energy spins giant blades with moving air to make electricity?','Wind turbine','Coal furnace,Steam kettle,Campfire','Wind turbines turn clean kinetic wind energy into electricity!'],
 [2,3,'📡','Which medical tool lets doctors see broken bones inside your body without cutting skin?','X-ray machine','Microscope,Telescope,Rain gauge','X-rays pass through soft tissue while dense bones show up brightly!'],
 // Grade 4–5
 [4,5,'🔬','In an ExploraVision project, what are the “Breakthroughs Needed”?','New science or engineering discoveries required to make the future tech work','The team’s snack schedule,The glue brand,The school mascot','ExploraVision asks teams to explain real scientific gaps between today and the future!'],
 [4,5,'🌊','Why are scientists inventing biodegradable packaging made from seaweed?','To replace single-use plastics that pollute oceans for centuries','To make packaging heavier,To poison fish,To stop sunlight','Bio-based materials break down safely in nature without microplastics!'],
 [4,5,'🤖','A prosthetic hand controlled by tiny electrical signals from the user’s arm muscles is called...','Myoelectric prosthetic','Hydraulic bridge,Solar cooker,Steam engine','Myoelectric sensors translate nerve-driven muscle signals into natural movement!'],
 [4,5,'🔥','Combining drones, thermal cameras, and AI helps firefighters fight wildfires by...','Spotting small fires early before they spread out of control','Making rain out of nothing,Cutting every tree down,Turning off wind','Early detection gives crews critical time to protect towns and habitats!'],
 [4,5,'💧','Atmospheric water harvesters help dry communities by...','Condensing clean drinking water directly from humid air','Draining oceans completely,Melting the Moon,Burning plastic','Special cooling and sorbent materials pull fresh water vapor out of the air!'],
 [4,5,'🔋','Why are researchers developing solid-state batteries to replace some lithium-ion batteries?','They can store more energy and are less likely to catch fire','They weigh 100 times more,They only work underwater,They require gasoline','Solid electrolytes improve safety, energy density, and charging speed!'],
 [4,5,'🌑','To build Moon habitats without launching heavy concrete from Earth, engineers plan to 3D-print shelters using...','Lunar regolith (Moon dust)','Wooden logs,Ice cubes only,Ocean sand','Using local in-situ resources slashes rocket launch mass and cost!'],
 [4,5,'⚖️','In ExploraVision, discussing privacy, cost, waste, and fairness alongside benefits belongs in which section?','Consequences (positive and negative)','Bibliography,Title page,Table of contents','Responsible engineers evaluate both the promise and potential drawbacks of new tech!']
];
function exploraQ(g){
 g=Math.max(0,Math.min(5,g==null?2:g));
 const pool=EXPLORA_BANK.filter(x=>g>=x[0]&&g<=x[1]);
 const x=pool[R(0,pool.length-1)];
 return{q:x[3],vis:`<span class="big">${x[2]}</span>`,ans:x[4],opts:mcTextOpts(x[4],x[5]),lesson:`🚀 ExploraVision: ${x[6]}`}}

