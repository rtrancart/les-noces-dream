// Integration checks against the public API: bun supabase/tests/filtres-sous-categories.ts
import { createClient } from '@supabase/supabase-js';
import { strict as assert } from 'node:assert';
const client = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);
const mere = 'ef074e8a-6666-489e-9c94-6b56ceea8994';
async function options(extra = {}) {
  const { data, error } = await client.rpc('compter_options_filtres', { p_categorie_mere: mere, ...extra });
  assert.equal(error, null); return data;
}
const all = await options();
assert(all.some(x => x.champ === 'type_de_service' && x.option === 'Buffet' && x.nb_champ >= 5));
console.log('PASS mère : questions des enfants');
assert.equal(new Set(all.map(x => `${x.champ}:${x.option}`)).size, all.length);
console.log('PASS aucun doublon');
const child = await options({p_categorie_fille:'f929dcda-7726-4f40-a97c-dfd77860f27f'});
assert(child.some(x => x.champ === 'type_de_service')); assert(!child.some(x => x.champ === 'creations_proposees'));
console.log('PASS sous-catégorie : questions propres sans celles des sœurs');
const filtered = await options({p_champs:{type_de_service:['Buffet']}});
for (const x of all) assert.equal(filtered.find(y => y.champ === x.champ && y.option === x.option)?.nb_champ, x.nb_champ);
console.log('PASS seuils stables après filtrage');
const {data: results,error} = await client.rpc('filtrer_prestataires',{p_categorie_mere:mere,p_champs:{type_de_service:['Buffet']},p_limite:1});
assert.equal(error,null);
assert.equal(all.find(x => x.champ==='type_de_service' && x.option==='Buffet').nb, results?.[0]?.nb_total ?? 0);
console.log('PASS compteur Buffet exact');
console.log('Filtres visibles Traiteur:',new Set(all.filter(x=>!x.champ.startsWith('__')&&x.nb_champ>=5).map(x=>x.champ)).size);
