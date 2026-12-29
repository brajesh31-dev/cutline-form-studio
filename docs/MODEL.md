# Exact symbolic aperture geometry

## Model domain

The fixed finite flat field is 480 × 320 arbitrary graphic units. Its center is (240,160), x increases rightward and y downward in SVG coordinates. The aperture state has a shape (rectangle, ellipse or diamond), positive full width and height in bounded 20-unit steps, integer offset from the field center, and rotation in discrete 15-degree steps. The width range is 40–320, height 40–240, x offset −140–140, y offset −100–100 and rotation −90°–90°. This is a finite original educational graphic domain, not a specification for manufactured openings, an optical lens or a structural component.

A state is allowed only for a defined shape and exact menu values. The model validates the type, bounds and step of every numeric control. Negative offset merely means left/up from the field midpoint; no physical interpretation is used. The full center is c=(240+x,160+y). Rotation is about this center, not the field origin.

## Exact shape area

Define the local half-width a=w/2 and half-height b=h/2. A centered rectangle's four local vertices are (−a,−b), (a,−b), (a,b), (−a,b); its exact area is 4ab=wh. A centered diamond has four axis vertices (0,−b),(a,0),(0,b),(−a,0); the two perpendicular full diagonals give area 2ab=wh/2. An ellipse is parameterized by (a cos t,b sin t); its area is πab=πwh/4. Since width and height are positive multiples of20, all three coefficients are exact integers.

Rotation is a rigid two-dimensional transform and translation changes no relative length; neither changes the ideal area. The ellipse remains an exact symbolic coefficient times π; its decimal is approximate. The field is 153600 square units, giving area share as the ideal area divided by153600 times100. Rounded display values do not feed geometry or further calculations.

## Analytic containment

The area is reported only for an entirely contained opening, not for an arbitrarily clipped shape. Let cθ=abs(cosθ), sθ=abs(sinθ). A rectangle's half-extent in x is a cθ + b sθ and y is a sθ + b cθ, derived from the transformed four corner coordinates. For the diamond, its respective maximum axis-vertex projections are max(a cθ,b sθ) and max(a sθ,b cθ). For the ellipse, the x projection of its parametric form has coefficients a cosθ and −b sinθ; its extremum magnitude is hypot(a cθ,b sθ), and the y extent is hypot(a sθ,b cθ). These distinct formulas avoid using the enclosing rectangle's corners to wrongly reject a rotated ellipse or diamond.

Subtract and add the half-extents to the translated center to compute left/right and top/bottom. All three shapes are convex and entirely contained in a rectangle if these four exact analytic extrema are within that rectangle. The implementation uses ordinary floating-point trig with a tolerance of 10⁻⁹ graphic units for contact comparisons. Bounds in the receipt are rounded to two decimals; containment uses the full computed values, not the display. A boundary contact is accepted, a genuine crossing rejected. No clip-area integration is attempted.

For example, an unrotated rectangle200×120 centered at (380,260) touches field right480 and bottom320. It is allowed. Increasing width to220 crosses the right boundary and fails. A rectangle320×240 rotated45° about center also exceeds vertical field extent, while an ellipse or diamond with the same stated axes at45° has smaller actual-extremum projections and is contained. This is deliberate shape-specific geometry, not a collision estimate.

The independent test enumerates all 3 shapes, 15 widths, 11 heights, 13 angles, and 9 representative combinations of extreme and central offsets. Across 57,915 evaluations it uses an independently transformed vertex list for polygons and differentiates the parametric ellipse to find its x/y tangent-extremum phases (atan2) rather than reproducing the analytic hypot formula. Polygon area is independently computed by the shoelace method. It compares all four bounds, exact coefficient, π flag, decimal area and containment decision.

## Mask rendering

The stage is a native SVG with fixed viewBox0 0 480 320. A separate bottom rectangle contains the yellow patterned field. An actual SVG mask with user-space coordinates contains a white full-field rectangle and a black local shape group. In luminance masking, white preserves the upper ink rectangle while black makes its pixels transparent. The group transform is translate(center x, center y) rotate(angle). Its rectangle/ellipse/polygon local geometry is centered at the origin, derived from the same width and height validated by the model. A separate outlined rectangle shows the calculated axis-aligned bounds and does not participate in the cutout or area.

The browser fixture verifies actual mask attribute linkage and native shape attributes. It additionally decodes actual Chrome screenshot PNG pixels through a local test-only decoder, testing a yellow point at the applied shape center and a dark point outside it. A changed width produces a different screenshot. This is a visual sanity check for the real mask, not a raster area estimation; the exact mathematical receipt derives from the ideal shape model.

## Application and history state

The current history consists of the applied preset label, a copied present state and up to 40 past applied snapshots. Editing a native shape or numeric menu changes the draft only; the applied mask and receipt remain visibly marked as still applied. Applying validates the complete draft and containment. A valid changed state copies previous state into the bounded history; a no-op selection returns the previous history unchanged. A rejected draft does not change history or preview. The error explicitly states that the prior applied mask and receipt remain displayed.

Selecting an original preset applies its state immediately and can be undone. The selected preset label persists for custom edits until another preset is chosen, so Reset preset restores that original geometry. Undo restores both the prior preset and prior geometry and redraws all menus and receipt. Reset creates fresh history for the current preset. Active draft values are discarded when Undo, Reset or another preset is selected. Refresh clears all temporary data.

All values and calculations are in memory. This is a fictional graphic composition bench only, no optical/material/structural or physical manufacturing instructions, no uploaded data, external accounts or real clients.
