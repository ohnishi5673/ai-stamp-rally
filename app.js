const quizzes=[
{id:1,q:'ひとつかったのに、5こついてくる くだもの なーんだ？',hint:'あかくて つぶつぶ。ケーキにものっているよ',answer:'いちご',emoji:'🍓',facts:['そとのつぶつぶの一つひとつが、くだものなんだ。','ビタミンCがふくまれているよ。'],choices:['いちご','チェリー','トマト','りんご']},
{id:2,q:'きいろいふくを ぬぐと、しろいからだ。おさるもすきな くだものは？',hint:'ながいかたちで、ふさになっているよ',answer:'バナナ',emoji:'🍌',facts:['バナナはあたたかい国でそだつよ。','木に見えるけれど、とても大きな草のなかまだよ。'],choices:['レモン','バナナ','とうもろこし','なし']},
{id:3,q:'そとはみどり、なかはあか。くろいタネがいっぱいの なつのくだものは？',hint:'おおきくて、しましまもよう',answer:'すいか',emoji:'🍉',facts:['すいかは水分がたっぷり。','やさいのなかまとしてあつかわれることもあるよ。'],choices:['メロン','きゅうり','すいか','キャベツ']},
{id:4,q:'むらさきの ちいさなつぶが、なかよく ふさになっているよ。なーんだ？',hint:'かわごとたべられるしゅるいもあるよ',answer:'ぶどう',emoji:'🍇',facts:['ぶどうはたくさんの小さな実が集まっているよ。','ほしてレーズンにもなるよ。'],choices:['ブルーベリー','ぶどう','うめ','さくらんぼ']},
{id:5,q:'あみあみの かわをきると、あまいかおり。みどりやオレンジの くだものは？',hint:'まあるくて、ちょっとおおきいよ',answer:'メロン',emoji:'🍈',facts:['あみ目は実が大きくなるときにできるよ。','くだものとして食べるけれど、ウリのなかま。'],choices:['メロン','すいか','かぼちゃ','なし']},
{id:6,q:'あかくてまるい。なかにちいさなへやがある、サラダでもにんきのたべものは？',hint:'ヘタはみどり。ミニサイズもあるよ',answer:'トマト',emoji:'🍅',facts:['トマトには赤、黄、オレンジなどがあるよ。','加熱すると、またちがうおいしさになるよ。'],choices:['りんご','パプリカ','トマト','いちご']}
];
const labelRules=[
{name:'いちご',keys:['strawberry']},{name:'バナナ',keys:['banana']},{name:'すいか',keys:['watermelon']},{name:'ぶどう',keys:['grape','wine','raisin']},{name:'メロン',keys:['honeydew','cantaloupe','melon']},{name:'トマト',keys:['tomato']},{name:'りんご',keys:['apple']},{name:'レモン',keys:['lemon']},{name:'オレンジ',keys:['orange']},{name:'パイナップル',keys:['pineapple']}
];
let current=null,stream=null,model=null,loadingModel=null,done=new Set(JSON.parse(localStorage.getItem('stamps')||'[]'));const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function show(id){$$('.screen').forEach(x=>x.classList.toggle('active',x.id===id));if(id==='select')renderGrid();if(id!=='scan')stopCamera();window.scrollTo(0,0)}
function renderGrid(){
  const g=$('#quizGrid');g.innerHTML='';
  for(let i=1;i<=365;i++){
    const q=quizzes[i-1];
    const b=document.createElement('button');
    if(q){
      b.className='quiz '+(done.has(q.id)?'done':'');
      b.innerHTML=`もんだい ${i}${done.has(q.id)?' クリア！':''}<small>${q.q.slice(0,18)}…</small>`;
      b.onclick=()=>loadQuiz(q);
    }else{
      b.className='quiz locked';
      b.innerHTML=`もんだい ${i}<small>クイズを じゅんびちゅう</small>`;
      b.onclick=()=>alert(`もんだい ${i} は、これから追加できます。`);
    }
    g.appendChild(b);
  }
  $('#stampCount').textContent=done.size;
}
function loadQuiz(q){current=q;$('#qNo').textContent=q.id;$('#question').textContent=q.q;$('#hint').textContent='ヒント：'+q.hint;$('#demoChoices').classList.add('hidden');$('#judgeBtn').classList.add('hidden');$('#cameraBtn').classList.remove('hidden');$('#cameraMsg').textContent='まず「カメラを起動」をおしてね';show('scan')}
async function loadAI(){if(model)return model;if(!loadingModel){loadingModel=(async()=>{if(typeof mobilenet==='undefined')throw new Error('AIライブラリを読み込めません');await tf.ready();return mobilenet.load({version:2,alpha:1.0})})()}model=await loadingModel;return model}
async function startCamera(){try{$('#cameraMsg').textContent='カメラとAIをじゅんびしています…';const tasks=[navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false}),loadAI()];const [s]=await Promise.all(tasks);stream=s;$('#video').srcObject=stream;await $('#video').play();$('#cameraMsg').textContent='こたえの商品を、白い枠のまんなかに！';$('#cameraBtn').classList.add('hidden');$('#judgeBtn').classList.remove('hidden')}catch(e){console.error(e);$('#cameraMsg').textContent='カメラかAIを使えません。通信とカメラ許可を確認してください。'}}
function translatePrediction(predictions){for(const p of predictions){const txt=p.className.toLowerCase();for(const r of labelRules){if(r.keys.some(k=>txt.includes(k)))return{name:r.name,confidence:p.probability,label:p.className}}}return{name:'わからないもの',confidence:predictions[0]?.probability||0,label:predictions[0]?.className||''}}
async function judgePhoto(){if(!stream||!current)return;$('#judgeBtn').disabled=true;$('#aiPanel').classList.remove('hidden');$('#cameraMsg').textContent='AIが写真を見ています…';try{const v=$('#video'),c=$('#captureCanvas'),size=Math.min(v.videoWidth,v.videoHeight),sx=(v.videoWidth-size)/2,sy=(v.videoHeight-size)/2;c.width=448;c.height=448;c.getContext('2d').drawImage(v,sx,sy,size,size,0,0,448,448);const m=await loadAI();const predictions=await m.classify(c,10);const detected=translatePrediction(predictions);const pct=Math.round(detected.confidence*100);$('#aiPanel').classList.add('hidden');answerAI(detected.name,pct)}catch(e){console.error(e);$('#aiPanel').classList.add('hidden');$('#cameraMsg').textContent='うまく判定できませんでした。もう一度ためしてね。';$('#judgeBtn').disabled=false}}
function answerAI(value,pct){stopCamera();const ok=value===current.answer;if(ok){done.add(current.id);localStorage.setItem('stamps',JSON.stringify([...done]));$('#foodEmoji').textContent=current.emoji;$('#resultTitle').textContent=current.answer+'の ひみつ';$('#aiResult').textContent=`AIの判定：${value}（${pct}%）`;$('#facts').innerHTML=current.facts.map(x=>`<div class="fact">● ${x}</div>`).join('');$('#stampCount').textContent=done.size;show('result')}else{$('#wrongAi').textContent=value==='わからないもの'?'AIは商品を見つけられませんでした':`AIの判定：${value}（${pct}%）`;$('#wrongText').textContent=value==='わからないもの'?'商品をもっと大きく、明るい場所で枠のまんなかに映してみよう！':`「${value}」ではないみたい。ヒントをもういちど見て、さがしてみよう！`;show('wrong')}$('#judgeBtn').disabled=false}
function answerDemo(value){answerAI(value,100)}function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}if($('#video'))$('#video').srcObject=null}
$('#titleStart').onclick=()=>show('select');$$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));$$('[data-nav]').forEach(b=>b.onclick=()=>show(b.dataset.nav));$('[data-back]').onclick=()=>loadQuiz(current);$('#cameraBtn').onclick=startCamera;$('#judgeBtn').onclick=judgePhoto;$('#demoBtn').onclick=()=>{const c=$('#demoChoices');c.innerHTML='';current.choices.forEach(x=>{const b=document.createElement('button');b.textContent=x;b.onclick=()=>answerDemo(x);c.appendChild(b)});c.classList.toggle('hidden')};$('#resetBtn').onclick=()=>{done.clear();localStorage.removeItem('stamps');show('home');$('#stampCount').textContent=0};$('#stampNav').onclick=()=>alert(`ゲットしたスタンプ：${done.size} / ${quizzes.length}`);renderGrid();show('home');
