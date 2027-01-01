// Real photographs and old botanical plates that come with the site, all CC0 (see client/public/photos/SOURCES.md).
// A design keeps only the address of the picture, so using one takes no room in the database.
export const PHOTOS = {
  tea: [3 / 2, 'තේ වතු nature green hills Sri Lanka'], sigiriya: [4 / 3, 'සීගිරිය history Sri Lanka rock'], lotus: [3 / 2, 'නෙළුම මල flower poya vesak'], shore: [3 / 2, 'මුහුද වෙරළ ගස beach tree sea'],
  gull: [3 / 2, 'කුරුල්ලා bird sky sunset sea'], dusk: [3 / 2, 'හිරු බැසීම sunset birds sea'], peaks: [1.608, 'කන්ද mountain fog mist'], field: [3 / 2, 'ගස කෙත tree field green'], gold: [3 / 2, 'ගස තණ tree grass yellow'],
  hotair: [3 / 2, 'බැලුන් අහස balloons sky'], balloons: [1.38, 'බැලුන් birthday balloons party'], stars: [3 / 2, 'තරු රාත්‍රිය night stars sky'], city: [3 / 2, 'නගරය city night lights'],
  bookwall: [3 / 2, 'පොත් books library old'], shelf: [1.687, 'පොත් රාක්කය books shelf library'], pages: [3 / 2, 'පොත් පිටු open books pages'], oldbook: [3 / 2, 'පරණ පොත old book flowers literature'],
  notepad: [3 / 2, 'සටහන් පොත notebook pen glasses desk'], planner: [3 / 2, 'සටහන් පොත notebook pink minimal'], worktable: [3 / 2, 'මේසය desk laptop notebook pen'], tulips: [3 / 2, 'මල් tulips flowers minimal'], microscope: [4 / 3, 'අන්වීක්ෂය microscope science lab'],
  // cut out, to be laid on anything
  flower1: [0.989, 'මල් flower plant cutout'], flower2: [0.459, 'මල් pink flower plant cutout'], flower3: [0.589, 'මල් plant protea cutout'], butterfly: [0.648, 'සමනලයා butterfly blue cutout'], butterfly2: [0.715, 'සමනලයා butterfly yellow cutout'],
}
export const photoUrl = (name) => (PHOTOS[name] ? `/photos/${name}.webp` : undefined)
