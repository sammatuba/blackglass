// Tita beside you, and the lamp.
import { memo } from 'react'

export const Tita=memo(function Tita({here,near,out}:{here:boolean;near:boolean;out:boolean}) {
  return <svg className="sy-who" viewBox="0 0 300 420" data-here={here} data-near={near} data-out={out} aria-hidden="true">
    <defs>
      <linearGradient id="sy-skin" x1="0" x2="1"><stop stopColor="#9a7158"/><stop offset=".35" stopColor="#6d4836"/><stop offset="1" stopColor="#2c1d18"/></linearGradient>
      <linearGradient id="sy-cloth" x1="0" x2="1"><stop stopColor="#5a4a62"/><stop offset=".4" stopColor="#372f42"/><stop offset="1" stopColor="#15151d"/></linearGradient>
      <pattern id="sy-floral" width="34" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <path d="M8 9q3-5 5 0 6 0 2 4 2 6-4 4-5 3-5-3-5-3 2-5zM25 23q2-3 3 0 4 0 1 3 1 4-3 2-3 2-3-2-3-2 2-3z" fill="#c98f86" opacity=".5"/><path d="M18 11q5-2 6 3M4 24q3-3 7 0" stroke="#8aa58c" strokeWidth="1.6" fill="none" opacity=".45"/></pattern>
    </defs>
    {/* the chair she'd be in */}
    <g className="sy-chair"><path d="M128 420V196q2-46 46-50 40-4 78 4 36 6 34 48l-4 222h-26l-6-96H156l-4 96z" fill="#8fa3a9"/><path d="M152 210q2-34 30-36h52q26 2 26 32l-2 82H154z" fill="#121a1e"/>{[172,196,220].map(x=><path key={x} d={`M${x} 172l1 118h13l-1-118z`} fill="#7f9399"/>)}<path d="M150 288h110l2 36H150z" fill="#6c7f86"/>
      <path d="M128 420V196q2-46 46-50" stroke="#d8c6a2" strokeWidth="4" fill="none" opacity=".8"/><path d="M174 146q40-4 78 4 36 6 34 48l-4 222h-26" fill="#05080a" opacity=".34"/></g>
    <g className="sy-her-body">
      <path d="M150 190q-14 22-28 32-22 14-24 60l-10 74q-2 40 10 64h202V262q-22-46-74-56-22-4-28-24z" fill="url(#sy-cloth)"/>
      <path d="M150 190q-14 22-28 32-22 14-24 60l-10 74q-2 40 10 64h202V262q-22-46-74-56-22-4-28-24z" fill="url(#sy-floral)"/>
      {/* neck */}
      <path d="M136 146q3 36-14 62 22 20 58-8-9-24-2-60z" fill="url(#sy-skin)"/><path d="M130 163q18 12 40-6l0 18q-20 14-42 8z" fill="#1c110e" opacity=".55"/>
      {/* face, turned to the screen */}
      <path d="M126 62q-15 12-16 32-1 6-3 11 0 3-4 9-4 5-8 10-1 4 4 5 3 1 4 3-1 3-3 5-1 3 2 5-2 2-1 5 2 2 2 5 0 7 5 11 9 5 22-1 16-8 24-24l6-50q-14-28-34-26z" fill="url(#sy-skin)"/>
      <path d="M111 99q7-5 17-1" stroke="#120b0a" strokeWidth="2.4" fill="none" strokeLinecap="round"/><path d="M111 110q5 3 12 0M112 109l-3 2" stroke="#1a0f0d" strokeWidth="2" fill="none" strokeLinecap="round"/><path d="M102 142q6-1 11 2" stroke="#33170f" strokeWidth="1.8" fill="none"/><path d="M99 128q4-3 7 1" stroke="#2a1713" strokeWidth="1.6" fill="none"/><path d="M116 124q3 6 1 11" stroke="#3a241c" strokeWidth="1.3" fill="none" opacity=".6"/>
      <path d="M150 104q9-5 12 5 0 12-9 16-5-1-5-8z" fill="#5d3c2d"/><path d="M153 108q6-1 5 6-1 5-4 7" stroke="#2c1b15" strokeWidth="1.5" fill="none"/><circle cx="152" cy="128" r="2" fill="#d9b36a"/>
      {/* hair, up in a clip */}
      <path d="M114 86q-1-32 30-38 38-6 54 26 11 26-4 50-5 14-15 26-3-18-10-30-2-16-14-14-8 2-7 14-6-14-5-25-18-1-29-9z" fill="#0c0f12"/>
      <path d="M121 66q22-18 50 0M130 57q34-10 56 24M184 92q6 18-6 40M150 96q-3 18 2 30" stroke="#2b363c" strokeWidth="1.5" fill="none"/>
      <path d="M180 60q22-22 36 0 6 18-8 30-14 9-24-6z" fill="#0c0f12"/><path d="M196 46q8-9 12-2M211 56q12-6 10 4M176 142q4 9 1 17M147 118q-4 10-1 19" stroke="#0c0f12" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M187 58l20 28M194 53l18 24M184 67l14 21" stroke="#8d4538" strokeWidth="4.6" strokeLinecap="round"/><path d="M182 77q14-22 34-21" stroke="#b8654f" strokeWidth="3" fill="none"/>
      {/* the screen on the front of her */}
      <path className="sy-rim" d="M126 62q-15 12-16 32-1 6-3 11 0 3-4 9-4 5-8 10-1 4 4 5 3 1 4 3-1 3-3 5-1 3 2 5-2 2-1 5 2 2 2 5 0 7 5 11M118 216q-20 16-20 66l-10 74" fill="none" stroke="#a9ccd6" strokeWidth="1.5" strokeLinecap="round" opacity=".8"/>
      {/* towel, arm */}
      <path d="M186 200q26 0 46 22l-10 66q-18-6-30 0 4-46-6-88z" fill="#a9b3ae" opacity=".5"/><path d="M194 232l32 8M192 252l31 8" stroke="#7c4f4c" strokeWidth="3" opacity=".5"/>
      <path d="M136 268q-26 30-34 78-26 18-66 24-12 4-10 16 6 14 24 14h74q28-2 36-28l24-84z" fill="url(#sy-skin)"/><path d="M134 262q-22 22-28 52 26 16 62 6l14-52z" fill="url(#sy-cloth)"/><path d="M134 262q-22 22-28 52 26 16 62 6l14-52z" fill="url(#sy-floral)"/>
      <path d="M28 378q-10 2-14 8M30 386q-9 3-12 9M36 393q-6 3-8 7" stroke="#8a6350" strokeWidth="6" strokeLinecap="round"/>
    </g>
  </svg>
})

export const Lamp=memo(function Lamp({on,flip,away}:{on:boolean;flip:()=>void;/** you've got up, or something's in front of it */ away?:boolean}) {
  return <button className="sy-lamp" inert={away} aria-pressed={on} aria-label="Lamp" onClick={flip}>
    <svg viewBox="0 0 150 230" aria-hidden="true">
      <path d="M40 222L58 128 34 62" fill="none" stroke="#2b373c" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/><path d="M42 222L60 128 36 62" fill="none" stroke="#6b7d82" strokeWidth="1.4"/><circle cx="58" cy="128" r="7" fill="#3f4f55"/>
      <path d="M12 218q28-9 58 0l4 9H8z" fill="#1d272b"/><path d="M12 218q28-9 58 0" stroke="#5a6b70" strokeWidth="1.6" fill="none"/>
      <path d="M24 60q-4-22 16-30 14-5 24 2l52 34-36 48q-30-10-56-54z" fill="#7e2f28"/><path d="M27 56q-1-18 14-24 12-4 21 2l50 33" stroke="#d08c74" strokeWidth="2" fill="none"/>
      <path className="sy-bulb" d="M80 114q-2-14 12-32 11-15 24-16 5 8-8 28-14 20-28 20z"/>
    </svg>
  </button>
})
