// Aether Guard: client-side UI safeguards only. Not authoritative anti-cheat or AI moderation.
const MAX_CHAT_LENGTH=180;
export function guardChat(text){if(typeof text!=='string')return {ok:false,reason:'Invalid message'};const t=text.trim();if(!t||t.length>MAX_CHAT_LENGTH)return {ok:false,reason:'Message length invalid'};return {ok:true,text:t}}
export function permissions(kind){if(kind==='guest')return {voice:false,create:false,chat:'restricted',online:true,trixCap:500,tronCap:50};if(kind==='unverified')return {voice:false,create:true,chat:'restricted',online:true,trixCap:null,tronCap:null};return {voice:false,create:true,chat:'age-gated',online:true,trixCap:null,tronCap:null}}
export function checkMovement({distance,elapsed,maxSpeed=14}){return elapsed>0&&distance/elapsed>maxSpeed?{flag:true,reason:'Movement anomaly for server review'}:{flag:false}}
// Never ban or deduct currency from this module. Enforce rules on a trusted server with evidence and appeal.
