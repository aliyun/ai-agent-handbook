import { loadCatalog } from './catalog.mjs'
export default {
  watch:['../../../problems/catalog*.json','../../../problems/answers.mjs','../../../en/problems/q*.md',
    '../atlas/*.json','../atlas/model.mjs','../../../challenges/levels.mjs'],
  load(){return loadCatalog()}
}
