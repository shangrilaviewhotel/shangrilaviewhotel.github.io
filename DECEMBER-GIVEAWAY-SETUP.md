# Shangri-La View Hotel — December Guess & Win

Public page: december-giveaway.html.

## Competition rules implemented
- One whole-number guess from 1 to 1,000.
- SMS verification is required.
- One entry per verified mobile number.
- The first exact guess accepted by the server wins ₦100,000.
- The answer is stored in Firebase Secret Manager, not in public HTML or readable Firestore documents.
- The Cloud Function atomically records the first winner.
- Entry and winner records are readable only by the existing verified hotel admin account.

## One-time Firebase setup before announcing the campaign
1. In Firebase Console for project shangrila-booking, enable Phone under Authentication → Sign-in method.
2. In Authentication → Settings → Authorized domains, confirm shangrilaviewhotel.github.io is listed.
3. Allow SMS delivery to Nigeria. Firebase may require a billing-enabled plan and SMS quota configuration.
4. Install Firebase CLI and sign in with an account permitted to deploy this Firebase project.
5. From the repository root, set a private whole number from 1 to 1,000:
   firebase functions:secrets:set DECEMBER_GIVEAWAY_NUMBER
6. Deploy the function and Firestore rules:
   firebase deploy --only functions:submitDecemberGuess,firestore:rules
7. Test the complete flow with a verified phone number before publishing the Facebook campaign.

## Winner verification
The winner is stored at decemberGiveaway/winner; entries are in decemberGiveawayEntries. The existing verified admin account can inspect these records in Firebase Console → Firestore Database. Do not make these collections publicly readable.

## Important limitation
The system enforces one attempt per verified mobile number. SMS verification discourages duplicate entries but cannot prove that two different phone numbers belong to two different people. The first exact guess is determined by the server transaction commit order.
