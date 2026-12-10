(() => {
 const $ = s => document.querySelector(s);
 const views = ["homeView","classOneView","classThreeView","gameView"];
 const show = id => views.forEach(v => $("#"+v).classList.toggle("hidden",v!==id));
 const vocab = window.VOCABULARY || [];
 let unit="all", category="all", sessionSize="10", game="meaning", questions=[], activePool=[], index=0, score=0, locked=false, timer=null, seconds=60;
 const categoryNames={personality:"Personality & Character",prefixes:"Negative Prefixes",everyday1:"Everyday English U1",extreme:"Extreme Adjectives",ed_ing:"-ed & -ing Adjectives",phrasal:"Phrasal Verbs",everyday2:"Everyday English U2"};
 $("#wordCount").textContent=vocab.length; $("#allCount").textContent=vocab.length;
 document.querySelectorAll("[data-count]").forEach(el=>{const key=el.dataset.count;el.textContent=key==="all"?vocab.length:vocab.filter(v=>v.category===key).length;});
 document.querySelectorAll("[data-unit]").forEach(el=>{const key=el.dataset.unit;const count=key==="all"?vocab.length:vocab.filter(v=>String(v.unit)===key).length;const badge=el.querySelector("b");if(badge)badge.textContent=count;});
 $("#wordListBtn").addEventListener("click",openWords);
 $("#closeWords").addEventListener("click",()=>$("#wordDialog").close());
 function openWords(){
   $("#wordTable").innerHTML=vocab.map(v=>{
     const examples=[v.example,...(Array.isArray(v.examples)?v.examples:[])].filter(Boolean);
     return `<article class="word-entry">
       <div class="word-entry-head"><div class="word-main"><strong>${esc(v.word)}</strong><small>UNIT ${v.unit} · ${esc(categoryNames[v.category]||"Everyday English")}</small></div><span class="word-translation">${esc(v.translation)}</span></div>
       <div class="word-examples"><span class="example-label">EXAMPLE${examples.length===1?"":"S"}</span>${examples.map((sentence,i)=>`<p>${examples.length>1?`<b>${i+1}.</b> `:""}${esc(sentence)}</p>`).join("")}</div>
     </article>`;
   }).join("");
   $("#wordDialog").showModal();
 }
 function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 $("#classOneBtn").onclick=()=>show("classOneView"); $("#classThreeBtn").onclick=()=>show("classThreeView");
 document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>show("homeView"));
 $("#unitChoices").addEventListener("click",e=>{const b=e.target.closest("[data-unit]");if(!b)return;unit=b.dataset.unit;document.querySelectorAll("[data-unit]").forEach(x=>x.classList.toggle("active",x===b));});
 $("#categoryChoices").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("active",x===b));});
 document.querySelectorAll("[data-length]").forEach(b=>b.addEventListener("click",()=>{
   sessionSize=String(b.dataset.length);
   document.querySelectorAll("[data-length]").forEach(x=>x.classList.toggle("active",x===b));
 }));
 document.querySelectorAll("[data-game]").forEach(b=>b.onclick=()=>start(b.dataset.game));
 $("#exitGame").onclick=()=>{clearInterval(timer);show("classThreeView");};
 $("#againBtn").onclick=()=>show("classThreeView");
 $("#nextBtn").onclick=()=>{if(index+1>=questions.length){finish();return;}index++;renderQuestion();};
 function shuffle(a){return [...a].sort(()=>Math.random()-.5);}
 function start(mode){
   game=mode;activePool=vocab.filter(v=>(unit==="all"||String(v.unit)===unit)&&(category==="all"||v.category===category));
   if(activePool.length<2){alert("Non ci sono abbastanza vocaboli in questo filtro. Seleziona un'altra unità o categoria.");return;}
   const requestedCount = sessionSize === "all" ? activePool.length : Number.parseInt(sessionSize,10);
   questions=shuffle(activePool).slice(0, Number.isFinite(requestedCount) ? requestedCount : activePool.length);
   index=0;score=0;locked=false;seconds=60;clearInterval(timer);
   $("#resultPanel").classList.add("hidden");$(".quiz-panel").classList.remove("hidden");
   $("#gameName").textContent=mode==="meaning"?"Meaning Match":mode==="context"?"Context Challenge":"Speed Blitz";
   $("#timerLabel").classList.toggle("hidden",mode!=="speed");show("gameView");renderQuestion();
   if(mode==="speed"){updateTimer();timer=setInterval(()=>{seconds--;updateTimer();if(seconds<=0)finish();},1000);}
 }
 function updateTimer(){$("#timerLabel").textContent=`00:${String(seconds).padStart(2,"0")}`;}
 function renderQuestion(){
   if(!questions.length)return;locked=false;const q=questions[index];
   $("#progress").textContent=`${index+1} / ${questions.length}`;$("#progressBar").style.width=`${index/questions.length*100}%`;
   $("#categoryLabel").textContent=`UNIT ${q.unit} · ${(categoryNames[q.category]||"VOCABULARY").toUpperCase()}`;
   $("#questionHint").textContent=game==="meaning"?"Scegli la parola che corrisponde alla definizione.":game==="context"?"Completa la frase selezionando la parola corretta.":"Quale parola corrisponde a questa definizione?";
   $("#question").textContent=game==="context"?q.example.replace(new RegExp("\\b"+q.word.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i"),"________"):q.meaning;
   let options=shuffle([q,...shuffle(activePool.filter(x=>x.word!==q.word)).slice(0,3)]);
   $("#answers").innerHTML=options.map(o=>`<button class="answer" data-answer="${esc(o.word)}">${esc(o.word)}</button>`).join("");
   $("#answers").querySelectorAll("button").forEach(b=>b.onclick=()=>answer(b,q));
   $("#feedback").textContent="";$("#feedback").className="feedback";$("#scoreLabel").textContent=`Punteggio: ${score}`;
   $("#nextBtn").disabled=true;$("#nextBtn").textContent=index===questions.length-1?"Vedi risultato →":"Prossima domanda →";
 }
 function answer(btn,q){
   if(locked)return;locked=true;const correct=btn.dataset.answer===q.word;
   if(correct)score++;
   $("#answers").querySelectorAll("button").forEach(b=>{b.disabled=true;if(b.dataset.answer===q.word)b.classList.add("correct");else if(b===btn)b.classList.add("wrong");});
   const fb=$("#feedback");fb.className="feedback "+(correct?"good":"bad");fb.textContent=correct?"✓ Corretto!":`✕ Non proprio. La risposta corretta è “${q.word}” (${q.translation}).`;
   $("#scoreLabel").textContent=`Punteggio: ${score}`;$("#nextBtn").disabled=false;
   if(game==="speed"&&seconds<=0)finish();
 }
 function finish(){
   clearInterval(timer);$(".quiz-panel").classList.add("hidden");$("#resultPanel").classList.remove("hidden");
   $("#progressBar").style.width="100%";const total=questions.length;const pct=Math.round(score/total*100);
   $("#resultTitle").textContent=pct>=80?"Ottimo lavoro!":pct>=50?"Buon lavoro!":"Continua ad allenarti!";
   $("#resultText").textContent=`Hai completato la sessione con ${pct}% di risposte corrette.`;
   $("#resultScore").textContent=`${score} / ${total}`;
 }
})();