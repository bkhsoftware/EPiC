// Every movement EPiC knows. One entry:
// m(id, group, level 1-5, 'body areas it loads', 'things it needs', position, tradition, extras, [Swedish], [English])
// LIGHT, further down, lists the areas a movement uses without loading them much.
// Areas: knees wrists shoulders back neck hips balance floor. Things: wall chair counter towel bag.
// extras: sides = the two sides are done one after the other, hold = you stay in the position, backup = only used when nothing else fits.
// Texts: [name, step, step, step, what to mind]
export const GROUPS = ['warm', 'push', 'pull', 'legs', 'hinge', 'core', 'balance', 'calm'], MAIN = GROUPS.slice(1, 7);
export const AREAS = ['knees', 'back', 'shoulders', 'wrists', 'neck', 'hips', 'balance', 'floor'], THINGS = ['wall', 'chair', 'counter', 'towel', 'bag'];
export const MOVES = [];
const words = s => s ? s.split(' ') : [];
const m = (id, group, level, areas, things, pos, from, extra, sv, en) => MOVES.push({ id, group, level, areas: words(areas), things: words(things), pos, from, ...extra, sv: text(sv), en: text(en) });
const text = ([name, a, b, c, mind]) => ({ name, steps: [a, b, c], mind });

/* ---------- Warming up ---------- */
m('march', 'warm', 1, '', '', 'stand', '', {},
  ['Marsch på stället', 'Gå på stället i lugn takt.', 'Lyft knäna så högt som känns bekvämt.', 'Låt armarna pendla med.', 'Sätt ner fötterna mjukt, så hörs det knappt hos grannen under.'],
  ['Marching on the spot', 'Walk on the spot at an easy pace.', 'Lift your knees as high as feels comfortable.', 'Let your arms swing along.', 'Put your feet down softly, and the neighbour below will hardly hear you.']);
m('shake', 'warm', 1, '', '', 'stand', 'qigong', {},
  ['Skaka loss', 'Stå med mjuka knän och fötterna höftbrett.', 'Börja skaka händerna och låt det sprida sig till armar, axlar och ben.', 'Låt käken och andningen vara lösa.', 'Hela fötterna stannar i golvet. Det är skakningen som gör jobbet.'],
  ['Shake it out', 'Stand with soft knees and your feet hip-width apart.', 'Start shaking your hands, and let it spread to your arms, shoulders and legs.', 'Keep your jaw and your breathing loose.', 'Your whole feet stay on the floor. The shaking does the work.']);
m('dance', 'warm', 1, '', '', 'stand', 'dance', {},
  ['Dansa fritt', 'Sätt på något du tycker om, eller nynna.', 'Låt höfterna börja och resten följa med.', 'Ta så mycket eller lite plats som du vill.', 'Det finns inget rätt sätt. Ingen tittar.'],
  ['Dance freely', 'Put on something you like, or hum.', 'Let your hips start and the rest follow.', 'Take as much or as little space as you want.', 'There is no right way. Nobody is watching.']);
m('arm-swings', 'warm', 1, 'shoulders', '', 'stand', 'radio', {},
  ['Armsving', 'Stå höftbrett och böj lätt på knäna när armarna svingar bakåt.', 'Sträck på dig när armarna svingar fram och upp.', 'Andas in uppåt och ut nedåt.', 'Svinga bara så högt som axlarna vill.'],
  ['Arm swings', 'Stand hip-width apart and bend your knees a little as your arms swing back.', 'Stretch tall as your arms swing forward and up.', 'Breathe in on the way up and out on the way down.', 'Swing only as high as your shoulders like.']);
m('shoulder-rolls', 'warm', 1, 'shoulders neck', '', 'stand', '', {},
  ['Axelrullningar', 'Låt armarna hänga.', 'Dra upp axlarna mot öronen och rulla dem bakåt och ner.', 'Gör cirklarna större och långsammare efter hand.', 'Byt håll när du har gjort ungefär hälften.'],
  ['Shoulder rolls', 'Let your arms hang.', 'Draw your shoulders up towards your ears and roll them back and down.', 'Make the circles bigger and slower as you go.', 'Change direction about halfway through.']);
m('lift-sky', 'warm', 1, 'shoulders', '', 'stand', 'qigong', {},
  ['Lyft himlen', 'Håll händerna framför magen med handflatorna uppåt.', 'Andas in och för händerna uppåt. Vänd handflatorna mot taket vid pannan och sträck på dig.', 'Andas ut och låt armarna sjunka ut åt sidorna och ner.', 'Låt andetaget bestämma farten.'],
  ['Hold up the sky', 'Hold your hands in front of your belly, palms up.', 'Breathe in and raise your hands. Turn your palms to the ceiling at your forehead and stretch tall.', 'Breathe out and let your arms sink out to the sides and down.', 'Let your breath set the pace.']);
m('side-bend', 'warm', 1, 'back shoulders', '', 'stand', 'ling', {},
  ['Sidböjning', 'Stå stadigt med fötterna höftbrett.', 'För ena armen över huvudet och böj dig åt sidan.', 'Kom tillbaka till mitten och byt sida.', 'Böj rakt åt sidan, som om du stod mellan två väggar.'],
  ['Side bend', 'Stand firmly with your feet hip-width apart.', 'Bring one arm over your head and bend to the side.', 'Come back to the middle and change sides.', 'Bend straight to the side, as if you stood between two walls.']);
m('hip-circles', 'warm', 1, 'hips back', '', 'stand', '', {},
  ['Höftcirklar', 'Stå lite bredare än höfterna med händerna i sidan.', 'Rita stora, långsamma cirklar med höfterna.', 'Byt håll när du har gjort ungefär hälften.', 'Håll knäna mjuka och låt huvudet vara ganska stilla.'],
  ['Hip circles', 'Stand a little wider than your hips, hands on your waist.', 'Draw big, slow circles with your hips.', 'Change direction about halfway through.', 'Keep your knees soft and your head fairly still.']);
m('cat-cow', 'warm', 1, 'floor knees wrists', '', 'floor', 'yoga', {},
  ['Katt och ko', 'Stå på händer och knän.', 'Andas in, låt magen sjunka och lyft blicken.', 'Andas ut, runda ryggen och släpp ner huvudet.', 'Låt rörelsen vandra kota för kota.'],
  ['Cat and cow', 'Come onto your hands and knees.', 'Breathe in, let your belly sink and lift your gaze.', 'Breathe out, round your back and let your head drop.', 'Let the movement travel one vertebra at a time.']);
m('down-dog', 'warm', 2, 'floor wrists shoulders', '', 'floor', 'yoga', {},
  ['Nedåtgående hund', 'Börja på händer och knän med tårna i golvet.', 'Tryck ifrån och lyft höfterna uppåt och bakåt.', 'Böj ett knä i taget och känn hur vaderna vaknar.', 'Böj gärna på knäna. En lång rygg är viktigare än raka ben.'],
  ['Downward dog', 'Start on your hands and knees with your toes tucked under.', 'Push away and lift your hips up and back.', 'Bend one knee at a time and feel your calves wake up.', 'Bend your knees if you like. A long back matters more than straight legs.']);
m('low-lunge', 'warm', 2, 'floor knees hips', '', 'floor', 'yoga', { sides: true },
  ['Lågt utfall', 'Sätt ena knäet i golvet och andra foten framför dig.', 'Skjut höfterna mjukt framåt tills det stramar på framsidan av den bakre höften.', 'Lyft armarna om det känns bra, och andas.', 'Lägg något mjukt under knäet.'],
  ['Low lunge', 'Put one knee on the floor and the other foot in front of you.', 'Ease your hips forward until you feel a stretch at the front of the back hip.', 'Raise your arms if it feels good, and breathe.', 'Put something soft under your knee.']);
m('deep-squat', 'warm', 3, 'knees hips', '', 'stand', 'yoga', { hold: true },
  ['Djup huksittning', 'Stå lite bredare än höfterna och sjunk ner så djupt du kan.', 'Håll i ett dörrfoder eller något annat stadigt om du behöver.', 'Gunga lite framåt och bakåt och andas.', 'Lägg en hoprullad handduk under hälarna om de lyfter.'],
  ['Deep squat rest', 'Stand a little wider than your hips and sink as deep as you can.', 'Hold on to a door frame or something else steady if you need to.', 'Rock gently forwards and back, and breathe.', 'Put a rolled-up towel under your heels if they lift.']);
m('ginga', 'warm', 3, 'knees balance', '', 'stand', 'capoeira', {},
  ['Ginga', 'Stå brett med böjda knän.', 'Ta ett steg snett bakåt med ena foten och för motsatt arm framför ansiktet.', 'Kom tillbaka till mitten och byt sida, i en gungande rytm.', 'Håll dig låg och mjuk. Rytmen är viktigare än farten.'],
  ['Ginga', 'Stand wide with bent knees.', 'Step diagonally back with one foot and bring the opposite arm in front of your face.', 'Come back to the middle and change sides, in a swaying rhythm.', 'Stay low and soft. The rhythm matters more than the speed.']);

/* ---------- Pushing ---------- */
m('fist-press', 'push', 1, '', '', 'stand', '', { backup: true },
  ['Tryck händerna mot varandra', 'Knyt händerna löst och håll dem mot varandra framför bröstet.', 'Tryck ihop dem medan du andas ut långsamt.', 'Släpp trycket, andas in och börja om.', 'Håll handlederna raka och fortsätt andas hela tiden.'],
  ['Press your hands together', 'Make loose fists and hold them against each other in front of your chest.', 'Press them together while you breathe out slowly.', 'Let go, breathe in and start again.', 'Keep your wrists straight and keep breathing throughout.']);
m('wall-push', 'push', 1, 'wrists shoulders', 'wall', 'stand', '', {},
  ['Armhävning mot vägg', 'Stå en dryg armlängd från väggen med händerna i axelhöjd.', 'Böj armarna och låt bröstet närma sig väggen.', 'Tryck dig tillbaka medan du andas ut.', 'Håll kroppen rak som en planka. Längre från väggen blir tyngre.'],
  ['Wall push-up', 'Stand a good arm\'s length from the wall, hands at shoulder height.', 'Bend your arms and let your chest come towards the wall.', 'Push yourself back while you breathe out.', 'Keep your body straight as a board. Further from the wall is harder.']);
m('counter-push', 'push', 2, 'wrists shoulders', 'counter', 'stand', '', {},
  ['Armhävning mot köksbänk', 'Ta tag om kanten på köksbänken och gå bakåt tills kroppen lutar.', 'Sänk bröstet mot kanten.', 'Tryck dig upp medan du andas ut.', 'Bänken ska vara fast och torr. Ett löst bord kan glida.'],
  ['Counter push-up', 'Hold the edge of the kitchen counter and walk back until your body leans.', 'Lower your chest towards the edge.', 'Push yourself up while you breathe out.', 'The counter should be fixed and dry. A loose table can slide.']);
m('knee-push', 'push', 3, 'floor wrists shoulders knees', '', 'floor', '', {},
  ['Armhävning på knä', 'Stå på händer och knän och flytta fram händerna tills kroppen är rak från knän till axlar.', 'Sänk bröstet mot golvet.', 'Tryck dig upp medan du andas ut.', 'Låt armbågarna peka snett bakåt, inte rakt ut.'],
  ['Knee push-up', 'From your hands and knees, move your hands forward until your body is straight from knees to shoulders.', 'Lower your chest towards the floor.', 'Push yourself up while you breathe out.', 'Let your elbows point diagonally back, not straight out.']);
m('push-up', 'push', 4, 'floor wrists shoulders', '', 'floor', '', {},
  ['Armhävning', 'Stå på händer och tår med händerna under axlarna.', 'Sänk hela kroppen i ett stycke.', 'Tryck dig upp medan du andas ut.', 'Hellre få och hela än många och halva.'],
  ['Push-up', 'Stand on your hands and toes, hands under your shoulders.', 'Lower your whole body in one piece.', 'Push yourself up while you breathe out.', 'A few whole ones are better than many halves.']);
m('dand', 'push', 5, 'floor wrists shoulders back', '', 'floor', 'india', {},
  ['Dand', 'Börja med höfterna högt, som i en nedåtgående hund.', 'Dyk fram med bröstet nära golvet mellan händerna.', 'Fortsätt upp med raka armar och öppet bröst, och skjut höfterna tillbaka.', 'En mjuk båge, i lugn takt.'],
  ['Dand', 'Start with your hips high, as in a downward dog.', 'Dive forward with your chest close to the floor between your hands.', 'Continue up with straight arms and an open chest, then push your hips back.', 'One soft arc, at a calm pace.']);

/* ---------- Pulling ---------- */
m('blade-squeeze', 'pull', 1, '', '', 'stand', 'rehab', {},
  ['Skulderblad ihop', 'Stå eller sitt rakt med armbågarna böjda intill kroppen.', 'Dra armbågarna bakåt och knip ihop skulderbladen.', 'Håll i tre lugna sekunder och släpp.', 'Låt axlarna vara nere. Det är mellan skulderbladen det ska kännas.'],
  ['Shoulder blade squeeze', 'Stand or sit tall with your elbows bent close to your body.', 'Draw your elbows back and squeeze your shoulder blades together.', 'Hold for three calm seconds and let go.', 'Keep your shoulders down. You should feel it between your shoulder blades.']);
m('towel-pull', 'pull', 2, 'floor', 'towel', 'floor', '', {},
  ['Dra i handduken', 'Sitt på golvet med benen framåt och en handduk runt fötterna.', 'Ta tag med armbågarna böjda och dra som om du ville ha handduken till magen.', 'Dra i fem sekunder medan du andas ut, vila lite och börja om.', 'Sitt på en kudde om det är svårt att hålla ryggen rak.'],
  ['Pull the towel', 'Sit on the floor with your legs in front and a towel around your feet.', 'Hold it with bent elbows and pull as if you wanted the towel at your belly.', 'Pull for five seconds while you breathe out, rest a little and start again.', 'Sit on a cushion if it is hard to keep your back tall.']);
m('back-lift', 'pull', 2, 'floor back neck', '', 'floor', 'yoga', {},
  ['Rygglyft', 'Ligg på magen med armarna längs sidorna och pannan mot golvet.', 'Andas in och lyft bröstet och armarna en bit.', 'Andas ut och sänk långsamt.', 'Titta ner i golvet så att nacken blir lång. Ett lågt lyft räcker.'],
  ['Back lift', 'Lie on your belly with your arms along your sides and your forehead on the floor.', 'Breathe in and lift your chest and arms a little.', 'Breathe out and lower slowly.', 'Look at the floor to keep your neck long. A low lift is enough.']);
m('bag-row', 'pull', 2, 'back', 'bag chair', 'stand', '', { sides: true },
  ['Rodd med ryggsäck', 'Luta dig fram med ena handen på en stadig stol. Håll ryggsäcken i den andra.', 'Dra upp ryggsäcken mot höften.', 'Sänk den långsamt.', 'Håll ryggen lång. Börja med ett par böcker i väskan.'],
  ['Backpack row', 'Lean forward with one hand on a steady chair. Hold the backpack in the other.', 'Pull the backpack up towards your hip.', 'Lower it slowly.', 'Keep your back long. Start with a couple of books in the bag.']);
m('swimming', 'pull', 3, 'floor back neck shoulders', '', 'floor', 'pilates', {},
  ['Simma på golvet', 'Ligg på magen med armarna sträckta framåt.', 'Lyft höger arm och vänster ben en bit från golvet.', 'Byt sida i en jämn, simmande rytm.', 'Titta ner i golvet och fortsätt andas.'],
  ['Swimming on the floor', 'Lie on your belly with your arms stretched out in front.', 'Lift your right arm and left leg a little off the floor.', 'Change sides in an even, swimming rhythm.', 'Look at the floor and keep breathing.']);
m('bag-row-two', 'pull', 4, 'back', 'bag', 'stand', '', {},
  ['Framåtlutad rodd', 'Håll ryggsäcken i båda händerna, böj på knäna och fäll fram överkroppen från höften.', 'Dra ryggsäcken mot magen.', 'Sänk den långsamt utan att resa dig.', 'Håll ryggen lång hela vägen. Lätta väskan om ryggen rundas.'],
  ['Bent-over row', 'Hold the backpack in both hands, bend your knees and fold forward from your hips.', 'Pull the backpack towards your belly.', 'Lower it slowly without standing up.', 'Keep your back long throughout. Lighten the bag if your back rounds.']);

/* ---------- Legs ---------- */
m('calf-raise', 'legs', 1, '', 'wall', 'stand', '', { backup: true },
  ['Tåhävning', 'Stå med fingertopparna mot en vägg.', 'Res dig upp på tå.', 'Sänk hälarna långsamt, längre tid ner än upp.', 'Luta inte tyngden mot väggen. Den är bara till för balansen.'],
  ['Calf raise', 'Stand with your fingertips on a wall.', 'Rise onto your toes.', 'Lower your heels slowly, taking longer down than up.', 'Don\'t lean your weight on the wall. It is only there for balance.']);
m('chair-stand', 'legs', 1, 'knees', 'chair', 'stand', '', {},
  ['Res dig från stolen', 'Sitt långt fram på en stadig stol med fötterna under knäna.', 'Luta dig fram och res dig medan du andas ut.', 'Sätt dig långsamt, utan att dunsa.', 'Ställ stolen mot en vägg så att den inte glider.'],
  ['Stand up from a chair', 'Sit near the front of a steady chair, feet under your knees.', 'Lean forward and stand up while you breathe out.', 'Sit down slowly, without dropping.', 'Put the chair against a wall so that it can\'t slide.']);
m('leg-raise', 'legs', 2, 'floor', '', 'floor', 'rehab', { sides: true, backup: true },
  ['Raka benlyft', 'Ligg på rygg med ett ben böjt och ett rakt.', 'Spänn låret och lyft det raka benet till det andra knäets höjd.', 'Sänk långsamt.', 'Håll ländryggen stilla mot golvet.'],
  ['Straight leg raise', 'Lie on your back with one leg bent and one straight.', 'Tighten your thigh and lift the straight leg to the height of the other knee.', 'Lower it slowly.', 'Keep your lower back still against the floor.']);
m('wall-sit', 'legs', 2, 'knees', 'wall', 'stand', '', { hold: true },
  ['Jägarvila', 'Luta ryggen mot väggen och glid ner som om du satt på en stol.', 'Stanna där och andas lugnt.', 'Glid upp och vila när det behövs, och gå ner igen.', 'Sitt högre om det blir för tungt.'],
  ['Wall sit', 'Lean your back against the wall and slide down as if you sat on a chair.', 'Stay there and breathe calmly.', 'Slide up and rest when you need to, then go down again.', 'Sit higher if it gets too heavy.']);
m('squat', 'legs', 2, 'knees', '', 'stand', '', {},
  ['Knäböj', 'Stå höftbrett med tårna lite utåt.', 'Sjunk ner som om du satte dig, med armarna framåt.', 'Res dig medan du andas ut.', 'Låt knäna följa tårnas riktning. Gå bara så djupt som känns bra.'],
  ['Squat', 'Stand hip-width apart with your toes turned out a little.', 'Sink down as if to sit, with your arms forward.', 'Stand up while you breathe out.', 'Let your knees follow the direction of your toes. Go only as deep as feels good.']);
m('split-squat', 'legs', 3, 'knees balance', '', 'stand', '', { sides: true },
  ['Utfall på stället', 'Stå med ena foten ett långt steg framför den andra.', 'Sänk det bakre knäet mot golvet.', 'Res dig med kraft från den främre foten.', 'Håll en hand på något stadigt om du vinglar.'],
  ['Split squat', 'Stand with one foot a long step in front of the other.', 'Lower your back knee towards the floor.', 'Rise by pushing through the front foot.', 'Keep a hand on something steady if you wobble.']);
m('side-lunge', 'legs', 3, 'knees hips', '', 'stand', '', {},
  ['Sidoutfall', 'Stå brett med tårna framåt.', 'Flytta tyngden åt ena sidan och sätt dig mot den hälen.', 'Tryck ifrån och gå över till andra sidan.', 'Hela foten är kvar i golvet, och det andra benet är rakt.'],
  ['Side lunge', 'Stand wide with your toes forward.', 'Shift your weight to one side and sit towards that heel.', 'Push off and move over to the other side.', 'Your whole foot stays on the floor, and the other leg is straight.']);
m('reverse-lunge', 'legs', 4, 'knees balance', '', 'stand', '', { sides: true },
  ['Utfall bakåt', 'Stå höftbrett.', 'Ta ett långt steg bakåt och sänk knäet mot golvet.', 'Tryck ifrån med den främre foten och kom upp igen.', 'Håll överkroppen upprätt och ta steget lugnt.'],
  ['Reverse lunge', 'Stand hip-width apart.', 'Take a long step back and lower your knee towards the floor.', 'Push off with the front foot and come up again.', 'Keep your upper body upright and take the step calmly.']);
m('baithak', 'legs', 5, 'knees balance', '', 'stand', 'india', {},
  ['Baithak', 'Stå höftbrett med armarna framåt.', 'Sjunk djupt ner, låt hälarna lyfta och svep armarna bakåt.', 'Svinga fram armarna och res dig i en jämn rytm.', 'Bara om djupa knäböj redan känns bra i knäna.'],
  ['Baithak', 'Stand hip-width apart with your arms forward.', 'Sink deep, let your heels lift and sweep your arms back.', 'Swing your arms forward and rise in an even rhythm.', 'Only if deep squats already feel good in your knees.']);

/* ---------- Back of the body ---------- */
m('leg-back', 'hinge', 1, '', 'wall', 'stand', 'rehab', { sides: true, backup: true },
  ['Benlyft bakåt', 'Stå med fingertopparna mot en vägg.', 'För ett rakt ben bakåt och knip med skinkan.', 'Sänk långsamt.', 'Lyftet är litet. Överkroppen ska vara nästan stilla.'],
  ['Leg lift backwards', 'Stand with your fingertips on a wall.', 'Take one straight leg back and squeeze your buttock.', 'Lower it slowly.', 'It is a small lift. Your upper body stays almost still.']);
m('hip-hinge', 'hinge', 1, 'back', '', 'stand', '', {},
  ['Höftfällning', 'Stå höftbrett med händerna på höfterna.', 'Skjut rumpan bakåt och fäll fram överkroppen med lång rygg.', 'Kom upp genom att skjuta fram höften.', 'Tänk dig att du stänger en bildörr med rumpan.'],
  ['Hip hinge', 'Stand hip-width apart with your hands on your hips.', 'Push your bottom back and fold forward with a long back.', 'Come up by bringing your hips forward.', 'Imagine closing a car door with your bottom.']);
m('bridge', 'hinge', 2, 'floor', '', 'floor', 'pilates', {},
  ['Höftlyft', 'Ligg på rygg med böjda knän och fötterna i golvet.', 'Tryck ner hälarna och lyft höfterna medan du andas ut.', 'Stanna en stund och sänk långsamt.', 'Kraften kommer från skinkorna, inte från ländryggen.'],
  ['Bridge', 'Lie on your back with your knees bent and your feet on the floor.', 'Press your heels down and lift your hips while you breathe out.', 'Stay a moment and lower slowly.', 'The strength comes from your buttocks, not your lower back.']);
m('bag-lift', 'hinge', 3, 'back', 'bag', 'stand', '', {},
  ['Marklyft med ryggsäck', 'Stå höftbrett och håll ryggsäcken framför låren.', 'Skjut rumpan bakåt och sänk ryggsäcken längs benen.', 'Res dig genom att skjuta fram höften.', 'Lång rygg och mjuka knän. Håll väskan nära kroppen.'],
  ['Backpack deadlift', 'Stand hip-width apart, holding the backpack in front of your thighs.', 'Push your bottom back and lower the backpack along your legs.', 'Stand up by bringing your hips forward.', 'Long back and soft knees. Keep the bag close to your body.']);
m('single-bridge', 'hinge', 4, 'floor back', '', 'floor', 'pilates', { sides: true },
  ['Höftlyft på ett ben', 'Ligg på rygg med ett knä böjt och det andra benet sträckt i luften.', 'Tryck ner hälen och lyft höfterna.', 'Sänk långsamt.', 'Håll båda höfterna lika högt.'],
  ['Single-leg bridge', 'Lie on your back with one knee bent and the other leg stretched in the air.', 'Press your heel down and lift your hips.', 'Lower slowly.', 'Keep both hips at the same height.']);

/* ---------- Middle of the body ---------- */
m('knee-lift', 'core', 1, 'shoulders', '', 'stand', '', {},
  ['Knälyft med drag', 'Stå med armarna uppsträckta.', 'Lyft ett knä och dra ner armarna mot det medan du andas ut.', 'Sträck på dig och byt ben.', 'Långsamt är tyngre än snabbt.'],
  ['Knee lift with a pull', 'Stand with your arms stretched up.', 'Lift one knee and pull your arms down towards it while you breathe out.', 'Stretch tall and change legs.', 'Slow is harder than fast.']);
m('toe-taps', 'core', 1, 'floor', '', 'floor', 'pilates', {},
  ['Tåtryck', 'Ligg på rygg med knäna rakt över höfterna.', 'Sänk en fot och nudda golvet med tårna.', 'Kom tillbaka och byt ben.', 'Ländryggen ska ligga kvar mot golvet hela tiden.'],
  ['Toe taps', 'Lie on your back with your knees right above your hips.', 'Lower one foot and touch the floor with your toes.', 'Come back and change legs.', 'Your lower back stays on the floor the whole time.']);
m('bag-hold', 'core', 1, '', 'bag', 'stand', '', { sides: true, hold: true, backup: true },
  ['Bär ryggsäcken', 'Håll ryggsäcken i ena handen, som en resväska.', 'Stå rak och låt inte väskan dra dig åt sidan.', 'Andas lugnt, eller gå några steg fram och tillbaka.', 'Välj en vikt som du kan hålla utan att luta dig.'],
  ['Carry the backpack', 'Hold the backpack in one hand, like a suitcase.', 'Stand tall and don\'t let the bag pull you to the side.', 'Breathe calmly, or walk a few steps back and forth.', 'Choose a weight you can hold without leaning.']);
m('belly-brace', 'core', 1, '', '', 'stand', 'rehab', { backup: true },
  ['Magen på utandning', 'Stå eller sitt rakt med händerna på magen.', 'Andas ut långsamt och dra in magen.', 'Släpp helt när du andas in.', 'Tryck inte på. Det ska vara lätt att fortsätta andas.'],
  ['Belly on the out-breath', 'Stand or sit tall with your hands on your belly.', 'Breathe out slowly and draw your belly in.', 'Let go completely as you breathe in.', 'Don\'t strain. It should be easy to keep breathing.']);
m('bird-dog', 'core', 2, 'floor knees wrists', '', 'floor', 'rehab', {},
  ['Fågelhund', 'Stå på händer och knän.', 'Sträck ut en arm framåt och motsatt ben bakåt.', 'Kom tillbaka och byt sida.', 'Håll höfterna stilla, som om du balanserade en kopp te på ryggen.'],
  ['Bird dog', 'Come onto your hands and knees.', 'Stretch one arm forward and the opposite leg back.', 'Come back and change sides.', 'Keep your hips still, as if you balanced a cup of tea on your back.']);
m('knee-plank', 'core', 2, 'floor knees shoulders', '', 'floor', '', { hold: true },
  ['Planka på knä', 'Stå på underarmar och knän med armbågarna under axlarna.', 'Gå bakåt med knäna tills kroppen är rak från knän till axlar.', 'Stanna och andas. Vila när det behövs.', 'Dra in magen lite så att ländryggen inte svankar.'],
  ['Knee plank', 'Rest on your forearms and knees, elbows under your shoulders.', 'Walk your knees back until your body is straight from knees to shoulders.', 'Stay and breathe. Rest when you need to.', 'Draw your belly in a little so that your lower back doesn\'t sag.']);
m('dead-bug', 'core', 3, 'floor shoulders', '', 'floor', 'rehab', {},
  ['Döda skalbaggen', 'Ligg på rygg med armarna mot taket och knäna över höfterna.', 'Sänk en arm bakåt och sträck ut motsatt ben.', 'Kom tillbaka och byt sida.', 'Sänk bara så långt att ländryggen ligger kvar mot golvet.'],
  ['Dead bug', 'Lie on your back with your arms towards the ceiling and your knees above your hips.', 'Lower one arm behind you and stretch out the opposite leg.', 'Come back and change sides.', 'Lower only as far as your lower back stays on the floor.']);
m('side-plank-knee', 'core', 3, 'floor shoulders knees', '', 'floor', '', { sides: true, hold: true },
  ['Sidoplanka på knä', 'Ligg på sidan med underarmen i golvet och knäna böjda.', 'Lyft höfterna tills kroppen är rak från knän till huvud.', 'Stanna och andas. Vila när det behövs.', 'Armbågen ska vara rakt under axeln.'],
  ['Side plank on your knees', 'Lie on your side with your forearm on the floor and your knees bent.', 'Lift your hips until your body is straight from knees to head.', 'Stay and breathe. Rest when you need to.', 'Your elbow should be right under your shoulder.']);
m('plank', 'core', 4, 'floor shoulders back', '', 'floor', '', { hold: true },
  ['Planka', 'Stå på underarmar och tår.', 'Gör kroppen rak från hälar till huvud.', 'Stanna och andas. Vila när det behövs.', 'Sluta när höfterna börjar sjunka. Flera korta är bättre än en lång.'],
  ['Plank', 'Rest on your forearms and toes.', 'Make your body straight from heels to head.', 'Stay and breathe. Rest when you need to.', 'Stop when your hips start to sink. Several short ones are better than one long.']);
m('bear', 'core', 4, 'floor wrists shoulders knees', '', 'floor', 'play', {},
  ['Björnen', 'Stå på händer och knän med tårna i golvet.', 'Lyft knäna en decimeter och stanna några andetag.', 'Kryp några steg om du har plats, eller sänk och börja om.', 'Håll ryggen platt och knäna nära golvet.'],
  ['The bear', 'Come onto your hands and knees with your toes tucked under.', 'Lift your knees a hand\'s width and stay for a few breaths.', 'Crawl a few steps if you have room, or lower and start again.', 'Keep your back flat and your knees close to the floor.']);
m('side-plank', 'core', 5, 'floor shoulders back', '', 'floor', 'yoga', { sides: true, hold: true },
  ['Sidoplanka', 'Ligg på sidan med underarmen i golvet och benen raka.', 'Lyft höfterna tills kroppen är rak från fötter till huvud.', 'Sträck den andra armen mot taket och andas.', 'Vila så fort höfterna börjar sjunka.'],
  ['Side plank', 'Lie on your side with your forearm on the floor and your legs straight.', 'Lift your hips until your body is straight from feet to head.', 'Stretch your other arm to the ceiling and breathe.', 'Rest as soon as your hips start to sink.']);

/* ---------- Balance ---------- */
m('weight-shift', 'balance', 1, '', '', 'stand', 'taichi', { backup: true },
  ['Flytta tyngden', 'Stå brett med mjuka knän och armarna lätt lyfta.', 'Låt tyngden rinna över till ena foten, långsamt.', 'Låt den rinna tillbaka till den andra.', 'Båda fötterna är kvar i golvet. Känn vilken fot som bär.'],
  ['Shift your weight', 'Stand wide with soft knees and your arms lightly raised.', 'Let your weight flow over to one foot, slowly.', 'Let it flow back to the other.', 'Both feet stay on the floor. Feel which foot carries you.']);
m('one-leg', 'balance', 1, 'balance', 'wall', 'stand', '', { sides: true, hold: true },
  ['Stå på ett ben', 'Stå med fingertopparna mot en vägg.', 'Lyft den ena foten och hitta balansen.', 'Släpp väggen en liten stund när du känner dig redo.', 'Titta på en punkt som står still.'],
  ['Stand on one leg', 'Stand with your fingertips on a wall.', 'Lift one foot and find your balance.', 'Let go of the wall for a moment when you feel ready.', 'Look at a point that doesn\'t move.']);
m('tree', 'balance', 2, 'balance hips shoulders', '', 'stand', 'yoga', { sides: true, hold: true },
  ['Trädet', 'Stå på ett ben och sätt den andra foten mot vaden eller låret.', 'För ihop händerna framför bröstet.', 'Lyft armarna när du står stadigt.', 'Sätt inte foten mot själva knäet. Ha gärna en vägg nära.'],
  ['The tree', 'Stand on one leg and put your other foot against your calf or thigh.', 'Bring your hands together in front of your chest.', 'Raise your arms when you are steady.', 'Don\'t put your foot against the knee itself. Keep a wall close by.']);
m('warrior-two', 'balance', 2, 'knees hips shoulders', '', 'stand', 'yoga', { sides: true, hold: true },
  ['Krigare två', 'Stå brett. Vänd ena foten utåt och den andra lite inåt.', 'Böj det främre knäet och sträck ut armarna åt sidorna.', 'Titta ut över den främre handen och andas.', 'Knäet pekar åt samma håll som tårna.'],
  ['Warrior two', 'Stand wide. Turn one foot out and the other in a little.', 'Bend your front knee and stretch your arms out to the sides.', 'Look out over your front hand and breathe.', 'Your knee points the same way as your toes.']);
m('warrior-three', 'balance', 4, 'balance back shoulders', '', 'stand', 'yoga', { sides: true, hold: true },
  ['Krigare tre', 'Stå på ett ben med mjukt knä.', 'Fäll fram överkroppen och lyft det andra benet rakt bakåt.', 'Sträck armarna framåt och andas.', 'Gå bara så långt fram att ryggen är lång.'],
  ['Warrior three', 'Stand on one leg with a soft knee.', 'Fold forward and lift your other leg straight back.', 'Stretch your arms forward and breathe.', 'Go only as far forward as your back stays long.']);

/* ---------- Winding down ---------- */
m('breath', 'calm', 1, '', '', 'stand', '', {},
  ['Lång utandning', 'Sitt bekvämt med händerna på magen.', 'Andas in genom näsan medan du räknar till fyra.', 'Andas ut långsamt medan du räknar till sex.', 'Räkna kortare om du blir yr eller andfådd.'],
  ['Long out-breath', 'Sit comfortably with your hands on your belly.', 'Breathe in through your nose while you count to four.', 'Breathe out slowly while you count to six.', 'Count shorter if you get dizzy or breathless.']);
m('stand-tree', 'calm', 1, '', '', 'stand', 'qigong', { hold: true },
  ['Stå som ett träd', 'Stå med mjuka knän och tyngden jämnt på fötterna.', 'Håll armarna som om du kramade ett träd, eller låt dem hänga.', 'Släpp ner axlarna och andas i magen.', 'Känn fötterna mot golvet. Mer än så behövs inte.'],
  ['Stand like a tree', 'Stand with soft knees and your weight even on your feet.', 'Hold your arms as if you hugged a tree, or let them hang.', 'Let your shoulders drop and breathe into your belly.', 'Feel your feet on the floor. That is all.']);
m('child', 'calm', 1, 'floor knees shoulders', '', 'floor', 'yoga', { hold: true },
  ['Barnets position', 'Sitt på hälarna och fäll fram tills pannan vilar.', 'Sträck armarna framåt eller lägg dem längs sidorna.', 'Andas ut i ryggen.', 'Lägg en kudde under pannan eller sätet om du inte når ner.'],
  ['Child\'s pose', 'Sit on your heels and fold forward until your forehead rests.', 'Stretch your arms forward or lay them along your sides.', 'Breathe into your back.', 'Put a cushion under your forehead or bottom if you don\'t reach.']);
m('knees-hug', 'calm', 1, 'floor hips knees', '', 'floor', 'yoga', { hold: true },
  ['Krama knäna', 'Ligg på rygg och dra knäna mot bröstet.', 'Håll om smalbenen eller baksidan av låren.', 'Gunga lite från sida till sida om det är skönt.', 'Släpp ner axlarna mot golvet.'],
  ['Hug your knees', 'Lie on your back and draw your knees to your chest.', 'Hold your shins or the backs of your thighs.', 'Rock a little from side to side if it feels good.', 'Let your shoulders sink to the floor.']);
m('legs-wall', 'calm', 1, 'floor', 'wall', 'floor', 'yoga', { hold: true },
  ['Benen mot väggen', 'Sätt dig nära väggen och lägg dig på rygg med benen uppåt.', 'Låt benen vila mot väggen.', 'Blunda och låt utandningen bli lång.', 'Flytta ut en bit från väggen om det stramar.'],
  ['Legs up the wall', 'Sit close to the wall and lie back with your legs up.', 'Let your legs rest against the wall.', 'Close your eyes and let your out-breath grow long.', 'Move out a little from the wall if it pulls.']);
m('rest', 'calm', 1, 'floor', '', 'floor', 'yoga', { hold: true },
  ['Ligg och landa', 'Ligg på rygg med armar och ben utslagna.', 'Låt golvet bära hela din tyngd.', 'Lägg märke till hur kroppen känns nu.', 'Lägg en kudde under knäna om ryggen vill det.'],
  ['Lie and settle', 'Lie on your back with your arms and legs spread out.', 'Let the floor carry all your weight.', 'Notice how your body feels now.', 'Put a cushion under your knees if your back wants it.']);

/* ---------- Used lightly ---------- */
// Areas that take part in a movement without carrying much. Those who want to can leave these movements out too.
// A movement that is missing here uses none of the areas beyond what is listed as loaded above.
const LIGHT = {
  march: 'knees hips balance', shake: 'knees shoulders wrists', dance: 'knees hips back shoulders', 'arm-swings': 'knees', 'lift-sky': 'knees neck wrists', 'side-bend': 'hips neck', 'hip-circles': 'knees',
  'cat-cow': 'back neck shoulders', 'down-dog': 'back neck hips', 'low-lunge': 'balance back shoulders', 'deep-squat': 'back balance', ginga: 'hips back shoulders',
  'fist-press': 'shoulders wrists', 'counter-push': 'back', 'knee-push': 'back neck', 'push-up': 'back neck', dand: 'hips neck knees',
  'blade-squeeze': 'shoulders neck', 'towel-pull': 'back shoulders wrists hips', 'back-lift': 'shoulders', 'bag-row': 'shoulders wrists knees', swimming: 'hips', 'bag-row-two': 'shoulders wrists knees hips neck',
  'calf-raise': 'balance', 'chair-stand': 'hips back balance', 'leg-raise': 'hips back knees', 'wall-sit': 'hips back', squat: 'hips back balance shoulders', 'split-squat': 'hips', 'side-lunge': 'balance back', 'reverse-lunge': 'hips', baithak: 'hips back shoulders',
  'leg-back': 'balance back hips', 'hip-hinge': 'hips knees', bridge: 'back hips neck knees', 'bag-lift': 'hips knees wrists shoulders', 'single-bridge': 'hips neck knees',
  'knee-lift': 'balance hips knees', 'toe-taps': 'hips back', 'bag-hold': 'shoulders wrists back', 'bird-dog': 'back shoulders hips balance neck', 'knee-plank': 'back neck', 'dead-bug': 'hips back', 'side-plank-knee': 'back hips neck', plank: 'neck', bear: 'back hips neck', 'side-plank': 'hips neck',
  'weight-shift': 'knees hips balance shoulders', 'one-leg': 'hips knees', tree: 'knees back', 'warrior-two': 'balance back', 'warrior-three': 'hips knees neck',
  'stand-tree': 'knees shoulders', child: 'back hips neck', 'knees-hug': 'back neck', 'legs-wall': 'hips back',
};
for (const x of MOVES) x.light = words(LIGHT[x.id]);

export const BY_ID = Object.fromEntries(MOVES.map(x => [x.id, x]));

/* ---------- Where the movements come from ---------- */
export const TRADITIONS = {
  yoga: { sv: ['Yoga', 'Kommer från yogan, som har sina rötter i Indien.'], en: ['Yoga', 'Comes from yoga, which has its roots in India.'] },
  qigong: { sv: ['Qigong', 'Kommer från qigong, en kinesisk tradition av rörelse, andning och uppmärksamhet.'], en: ['Qigong', 'Comes from qigong, a Chinese tradition of movement, breath and attention.'] },
  taichi: { sv: ['Taiji', 'Övas inom taiji, en kinesisk kampkonst som ofta görs långsamt.'], en: ['Tai chi', 'Practised in tai chi, a Chinese martial art that is often done slowly.'] },
  capoeira: { sv: ['Capoeira', 'Grundsteget i capoeira, den afrobrasilianska konsten som är både kamp, dans och lek.'], en: ['Capoeira', 'The basic step of capoeira, the Afro-Brazilian art that is fight, dance and play at once.'] },
  india: { sv: ['Indisk brottning', 'Hör till de indiska brottarnas traditionella träning.'], en: ['Indian wrestling', 'Part of the traditional training of Indian wrestlers.'] },
  radio: { sv: ['Radiogymnastik', 'Liknar rörelser i den japanska radiogymnastiken, som har sänts sedan 1928.'], en: ['Radio calisthenics', 'Similar to movements in Japan\'s radio calisthenics, broadcast since 1928.'] },
  ling: { sv: ['Svensk gymnastik', 'Hör hemma i den svenska gymnastiken, som Pehr Henrik Ling grundade på 1800-talet.'], en: ['Swedish gymnastics', 'At home in Swedish gymnastics, founded by Pehr Henrik Ling in the 19th century.'] },
  pilates: { sv: ['Pilates', 'Vanlig inom pilates, som Joseph Pilates utvecklade under 1900-talet.'], en: ['Pilates', 'Common in Pilates, developed by Joseph Pilates in the 20th century.'] },
  rehab: { sv: ['Rehabilitering', 'Används ofta inom fysioterapi och rehabilitering.'], en: ['Rehabilitation', 'Often used in physiotherapy and rehabilitation.'] },
  dance: { sv: ['Dans', 'Finns i någon form nästan överallt där det finns människor.'], en: ['Dance', 'Found in some form almost everywhere there are people.'] },
  play: { sv: ['Lek', 'Som barn överallt redan gör.'], en: ['Play', 'What children everywhere already do.'] },
};
