const {onCall,HttpsError}=require("firebase-functions/v2/https");
const {defineSecret}=require("firebase-functions/params");
const admin=require("firebase-admin");
admin.initializeApp();const db=admin.firestore();const winningNumberSecret=defineSecret("DECEMBER_GIVEAWAY_NUMBER");
const revealAt=Date.parse("2026-12-12T18:00:00+01:00");
exports.submitDecemberGuess=onCall({region:"us-central1",maxInstances:10},async(request)=>{
 const name=String(request.data&&request.data.name||"").trim(),guess=Number(request.data&&request.data.guess),requestId=String(request.data&&request.data.requestId||"");
 if(name.length<2||name.length>80)throw new HttpsError("invalid-argument","Enter your name.");
 if(!Number.isInteger(guess)||guess<1||guess>1000)throw new HttpsError("invalid-argument","Choose a number from 1 to 1,000.");
 if(!/^[A-Za-z0-9_-]{12,100}$/.test(requestId))throw new HttpsError("invalid-argument","Invalid submission reference. Please refresh and try again.");
 const counter=db.collection("decemberGiveaway").doc("counter");
 const entryNumber=await db.runTransaction(async(tx)=>{
  const ref=db.collection("decemberGiveawayEntries").doc(requestId);
  const existing=await tx.get(ref);
  if(existing.exists)return Number(existing.data().entryNumber);
  const snap=await tx.get(counter);
  const next=(snap.exists?Number(snap.data().count)||0:0)+1;
  tx.set(counter,{count:next,updatedAt:admin.firestore.FieldValue.serverTimestamp()},{merge:true});
  tx.create(ref,{entryNumber:next,name,guess,requestId,createdAt:admin.firestore.FieldValue.serverTimestamp()});
  return next;
 });
 return {entryNumber};
});
exports.getDecemberAnswer=onCall({region:"us-central1",secrets:[winningNumberSecret]},async()=>{if(Date.now()<revealAt)throw new HttpsError("failed-precondition","The winning number will be revealed at the event.");const number=Number(winningNumberSecret.value());if(!Number.isInteger(number)||number<1||number>1000)throw new HttpsError("internal","Reveal is not configured.");return {number};});
