(() => {
 const KEY="conviteme_admin_orders_v1";
 const $=id=>document.getElementById(id);
 const demo=[{id:"DEMO-001",client:"Mariana Costa",event:"Helena faz 6 anos",model:"Jardim Encantado",date:"2027-04-18",status:"Em produção",notes:"Exemplo ilustrativo — pode ser removido."}];
 let orders;
 try{orders=JSON.parse(localStorage.getItem(KEY)||"null");if(!Array.isArray(orders))orders=demo}catch{orders=demo}
 const save=()=>localStorage.setItem(KEY,JSON.stringify(orders));
 const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const dateFmt=s=>s?new Date(s+"T12:00:00").toLocaleDateString("pt-BR"):"—";
 const statusClass=s=>s==="Publicado"?"live":s==="Em produção"?"progress":s==="Aguardando aprovação"?"review":"";
 function render(){
  $("stat-total").textContent=orders.length;
  $("stat-progress").textContent=orders.filter(x=>x.status==="Em produção").length;
  $("stat-review").textContent=orders.filter(x=>x.status==="Aguardando aprovação").length;
  $("stat-live").textContent=orders.filter(x=>x.status==="Publicado").length;
  const q=$("search").value.toLowerCase(),filter=$("status-filter").value;
  const list=orders.filter(x=>(!filter||x.status===filter)&&[x.client,x.event,x.id].join(" ").toLowerCase().includes(q));
  $("empty").hidden=list.length>0;
  $("orders-body").innerHTML=list.map(x=>`<tr><td><strong>${escapeHtml(x.client)}</strong><small>${escapeHtml(x.event)} · ${escapeHtml(x.id)}</small></td><td>${escapeHtml(x.model)}</td><td>${dateFmt(x.date)}</td><td><span class="status ${statusClass(x.status)}">${escapeHtml(x.status)}</span></td><td><button class="action-link" data-id="${escapeHtml(x.id)}">Gerenciar →</button></td></tr>`).join("");
 }
 const orderDialog=$("order-dialog"),detailDialog=$("detail-dialog");
 $("new-order").addEventListener("click",()=>orderDialog.showModal());
 ["close-dialog","cancel-dialog"].forEach(id=>$(id).addEventListener("click",()=>orderDialog.close()));
 $("close-detail").addEventListener("click",()=>detailDialog.close());
 $("order-form").addEventListener("submit",e=>{
  e.preventDefault();const d=new FormData(e.currentTarget);
  orders.unshift({id:"CM-"+Date.now().toString().slice(-7),client:d.get("client").trim(),event:d.get("event").trim(),model:d.get("model"),date:d.get("date"),notes:d.get("notes").trim(),status:"Novo"});
  save();render();e.currentTarget.reset();orderDialog.close();
 });
 $("orders-body").addEventListener("click",e=>{
  const btn=e.target.closest("[data-id]");if(!btn)return;
  const item=orders.find(x=>x.id===btn.dataset.id);if(!item)return;
  $("detail-title").textContent=item.event;
  $("detail-content").innerHTML=`<div class="detail-row"><b>CLIENTE</b>${escapeHtml(item.client)}</div><div class="detail-row"><b>MODELO</b>${escapeHtml(item.model)}</div><div class="detail-row"><b>DATA DO EVENTO</b>${dateFmt(item.date)}</div><div class="detail-row"><b>OBSERVAÇÕES</b>${escapeHtml(item.notes||"Nenhuma observação.")}</div><div class="detail-row"><b>STATUS DA PRODUÇÃO</b><select id="change-status"><option> Novo</option><option>Em produção</option><option>Aguardando aprovação</option><option>Publicado</option></select></div><div class="detail-row"><b>PRÓXIMA ETAPA</b>Após definir o conteúdo, conectaremos este pedido à personalização e publicação do convite.</div>`;
  const sel=$("change-status");sel.value=item.status;sel.addEventListener("change",()=>{item.status=sel.value.trim();save();render();detailDialog.close()});detailDialog.showModal();
 });
 $("search").addEventListener("input",render);$("status-filter").addEventListener("change",render);
 if(!localStorage.getItem(KEY))save();
 render();
})();