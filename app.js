const quizzes=[
{id:1,a:'いちご',e:'🍓',q:'ひとつかったのに、5こついてくる くだもの なーんだ？',h:'あかくて つぶつぶ。ケーキにものっているよ',f:['そとのつぶつぶの一つひとつが、くだものなんだ。','ビタミンCがふくまれているよ。','先のほうから食べると、最後まで甘さを楽しみやすいよ。']},
{id:2,a:'バナナ',e:'🍌',q:'きいろいふくをぬぐと、しろいからだ。おさるもすきなくだものは？',h:'ながいかたちで、ふさになっているよ',f:['あたたかい国でそだつよ。','木に見えるけれど、大きな草のなかまだよ。','黒い点が出ると、甘くなったサインだよ。']},
{id:3,a:'すいか',e:'🍉',q:'そとはみどり、なかはあか。くろいタネがいっぱいのくだものは？',h:'おおきくて、しましまもよう',f:['水分がたっぷり。','やさいのなかまとしてあつかわれることもあるよ。','しま模様は実が育つ前からできていくよ。']},
{id:4,a:'ぶどう',e:'🍇',q:'むらさきのちいさなつぶが、なかよくふさになっているよ。なーんだ？',h:'かわごとたべられるしゅるいもあるよ',f:['小さな実がたくさん集まっているよ。','ほしてレーズンにもなるよ。','むらさき・あか・みどりなど色がいろいろ。']},
{id:5,a:'メロン',e:'🍈',q:'あみあみのかわをきると、あまいかおり。みどりやオレンジのくだものは？',h:'まあるくて、ちょっとおおきいよ',f:['あみ目は実が大きくなるときにできるよ。','ウリのなかまだよ。','果肉がみどり色やオレンジ色のものがあるよ。']},
{id:6,a:'トマト',e:'🍅',q:'あかくてまるい。サラダでもにんきのたべものは？',h:'ヘタはみどり。ミニサイズもあるよ',f:['赤、黄、オレンジなどがあるよ。','加熱すると、またちがうおいしさになるよ。','いろいろな大きさがあるよ。']}
];
let current,stream,done=new Set(JSON.parse(localStorage.getItem('stamps')||'[]'));const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function show(id){$$('.screen').forEach(x=>x.classList.toggle('active',x.id===id));if(id==='select')render();if(id!=='scan')stop();scrollTo(0,0)}
function progress(){let n=done.size,p=n/365*100;$('#stampCount').textContent=n;$('#progressText').textContent=`${n} / 365`;$('#progressBar').style.width=p+'%';$('#progressPercent').textContent=`たっせいりつ ${n?Math.max(.1,Math.round(p*10)/10):0}%`}
function render(){const g=$('#grid');g.innerHTML='';for(let i=1;i<=365;i++){let q=quizzes[i-1],b=document.createElement('button');if(q){b.className='quiz '+(done.has(i)?'done':'');b.innerHTML=`もんだい ${i}${done.has(i)?' ✓':''}<small>${q.q.slice(0,18)}…</small>`;b.onclick=()=>load(q)}else{b.className='quiz locked';b.innerHTML=`もんだい ${i}<small>じゅんびちゅう</small>`}g.appendChild(b)}progress()}
function load(q){current=q;$('#qno').textContent=q.id;$('#question').textContent=q.q;$('#hint').textContent='ヒント：'+q.h;$('#camera').classList.remove('hide');$('#judge').classList.add('hide');$('#choices').classList.add('hide');show('scan')}
async function camera(){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});$('#video').srcObject=stream;await $('#video').play();$('#camera').classList.add('hide');$('#judge').classList.remove('hide');$('#status').textContent='商品を枠のまんなかに大きくうつしてね'}catch(e){$('#status').textContent='カメラを使えません。許可設定を確認してください。'}}
function features(c){const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,o={red:0,yellow:0,green:0,dgreen:0,lgreen:0,purple:0,white:0,dark:0,n:0};for(let i=0;i<d.length;i+=16){let r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx<25)continue;o.n++;if(r>g*1.25&&r>b*1.25&&r>85)o.red++;if(r>150&&g>110&&b<100&&r/g<1.8)o.yellow++;if(g>r*1.12&&g>b*1.08&&g>55)o.green++;if(g>55&&g<155&&r<135&&b<120&&g>r*1.05)o.dgreen++;if(g>105&&r>75&&g>b*1.1&&Math.abs(g-r)<100)o.lgreen++;if(r>70&&b>55&&r>g*1.12&&b>g*1.03)o.purple++;if(mn>170&&mx-mn<35)o.white++;if(mx<80)o.dark++}for(let k in o)if(k!=='n')o[k]/=Math.max(1,o.n);return o}
function classify6(x){const s={
'いちご':x.red*2.7+x.green*.35-x.purple*.5,
'バナナ':x.yellow*2.6+x.white*.2-x.red*.4,
'すいか':x.dgreen*1.9+x.green*1.1+x.lgreen*.45,
'ぶどう':x.purple*2.9+x.dark*.25,
'メロン':x.lgreen*1.55+x.yellow*.65+x.green*.45-x.dgreen*.25,
'トマト':x.red*3.0-x.purple*.55+x.green*.12};
let ranked=Object.entries(s).sort((a,b)=>b[1]-a[1]);return{name:ranked[0][0],score:ranked[0][1],margin:ranked[0][1]-ranked[1][1]}}
async function judge(){let v=$('#video'),c=$('#canvas'),size=Math.min(v.videoWidth,v.videoHeight),sx=(v.videoWidth-size)/2,sy=(v.videoHeight-size)/2;c.width=c.height=320;c.getContext('2d').drawImage(v,sx,sy,size,size,0,0,320,320);let r=classify6(features(c));stop();if(r.score<.18||r.margin<.015)wrong('うまく見分けられませんでした','商品をもっと大きく、明るい場所で1つだけ映してね。');else if(r.name===current.a)correct(r.name);else wrong(`AIの判定：${r.name}`,`「${r.name}」ではないみたい。ヒントを見てもういちど探そう！`)}
function correct(name){done.add(current.id);localStorage.setItem('stamps',JSON.stringify([...done]));$('#emoji').textContent=current.e;$('#resultTitle').textContent=current.a+'の ひみつ';$('#detected').textContent='6食品専用AIの判定：'+name;$('#facts').innerHTML=current.f.map(x=>`<div class="fact">● ${x}</div>`).join('');progress();show('result')}
function wrong(det,msg){$('#wrongDetected').textContent=det;$('#wrongText').textContent=msg;show('wrong')}
function stop(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('#video').srcObject=null}
$('#start').onclick=()=>show('select');$('#camera').onclick=camera;$('#judge').onclick=judge;$('#retry').onclick=()=>load(current);$('#demo').onclick=()=>{let c=$('#choices');c.innerHTML='';quizzes.forEach(q=>{let b=document.createElement('button');b.textContent=q.a;b.onclick=()=>q.a===current.a?correct(q.a):wrong('AIの判定：'+q.a,'おしい！もういちど探そう。');c.appendChild(b)});c.classList.toggle('hide')};$$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));$('#stamps').onclick=()=>alert(`スタンプ ${done.size} / 365`);$('#reset').onclick=()=>{done.clear();localStorage.removeItem('stamps');progress();show('home')};render();show('home');
