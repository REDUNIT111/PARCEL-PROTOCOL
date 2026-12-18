PARCEL PROTOCOL: RUSH HOUR — V8 PARCEL PICKUP FIX

Change
- Collected parcels now disappear immediately from the road.
- The parcel is removed whether cargo has room or is already full (the existing full-cargo score behavior is preserved).
- Other pickups, hazards, shop features, road alignment, controls and CrazyGames SDK integration are unchanged.

Files
- index.html
- styles.css
- game-enhancements.js

Run locally by opening index.html in a modern browser or serving this folder over HTTP.
Test the finished package in the CrazyGames Preview environment before submission.


V9 CRAZYGAMES SDK ADS
- Uses CrazyGames SDK v3 (crazygames-sdk-v3.js).
- Initializes SDK before using SDK features.
- Keeps gameplayStart/gameplayStop for run, pause, shop and game-over transitions.
- Requests midgame ads only at a natural end-of-run break (every second completed run in this session).
- Offers an optional user-initiated rewarded revive on alternate game overs.
- A 500-credit revive is offered as an alternative to watching the rewarded ad.
- Reward is granted only from adFinished; adError/unfilled never grants a reward.
- Game audio is suspended/muted while ads are being requested or displayed.
- The game is paused and relevant controls are disabled during ad requests.

TESTING
- Test ads and lifecycle behavior in CrazyGames Preview / SDK QA environment.
- On localhost, CrazyGames SDK may show test overlays instead of real ads.
- Ads are not guaranteed to fill; the game must remain playable when adError fires.
