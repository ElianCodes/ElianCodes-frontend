// Standalone Dutch travel-card adapter, derived from the first trial's suggest.mjs.
// Rules were developed with the original conversation visible. No external state.
// All quantities are stored as decimal strings except the readable flight label.

// Domain vocabulary. The first spelling in each group is the display value.
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[’‘]/g, "'").replace(/[-‐‑–—]/g, ' ').replace(/\s+/g, ' ').trim()
const esc = s => s.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&')
function lexicon(groups) {
  const values = new Map()
  for (const group of groups.split(/[,;\n]/).map(g => g.trim()).filter(Boolean)) {
    const aliases = group.split('|')
    for (const a of aliases) values.set(fold(a), aliases[0])
  }
  const phrases = [...values.keys()].sort((a,b) => b.length-a.length).map(esc)
  const pattern = new RegExp('\\b(?:' + phrases.join('|') + ')\\b','g')
  return function* (s) {
    for (const m of s.matchAll(pattern)) yield [m.index, values.get(m[0]), m[0]]
  }
}

const places = lexicon([
  'belgië|belgium,nederland|holland,luxemburg,frankrijk|france,duitsland|germany,zwitserland,oostenrijk,italië|italy|italia',
  'spanje|spanje vasteland|spain|españa,portugal,griekenland|greece,turkije|turkey|türkiye,malta,cyprus,albanië,kroatië|croatia,slovenië,slovakije|slowakije',
  'bosnië|bosnië en herzegovina,montenegro,servië,noord-macedonië|macedonië,bulgarije,roemenië,tsjechië,hongarije,polen,estland,letland,litouwen',
  'denemarken,noorwegen,zweden,finland,ijsland|iceland,ierland,schotland,engeland,wales,verenigd koninkrijk|groot brittannië|uk,georgië,armenië',
  'canarische eilanden|canarische,tenerife,lanzarote,gran canaria|grand canaria,fuerteventura,la palma,la gomera,ibiza,mallorca|majorca,menorca,formentera',
  'madeira,azoren,sicilië,sardinië,corsica,kreta|crete,rhodos|rhodes,kos,zakynthos|zante,corfu|korfoe,santorini,mykonos,lesbos,kefalonia,naxos,karpathos',
  'marokko|morocco,egypte|egypt,tunesië,kaapverdië|kaap verdië|cape verde,senegal,gambia,tanzania,zanzibar,kenia|kenya,zuid-afrika|zuidafrika|south africa',
  'namibië,botswana,uganda|oeganda,madagaskar|madagascar,mauritius,seychellen,malediven|maldiven|maldives,réunion|la réunion',
  'dubai,abu dhabi,verenigde arabische emiraten|vae|uae,oman,qatar,jordanië,israël,saudi-arabië|saoedi arabië',
  'thailand|thaïland,phuket,koh samui,bali,lombok,java,sumatra,indonesië|indonesia,sri lanka|srilanka,india,nepal,bhutan,vietnam|viet nam,cambodja|cambodia,laos,myanmar',
  'maleisië|malaysia,singapore,filipijnen|philippines|filippijnen,china,hongkong|hong kong,taiwan,japan,zuid-korea|zuidkorea,oezbekistan',
  'australië|australia,nieuw-zeeland|nieuwzeeland|new zealand,fiji,frans-polynesië,tahiti,bora bora',
  'verenigde staten|verenigde staten van amerika|amerika|usa|vs,canada,mexico,cuba,dominicaanse republiek|dominicaans republiek,jamaica,bahama’s|bahamas',
  'curaçao,aruba,bonaire,sint maarten,guadeloupe,martinique,barbados,puerto rico,costa rica|costarica,panama,belize,guatemala,nicaragua,honduras',
  'brazilië|brazil,argentinië,peru,chili,colombia,ecuador,bolivia,suriname,uruguay,venezuela'
].join(','))
const airports = lexicon('brussel|brussels|bruxelles|bru,zaventem,charleroi|crl|brussels south,antwerpen|antwerp|deurne,oostende|ostend,luik|liège,kortrijk,amsterdam|ams,schiphol,rotterdam,eindhoven|ein,maastricht,groningen,düsseldorf|dus airport,weeze,keulen|köln,frankfurt,dortmund,bremen,luxemburg,rijsel|lille,parijs|paris|cdg,londen|london')
const monthNames = 'januari februari maart april mei juni juli augustus september oktober november december'.split(' ')
const months = lexicon('januari|jan,februari|feb,maart|mrt,april|apr,mei,juni|jun,juli|jul,augustus|aug,september|sept|sep,oktober|okt,november|nov,december|dec')
const lodging = lexicon('hotel|hotels|hotelletje|sterrenhotel|boetiekhotel|boutique hotel,appartement|appartementje|appartementen|apartment|apart hotel|aparthotel,studio,villa,resort|resorts,vakantiehuis|vakantiehuisje|huisje|vakantiewoning|vakantiehuisjes,bungalow,chalet,camping|kamperen|tent,glamping,hostel|jeugdherberg,b&b|bed en breakfast|bed and breakfast|b & b,airbnb,guesthouse,lodge,cruise,vakantiepark,ryokan,riad,herberg,hut,pension,homestay,hostal,motel')
const meals = lexicon('all-in|all inclusive|all in|allin|allinclusive|alles inbegrepen|alles inclusief|volledig inbegrepen,halfpension|half pension|half board|ontbijt en diner|ontbijt en avondeten|ontbijt en avondmaal,volpension|vol pension|full board|drie maaltijden,ontbijt|ontbijtbuffet|logies en ontbijt|kamer met ontbijt,logies|enkel logies|alleen logies|zelf koken|zelfvoorzienend|zonder maaltijden|geen maaltijden|zonder eten|zonder ontbijt|geen ontbijt')
const flights = lexicon('rechtstreeks|rechtstreekse|direct|directe vlucht|directe vluchten|non stop|nonstop|zonder overstap|zonder overstappen|zonder tussenstop|zonder tussenstops|geen tussenstop|geen tussenstops|geen overstap|geen overstappen|niet overstappen|rechtstreekse vlucht|direct vliegen,tussenstop|tussenstops|overstap|overstappen|overstappen mag|met overstap,business class|businessclass|business klas,economy|economy class,premium economy,first class|eerste klasse,nachtvlucht,dagvlucht')

const small = 'nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien'.split(' ')
const tens = 'twintig dertig veertig vijftig zestig zeventig tachtig negentig'.split(' ')
const words = new Map(small.map((v,i)=>[v,i]))
for (const [i,t] of tens.entries()) {
  words.set(t,20+i*10)
  for (let j=1; j<=9; j++) words.set(small[j]+'en'+t,20+i*10+j)
}
function numberWord(w) {
  if (words.has(w)) return words.get(w)
  for (const [unit,n] of [['duizend',1000],['honderd',100]]) {
    const i = w.indexOf(unit)
    if (i<0) continue
    const a = i ? words.get(w.slice(0,i)) : 1
    const suffix = w.slice(i+unit.length).replace(/^en/,'')
    const b = suffix ? numberWord(suffix) : 0
    if (a && b>=0 && b<n) return a*n+b
  }
}
function normalizeNumbers(s) {
  return s.replace(/\b(?:anderhalf|anderhalve|een en een halve)\b/g,'1,5')
    .replace(/\b([a-z]+|\d+) (honderd|duizend)\b/g, (w,a,b) => words.has(a) ? a+b : /^\d+$/.test(a) ? String(+a*(b==='honderd'?100:1000)) : w)
    .replace(/\b([a-z]+duizend) ([a-z]+honderd[a-z]*)\b/g,'$1$2')
    .replace(/\b[a-z]+\b/g,w=>numberWord(w) ?? w)
    .replace(/\b(\d{1,3})(?:[. ](\d{3}))\b/g,'$1$2')
    .replace(/\b(\d+(?:[,.]\d+)?)\s*k\b/g,(_,n)=>String(Math.round(Number(n.replace(',','.'))*1000)))
}
const labels = {
  land:'land|bestemming|reisbestemming|locatie', maand:'maand|reismaand|vertrekmaand|periode',
  jaar:'jaar|reisjaar', dagen:'duur|reisduur|aantal dagen|lengte|reislengte', budget:'budget|totaalbudget|reisbudget|bedrag|prijs|limiet|prijsgrens|bovengrens',
  vertrek:'vertrek|vertrekplaats|vertrekluchthaven|luchthaven|vertrekstad|vliegveld',
  vlucht:'vlucht|vluchten|vluchtvoorkeur|tussenstops|overstappen|vliegen', verblijf:'verblijf|accommodatie|verblijfstype|hotel|logies|overnachting|overnachtingen|logement',
  eten:'eten|maaltijden|maaltijdplan|maaltijdformule|verzorging|pension|formule|maaltijdvoorkeur', rust:'rust|rustdagen|vrije dagen|dagen zonder activiteiten|aantal rustdagen'
}
const resetBefore = /\b(?:vergeet|schrap|wis|verwijder|reset|annuleer|zonder voorkeur voor|geen voorkeur(?: meer)? (?:voor|qua|wat betreft)|geen idee (?:van|over)|flexibel (?:qua|wat betreft|voor)|ongeacht|nog geen|eender welke)(?: (?:de|het|mijn|ons|onze|vorige|huidige|voorkeur|voor|qua|maar))* $/
const resetAfter = /^ (?:(?:kan|mag|moet) (?:er ?uit|weg|vervallen)|vervalt|weg|schrappen|wissen|vergeten|verwijderen|doet er niet toe|maakt (?:me |mij |ons )?(?:niets|niks|niet|weinig|geen verschil)(?: meer)?(?: uit)?|hoeft niet(?: meer)?|(?:is )?(?:(?:voorlopig|nog|gewoon|maar|even) )*(?:vrij te kiezen|onbekend|onbeslist|open|leeg|onbepaald|niet bekend|niet belangrijk|om het even|eender|flexibel|geen voorkeur))\b/
const rejection = /\b(?:(?:niet(?: meer)?|in plaats van|ipv|i\.p\.v\.|in ruil voor|geen)(?: naar| vanuit| in| uit| op| met)?|vervang|verander|wijzig)(?: (?:de|dat|die|het|mijn|ons|onze|vorige|huidige|1))* $/
function remove(left,right) {
  const tail = right.replace(/^[: ,]+/, ' ')
  return resetBefore.test(left) || resetAfter.test(tail) ||
    (/\b(?:haal|laat|neem)(?: (?:mijn|ons|onze|de|het|die|dat|voorkeur|voor|maar))* $/.test(left) &&
      /^ (?:(?:er|maar|nog|voorlopig|even|gewoon) )*(?:uit|eruit|weg|vallen|open|leeg|achterwege)\b/.test(tail))
}
function rejected(left,right) {
  return rejection.test(left) || /^ (?:zien|zie|vinden|vind|willen|wil)\b[^.,!?;]{0,48}\bniet\b/.test(right) || /^ (?:gaat niet door|toch niet|niet meer|valt af)\b/.test(right)
}
function tentative(s) {
  // A value inside a condition or comparison is unsafe to commit.
  if (/\b(?:tenzij|indien|mits|op voorwaarde dat|alleen als|enkel als|voor het geval|stel(?: je voor)? dat|mocht(?:en)?|in dat geval|veronderstel|als (?:ik|we|wij|het|er|die|dat|de|mijn|onze|een)|hypothetisch|als voorbeeld|vergelijk\w*|ter vergelijking|ik vraag me af|ik vroeg me af|benieuwd|zou(?:den)? (?:dat|het|dit)(?! liefst\b))\b/.test(s)) return true
  // A negative instruction takes precedence over all extracted values.
  if (/\b(?:niets|niks|niet) (?:meer |aan |gaan |laten |te )?(?:wijzig\w*|verander\w*|aanpass\w*|vastleg\w*)\b/.test(s) ||
      /\b(?:pas|wijzig|verander|zet|leg)\b[^.,!?;]*\bniet (?:aan|vast)\b/.test(s) ||
      /\b(?:laat|houd|hou) (?:alles|het plan|de reis|de planning|het overzicht)(?: voorlopig| even| maar| nog)* (?:staan|zo|ongewijzigd|zoals|bij het oude)\b/.test(s) ||
      /\b(?:geen (?:beslissing|besluit)|nog niet (?:beslist|besloten|zeker)|geen wijzigingen)\b/.test(s)) return true

  // Permit a decision after a question or a suggestion in the same message.
  const last = s.split(/[?!]/).at(-1).trim()
  const decision = /\b(?:beslist|besloten|definitief|doe (?:dat |die |het )?maar|we kiezen|we gaan voor|maak er)\b/.test(last)
  if (decision) return false
  return s.includes('?') ||
    /\b(?:misschien|eventueel|mogelijkerwijs|wellicht|overweeg\w*|twijfel\w*|nadenken|idee|zou(?:den)? (?:we |ik |je )?kunnen|wat als|denk(?:t|en)? aan)\b/.test(s)
}
function stops(n) {
  if (n===0) return 'rechtstreeks'
  return n===1 ? 'één tussenstop' : n+' tussenstops'
}
const from = /\b(?:vanaf|vanuit|vanop|uit|vertrek(?:ken)?(?: in| van| te)?|vertrekplaats|opstappen in|vliegen van|luchthaven(?: van)?|vliegveld(?: van)?|vlieg van)[: ]+(?:de )?$/
const to = /\b(?:naar|richting|bestemming|bezoek aan|vakantie in|reizen in|verblijven in|heen naar)[: ]+(?:de |het )?$/
const moneyUnit = /^(?:\s*(?:€|eur(?:o['s]*)?\b))/
const isRest = /\b(?:rust(?:en|ig)?|relax(?:en)?|ontspannen|niets doen|niks doen|vrij(?:e|houden)?|zonder (?:geplande )?(?:activiteiten|excursies|uitstappen|uitstapjes|programma|planning|plannen|verplichtingen))\b/
function delta(before,after) {
  if (/\b(?:tot|naar|op|van) $/.test(before)) return 0
  if (/^ op\b/.test(after) && /\b(?:ver)?schui(?:f|ven)\b/.test(before)) return 1
  if (/^ (?:langer|later|extra|erbij|er bij|toevoegen|meer|hoger|omhoog|erop|erbovenop|bovenop|bij)\b/.test(after) || /\b(?:plus|verhoog|verleng|voeg|vermeerderen)(?: \w+){0,4} $/.test(before) || /\+\s*$/.test(before)) return 1
  if (/^ (?:korter|eerder|minder|lager|omlaag|eraf|er af|af|minder lang|vroeger|inkorten)\b/.test(after) || /\b(?:min|verlaag|verkort|verminder|schrap)(?: \w+){0,4} $/.test(before)) return -1
  return 0
}

/**
 * Suggest an atomic edit on plain card values. Never modifies the input object.
 * A missing key means keep the existing value. A null value means remove it.
 * Defer tentative requests. Unknown means no supported or unambiguous reading.
 */
export function propose(text, current = {}) {
  const raw = fold(text)
  if (tentative(raw)) return {patch:{},status:'defer'}
  // The card cannot execute an additional booking or service request.
  if (/\b(?:en|ook|tegelijk)\s+(?:regel|boek|reserveer|annuleer|betaal|bestel|bel|mail|stuur)\b/.test(raw))
    return {patch:{},status:'unknown'}
  const s = normalizeNumbers(raw)
  const hits = new Map()
  function add(key,value) {
    if (!hits.has(key)) hits.set(key,new Set())
    hits.get(key).add(value===null ? null : String(value))
  }
  function named(key,value,pos,token) {
    const l=s.slice(0,pos), r=s.slice(pos+token.length)
    if (remove(l,r)) {
      // Removing a named preference has no effect on a different choice.
      if (fold(current[key])===fold(value)) add(key,null)
    } else if (!rejected(l,r)) add(key,value)
  }
  function quantity(key,n,change=0) {
    if (change) {
      if (!/^\d+$/.test(current?.[key])) return
      n = Number(current[key])+change*n
    }
    if (Number.isSafeInteger(n) && (n>0 || key==='rust' && n===0)) add(key,n)
  }
  for (const [key,pattern] of Object.entries(labels)) {
    for (const m of s.matchAll(new RegExp('\\b(?:'+pattern+')\\b','g'))) {
      const l = s.slice(0,m.index), r = s.slice(m.index+m[0].length).replace(/^[: ,]+/,' ')
      if (remove(l,r) ||
          /\bgeen (?:vast |vaste |specifiek |specifieke )?$/.test(l) && !['rust','vlucht','eten'].includes(key)) add(key,null)
    }
  }
  for (const [pos,value,token] of places(s)) {
    const l = s.slice(0,pos), r = s.slice(pos+token.length)
    if (from.test(l) || /\bvan $/.test(l) && /^ naar /.test(r) || /^ (?:als )?vertrek/.test(r)) continue
    if (token==='vs' && pos && !to.test(l)) continue
    named('land',value,pos,token)
  }
  for (const [pos,value,token] of airports(s)) {
    const l=s.slice(0,pos), r=s.slice(pos+token.length)
    if (to.test(l) || /^ (?:als )?(?:bestemming|aankomst)/.test(r)) continue
    if (['luxemburg','parijs','londen'].includes(value) && !from.test(l) && !/^ (?:naar|als vertrek|airport|vertrek)/.test(r)) continue
    named('vertrek',value,pos,token)
  }
  for (const [pos,month,token] of months(s)) named('maand',month,pos,token)
  for (const m of s.matchAll(/\b(?:(?:\d{1,2}[/.-])?(0?[1-9]|1[012])[/.-](?:19|20)\d{2}|(?:19|20)\d{2}[/.-](0?[1-9]|1[012])[/.-]\d{1,2}|\d{1,2}\/(0?[1-9]|1[012]))\b/g)) {
    add('maand',monthNames[Number(m[1]||m[2]||m[3])-1])
  }
  for (const [key,terms] of [['verblijf',lodging],['eten',meals],['vlucht',flights]]) {
    for (const [pos,value,token] of terms(s)) {
      const l=s.slice(0,pos), r=s.slice(pos+token.length)
      if (token==='pension' && /\b(?:half|vol) $/.test(l)) continue
      if (token==='direct' && !/\b(?:vlucht|vluchten|vliegen|vlieg|vliegt)\b/.test(s) && s!=='direct') continue
      if (value==='tussenstop') {
        const n=l.match(/\b(\d+) (?:korte |lange |keer )?$/)?.[1] ?? r.match(/^[: ]+(\d+)\b/)?.[1]
        named(key,stops(n===undefined ? 1 : +n),pos,token)
        continue
      }
      named(key,value,pos,token)
    }
  }

  const people = s.match(/\b(\d+) (?:personen|reizigers|personen totaal|volwassenen|pax|man)\b/)?.[1] ??
    (/\b(?:met (?:z'n|ons|zijn) tweeen|met ons 2|met 2|voor 2)\b(?! (?:weken|dagen|nachten|maanden|jaar|rustdagen|tussenstops))/.test(s) ? 2 : undefined)
  const perPerson = /\b(?:per persoon|per reiziger|pp|p[.]p[.]?|de man)\b/
  for (const m of s.matchAll(/\b(\d+(?:[,.]\d+)?)\b/g)) {
    const pos=m.index, n=Number(m[1].replace(',','.'))
    const l=s.slice(0,pos), r=s.slice(pos+m[0].length)
    if (rejected(l.replace(/€\s*$/,''),r)) continue
    const unit=r.match(/^ *(?:(vrije|rustige|volle|extra|volledige|hele|losse|aaneengesloten) )?(rust ?dagen|rust ?dag(?:je)?|vrije? ?dagen|dagen|dagjes?|dag|daags(?:e)?|weken|weekjes?|week|weekse?|nachten|nachtjes?|nacht|maanden|maand|jaren|jaar)\b/)
    if (unit && !moneyUnit.test(r)) {
      const tail = r.slice(unit[0].length)
      const change=delta(l,tail) || (unit[1]==='extra'?1:0)
      const type=unit[2]
      // Nights attributed to one lodging are not a total trip duration.
      if (type.startsWith('nacht') && /^ (?:in|bij|op|van|voor) (?:1 |het |de |die |dat )?/.test(tail) &&
          [...lodging(tail.split(/[.,!?;]/)[0])].length) continue
      if (/^(?:maand|jaar|jaren)/.test(type)) {
        if (change && type.startsWith('ja')) quantity('jaar',n,change)
        if (change && type.startsWith('maand') && Number.isInteger(n)) {
          const index=monthNames.indexOf(fold(current.maand))
          if (index>=0) {
            const next=index+change*n
            add('maand',monthNames[((next%12)+12)%12])
            if (Math.floor(next/12)) quantity('jaar',Math.abs(Math.floor(next/12)),Math.sign(next))
          }
        }
        continue
      }
      const rest=/^(rust|vrij)/.test(type) || /^(vrij|rustig)/.test(unit[1]||'') ||
        isRest.test(tail.match(/^(?: (?!en |met |maar )[a-z]+){0,4}/)?.[0] || '') ||
        /\b(?:rust(?:dagen)?|vrije dagen|zonder activiteiten|relaxen)(?: voor| gedurende| van)?[: ]+$/.test(l)
      if (!rest && /\b(?:per|elke|om de|ze zijn) $/.test(l)) continue
      const factor=type.startsWith('we')?7:1
      const days=factor*n+(type.startsWith('nacht')&&!change?1:0)
      const extra=type.startsWith('we') && tail.match(/^ (?:en |\+ )?(\d+) dag(?:en)?\b(?! (?:rust|vrij|zonder))/)
      if (extra) quantity(rest?'rust':'dagen',days+Number(extra[1]),change)
      else if (!/\b\d+ (?:week|weken) (?:en |\+ )?$/.test(l) || rest) quantity(rest?'rust':'dagen',days,change)
      continue
    }
    // In a days context the user can omit the repeated unit ("waarvan X vrij").
    if (/^ (?:helemaal |volledig )?(?:vrij|rust|zonder (?:activiteiten|excursies|uitstapjes|uitstappen|plannen|programma))\b/.test(r) &&
        (/\b(?:waarvan|daarvan|er|plan|houd|hou) $/.test(l) || /\b(?:dag|dagen|week|weken)\b/.test(s))) {
      quantity('rust',n)
      continue
    }
    const euro=/€\s*$|\beur(?:o)?\s*$/.test(l) || moneyUnit.test(r)
    const moneyContext=/\b(?:budget|totaalbudget|reisbudget|prijs|bedrag|uitgeven|kosten|kostprijs|limiet|prijsgrens|maximaal|max|hoogstens|totale prijs)(?: [a-z]+){0,4}[:= ]+$/.test(l) ||
      /^ (?:budget|uitgeven|besteden|betalen|in totaal|totaal)\b/.test(r)
    const pp=perPerson.test(r.slice(0,30)) || perPerson.test(l.slice(-25))
    if (/\b(?:19|20)\d{2}\b/.test(m[0]) && !euro && !moneyContext && !pp) {
      add('jaar',n)
    } else if (euro || moneyContext || pp || n>=100 && !l && !r) {
      if (!euro && /^ (?:personen|volwassenen|kinderen|sterren|reizigers|tussenstop|overstap|keer|uur|km|minuten)/.test(r)) continue
      if (/^ *(?:euro|eur|€)? *(?:per|\/) *(?:dag|week|nacht|maand)\b/.test(r)) continue
      if (pp && (!people || /\b(?:kinderen|kind|baby)\b/.test(s))) continue
      const tail=r.replace(/^\s*(?:€|eur(?:o['s]*)?\b)/,'')
      quantity('budget',n*(pp?Number(people):1),delta(l,tail))
    } else {
      for (const k of ['dagen','rust','jaar']) {
        const label=new RegExp('\\b(?:'+labels[k]+')(?: (?:weer|terug|toch|maar|wordt|worden|naar|op|tot|van|is|zijn|met))*[:= ]+$')
        if (label.test(l)) quantity(k,n,delta(l,r))
      }
    }
  }
  if (/\b(?:geen (?:enkele )?(?:rust ?dag(?:en)?|vrije dag(?:en)?|dagen zonder activiteiten|rust)|elke dag (?:activiteiten|iets doen))\b/.test(s)) add('rust',0)
  const patch={}
  for (const [key,values] of hits) {
    // A replacement may first retract the old preference. Keep alternatives unresolved.
    if (values.size>1) values.delete(null)
    if (values.size!==1) return {patch:{},status:'unknown'}
    const [value]=values
    const old=current[key] ?? null
    if (old===null ? value!==null : value===null || fold(value)!==fold(old)) patch[key]=value
  }
  const tripDays=patch.dagen===undefined ? current.dagen : patch.dagen
  const restDays=patch.rust===undefined ? current.rust : patch.rust
  if (tripDays!=null && restDays!=null && Number(restDays)>Number(tripDays))
    return {patch:{},status:'unknown'}
  return {patch,status:hits.size ? 'accept' : 'unknown'}
}
