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
const RSM=[[1,gOneMore],[1,gBond],[1,gOdd],[1,gStamps],[1,gFamily],[1,gClock],[2,gPattern],[2,gCompare],[2,gArrow],[2,gMartian],[2,gFindX],[2,gMissing],[2,gWord],[2,gEasy],[2,gDouble],[2,gColumn],[2,gFrog],[2,gPerim],[3,gThought],[3,gBalance],[4,gSquares],[4,gTriangles],[4,gSumDiff]];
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
      // More missing-number / stretch items at higher levels (adaptive variety)
      if(l>=3&&Math.random()<(0.25+0.1*Math.min(l,5))){
        const a=R(Math.floor(mx/4),mx-1),b=R(1,mx-a),ans=a+b;
        const miss=R(0,2); // 0:a 1:b 2:sum
        if(miss==0)q={q:`? + ${b} = ${ans}`,vis:`❓ ➕ ${blocks(b)} = ${blocks(ans)}`,ans:String(a),opts:numOpts(a),lesson:`What number plus ${b} makes ${ans}?<br><b>${a} + ${b} = ${ans}</b>`};
        else if(miss==1)q={q:`${a} + ? = ${ans}`,vis:`${blocks(a)} ➕ ❓ = ${blocks(ans)}`,ans:String(b),opts:numOpts(b),lesson:`${a} plus what makes ${ans}?<br><b>${a} + ${b} = ${ans}</b>`};
        else q={q:`${a} + ${b} = ?`,vis:`${blocks(a)}<span class="op">➕</span>${blocks(b)}`,ans:String(ans),opts:numOpts(ans),lesson:`Put them together.<div class="vis">${blocks(a)}+${blocks(b)}=${blocks(ans)}</div><b>${a} + ${b} = ${ans}</b>`};
      } else {
        const a=R(1,mx-1),b=R(1,mx-a),ans=a+b;
        q={q:`${a} + ${b} = ?`,vis:`${blocks(a)}<span class="op">➕</span>${blocks(b)}`,ans:String(ans),opts:numOpts(ans),
        lesson:`Put them together! Tens are tall bars, ones are little squares.<div class="vis">${blocks(a)}<span class="op">+</span>${blocks(b)}<span class="op">=</span>${blocks(ans)}</div><b>${a} + ${b} = ${ans}</b><br><small>Trick: start at the bigger number and count up.</small>`}
      }
    }
    if(t=='sub'){
      const mx=diffMax(l,[10,20,40,80,200,600]);
      if(l>=3&&Math.random()<(0.25+0.1*Math.min(l,5))){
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
    if(t=='frac'&&l>=4)q=fracHard(l);
    if(t=='frac'&&l<4){
      const d=[[2,4],[2,3,4,6],[3,4,5,6,8]][l-1];const dd=d[R(0,d.length-1)],n=R(1,dd-1);
      const all=[];for(let i=1;i<dd;i++)all.push(`${i}/${dd}`);
      const alt=[`${n}/${dd+1}`,`${n+1}/${dd}`,`${dd}/${n}`].filter(x=>x!==`${n}/${dd}`);
      const o=new Set([`${n}/${dd}`]);for(const x of shuf(all.concat(alt))){if(o.size>=4)break;o.add(x)}
      q={q:'What fraction is colored?',vis:pie(n,dd),ans:`${n}/${dd}`,opts:shuf([...o]),
      lesson:`The circle is cut into <b>${dd}</b> equal parts. <b>${n}</b> parts are colored.<div class="vis">${pie(n,dd)}</div><b>${n}/${dd}</b> — "${n} out of ${dd}"`}
    }
    if(t=='pat'){
      const E=shuf(['🍎','🍌','🍇','⭐','🐶','🐱','🚗','🌈','🔵','🟢']);
      if(l<3){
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
['🐬 dol[ph]in','🔪 [kn]ife','✍️ [wr]ite','💍 ri[ng]','🪢 [kn]ot','🎁 [wr]ap','🐘 ele[ph]ant','👻 [gh]ost'],
['⌚ wa[tch]','🌉 bri[dge]','💡 l[igh]t','🍊 ora[nge]','🏅 ba[dge]','🌃 n[igh]t'],
['3️⃣ [thr]ee','🥤 [str]aw','🌸 [spr]ing','🦐 [shr]imp','🔩 [scr]ew','💦 [spl]ash']]};
const PP={vow:[['a','e','i','o','u'],['a','e','i','o','u'],['ai','ee','oa','oo','ea','ie'],['ar','er','ir','or','ur'],['ou','ow','oi','oy','aw','au']],
dig:[['sh','ch','th','wh'],['sh','ch','th','ck','ng'],['ph','kn','wr','ng','gh'],['tch','dge','igh','nge'],['thr','str','spr','shr','scr','spl']]};
const PHINT={vow:['Short vowels are quick sounds: a, e, i, o, u.','Magic e! The silent e at the end makes the vowel say its name.','When two vowels go walking, the first one does the talking!','A vowel plus r makes a new sound, like ar in car.','These letter pairs glide into one sound, like ow in cow.'],
dig:['Two letters, one sound! Like sh in ship.','Digraphs can come at the end of a word, too.','Sneaky pairs: the k in kn and the w in wr are silent!','tch says "ch" and dge says "j". Three letters, one sound.','Three letters can blend together: str, spr, thr.']};
function phon(t,l){const A=PH[t][l-1],[em,w]=A[R(0,A.length-1)].split(' '),m=w.match(/(.*)\[(.*)\](.*)/),a=m[2];
 const o=shuf(PP[t][l-1].filter(x=>x!==a)).slice(0,3);
 return{q:'Look at the picture. Which letters finish the word?',vis:`<span class="big">${em}</span><b style="font-size:2.4rem;letter-spacing:4px">${m[1]}__${m[3]}</b>`,ans:a,opts:shuf([a,...o]),
 lesson:`${PHINT[t][l-1]}<div class="vis"><span class="big">${em}</span><b style="font-size:2.2rem">${m[1]}<u>${a}</u>${m[3]}</b></div>Say it slowly: <b>${(m[1]+a+m[3]).split('').join(' · ')}</b>`}}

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
const QE_BAND=[{min:2,max:3},{min:2,max:4},{min:3,max:4},{min:3,max:5},{min:4,max:5},{min:5,max:5}]; // index = grade (K,1,2,3,4,5)
const QE_SEEN_MAX=800;
const qeGrade=()=>S.grade==null?5:S.grade;
const qeSig=q=>(String(q.q)+'|'+String(q.ans)+'|'+[...q.opts].map(String).sort().join(',')).replace(/<[^>]+>/g,'').toLowerCase().slice(0,400);
function qeSeenHas(sig){return (S.seen||[]).indexOf(sig)>=0}
function qeRemember(sig){S.seen=S.seen||[];S.seen.push(sig);if(S.seen.length>QE_SEEN_MAX)S.seen.splice(0,S.seen.length-QE_SEEN_MAX)}
function qeBand(t){const b=QE_BAND[qeGrade()];const l=S.st[t]?S.st[t].lvl:1;return Math.max(b.min,Math.min(b.max,l))}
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
function makeQ(t){
 if(!S.st[t])S.st[t]={lvl:1,rec:[],run:0};
 let q=null;
 for(let tries=0;tries<60;tries++){
  let cand;
  if(t==='kang'){cand=kangQ()}
  else{const saved=S.st[t].lvl,b=QE_BAND[qeGrade()];S.st[t].lvl=Math.random()<0.6?qeBand(t):R(b.min,b.max);try{cand=makeQLegacy(t)}finally{S.st[t].lvl=saved}}
  if(!cand||!cand.opts)continue;
  const sig=qeSig(cand);
  if(!qeSeenHas(sig)){q=cand;qeRemember(sig);break}
  q=cand;
 }
 if(!q){q=makeQLegacy(t)}
 if(q)q.t=t;
 save();
 return q}

/* more words so phonics questions do not repeat for a long time */
const PH_EXTRA={vow:[
['🧢 c[a]p','🥭 m[a]ngo','🐸 fr[o]g','🦔 h[e]dgehog','🍭 l[o]lly','🛶 c[a]noe'],
['🍰 c[a]ke','🐚 sh[e]ll','🐍 sn[a]ke','🌽 c[o]b','🎈 b[a]lloon','🐝 b[ee]'],
['🌊 w[a]ve','🥜 p[ea]nut','🛏️ b[ed]','🎣 f[i]sh','🍇 gr[ape]','🚿 sh[ow]'],
['🌃 n[igh]t','🦉 [owl]','🔑 k[ey]','🪁 k[i]te','🧭 c[o]mpass','🧊 i[ce]'],
['🥷 n[ai]l','🪵 w[oo]d','🧶 y[ar]n','🎂 c[ake]','🦅 e[a]gle','🏊 sw[i]m']],
dig:[
['🦈 [sh]ark','🍄 [m]ush[r]oom','🛒 [ch]op','🐟 [sh]ell','🧁 [th]ree','🪖 [wh]y'],
['🍳 [ph]oto','🧲 [ch]ick','🧽 [sh]ell','🦷 [th]ree','🎭 [ch]eek','🥝 [kn]ee'],
['🪽 [wr]ing','🦖 [dino]','🧠 [ch]ord','👁️ [ph]oto','🍪 [ck]','🌵 [cr]ack'],
['🍷 [wh]ale','🧱 [ch]urch','🦕 [gh]ost','🕹️ [ck]ey','🧠 [ch]eck','🌦️ [ph]one'],
['🍨 [ch]ill','🧵 [thr]ead','🪶 [sph]ere','🧱 [scr]atch','🍉 [spl]ash','🔪 [squ]are']]};

for(const k of ["vow","dig"])PH[k].forEach((a,i)=>{if(PH_EXTRA[k]&&PH_EXTRA[k][i])a.push(...PH_EXTRA[k][i])});
