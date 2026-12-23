/* Technique lessons. Diagram kinds are drawn in src/ui/diagrams.js. */
export const TECHNIQUES = [
  {"title":"Aperture & depth of field","group":"Exposure","summary":"Compare f/2.8 and f/8 at the same focal length and distance.","how":"Wider apertures admit more light and reduce depth of field. Focus on the nearest eye for portraits.","watch":"Aperture alone does not determine blur: distance, focal length and background separation matter.","diagram":"aperture","exercises":[1],"photos":[{"id":"man-in-hat","note":"The garden falls out of focus and the face separates from it."},{"id":"mountain-dusk","note":"Foreground to horizon all reads clearly."}]},
  {"title":"Shutter speed & motion","group":"Exposure","summary":"Freeze a moving subject, then intentionally blur the same movement.","how":"Start at 1/1000s for fast action; try 1/30s for expressive blur. Adjust ISO or aperture to compensate.","watch":"Stabilisation reduces camera shake, not subject movement.","diagram":"shutter","exercises":[0,3,21],"photos":[{"id":"butterfly-swimmer","note":"The stroke and the droplets are stopped."},{"id":"dance-trails","note":"The lights moved during the exposure and drew lines."}]},
  {"title":"ISO & exposure","group":"Exposure","summary":"Compare exposure settings in the same light.","how":"ISO changes signal amplification or processing, not the light captured. Use aperture and shutter to gather light when practical.","watch":"Higher ISO can make noise more visible; underexposure and later brightening can also reveal noise.","diagram":"iso","exercises":[0,1],"photos":[{"id":"stage-singer","note":"Dark venue: little light reaches the sensor."},{"id":"columned-court","note":"Daylight: plenty of light at base ISO."}]},
  {"title":"Focal length & framing","group":"Lens","summary":"Compare 28, 50 and 75 mm from one camera position.","how":"Longer focal lengths narrow the angle of view. On a full-frame camera these are useful wide, normal and short telephoto views.","watch":"Zooming from one position changes framing, not perspective.","diagram":"focal","exercises":[5,7],"photos":[{"id":"columned-court","note":"A wide view keeps the whole building and its setting."},{"id":"fox","note":"A narrow view isolates the head against a distant background."}]},
  {"title":"Perspective & camera distance","group":"Lens","summary":"Keep subject size similar while moving the camera and changing focal length.","how":"Moving farther away makes near and far objects appear more similar in relative size.","watch":"Compression is caused by viewpoint, not focal length alone.","diagram":"perspective","exercises":[5,7,22],"photos":[{"id":"offroader-low","note":"Close to the wheel, near parts loom large."},{"id":"cloister","note":"Repeating arches show how size shrinks with distance."}]},
  {"title":"Direction of light","group":"Lighting","summary":"Compare front, side and back light on a face or object.","how":"Side light reveals texture and shape; front light reduces visible shadows; back light creates separation.","watch":"Expose for the important detail, not necessarily the whole scene.","diagram":"light","exercises":[1,2,9],"photos":[{"id":"potter-hands","note":"Light from the side shows every ridge in the clay."},{"id":"sunset-silhouette","note":"Light from behind leaves only the outline."}]},
  {"title":"Soft versus hard light","group":"Lighting","summary":"Move a large diffuser or window-lit subject and compare shadow edges.","how":"A larger apparent light source produces softer transitions. A small distant source produces harder edges.","watch":"Brightness and softness are different properties.","diagram":"soft","exercises":[1,17],"photos":[{"id":"tree-avenue","note":"Fog scatters light, so there are almost no hard edges."},{"id":"long-shadows","note":"A small, direct sun gives defined shadow edges."}]},
  {"title":"Negative space & thirds","group":"Composition","summary":"Create three frames with different placements of one subject.","how":"Use empty space intentionally. Thirds can help balance a frame, but centred compositions can be stronger.","watch":"Do not place a subject on a third merely because the grid says so.","diagram":"composition","exercises":[10,20],"photos":[{"id":"dune-figure","note":"Empty sand carries the image."},{"id":"wall-pose","note":"The subject sits at the edge and the wall does the work."}]},
  {"title":"Leading lines & symmetry","group":"Composition","summary":"Find repeated architectural lines and compare centred and off-centre framing.","how":"Lines can direct attention; symmetry can create order and tension.","watch":"Check distracting edges and converging verticals.","diagram":"lines","exercises":[5,11],"photos":[{"id":"cloister","note":"Arches converge on one point."},{"id":"facade-lines","note":"Bands of the facade pull the eye diagonally."}]},
  {"title":"Panning","group":"Motion","summary":"Follow a moving subject smoothly at a slow shutter speed.","how":"Start near 1/60s; track before pressing the shutter and continue afterwards.","watch":"Use a safe position away from traffic; expect a low keeper rate.","diagram":"shutter","exercises":[3,21],"photos":[{"id":"time-trial","note":"Rider sharp, crowd streaked horizontally."},{"id":"triathlete","note":"Background blur shows speed. Wheel detail also blurs."}]},
  {"title":"Long exposure","group":"Motion","summary":"Use a tripod to capture motion while the surroundings remain still.","how":"Try 2–8 seconds for light trails, adjusting ISO and aperture for ambient light.","watch":"Avoid clipped highlights; use a timer and a safe shooting position.","diagram":"shutter","exercises":[24],"photos":[{"id":"sparkler-loops","note":"A moving light during a long exposure draws its own path."},{"id":"dance-trails","note":"Several lights moving during one exposure."}]},
  {"title":"Focus & subject separation","group":"Lens","summary":"Compare close and distant backgrounds while keeping focus on the subject.","how":"Use continuous AF for moving subjects and a suitable focus area. Move the subject away from the background for separation.","watch":"Check focus at 100%; shallow depth of field is not always desirable.","diagram":"aperture","exercises":[1,0],"photos":[{"id":"robin","note":"Distance between bird and background makes the blur."},{"id":"joined-hands","note":"Hands sharp, everything behind them soft."}]},
  {"title":"Colour temperature & mixed light","group":"Lighting","summary":"Compare a neutral reference under two different light sources.","how":"Capture RAW and use Darktable color calibration to correct unwanted casts. Preserve intentional coloured lighting.","watch":"One global white balance cannot fully correct mixed illuminants.","diagram":"colour","exercises":[13],"photos":[{"id":"neon-sign","note":"Two strong light colours in one frame."},{"id":"red-stage","note":"A single saturated colour. Correcting it would remove the intent."}]},
  {"title":"Camera height & angle","group":"Composition","summary":"Shoot the same subject from low, eye-level and high viewpoints.","how":"Camera position changes relative size, visible surfaces and the emotional reading of a subject.","watch":"Avoid assuming a low angle is always flattering or powerful.","diagram":"angle","exercises":[22,5],"photos":[{"id":"monument-below","note":"From below, the figure towers over the viewer."},{"id":"looping-road","note":"From above, layout and pattern become the subject."}]}
];
export const DIAGRAM_CHOICES = {
 "aperture": [
  "f/2.8",
  "f/5.6",
  "f/8"
 ],
 "shutter": [
  "1/1000s",
  "1/125s",
  "1/30s",
  "2s"
 ],
 "iso": [
  "ISO 100",
  "ISO 400",
  "ISO 1600",
  "ISO 6400"
 ],
 "focal": [
  "28 mm",
  "50 mm",
  "75 mm"
 ],
 "perspective": [
  "Near viewpoint",
  "Far viewpoint"
 ],
 "light": [
  "Front",
  "Side",
  "Back"
 ],
 "soft": [
  "Small source",
  "Large source"
 ],
 "composition": [
  "Centred",
  "Thirds",
  "Negative space"
 ],
 "lines": [
  "Centred",
  "Off-centre"
 ],
 "colour": [
  "Warm light",
  "Neutral light",
  "Cool light"
 ],
 "angle": [
  "Low",
  "Eye level",
  "High"
 ]
};
