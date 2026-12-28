# Capra Studios identity

## The ribbon unicorn

The selected direction is concept 03, the ribbon: a flowing, open unicorn profile with a tapered horn and an S-shaped neck. Satin blue and violet surfaces form the larger hero artwork; simple monochrome curves carry the identity in the header, footer, studio section and favicon.

The SVG files in `assets/brand/` share their curves through `scripts/ribbon-shapes.json`. Run `npm run brand` after changing those curves to update every mark and the inline page symbol together. The outlined Red Hat wordmark lettering is preserved. The shaded artwork is a separately prepared image based on the approved concept, not a 3D model.

Keep clear space around the horn and lower ribbon tip. Use a minimum height of 32px for the standalone mark where practical; the favicon uses the same silhouette in its dedicated square canvas. The small flat version is simplified for legibility and does not include the hero's material shading.

The original C identity is preserved in `docs/brand-archive/cut-c/` and Git history. It is outside the deployed website artifact.

## Look — dark by default, December 27, 2026

Kris, for the new work: "I want it to be jetbrains mono for numbers and I like the font you have in the photos. I want it to be Capra dark mode and lots of glowing elements, super modern and sleek."

The wall is Night spruce (`html.bl`), and what is lit glows: the last words of a headline, the main button, the numbers and the edge of a frame. The switch in the header turns the lights on, which shows the same page on a fog-grey wall with no glow. A `.room` stays dark in both lights and holds models and films. Check every page in both lights.

| Colour | Hex | Token | Role |
| --- | --- | --- | --- |
| Night spruce | `#111618` | `--paper` in `html.bl` | The wall |
| Room | `#0b0f10` | `--deep` | Darker sections, and the ground under a model or a film |
| Mist | `#e6ece9` | `--ink` in `html.bl` | Text |
| Eucalyptus | `#a7c4ad` | `--euca` | Buttons, links and labels |
| Lit eucalyptus | `#c9f2d6` | `--lit` | Words and numbers that glow |
| River | `#a8bcc7` | `--river` | A second accent, used rarely |
| Fog, Cool charcoal, Spruce | `#eef0ec`, `#161b1b`, `#25564c` | `--paper`, `--ink`, `--euca` | The same roles with the lights on |
| Alert | `#e8a598` / `#9b3d2f` | `--alert` | Error text only |

- Rounded frames, hairlines and space. No flat bands of colour, no handwriting, no tape, nothing tilted, no neon colours.
- The picture does the work: every section that can show a real frame of a model or a film shows one.
- The logo stays ribbon blue (`#7aa2f7`).
- Link-preview cards (`assets/share/`, 1200 × 627) are dark, with a frame of the work on the right.
- The motion lab keeps its own artwork colours.

## Earlier palette — cool earth, November 24 to December 27, 2026

Kris, on the painted wall: "I like the added colors on the site but I think the handwriting font and the tape effect look kind of out of place for our target market. And also I think maybe we could switch to a more neutral earth tones color palette." He was shown a warm set and a cool set and chose "Cool earth". The audience is land brokers, fund managers and developers.

One wall, two lights still holds. Daylight is a fog-grey wall with flat bands of colour; "Lights off" (`html.bl`) turns the wall dark and each band keeps a tint of its colour with a soft glow. Sections that hold films and frames are dark "rooms" in both lights.

| Colour | Hex | Token | Role |
| --- | --- | --- | --- |
| Fog | `#eef0ec` | `--paper` | The wall in daylight |
| Cool charcoal | `#161b1b` | `--ink` | Text and edges in daylight |
| Eucalyptus | `#a7c4ad` | `--lime` | The accent: the swipe behind the last words of a headline, hovers, and buttons and labels with the lights off |
| Lichen | `#b6c3a5` | `--solar` | First band ("For a listing, a fund or a project.") |
| River | `#a8bcc7` | `--lagoon` | Second band ("One tract, a whole campaign."); TrailGoat on the About page |
| Juniper | `#7e9c93` | `--koi` | Third band (the studio strip) |
| Spruce | `#25564c` | `--uv` | Links, labels and frame numbers in daylight |
| Storm | `#7a8794` | `--magenta` | One row colour |
| Steel | `#6b8ea8` | `--ribbon` | Caption rules on film plates and the outline of a dark room |
| Night spruce | `#111618` | `--paper` in `html.bl` | The wall with the lights off |
| Alert | `#9b3d2f` / `#e8a598` | `--alert` | Error text only |

The token names are older than the colours they hold; `assets/site.css` says so at the top. Rules:

- Flat fields only, with gradients kept inside artwork. One colour per section. Text on a band is cool charcoal.
- No handwriting, no tape, no stickers, nothing tilted, no neon. Sedgwick Ave Display is retired. A `.hand` element is now a short label in Red Hat Display.
- The logo stays ribbon blue (`#7aa2f7`) until Kris says otherwise. The films still end on the lime wordmark, because it is rendered into them.
- Link-preview cards (`assets/share/`, 1200 × 627): fog or dark room, the page's colour behind the last words of the headline, and a framed film frame or a plain list on the right.
- The motion lab keeps its own artwork colours.

## Earlier palette — October 1 to November 24, 2026 (retired)

One wall, two lights. Daylight is a chalk wall with flat paint; black light (`html.bl`, the "Lights off" switch) turns the wall dark and the paint glows. Sections that hold glowing things (the pond, films, live pieces) are dark "rooms" in both lights. The paint colours come from the koi pond's four light palettes and the logo.

| Colour | Hex | Role |
| --- | --- | --- |
| Chalk | `#f3f1ea` | The wall in daylight |
| Ink | `#15141c` | Text and edges in daylight |
| Ribbon blue | `#7aa2f7` | The logo, always; the caption rule on film plates |
| UV violet | `#7a2df5` | Hand notes in daylight; Purple Squirrel's case study |
| Acid lime | `#b6ff3b` | The marker swipe (one per page), hovers, hand notes and buttons under black light |
| Koi orange | `#ff5c1a` | The studio band |
| Solar yellow | `#ffd23f` | AI systems, tape and stickers |
| Hot magenta | `#ef388d` | Retired from the site in November 2026 |
| Lagoon | `#1ad7ce` | Web apps; TrailGoat's case study |

Rules: flat fields only, with gradients kept inside artwork; one colour per section and one per project or page; text on a field is ink or chalk; the logo stays ribbon blue. Use the CSS tokens in `assets/site.css`. The earlier Tokyo Night palette is retired from the site.

### The wall, put to work (November 17, 2026)

Kris chose this over a calmer, film-derived look ("too far serious") and over keeping the wall unchanged. The wall, tape, marker swipe, hand notes, lights switch, unicorn and pond all stay. What changed is what they point at:

- Each line has one paint: solar for AI systems, lagoon for web apps, koi for the studio.
- Paste-ups are real product screens. The hero is one screen, not a carousel.
- Every hand note points at something true: a circled number, an arrow to a live demo, a price. None is decoration.
- The pond lives in the studio band with "go on, poke the pond".
- Land film frames appear as framed plates beside the words, never as a background under them. Use frames from the 4K masters, no wider than about 1,400 pixels.
- The seriousness is in the content: plain service names, a first step and its price on every page, real numbers with their source.
- Land Films is the one page that is a dark room from top to bottom. Its paint is lime, and the play button on a film sits in the corner so the title on the poster stays readable.
- Link-preview cards (`assets/share/`, 1200 × 627) follow the same rule: chalk, the page's paint behind the last words of the headline, one paste-up or hand note on the right. The Land Films card is dark with a framed plate.
- Demos use an invented company and say so on the page. A demo never names a real business or a real person.

## Typography

- Helvetica (`--text`: Helvetica Neue, Helvetica, then Arimo or Arial) for everything that is read, headlines at 500.
- JetBrains Mono (`--num`, class `.n`) for every number: counts, heights, coordinates, steps. The file is served from `assets/fonts/`.
- Red Hat Display stays only in the wordmark, which is outlined. Red Hat Text, Sedgwick Ave Display and Red Hat Mono are retired.
- Sentence case. No label above a heading.

## Voice — current direction, December 27, 2026

Capra Studios recreates real estate and real scenery in 3D, for the web and for film. Kris: "it's not just land films or land marketing any longer. It's full on real estate or real scenery recreations."

Headline: **Real places, rebuilt in 3D.**
Sign-off: **Imagination. Made tangible.**

- One build, two ways to show it: a model people open in a browser and look around, and a film that leads them through. Say it in that order, and give both the same weight.
- The clients are developers and builders, commercial real estate teams, owners, brokers and funds, and resorts, campuses and parks.
- A real place comes first. Every project starts from a place on the map and what has been measured there. Anything not built yet is labeled planned, concept or illustrative.
- Every number has a source, and is counted from the data before it is quoted.
- Every tree is grown from our own code, for every region. Kris: "It's not just Southern trees grown from code. We're going to make all the trees from code." Never call the library Southern, and count it before quoting a number.
- Buildings carry no logos, signs or tenant names, and the pages say "Artist's rendering".
- No client is named or described.
- No prices and no budget question anywhere. Everything is quoted.
- Never call the films flyovers, and never say what they are not. "What a drone can't show." stays.
- Never give the method away. Say "real measurements", and stop there: not how they are taken, which data they come from, or which software is used. Kris: "let's make sure that the how it's made doesn't give away my trade secrets." The only exception is a credit that a license requires. Picture file names, alt text and structured data follow the same rule.
- Say what a place looks like and what people can do with it before how it was made.
- Only footage from a master at 1080p or better, with our own trees.
- American spelling.

### Earlier direction, November 23 to December 27, 2026

Capra Studios is a land marketing studio. It sells one thing, marketing films for land, because that is what clients pay for. Kris: "really we are land marketing not just flyovers."

Headline: **Land marketing, on film.**
Sign-off: **Imagination. Made tangible.**

- A film is marketing. It opens on the property, makes one point at a time, carries the client's brand and words, and ends on the client's name and call to action. It comes with a 4:5 cut, a vertical cut and stills.
- A film markets three things: a listing to buyers, a fund or a portfolio to investors, and a planned project to investors, neighbors and the boards that approve it. Never write as if every film sells a tract.
- Never call the films flyovers, and never say what they are not. Drone video is the competition, so "What a drone can't show." stays.
- Measurement backs the points a film makes. It is not the pitch.
- No client is named or described. The films on the site are studio pieces made from real listings and public filings, and the site says so.
- Only footage from a master at 1080p or better goes on the site.
- American spelling.
- Prices: every film is quoted and the site publishes no prices (Kris, December 2, 2026: "take all pricing off the site, it's all quoted"). The single lot's $950 is gone from the pages, the structured data and Ask Capra, and the brief forms no longer ask for a budget range (Kris, the same day: "Take the budget range off too").

### Earlier direction, November 17 to 19, 2026

An independent studio in Atlanta that builds AI systems and web applications and makes land films. Since November 19, 2026 the three lines have equal billing. Land Films keeps its own dark page and sits third in the navigation. Its copy sells to large-tract and timber investors, developers of communities, commercial and industrial sites, and large projects such as data centers. The single lot is a footnote, not the pitch. Capra no longer sells websites or the Marketing HQ.

Headline: **AI systems, web apps and land films that earn their keep.**
Sign-off: **Imagination. Made tangible.**

The AI line is five products, each bought on its own, for a business of any size (Kris: "why wouldn't a 5 person company want a second brain?"). Kris's names lead and the plain term sits beside each:

- **Second Brain**: an AI knowledge base for a person or a team.
- **Third Brain**: the shared knowledge base for the whole company.
- **Agents and Automation**: AI agents for customer service, email monitoring, end-to-end communications and social media.
- **Reporting and Monitoring**: data streams, dashboards and alerts on one set of numbers.
- **AI OS Hub**: one designed home where the brains, agents, inboxes and numbers come together.

Web apps are not limited to any one kind of software. The line is custom software that does what the business needs and connects to the data and systems it already runs.

Prices: none are published for AI systems or web applications. Both start with a free consultation ("Book a free consultation") and are then quoted. A lot film is the one published price. Everything else is quoted.

Say what Capra makes, never how, on the apps and films pages. On the AI page, AI is the product, and one line may say the studio runs on the same systems. "We", sentence case, a fact in every headline; the wit goes in the hand notes.

### Earlier direction, September 28, 2026

Independent design and web studio in Atlanta. Lead with the work: distinctive websites, useful applications, and identities in motion. Latest technology supports the work; AI-native production-method positioning remains retired. The user subsequently added AI consulting as a substantive offering: agents, knowledge retrieval, customer service, and broader business workflow implementation.

Opening: **Imagination. Made tangible.**
Supporting line: **Distinctive websites. Useful applications. Identities with a life of their own.**

The colorful filament unicorn is the approved browser-motion direction. Spectrum, Solar, and Arctic palettes extend the artwork while the interface retains the neutral dark foundation. Keep the selected ribbon identity recognizable. The full 3D unicorn model and new film remain future production work.

Show TrailGoat and Purple Squirrel as founder-built ventures, not invented client commissions. Capra HR and the Atlanta flythrough are retired from the public portfolio. No invented awards, testimonials, metrics, or “best in Atlanta” ranking claims. Apart from the published first steps, project scope and pricing are quoted individually.

## Motion

The current homepage uses one family of framed, shallow-depth compositions. The two-project TrailGoat/Purple Squirrel stage remains the approved reference. The flat SVG ribbon bridge, hero deformation/hold, and plain lower sections were rejected by the user on September 28 and have been replaced.

The hero flows directly into work. The film has a proportionate frame, source-derived poster, and three user-controlled chapter entry points. Design, Build, and Connect share one illustrated capability stage; scroll changes its state on suitable desktops, while buttons support direct exploration on every enhanced layout. Studio and contact share a layered signature composition using the existing approved artwork. These illustrations are conceptual presentations, not new client work or newly rendered 3D models.

Natural scrolling, stable readable copy, shared color and material choices, and limited shallow rotation connect the chapters. No wheel interception, forced horizontal scrolling, or cursor replacement. Smaller/touch layouts remove scroll holds. Motion-off and reduced-motion retain manual capability selection and complete static artwork. Missing JavaScript or GSAP leaves all service copy in ordinary flow. The filament keeps its own motion and palette controls. Native project-page transitions remain progressive enhancements.
