# Cutline Form Studio

![Original Offset Void geometric poster](site/art/offset-void.svg)

**Make room for nothing.** An original fictional graphic research portfolio about negative space, with four independent case designs, six related original working drawings and a real editable single-aperture SVG mask bench. The model computes exact logical geometry in arbitrary graphic units; the preview is a flat symbolic composition, not optical or engineering simulation.

## Contents

- [Open locally](#open-locally)
- [Portfolio pages](#portfolio-pages)
- [Aperture bench workflow](#aperture-bench-workflow)
- [Exact geometry and examples](#exact-geometry-and-examples)
- [Visual design and adaptation](#visual-design-and-adaptation)
- [Provenance and project limits](#provenance-and-project-limits)
- [Project guides](#project-guides)

## Open locally

Node 20 or later runs the independent native tests without any dependency installation. Serve the static site using ordinary local HTTP:

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. The implementation uses standard native HTML, CSS, SVG and JavaScript; no runtime package, account, external graphics, API, user uploads, analytics, payment, browser storage or audio is provided. Refresh returns the aperture bench to its initial preset. The browser test fixture is separate and needs an approved existing Chrome-family executable and pinned test tool; see [TESTING.md](docs/TESTING.md).

## Portfolio pages

| Page | Meaning |
| --- | --- |
| [Opening](site/index.html) | Asymmetric editorial masthead, first plate, form index and working studies |
| [Work index](site/work.html) | Four original compositions with independent case pages |
| [Offset Void](site/offset.html) | A shifted rectangular negative space inside a dark field |
| [Arc Register](site/arc.html) | A rounded field and ellipse-driven register |
| [Folded Interval](site/fold.html) | Diamond counter and intersecting diagonal forms |
| [Silent Counter](site/counter.html) | Parallel upright counter forms in a flat graphic composition |
| [Aperture bench](site/lab.html) | Independent single-shape interactive mask with exact receipt |
| [Studio](site/studio.html) | Fictional authorship and conceptual inspiration |
| [Privacy and credits](site/privacy.html) | Local-only state, original assets and rights notice |
| [404](site/404.html) | Missing form page with canonical recovery link |

The six separate original working drawings examine measured rectangle, elliptic axes, diagonal span, offset center, rotation and tangent edge. These are individually authored vector compositions, not simple crops of the four case pictures. The favicon is a small original geometric mark.

## Aperture bench workflow

1. Open the Aperture bench. The yellow underlying field is exactly 480 by 320 arbitrary graphic units. A blue-black top rectangle uses an actual SVG luminance mask, with a white full-field rectangle and one black aperture shape. The opening shows the yellow patterned layer beneath it, not a painted lookalike placed over the top rectangle.
2. Select a preset: Offset Void (rectangle), Arc Register (ellipse), Folded Interval (diamond) or Silent Counter (rectangle). The preset applies immediately and chooses its original width, height, rotation and x/y offsets.
3. Independently edit shape, width (40–320), height (40–240), angle (−90° to 90° in 15° steps), horizontal offset (−140 to 140) and vertical offset (−100 to 100), using native bounded menus. Width, height and offset increments are 20 units. These edits are a draft until Apply draft.
4. Apply validates the finite choice and exact-shape bounding extent within the field. If any edge crosses the field, the draft is rejected with an explicit message. The previous applied mask and receipt remain visible, clearly labeled as retained, not mistaken for the new draft. No clipped shape area is represented as a full-field opening.
5. The applied receipt shows exact symbolic area, approximate square-unit decimal for an ellipse, approximate field share, shape dimensions, rotation, offsets, center and field-aligned bounds rounded to two decimals. The dashed preview rectangle shows the calculated analytic bounds rather than an estimated pixel envelope.
6. Undo restores the previous applied state including its preset label; the latest 40 meaningful edits are kept. Selecting an identical geometry/preset is a no-op. Reset preset restores the currently selected preset, discards the draft and clears history. Selecting a new preset can itself be undone.

All controls are native and keyboard accessible. Values describe ideal flat graphics only. No actual optical performance, fabrication dimensions, camera simulation, materials, real clients, safety advice or commercial activity is implied.

## Exact geometry and examples

For full width w and height h, the logical unrotated rectangular area is wh. The diamond has area wh/2. The ellipse has exact coefficient wh/4 multiplied by π. Center translation and rotation do not alter these ideal shape areas. The field area is 480 × 320 = 153,600 square graphic units. Field share is displayed as an approximate percentage because of decimal rounding; ellipse area is shown as an exact symbolic coefficient and an explicitly approximate decimal.

| Preset | Shape / dimensions | Angle / offset | Exact area | Approx. field share |
| --- | --- | --- | ---: | ---: |
| Offset Void | rectangle 160×100 | 0°; 40,−20 | 16000 | 10.42% |
| Arc Register | ellipse 200×120 | 30°; −20,0 | 6000π | 12.27% |
| Folded Interval | diamond 200×160 | −30°; 20,20 | 16000 | 10.42% |
| Silent Counter | rectangle 120×220 | 90°; −40,0 | 26400 | 17.19% |

In the default Offset Void rectangle, center is (280,140), bounds left/top/right/bottom are (200,90,360,190), and area is 16000. Increase width to200 and apply: area becomes20000, share approximately13.02%. Rotate to90°: area remains20000, bounds become (230,40,330,240). Change to diamond and apply: exact area10000. Select Arc Register: the aperture becomes an ellipse whose exact area is6000π and approximate area18849.56. Attempt a rectangle320×240 at45° with x140, y100: it crosses field boundaries and is rejected without replacing the prior ellipse. Undo restores the previous applied diamond; Reset restores the selected original preset.

Containment treats each shape according to its actual geometry, not the rotated rectangle of another shape. A rectangle's extent is the sum of projected half-sides; a diamond uses the larger projection of its axis vertices; an ellipse uses its analytic axis-aligned tangent extrema. A numerical tolerance of 10⁻⁹ graphic units handles floating-point contact calculation. See [MODEL.md](docs/MODEL.md) for derivation and independent tests.

```text
 native bounded draft controls
           |
     validate model + bounds
      /                    \
 outside field           fully contained
 retained prior           apply exact state
                           |
           real SVG mask + exact area receipt
                           |
                  bounded undo / reset
```

## Visual design and adaptation

Cutline takes a flat, asymmetric editorial approach: cream paper, blue-black ink, chrome-yellow accents, bold neo-grotesque display type and a deliberately quieter serif interruption. Narrow index labels make the graphic sheets legible as a coherent set. Each case leads with an original large vector composition and follows with two different working forms. The interactive bench uses the same palette in a separate functional, exact graphic model. It is not an image cropper, stage renderer, logo generation tool or physical engineering calculator.

For adaptation, change case copy, image alternatives, original artwork and canonical metadata together. Retain meaningful contrast, native controls, and real geometry checks. Add only art that you own or have rights to use; do not present an invented case as a client project. See [DESIGN.md](docs/DESIGN.md).

## Provenance and project limits

The official [Aster Bloom Framer Marketplace listing](https://www.framer.com/marketplace/templates/aster-bloom/) describes an art-book-inspired editorial portfolio with generous negative space. Cutline uses only that broad visual idea. It is a fully independent implementation; no marketplace template was purchased, acquired, remixed, downloaded, licensed, copied or used. No listing visuals, fonts, content, component source or template rights are bundled. Cutline is neither an official Framer template nor an affiliation.

The studio and all cases are fictional. All artwork, vector paths, CSS and copy are original. No separate distribution license, package registry submission, release, or actual business services are authorized in this preview.

## Verified hosted preview

The initial exact 46-path source snapshot ([58ce72426a856852ff51fcefa021f6873e3ab1fe](https://github.com/brajesh31-dev/cutline-form-studio/commit/58ce72426a856852ff51fcefa021f6873e3ab1fe)) passed [Pages model/browser verification and deployment](https://github.com/brajesh31-dev/cutline-form-studio/actions/runs/52417041842) and [CodeQL](https://github.com/brajesh31-dev/cutline-form-studio/actions/runs/52417041807). [Open the fictional portfolio](https://brajesh31-dev.github.io/cutline-form-studio/) or [visit the aperture bench](https://brajesh31-dev.github.io/cutline-form-studio/lab.html).

Independent live browser verification opened the homepage and the actual bench. The default rectangle160×100 was centered at (280,140) with exact area16000, share10.42%, and bounds (200,90,360,190). Arc Register displayed a 200×120 ellipse, rotation30°, offset(−20,0), center(220,160), symbolic exact area6000π, decimal approximately18849.56, share12.27%, and rounded bounds (128.35,87.89,311.65,232.11). The observed screenshot showed the yellow rotated elliptical cutout in the ink field with dashed analytic bounds. A draft width320, height240 and offsets(140,100) was rejected while the prior exact area, center and bounds remained unchanged. Reset restored the active original ellipse. Applying a diamond160×120 at45° with zero offsets gave center(240,160), exact area9600, share6.25%, and rounded bounds (183.43,103.43,296.57,216.57). Undo restored the exact ellipse receipt. These values are symbolic graphic units rather than real measurements.

All four independently inspected security alert lists had zero open alerts at that verification point. The observations describe the tested software snapshot, not a guarantee of future operation or physical interpretation. A separate broad direct public exact-byte and deployed custom-404 audit was deferred due to the environment access boundary; the local exact-byte checks and hosted fixture results remain distinct.

## Project guides

- [Model and independent geometry](docs/MODEL.md)
- [Visual design and art direction](docs/DESIGN.md)
- [Creative provenance](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)
