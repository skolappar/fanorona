# Fanorona

Fanorona is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://fanorona.skolappar.org** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/fanorona

> Fanorona: Madagaskars nationalspel. Gå mot en rad stenar eller backa från den – och hela raden försvinner. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9. Fungerar offline.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Fanorona: Madagaskars nationalspel. Gå mot en rad stenar eller backa från den – och hela raden försvinner. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9. Fungerar offline.

![Fanorona](https://www.skolappar.org/images/bd4dd4a19d25f54ac649b4265eb78294.png)

**Spela:** https://fanorona.skolappar.org · **På Skolappar:** [skolappar.org/app/fanorona](https://www.skolappar.org/app/fanorona) · öppen källkod (MIT)

## Läroplanen

Fanorona är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Fanorona är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Fanorona körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
