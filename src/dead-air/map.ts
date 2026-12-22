import { exits } from './branches'
import { consequence, type Scene } from './story'

// Each row is a story beat. Lanes in the same row are alternative paths.
// Optional evidence can be collected in a different order on the phone.
type Stop = [Scene, string]
type Act = {title:string; question:string; rows:Stop[][][]}
export const acts: Act[] = [
  {title:'The voice', question:'Is Renz really in trouble?', rows:[
    [[['shift','Merly needs a favor'],['ticket','Find the navy order'],['pickup','Send Renz the ticket']]],
    [[['note','A voice you know'],['request','₱18,500 for a crash']]],
    [[['photo','Photo'],['draft','Wallet draft'],['source','Source details'],['missed','Voicemail']]],
    [
      [['blocked','Block sender'],['joel','Joel at court'],['mother','Lina at home'],['court','Reach Renz']],
      [['paid','Send ₱18,500'],['callback','Renz calls'],['refund','Ask for refund'],['breach','Share code'],['report','Lock & report']],
    ],
    [[['family','Merly offers ₱9,250']]],
  ]},
  {title:'The second ask', question:'Who else might pay?', rows:[
    [[['screen','Merly’s wallet'],['protected','Block if still open']]],
    [[['safe','Warn by text']],[['warnedByPhone','Warn by phone']]],
    [[['lead','A new club collection']]],
    [[['page','Open the copied post'],['flagged','Report early']]],
    [[['coach','Tess confirms they paid']]],
    [[['filed','Report after calling']]],
    [[['team','June post']],[['spoken','No link']],[['echo','Live link']]],
    [[['order','Back to the fabric order']]],
  ]},
  {title:'The promise', question:'Can a stranger know the right answer?', rows:[
    [[['reserved','Book pickup for seven']]],
    [[['question','Test a family secret']]],
    [[['relay','Name a backup']],[['plan','Anyone nearby']]],
    [[['dawn','Breakfast together'],['dispatch','A text asks for a deposit']]],
    [[['reply','Quiz the sender']]],
    [[['stall','Call Mila']],[['wait','Check at stall']]],
    [[['review','See what changed']]],
  ]},
]
export const optional = new Set<Scene>(['photo','draft','source','missed','blocked','joel','mother','callback','refund','breach','screen','protected','page','flagged','filed','question','reply'])

const start:Scene[]=['shift','ticket','pickup','note','request']
const end:Scene[]=['order','reserved','relay','plan','dawn','dispatch']
export const examples: [string,Scene[]][] = [
  ['Call back',[...start,'missed','joel','court','family','warnedByPhone','lead','coach','spoken','team',...end,'stall','review']],
  ['Pay & recover',[...start,'draft','paid','refund','breach','report','family','safe','lead','page','flagged','coach','team',...end,'wait','review']],
  ['Withdraw a link',[...start,'blocked','court','family','safe','lead','page','coach','echo','spoken','team','order','reserved','question','plan','dawn','dispatch','reply','stall','review']],
]

// Breadth-first exploration uses actual player choices, including atomic
// outcomes (e.g. reaching Renz opens the family chapter in the same turn).
// A map jump is a sample path. The inspector preserves the exact history.
export function samples() {
  const routes = new Map<Scene,Scene[]>([['shift',['shift']]])
  const queue:Scene[][]=[['shift']]
  const seen=new Set<string>()
  for(const path of queue) {
    const key=[path.at(-1),...(['blocked','page','flagged','draft','reserved'] as Scene[]).filter(id=>path.includes(id))].join('.')
    if(seen.has(key)) continue
    seen.add(key)
    for(const {id,trail} of exits(path)) {
      if(!routes.has(id)) routes.set(id,trail)
      queue.push(trail)
    }
  }
  return routes
}

const routes=samples()

// A shared destination isn't a second decision. For instance, a player
// who retracted the link didn't also choose a clean warning.
export function chosen(path:Scene[],id:Scene) {
  if(id==='team' && path.includes('spoken')) return false
  if(id==='spoken' && path.includes('echo')) return false
  if(id==='plan' && path.includes('relay')) return false
  return path.includes(id)
}

export function jump(path:Scene[],id:Scene) {
  if(!chosen(path,id)) return routes.get(id)!
  return rewind(path,id)
}

// Rewind can include a known consequence. Never infer a completed call
// from a legacy save that contains only the dial event.
export function rewind(path:Scene[],id:Scene) {
  const index=path.indexOf(id)
  const paired=consequence[id] && path[index+1]===consequence[id]
  return path.slice(0,index+(paired?2:1))
}

export function outcomes(path:Scene[]) {
  const has=(id:Scene)=>path.includes(id)
  const voice=has('breach') ? 'Rent short. A new device signed in.'
    : has('paid') ? 'Rent short by ₱16,754.'
    : has('court') && has('family') ? 'Renz is safe. Rent is covered.' : 'The rent is at stake.'
  const club=has('late') ? 'Merly paid. The fittings are postponed.'
    : has('echo') ? has('spoken') ? 'Link withdrawn. Nico’s dad didn’t pay.' : 'A parent tapped the link. A correction is needed.'
    : has('team') ? 'Parents warned without a live payment link.'
    : has('coach') ? 'Tess confirms the parents paid in June.' : 'The parents’ fabric money is at stake.'
  const order=has('stall') ? 'Mila denies asking for a deposit.'
    : has('wait') ? 'Renz checks in person. No deposit.'
    : has('dispatch') ? 'The ticket number matches.' : 'Renz needs the fabric before class.'
  return [voice,club,order]
}
