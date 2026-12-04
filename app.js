const meals = [
 {title:"Café da manhã",hint:"Escolha uma opção de pão ou tapioca. Os demais itens compõem a refeição.",groups:[
  {name:"Pão ou tapioca — escolha 1",type:"one",items:["1 pão francês","2 fatias de pão de forma (integral com fibras ou fermentação natural)","3 colheres rasas de goma de tapioca (45 g)"]},
  {name:"Acompanhamentos",type:"many",items:["2 ovos","1 fatia de queijo mussarela (20 g)","½ mamão papaia (60 g)","1 xícara de café com leite (200 ml)"]}
 ]},
 {title:"Colação",hint:"Escolha uma das frutas.",groups:[{name:"Fruta — escolha 1",type:"one",items:["1 banana (40 g)","1 maçã (130 g)"]}]},
 {title:"Almoço",hint:"Escolha 1 proteína e 1 acompanhamento de carboidrato. Feijão e vegetais conforme o plano.",groups:[
  {name:"Proteína — escolha 1",type:"one",items:["120 g de frango","80 g de carne","120 g de tilápia"]},
  {name:"Carboidrato — escolha 1",type:"one",items:["100 g de arroz branco","100 g de macarrão","120 g de batata inglesa"]},
  {name:"Acompanhamentos",type:"many",items:["100 g de feijão","50 g de brócolis","50 g de cenoura"]}
 ]},
 {title:"Lanche",hint:"Monte conforme as opções do seu plano alimentar.",groups:[
  {name:"Base",type:"one",items:["2 fatias de pão de forma","Opção doce: panqueca de banana (ver abaixo)"]},
  {name:"Recheio — escolha 1 se usar pão",type:"one",items:["60 g de sardinha em lata","45 g de atum em óleo","50 g de frango desfiado","1 ovo"]},
  {name:"Complemento — escolha 1 se usar pão",type:"one",items:["30 g de requeijão light (1 colher de sopa cheia)","1 colher de sopa de maionese light"]},
  {name:"Suplemento",type:"many",items:["30 g de whey"]}
 ]},
 {title:"Opção doce — Panqueca de banana",hint:"Alternativa doce para o lanche.",groups:[{name:"Ingredientes",type:"many",items:["1 banana prata","20 g de farelo de aveia","1 ovo","Canela em pó a gosto","5 gotas de adoçante"]}]},
 {title:"Jantar",hint:"Escolha 1 proteína e 1 acompanhamento de carboidrato. Feijão e vegetais conforme o plano.",groups:[
  {name:"Proteína — escolha 1",type:"one",items:["120 g de frango","80 g de carne","120 g de tilápia"]},
  {name:"Carboidrato — escolha 1",type:"one",items:["100 g de arroz branco","100 g de macarrão","120 g de batata inglesa"]},
  {name:"Acompanhamentos",type:"many",items:["100 g de feijão","50 g de brócolis","50 g de cenoura"]}
 ]},
 {title:"Substituição do jantar — Hambúrguer",hint:"Opção para substituir o jantar, conforme a orientação recebida.",groups:[{name:"Itens",type:"many",items:["180 g de carne de hambúrguer","12 g de maionese light","1 fatia de mussarela (20 g)","250 ml de Coca-Cola Zero"]}]}
];
const $=s=>document.querySelector(s);
const dateInput=$("#dayDate"), mealsRoot=$("#meals");
const today=new Date(); const localDate=d=>{const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
dateInput.value=localDate(today);
let currentKey=dateInput.value;
const keyFor=d=>"mealcheck-"+d;
const load=d=>JSON.parse(localStorage.getItem(keyFor(d))||'{"selected":{},"notes":""}');
const save=(d,data)=>localStorage.setItem(keyFor(d),JSON.stringify(data));
function render(){
 currentKey=dateInput.value; const data=load(currentKey); mealsRoot.innerHTML="";
 meals.forEach((meal,mi)=>{
  const card=document.createElement("article");card.className="meal";
  const head=document.createElement("div");head.className="meal-head";
  const h=document.createElement("h2");h.textContent=meal.title;head.append(h);
  const count=meal.groups.reduce((n,g,gi)=>n+g.items.filter((_,ii)=>data.selected[`${mi}-${gi}-${ii}`]).length,0);
  const badge=document.createElement("span");badge.textContent=count?"Em andamento":"Pendente";head.append(badge);card.append(head);
  const hint=document.createElement("p");hint.className="hint";hint.textContent=meal.hint;card.append(hint);
  meal.groups.forEach((group,gi)=>{
   const wrap=document.createElement("div");wrap.className="option-group";
   const title=document.createElement("p");title.className="group-title";title.textContent=group.name;wrap.append(title);
   group.items.forEach((item,ii)=>{
    const id=`${mi}-${gi}-${ii}`,label=document.createElement("label");label.className="choice";
    const input=document.createElement("input");input.type=group.type==="one"?"radio":"checkbox";input.name=`${mi}-${gi}`;input.checked=!!data.selected[id];
    input.addEventListener("change",()=>{
     const fresh=load(currentKey);
     if(group.type==="one") group.items.forEach((_,j)=>delete fresh.selected[`${mi}-${gi}-${j}`]);
     if(input.checked) fresh.selected[id]=true; else delete fresh.selected[id];
     save(currentKey,fresh);render();
    });
    const text=document.createElement("span");text.textContent=item;label.append(input,text);wrap.append(label);
   });card.append(wrap);
  });mealsRoot.append(card);
 });
 $("#notes").value=data.notes||"";updateProgress(data);renderHistory();
}
function updateProgress(data){
 let done=0,total=0;
 meals.forEach((m,mi)=>m.groups.forEach((g,gi)=>{
  const selected=g.items.filter((_,ii)=>data.selected[`${mi}-${gi}-${ii}`]).length;
  total+=g.type==="one"?1:g.items.length;done+=g.type==="one"?Math.min(selected,1):selected;
 }));
 const pct=total?Math.round(done/total*100):0;$("#progressText").textContent=pct+"%";$("#progressBar").style.width=pct+"%";$("#progressDetail").textContent=`${done} de ${total} itens/opções marcados`;
}
function renderHistory(){
 const root=$("#historyList");root.innerHTML="";
 for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()-i);const ds=localDate(d),data=load(ds);
  let groups=0,complete=0;meals.forEach((m,mi)=>m.groups.forEach((g,gi)=>{groups++;if(g.items.some((_,ii)=>data.selected[`${mi}-${gi}-${ii}`]))complete++}));
  if(complete||i<7){const row=document.createElement("div");row.className="history-day";const left=document.createElement("span");left.textContent=d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});const right=document.createElement("strong");right.textContent=`${complete}/${groups} grupos iniciados`;row.append(left,right);root.append(row)}
 }
}
$("#notes").addEventListener("input",e=>{const data=load(currentKey);data.notes=e.target.value;save(currentKey,data)});
dateInput.addEventListener("change",render);
$("#resetDay").addEventListener("click",()=>{if(confirm("Apagar as marcações e observações deste dia?")){localStorage.removeItem(keyFor(currentKey));render()}});
let deferredPrompt;const installBtn=$("#installBtn");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;installBtn.hidden=false});
installBtn.addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.hidden=true});
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
render();