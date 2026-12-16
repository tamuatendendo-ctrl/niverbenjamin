(() => {
  const $ = id => document.getElementById(id);
  const cfg = window.CONVITEME_SUPABASE || {};
  const ready = cfg.url && cfg.anonKey && !cfg.url.includes("SEU-PROJETO") && !cfg.anonKey.includes("SUA_CHAVE");
  const client = ready && window.supabase ? window.supabase.createClient(cfg.url,cfg.anonKey) : null;
  const id = new URLSearchParams(location.search).get("id");
  let order = null, eventConfig = {};
  const form = $("custom-form");
  const val = name => form.elements[name]?.value ?? "";
  const set = (name,value) => { if(form.elements[name] != null && value != null) form.elements[name].value=value; };
  const checked = name => !!form.elements[name]?.checked;
  const setCheck = (name,value) => { if(form.elements[name]) form.elements[name].checked=!!value; };
  const error = message => { $("editor-error").textContent=message; $("editor-error").classList.toggle("visible",!!message); $("editor-error").classList.remove("success"); };
  const published = url => {
    const el=$("editor-error");
    el.replaceChildren(document.createTextNode("Convite publicado com sucesso. "));
    const link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener";link.textContent="Abrir convite publicado";
    el.appendChild(link);el.classList.add("visible","success");
  };
  const dateLabel = date => { if(!date)return ""; return new Date(date+"T12:00:00").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"}); };
  const themePresets={
    "Jardim Encantado":["#51466f","#d889a8","#f4d98b","#fbf7f1"],
    "Clássico Elegante":["#263746","#b08b59","#e8d9c2","#f8f5ef"],
    "Céu de Balões":["#315b78","#e89a8b","#f5d58a","#f5f8fb"]
  };
  function makeConfig(){
    const date=val("date"),time=val("time")||"15:00";
    return {
      brand:"Convite.me",eventType:val("eventType")||"Evento",
      theme:{primary:val("primary"),accent:val("accent"),highlight:val("highlightColor"),background:val("background"),text:"#514b5b",fontHeading:"DM Serif Display",fontBody:"Manrope"},
      intro:{eyebrow:"Um convite especial",title:val("name")||"Você está convidado!",message:val("introMessage"),button:"ABRIR CONVITE",envelopeLabel:val("name")},
      event:{title:val("name"),name:val("name"),highlight:val("highlight"),description:val("description"),date:date?date+"T"+time+":00-03:00":"",dateLabel:dateLabel(date),timeLabel:time? "Às "+time:"",venue:val("venue"),address:val("address"),heroImage:eventConfig.event?.heroImage||"",backgroundVideo:"",video:eventConfig.event?.video||"",music:eventConfig.event?.music||""},
      sections:{countdown:checked("countdown"),gallery:false,video:!!(eventConfig.event?.video),music:!!(eventConfig.event?.music),gifts:false},
      gallery:[],gifts:[],rsvp:{enabled:checked("rsvpEnabled"),phone:val("phone"),message:"Olá! Confirmo minha presença no evento."},
      map:{enabled:checked("mapEnabled"),url:val("mapUrl")},footer:val("footer")
    };
  }
  function preview(){
    const config=makeConfig();
    $("invite-preview").src="preview.html#"+encodeURIComponent(JSON.stringify(config));
  }
  function hydrate(){
    const c=eventConfig||{},e=c.event||{},t=c.theme||{},i=c.intro||{},r=c.rsvp||{},m=c.map||{},s=c.sections||{};
    set("model",order.model_name||"Jardim Encantado");set("eventType",c.eventType||"Aniversário infantil");
    set("name",e.name||order.event_name);set("highlight",e.highlight||"Vamos comemorar!");set("description",e.description||"Venha compartilhar esse momento especial conosco.");
    set("date",e.date?.slice(0,10)||order.event_date);set("time",e.date?.slice(11,16)||"15:00");set("venue",e.venue||"");set("address",e.address||"");
    set("primary",t.primary||"#51466f");set("accent",t.accent||"#d889a8");set("highlightColor",t.highlight||"#f4d98b");set("background",t.background||"#fbf7f1");
    set("introMessage",i.message||"Preparamos um momento especial para celebrar. Será uma alegria ter você com a gente.");
    set("footer",c.footer||"Sua presença é o presente mais especial!");\n    set("giftsText",(c.gifts||[]).join("\\n"));
    setCheck("countdown",s.countdown!==false);setCheck("rsvpEnabled",!!r.enabled);set("phone",r.phone||"");setCheck("mapEnabled",!!m.enabled);set("mapUrl",m.url||"");
    $("hero-current").textContent=e.heroImage?"Imagem principal já enviada.":"Nenhuma imagem enviada.";
    $("video-current").textContent=e.video?"Vídeo já enviado.":"Nenhum vídeo enviado.";
    $("music-current").textContent=e.music?"Música já enviada.":"Nenhuma música enviada.";\n    $("gallery-current").textContent=(c.gallery||[]).length?c.gallery.length+" foto(s) na galeria.":"Nenhuma foto enviada.";
    preview();
  }
  async function upload(file,kind){
    if(!file)return null;
    if(file.size>50*1024*1024)throw new Error("O arquivo excede o limite de 50 MB.");
    const safe=file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g,"-").slice(-90);
    const path=order.id+"/"+kind+"-"+Date.now()+"-"+safe;
    const {error:upError}=await client.storage.from("conviteme-media").upload(path,file,{upsert:false,contentType:file.type});
    if(upError)throw upError;
    return client.storage.from("conviteme-media").getPublicUrl(path).data.publicUrl;
  }
  async function save(){
    if(!client||!order)throw new Error("Conexão ou pedido indisponível.");
    const saveButtons=[$("save-top"),form.querySelector('[type="submit"]')];saveButtons.forEach(b=>{b.disabled=true;b.textContent="Salvando…";});
    try{
      const config=makeConfig();
      const hero=await upload(form.elements.heroFile.files[0],"hero");\n      const galleryFiles=Array.from(form.elements.galleryFiles.files||[]);\n      const galleryUploaded=await Promise.all(galleryFiles.map((file,index)=>upload(file,"gallery-"+index)));
      const video=await upload(form.elements.videoFile.files[0],"video");
      const music=await upload(form.elements.musicFile.files[0],"music");
      if(hero)config.event.heroImage=hero;\n      config.gallery=[...(eventConfig.gallery||[]),...galleryUploaded.filter(Boolean)];\n      config.sections.gallery=config.gallery.length>0;
      else config.event.heroImage=eventConfig.event?.heroImage||"";
      if(video){config.event.video=video;config.sections.video=true;}
      if(music){config.event.music=music;config.sections.music=true;}
      const {error:dbError}=await client.from("orders").update({model_name:val("model"),event_name:val("name"),event_date:val("date"),event_config:config,status:order.status==="Novo"?"Em produção":order.status}).eq("id",order.id);
      if(dbError)throw dbError;
      eventConfig=config;order.event_config=config;order.event_name=val("name");order.event_date=val("date");
      form.elements.heroFile.value="";form.elements.galleryFiles.value="";form.elements.videoFile.value="";form.elements.musicFile.value="";
      hydrate();error("Personalização salva no pedido.");
    }finally{saveButtons.forEach((b,i)=>{b.disabled=false;b.textContent=i?"Salvar personalização":"Salvar alterações";});}
  }

  async function publish(){
    if(!client||!order)throw new Error("Conexão ou pedido indisponível.");
    await save();
    const slug=order.public_slug || ((val("name").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,42)||"convite")+"-"+order.id);
    const publicUrl=location.origin+"/conviteme-admin/convite.html?slug="+encodeURIComponent(slug);
    const {error:pubError}=await client.from("orders").update({public_slug:slug,published_url:publicUrl,status:"Publicado"}).eq("id",order.id);
    if(pubError)throw pubError;
    order.public_slug=slug;order.published_url=publicUrl;order.status="Publicado";
    published(publicUrl);
  }
  async function init(){
    if(!id){error("Pedido não informado.");return;}
    if(!client){error("Supabase ainda não configurado. É necessário conectar o projeto e aplicar as migrações 001 e 002.");return;}
    const {data:{session}}=await client.auth.getSession();
    if(!session){location.href="index.html";return;}
    const {data:profile,error:profileError}=await client.from("admin_profiles").select("role").eq("user_id",session.user.id).maybeSingle();
    if(profileError||!profile){await client.auth.signOut();location.href="index.html";return;}
    const {data,error:loadError}=await client.from("orders").select("*").eq("id",id).single();
    if(loadError){error("Não foi possível carregar o pedido: "+loadError.message);return;}
    order=data;eventConfig=data.event_config||{};$("editor-title").textContent="Personalizar: "+data.event_name;hydrate();
  }
  form.addEventListener("input",preview);form.addEventListener("change",preview);
  form.elements.model.addEventListener("change",()=>{const p=themePresets[val("model")];if(p){["primary","accent","highlightColor","background"].forEach((n,i)=>set(n,p[i]));preview();}});
  form.addEventListener("submit",async e=>{e.preventDefault();try{await save()}catch(err){error("Falha ao salvar: "+(err.message||err))}});
  $("save-top").addEventListener("click",async()=>{try{await save()}catch(err){error("Falha ao salvar: "+(err.message||err))}});
  $("publish-top").addEventListener("click",async()=>{try{await publish()}catch(err){error("Falha ao publicar: "+(err.message||err))}});
  $("back-button").addEventListener("click",()=>location.href="index.html");
  init().catch(e=>error(e.message||"Erro ao iniciar editor."));
})();