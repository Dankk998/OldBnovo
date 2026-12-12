// Dados do cardápio (copiados do pedir.delivery/app/oldsmash em 12/12/2026). Preços sujeitos a confirmação.
export const PEDIR_URL = 'https://pedir.delivery/app/oldsmash/menu';
export const WHATSAPP = '5573991983484'; // (73) 99198-3484

// camadas de baixo para cima, entre o pão de baixo e o de cima. "ilustrativo": a ordem real na chapa pode variar.
const TODOS = [
  { id:'classico',  nome:'Clássico Smash', preco:24, desc:'Pão fofinho selado na chapa, blend de carne 80g e queijo cheddar derretido.', layers:['patty','cheddar'] },
  { id:'smashinho', nome:'Smashinho', preco:28, desc:'Hambúrguer de 80g, cheddar derretido, tiras crocantes de bacon e maionese de cream cheese.', layers:['patty','cheddar','bacon','mayo_cream'] },
  { id:'chicken',   nome:'Chicken Crispy', preco:28, desc:'100g de frango empanado crocante, molho especial levemente apimentado, gergelim, alface, tomate e cebola roxa.', layers:['molho_especial','frango','alface','tomate','cebola_roxa'] },
  { id:'fresh',     nome:'Fresh Smash 2.0', preco:33, desc:'Dois blends de 80g, muçarela, maionese de sriracha com mel, alface americana, tomate e cebola roxa.', layers:['patty','mucarela','patty','mucarela','mayo_sriracha','alface','tomate','cebola_roxa'] },
  { id:'big',       nome:'Big Smash', preco:33, desc:'Dois blends de 80g, cheddar derretido, alface americana e molho especial exclusivo.', layers:['patty','cheddar','patty','cheddar','molho_especial','alface'] },
  { id:'old',       nome:'Old Smash', preco:35, desc:'Dois blends de 80g, cheddar derretido, bacon em tiras e maionese de cream cheese.', layers:['patty','cheddar','patty','cheddar','bacon','mayo_cream'] },
  { id:'fcheddar',  nome:'F# Cheddar Bacon', preco:35, desc:'Dois blends de 80g, cheddar derretido, creme de cheddar e bacon em cubos.', layers:['patty','cheddar','patty','cheddar','creme_cheddar','bacon_cubos'] },
  { id:'rennet',    nome:'Rennet Smash', preco:37, desc:'Dois smash de 80g, queijo coalho e muçarela, chips de mandioca, cebola caramelizada no melaço e bacon.', layers:['patty','coalho','patty','mucarela','chips','cebola_caramelizada','bacon'] },
  { id:'oklahoma',  nome:'Oklahoma Smash', preco:38, desc:'Dois blends smash de 80g, cebola na chapa, cheddar, maionese da casa e bacon em tiras.', layers:['cebola_chapa','patty','cheddar','patty','cheddar','bacon','mayo_casa'] },
  { id:'boom',      nome:'Boom Smash', preco:38, desc:'Dois smash de 80g, muçarela, banana frita, geleia de pimenta, bacon em cubos, rúcula, tomate e fondue de provolone.', layers:['patty','mucarela','patty','mucarela','banana','geleia','bacon_cubos','rucula','tomate','fondue'] },
  { id:'champy',    nome:'Champy Smash', preco:39, desc:'Dois smash de 80g, muçarela, cupim desfiado com barbecue, maionese aioli e bacon crocante.', layers:['patty','mucarela','patty','mucarela','cupim','aioli','bacon'] },
  { id:'huge',      nome:'Huge Smash', preco:42, desc:'Três smash de 80g, cheddar derretido, bacon em cubos, cebola caramelizada e maionese especial da casa.', layers:['patty','cheddar','patty','cheddar','patty','cheddar','bacon_cubos','cebola_caramelizada','mayo_casa'] },
];
export const BURGERS = TODOS.filter(b=>b.id==='old');

// adicionais (versão A). layer = camada(s) 3D que entram no hambúrguer.
export const EXTRAS = [
  { id:'bacon',  nome:'Bacon', preco:6, layers:['bacon'] },
  { id:'carne',  nome:'Carne + queijo', preco:8, layers:['patty','cheddar'] },
  { id:'cheddar',nome:'Cheddar', preco:4, layers:['cheddar'] },
  { id:'cebola', nome:'Cebola caramelizada', preco:4, layers:['cebola_caramelizada'] },
  { id:'rucula', nome:'Rúcula', preco:2, layers:['rucula'] },
  { id:'banana', nome:'Banana frita', preco:3, layers:['banana'] },
  { id:'m_casa', nome:'Maionese da casa', preco:4, layers:['mayo_casa'] },
  { id:'m_cream',nome:'Maionese cream cheese', preco:4, layers:['mayo_cream'] },
  { id:'m_sri',  nome:'Maionese de sriracha e mel', preco:4, layers:['mayo_sriracha'] },
  { id:'m_big',  nome:'Molho especial Big', preco:4, layers:['molho_especial'] },
  { id:'m_aioli',nome:'Maionese de aioli', preco:4, layers:['aioli'] },
];

export const LAYER_NAMES = {
  patty:'Blend de carne 80g', cheddar:'Queijo cheddar', mucarela:'Muçarela', coalho:'Queijo coalho', bacon:'Bacon em tiras', bacon_cubos:'Bacon em cubos',
  alface:'Alface', tomate:'Tomate', cebola_roxa:'Cebola roxa', cebola_caramelizada:'Cebola caramelizada', cebola_chapa:'Cebola na chapa',
  mayo_casa:'Maionese da casa', mayo_cream:'Maionese de cream cheese', mayo_sriracha:'Maionese de sriracha e mel', molho_especial:'Molho especial', aioli:'Maionese aioli',
  creme_cheddar:'Creme de cheddar', fondue:'Fondue de provolone', rucula:'Rúcula', banana:'Banana frita', geleia:'Geleia de pimenta', chips:'Chips de mandioca',
  cupim:'Cupim desfiado', frango:'Frango empanado'
};

// ordem em que os adicionais entram no empilhamento (carne+queijo entra logo após o último queijo/carne)
export const EXTRA_ORDER = ['carne','cheddar','cebola','banana','bacon','rucula','m_casa','m_cream','m_sri','m_big','m_aioli'];
export function layersWithExtras(base, extraIds){
  let layers = base.slice();
  const ids = EXTRA_ORDER.filter(i=>extraIds.includes(i));
  for(const id of ids){
    const e = EXTRAS.find(x=>x.id===id);
    if(id==='carne' || id==='cheddar'){
      // logo depois do último queijo/carne
      let idx = -1; layers.forEach((l,i)=>{ if(l==='patty'||l==='cheddar'||l==='mucarela'||l==='coalho') idx=i; });
      layers.splice(idx+1,0,...e.layers);
    } else layers.push(...e.layers);
  }
  return layers;
}
export const brl = n => 'R$ ' + n.toFixed(2).replace('.',',');
