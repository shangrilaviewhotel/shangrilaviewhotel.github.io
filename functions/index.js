const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {defineSecret} = require("firebase-functions/params");
const admin = require("firebase-admin");
const crypto = require("crypto");
admin.initializeApp();
const db = admin.firestore();
const winningNumberSecret = defineSecret("DECEMBER_GIVEAWAY_NUMBER");
exports.submitDecemberGuess = onCall({region:"us-central1",secrets:[winningNumberSecret],maxInstances:10},async(request)=>{
  if(!request.auth) throw new HttpsError("unauthenticated","Verify your mobile number first.");
  const phone=request.auth.token.phone_number;
  const provider=request.auth.token.firebase && request.auth.token.firebase.sign_in_provider;
  if(!phone || provider!=="phone") throw new HttpsError("permission-denied","A verified mobile number is required.");
  const name=String(request.data && request.data.name || "").trim();
  const guess=Number(request.data && request.data.guess);
  if(name.length<2 || name.length>80) throw new HttpsError("invalid-argument","Enter a valid name.");
  if(!Number.isInteger(guess) || guess<1 || guess>1000) throw new HttpsError("invalid-argument","Choose a whole number from 1 to 1,000.");
  const answer=Number(winningNumberSecret.value());
  if(!Number.isInteger(answer) || answer<1 || answer>1000) {
    console.error("DECEMBER_GIVEAWAY_NUMBER must be an integer from 1 to 1000.");
    throw new HttpsError("failed-precondition","The giveaway is not yet configured. Please check back later.");
  }
  const phoneHash=crypto.createHash("sha256").update(phone).digest("hex");
  const participantRef=db.collection("decemberGiveawayParticipants").doc(phoneHash);
  const entryRef=db.collection("decemberGiveawayEntries").doc(phoneHash);
  const winnerRef=db.collection("decemberGiveaway").doc("winner");
  return db.runTransaction(async(tx)=>{
    const [participantSnap,winnerSnap]=await Promise.all([tx.get(participantRef),tx.get(winnerRef)]);
    if(winnerSnap.exists) return {status:"closed"};
    if(participantSnap.exists) throw new HttpsError("already-exists","This verified phone number has already submitted its one guess.");
    const isWinner=guess===answer,createdAt=admin.firestore.FieldValue.serverTimestamp();
    tx.create(participantRef,{uid:request.auth.uid,phone,entryId:phoneHash,createdAt});
    tx.create(entryRef,{uid:request.auth.uid,name,phone,guess,isWinner,createdAt});
    if(isWinner) tx.create(winnerRef,{entryId:phoneHash,uid:request.auth.uid,name,phone,guess,prize:100000,createdAt});
    return {status:isWinner?"winner":"recorded",reference:phoneHash.slice(0,12)};
  });
});
