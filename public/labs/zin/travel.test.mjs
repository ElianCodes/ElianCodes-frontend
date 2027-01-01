// Developer-authored examples. This file is separate from the original regression.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {propose} from './travel.mjs'

const examples=[
  ['Ik zou het liefst in een hotel slapen.', {verblijf:'villa'}, {verblijf:'hotel'}],
  ['Hou het op 9000 euro, tenzij we toch in oktober gaan.', {budget:'9000',maand:'mei'}, {}, 'defer'],
  ['Zet het budget op 8500 euro en regel ook een babysit.', {budget:'9000'}, {}, 'unknown'],
  ['Vergelijk Japan met Bali.', {land:'bali'}, {}, 'defer'],
  ['Doe toch maar die andere luchthaven.', {vertrek:'brussel'}, {}, 'unknown'],
  ['Vanuit Eindhoven naar Canada, in oktober 2031 voor twaalf dagen. Samen € 4.350.', {},
    {vertrek:'eindhoven',land:'canada',maand:'oktober',jaar:'2031',dagen:'12',budget:'4350'}],
  ['In Marokko willen we een riad met alleen ontbijt en een directe vlucht.', {},
    {land:'marokko',verblijf:'riad',eten:'ontbijt',vlucht:'rechtstreeks'}],
  ['Plan negen dagen waarvan twee vrij.', {}, {dagen:'9',rust:'2'}],
  ['Doe mij een appartement met half pension.', {}, {verblijf:'appartement',eten:'halfpension'}],
  ['Twee keer overstappen is prima.', {}, {vlucht:'2 tussenstops'}],
  ['Zet de vrije dagen terug op drie.', {rust:7}, {rust:'3'}],
  ['Verleng de reis met twee weken.', {dagen:'12'}, {dagen:'26'}],
  ['Toch drie dagen korter.', {dagen:17}, {dagen:'14'}],
  ['Schuif onze reis twee maanden op.', {maand:'december',jaar:'2030'}, {maand:'februari',jaar:'2031'}],
  ['Twee maanden vroeger!', {maand:'januari',jaar:'2030'}, {maand:'november',jaar:'2029'}],
  ['Ons reisbudget mag met 250 euro omhoog.', {budget:'2450'}, {budget:'2700'}],
  ['Verlaag het totale budget naar 2400 euro.', {budget:'3400'}, {budget:'2400'}],
  ['We nemen toch een lodge in plaats van een tent.', {verblijf:'camping'}, {verblijf:'lodge'}],
  ['Rechtstreeks hoeft niet meer.', {vlucht:'rechtstreeks'}, {vlucht:null}],
  ['Laat de luchthaven voorlopig leeg.', {vertrek:'rotterdam'}, {vertrek:null}],
  ['Wis mijn voorkeur voor de accommodatie.', {verblijf:'studio'}, {verblijf:null}],
  ['Geen voorkeur meer qua maaltijden.', {eten:'all-in'}, {eten:null}],
  ['Niet naar Spanje, maar naar Portugal.', {land:'griekenland'}, {land:'portugal'}],
  ['Voor vier nachten in die bungalow, dus niet vier vrije dagen. Zet rustdagen op twee.',
    {dagen:'12',rust:'4',verblijf:'bungalow'}, {rust:'2'}],
  ['Kunnen we ook in juli reizen?', {maand:'juni'}, {}, 'defer'],
  ['Misschien een ander hotel. Ik denk er nog even over.', {verblijf:'villa'}, {}, 'defer'],
  ['Ik denk aan 5700 euro maar verander voorlopig niets.', {budget:'5550'}, {}, 'defer'],
  ['Alles laten zoals het is, we hebben nog niet beslist.', {}, {}, 'defer'],
  ['Italië of Zweden.', {land:'italië'}, {}, 'unknown'],
  ['Vier dagen langer.', {}, {}, 'unknown'],
  ['Even pauze.', {}, {}, 'unknown'],
  ['Zeven rustdagen.', {dagen:'5'}, {}, 'unknown'],
]
for (const [text,current,patch,status='accept'] of examples) test(text,()=>{
  const actual=propose(text,Object.freeze(current))
  assert.deepEqual(actual,{patch,status})
})
