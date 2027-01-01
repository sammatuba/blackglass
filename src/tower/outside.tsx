// What's on the outside of the building, and down on the street. None of it's lit, because
// none of it's something you can press.

/** 1207 is still empty. */
export const Tarp=()=><svg viewBox="0 0 120 72" aria-hidden="true"><path d="M2 4L12 12M118 3L108 11M3 70L12 60M117 68L108 60" stroke="#46565d" strokeWidth="1.6"/>
  <path d="M10 11Q60 15 110 10L111 60Q60 65 11 61Z" fill="#3b494f"/><path d="M10 11Q60 15 110 10V14Q60 19 10 15ZM64 13l14 50H70L52 13z" fill="#ffffff0c"/>
  <text x="60" y="36" textAnchor="middle" fontSize="20" fontWeight="800" fill="#b9675a">FOR RENT</text><text x="60" y="54" textAnchor="middle" fontSize="15" fontWeight="600" fill="#9aabb0">12F</text></svg>
/** For the glass. They stopped at six. */
export const Cradle=()=><svg viewBox="0 0 110 230" aria-hidden="true"><path d="M14 0V186M96 0V186" stroke="#3c4a50" strokeWidth="1.6"/><path d="M4 222V186H106V222zM4 200H106" fill="none" stroke="#465960" strokeWidth="3"/><path d="M3 218H107V226H3z" fill="#2b383d"/><path d="M26 218l-3-16h18l-3 16z" fill="#7a3b30"/><path d="M58 218V176M50 176h16" stroke="#53666d" strokeWidth="3"/><path d="M72 206q8-8 18 0v12H72z" fill="#34454c"/></svg>
export const Cat=()=><svg viewBox="0 0 34 30" aria-hidden="true"><path className="tw-tail" d="M24 27q9 0 8-8" stroke="#070b0d" strokeWidth="3" strokeLinecap="round" fill="none"/><path d="M8 29Q7 20 11 16L8 14Q5 11 6 7L5 1 10 4Q12 3 14 4L19 1 18 7Q19 11 16 14 27 17 26 29z" fill="#070b0d"/></svg>
/** Everybody's electricity, and three maya. */
export const Wires=()=><div className="tw-wires" aria-hidden="true"><svg viewBox="0 0 400 90" preserveAspectRatio="none">
  <path d="M0 14Q190 58 400 8M0 20Q200 74 400 13M0 24Q170 60 400 22M0 30Q210 88 400 26M0 40Q200 70 400 40" fill="none" stroke="#020304" strokeWidth="2.6" vectorEffect="non-scaling-stroke"/><path d="M0 12.6Q190 56.6 400 6.6M0 38.6Q200 68.6 400 38.6" fill="none" stroke="#2c3b41" strokeWidth="1" vectorEffect="non-scaling-stroke"/></svg>
  {[[31,-.4],[35,.3],[58,.9]].map(([x,y])=><svg key={x} className="tw-maya" style={{left:x+'%',top:`calc(33% + ${y*6}px)`}} viewBox="0 0 20 16"><path d="M1 13L9 9Q8 2 13 2 16 2 17 5L20 6 17 7Q17 13 11 13L10 16M12 13v3" fill="#26343a" stroke="#26343a"/></svg>)}</div>
/** Somebody's, or everybody's. */
export const Dog=()=><svg className="tw-dog" viewBox="0 0 96 44" aria-hidden="true"><path d="M20 40Q10 26 30 15 52 6 72 16 90 26 84 40z" fill="#6b5036"/><path d="M30 15Q52 6 72 16 60 15 46 21 32 28 34 40H20Q10 26 30 15z" fill="#93714b"/><path d="M66 38Q62 24 74 24 86 26 84 40H58z" fill="#7d5f3f"/><path d="M84 38Q74 44 52 41" stroke="#6b5036" strokeWidth="5" strokeLinecap="round" fill="none"/>
  <path d="M8 38Q4 33 12 31L20 28 22 18 29 24 38 21 38 31Q42 40 32 42H14Q9 42 8 38z" fill="#b08a5c"/><path d="M22 18l7 6-5 5zM38 21l1 11-6-7z" fill="#5a4129"/><path d="M19 34q3 2 6 0" stroke="#1b1510" strokeWidth="1.6" fill="none" strokeLinecap="round"/><circle cx="8.6" cy="35" r="2" fill="#1b1510"/><path d="M34 41h20" stroke="#b08a5c" strokeWidth="5" strokeLinecap="round"/></svg>
/** The last trip. */
export const Jeep=()=><div className="tw-jeep" aria-hidden="true"><svg viewBox="0 0 220 84"><path d="M4 66V26Q4 14 16 14H150Q158 14 163 22L172 40 204 44Q214 46 214 56V66z" fill="#12191c"/><path d="M4 26Q4 14 16 14H150Q158 14 163 22" fill="none" stroke="#75868a" strokeWidth="2.4"/><path d="M14 24H142V40H14zM148 24h9l8 16H148z" fill="#1f2b30"/><path d="M36 24v16M58 24v16M80 24v16M102 24v16M124 24v16" stroke="#12191c" strokeWidth="4"/><path d="M6 46H172M6 58H212" stroke="#7a3b30" strokeWidth="4"/><path d="M6 52H190" stroke="#8a7435" strokeWidth="3"/><path d="M12 8H146M20 8V14M138 8V14M176 38l4-10 5 10" stroke="#53666d" strokeWidth="2.4" fill="none"/>
  <g fill="#05080a" stroke="#46565d" strokeWidth="3"><circle cx="42" cy="67" r="12"/><circle cx="180" cy="67" r="12"/></g><circle cx="211" cy="52" r="4" fill="#fff6d8"/><path d="M3 48h4v8H3z" fill="#e0382c"/></svg></div>
