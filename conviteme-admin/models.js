/* Catálogo único de modelos Convite.me.
 * A ordem de colors é compatível com os 12 campos de personalização do editor.
 * Para adicionar um tema, cadastre-o somente neste arquivo.
 */
window.CONVITEME_MODELS = [
  { id:"jardim-encantado", name:"Jardim Encantado", category:"Aniversário infantil", icon:"✿", description:"Uma identidade delicada, floral e alegre, com tons suaves e detalhes românticos.", colors:["#18243d","#f6f1e9","#fffdf9","#18243d","#18243d","#e2e6ed","#f2d8a7","#263247","#d98779","#d98779","#f2d8a7","#18243d"] },
  { id:"classico-elegante", name:"Clássico Elegante", category:"Celebrações especiais", icon:"✦", description:"Visual sofisticado e atemporal, com tons neutros e detalhes dourados.", colors:["#202b38","#f4f0e8","#fffdf9","#263746","#263746","#e5e0d7","#e8d9c2","#39424e","#b08b59","#b08b59","#e8d9c2","#202b38"] },
  { id:"ceu-de-baloes", name:"Céu de Balões", category:"Aniversário infantil", icon:"☁", description:"Uma composição leve e festiva, com cores suaves inspiradas no céu e nos balões.", colors:["#24415b","#f5f8fb","#ffffff","#315b78","#315b78","#e8eef5","#f5d58a","#34495e","#e89a8b","#e89a8b","#f5d58a","#24415b"] },
  { id:"safari-aventura", name:"Safari Aventura", category:"Aniversário infantil", icon:"🦁", description:"Tons de natureza, folhagens e aventura para uma comemoração cheia de descobertas.", colors:["#263729","#f2ead8","#fffaf0","#314a35","#314a35","#e6dfc9","#d9ad62","#3e4939","#b87945","#a96d3e","#e4c77e","#263729"] },
  { id:"princesa-encantada", name:"Princesa Encantada", category:"Aniversário infantil", icon:"♕", description:"Uma identidade delicada e mágica, com rosa, lavanda e detalhes de brilho.", colors:["#4b3557","#fbf0f6","#fffafd","#684b73","#684b73","#f0dce9","#e9c5d6","#51445a","#d78eae","#c77da0","#f0d19a","#4b3557"] },
  { id:"fundo-do-mar", name:"Fundo do Mar", category:"Aniversário infantil", icon:"🐚", description:"Azuis oceânicos e tons de água para uma celebração fresca e divertida.", colors:["#123c58","#e8f5f6","#ffffff","#15516c","#15516c","#d4edf0","#f2cf91","#234858","#39a6a5","#258d9a","#f2cf91","#123c58"] },
  { id:"espaco-sideral", name:"Espaço Sideral", category:"Aniversário infantil", icon:"🚀", description:"Uma viagem pelo universo com azul profundo, violeta e pontos luminosos.", colors:["#171a3b","#eeeffa","#ffffff","#292b60","#292b60","#dcdcf2","#f0cf75","#343650","#8176cf","#655ab5","#f0cf75","#171a3b"] },
  { id:"ursinho-carinhoso", name:"Ursinho Carinhoso", category:"Chá de bebê e infantil", icon:"🧸", description:"Tons aconchegantes de areia, caramelo e creme para momentos cheios de carinho.", colors:["#514034","#f3e9dc","#fffaf4","#66503f","#66503f","#e8dccc","#d9b98e","#594b40","#b98c63","#a97850","#e5cba7","#514034"] }
];


/* Linguagem visual para os novos pedidos (featureSetVersion 2).
   Os convites existentes preservam seus ícones e conteúdo anteriores. */
const CONVITEME_VISUALS = {
  "jardim-encantado": { date:"🌸", time:"🦋", location:"📍", checklist:"🌷", gifts:"🎁" },
  "classico-elegante": { date:"📅", time:"🕰️", location:"📍", checklist:"✨", gifts:"🎁" },
  "ceu-de-baloes": { date:"🎈", time:"⏰", location:"📍", checklist:"🎉", gifts:"🎁" },
  "safari-aventura": { date:"🗓️", time:"⏰", location:"📍", checklist:"🦁", gifts:"🎁" },
  "princesa-encantada": { date:"👑", time:"🕰️", location:"📍", checklist:"🪄", gifts:"🎁" },
  "fundo-do-mar": { date:"🐚", time:"🐠", location:"📍", checklist:"🌊", gifts:"🎁" },
  "espaco-sideral": { date:"🌙", time:"🪐", location:"📍", checklist:"🚀", gifts:"🎁" },
  "ursinho-carinhoso": { date:"🧸", time:"⏰", location:"📍", checklist:"💛", gifts:"🎁" }
};
window.CONVITEME_MODELS = window.CONVITEME_MODELS.map(model => ({
  ...model,
  visual: CONVITEME_VISUALS[model.id] || { date:"📅", time:"⏰", location:"📍", checklist:"📌", gifts:"🎁" }
}));
