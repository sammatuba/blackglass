// What they forward: a picture of somebody else's screen.
import { Words } from '../kit'
import { card } from './day'
import type { CardId } from './words'

export function Forward({id}:{id:CardId}) {
  const c=card(id)
  return <div className="lg-shot" data-is={id==='fund' ? 'page' : 'text'}>
    <header><i aria-hidden="true"/>{c.from}</header>
    {id==='angelid' && <Badge/>}{id==='fund' && <Cover/>}
    <p><Words {...c.text}/></p>
  </div>
}

/** A blazer, a lanyard, a card. Look at where the lanyard goes. */
const Badge=()=><svg viewBox="0 0 264 190" role="img" aria-label="A photo of a company ID on a lanyard, held up in front of a navy blazer. The writing on it is too blurred to read.">
  <path d="M0 0h264v190H0z" fill="#8fa3a3"/><path d="M0 0h70v120H0zm196 0h68v96h-68z" fill="#a9bab7"/><path d="M84 0h4v120h-4zm92 0h4v110h-4z" fill="#7b9091"/>
  <path d="M12 190q-2-86 44-112l52-24h48l52 24q46 26 44 112z" fill="#1f2b45"/><path d="M108 54l24 66 24-66q-24 12-48 0z" fill="#dfe2da"/><path d="M108 54l-30 20 14 26-10 8 44 82h6V120zm48 0l30 20-14 26 10 8-44 82h-6V120z" fill="#2d3c5e"/>
  <path d="M112 26h40v34q-20 18-40 0z" fill="#b98663"/>
  <path d="M104 58q-10 60 4 74M160 58q0 26-16 44" stroke="#b5432f" strokeWidth="6" fill="none"/>
  <path d="M84 104h96v74H84z" fill="#0b1220" opacity=".35"/><path d="M80 98h98v74H80z" fill="#e8ebe3"/><path d="M80 98h98v17H80z" fill="#3b6b8c"/><path d="M122 92h14v8h-14z" fill="#59666a"/>
  <path d="M88 122h30v38H88z" fill="#a9bcc0"/><path d="M92 160q0-14 11-14t11 14z" fill="#2d3c5e"/><circle cx="103" cy="137" r="7.500" fill="#b98663"/><path d="M94 140q-1-14 9-14t9 14q-2-9-9-9t-9 9z" fill="#221a18"/>
  <path d="M126 126q8-3 14 0t13 0 14 0M126 136q5-2 10 0t10 0M126 146q7-2 12 0t12 0 10 0M126 155h26" stroke="#59666a" strokeWidth="3" fill="none" opacity=".75"/>
  <path d="M168 190q-10-18 0-30l16-10q10-2 8 8l-10 8q14 4 14 24z" fill="#b98663"/><path d="M172 164q8-10 18-12" stroke="#8a563a" strokeWidth="2" fill="none"/>
</svg>
/** His phone, and his arm. */
const Cover=()=><svg viewBox="0 0 264 96" aria-hidden="true">
  <path d="M0 0h264v96H0z" fill="#2c6b62"/><path d="M0 74h264v22H0z" fill="#235850"/><path d="M0 12h264M0 40h264" stroke="#3b8074" strokeWidth="2"/>
  <g transform="rotate(-9 92 50)"><path d="M70 14h44v72H70z" fill="#0e1619"/><path d="M74 20h36v58H74z" fill="#4c6167"/><path d="M80 20l10 24-16 12m16-12l20 10M90 44l-4 34m4-34l14-24" stroke="#d9e4e2" strokeWidth="1.600" fill="none"/></g>
  <path d="M146 78q-8-26 12-40l52-20q14 0 14 14l-46 30-4 22z" fill="#e6e6da"/><path d="M160 46l12 26m2-33l12 22m4-28l10 17" stroke="#b9bdae" strokeWidth="2.400"/><path d="M212 18l14-6q10 0 8 8l-12 10z" fill="#a86b47"/>
</svg>
