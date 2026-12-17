export function previewBalance(n,card){const b=Number.isFinite(n)?n:0;if(card==='trix-negative-double')return -2*Math.abs(b);if(card==='trens-negative-125')return -1.25*Math.abs(b);return b}
export function privileges(trix,trens){return {canPlay:trix>=0&&trens>=0,trixClub:trix>=0&&trens>=0,canAppeal:true}}
