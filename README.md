# Fanorona

Gå mot en rad stenar eller backa från den – hela raden försvinner! Madagaskars nationalspel. En app i serien **Världens spel** på Skolappar: lär dig reglerna steg för steg,
spela mot Kotten eller mot en kompis på samma skärm, och se var spelet kommer ifrån.
Adress: https://fanorona.skolappar.org/ (inte publicerad ännu).

Plain HTML/CSS/JS, inget byggsteg, inga externa anrop när appen körs, fungerar offline (`sw.js`).

- `index.html` – sidan: startvy, spelvy och kortet "Var kommer spelet ifrån?"
- `app.js` – det här spelets regeltexter, övning ("Lär dig"), färger och kulturkortets innehåll
- `hopp-motor.js` – regelmotorn (delas med Alquerque: brädgrafen och slagen, `HOPP.fanorona()`)
- `ram.js` – seriens gemensamma ram (bräde i SVG, tryck → drag, Kotten, övning, två spelare, slutruta)
- `ai.js` – Kottens sökning (negamax med alfa-beta), `karta.js` – världskarta och tidslinje
- `stil.css` – seriens utseende, `larare.html` – lärarsidan med Lgr22 och källor
- `kotten.js`, `kotten/`, `sma-ljud.js`, `Dockerfile`, `deploy/nginx.conf` – som i de andra apparna

## Regler (så som appen spelar dem)

- Brädet har 5 × 9 punkter med linjer, också diagonala. Varje spelare har 22 stenar som fyller brädet utom mittpunkten. Ljus börjar.
- Ett drag är ett steg längs en linje till en tom punkt.
- Närma sig: går stenen mot en motståndarsten (den står på nästa punkt i samma riktning) tas den – och alla motståndarstenar som står i en obruten rad bakom den.
- Dra sig undan: går stenen bort från en motståndarsten som står precis bakom den tas den, och raden bakom den.
- Går båda delarna i samma drag väljer man vilken rad som ska tas.
- Kan man ta stenar måste man göra ett sådant drag. Efter ett slag får samma sten slå igen, men inte i samma riktning som nyss och inte till en punkt den redan varit på. Man får sluta när man vill.
- Den som tar alla motståndarens stenar vinner. Har ingen tagit en sten på 40 drag blir det oavgjort.

## Kotten

Snäll (ett drag framåt och ibland ett slumpdrag – går att slå), Klurig (ser motståndarens svar), Mästare (söker djupare i ungefär en sekund).

## Testkrok

```js
__fa.start(mode, level)  // mode 'kotten' | 'tva' | 'lar'; level 'snall' | 'klurig' | 'mastare' (for 'lar': step number)
__fa.fast(true)          // no animations, Kotten answers at once (for tests)
__fa.state()             // screen, mode, turn, board, prefix, busy, over, winner, reason, tut, errs
__fa.legal()             // the legal moves as tap paths (point numbers)
__fa.click(point)        // tap a point
__fa.play(path)          // tap a whole move
__fa.best(depth)         // the best move for the side to move (alpha-beta, no randomness)
__fa.solve()             // play the move the current tutorial step asks for
__fa.next()              // next tutorial step
```

## AI

Texten, reglerna i appen och spelets uppbyggnad skrevs med AI när spelet byggdes och ligger färdiga
i appen. Kotten är en vanlig sökning i webbläsaren. Inget skickas till någon AI när barnet spelar,
inget barns data lämnar enheten och barnet kan därför aldrig få ett oväntat svar.
