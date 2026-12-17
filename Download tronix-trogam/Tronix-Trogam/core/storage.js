export function read(k,fallback){try{return JSON.parse(localStorage.getItem('trix-'+k))??fallback}catch{return fallback}}
export function write(k,v){try{localStorage.setItem('trix-'+k,JSON.stringify(v));return true}catch{return false}}
