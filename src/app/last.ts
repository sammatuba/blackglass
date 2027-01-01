// Which page you've just come from, for as long as this tab is open.
let last:string|undefined
export const lastPage=()=>last
export const leaving=(path:string)=>{last=path}
