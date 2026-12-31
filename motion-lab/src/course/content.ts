import type { Curve } from '../lib/curve'
import { EASE_IN, EASE_IN_OUT, EASE_OUT, LINEAR } from '../lib/curve'
import type { Chapter } from '../ui/Guide'

export type LessonId = 'keyframes' | 'masks' | 'graphs'
export interface Option { text: string; why: string; ok?: boolean; curve?: Curve }
export interface Question { id: string; ask: string; options: Option[] }
export interface Lesson { id: LessonId; accent: 'blue' | 'cyan' | 'violet'; title: string; promise: string; chapters: Chapter[]; challenges: string[]; quiz: Question[] }

export const lessons: Lesson[] = [
  {
    id: 'keyframes', accent: 'blue', title: 'Keyframes', promise: 'Tell things where to be, and when.',
    challenges: ['k-c1', 'k-c2', 'k-c3', 'k-c4'],
    chapters: [
      { id: 'k1', title: 'What a keyframe is', idea: 'A keyframe stores one value of one property at one moment. Software fills in the rest, which is called interpolation.', tip: 'click the stopwatch beside a property to set its first keyframe.', alt: 'A paper plane moves from a left keyframe to a right keyframe, with the frames in between filled in.' },
      { id: 'k2', title: 'Gaps make speed', idea: 'Same distance in less time means more speed. To make a move snappier, bring its keyframes closer together.', tip: 'hold Alt (Option on Mac) and drag the last of several selected keyframes to squeeze or stretch them all.', alt: 'Two keyframes slide closer together and the same plane journey becomes faster.' },
      { id: 'k3', title: 'Position', idea: 'Position keyframes are points in the frame. The line through them is the motion path, and the spacing of its dots shows speed.', tip: 'press P to show Position. Pull the handles on the path to bend it.', alt: 'A plane follows a motion path that bends from a zigzag into a smooth arc.' },
      { id: 'k4', title: 'Scale', idea: 'Scale grows or shrinks a layer from its anchor point. A slight overshoot before settling adds energy.', tip: 'press S for Scale. The Pan Behind tool (Y) moves the anchor point without moving the layer.', alt: 'A play badge pops from zero, past full size, and settles at one hundred percent.' },
      { id: 'k5', title: 'Rotation', idea: 'Rotation turns a layer around its anchor point. Move the anchor and a spin becomes a swing.', tip: 'press R for Rotation. Values read as turns plus degrees, so 1x+0° is one full turn.', alt: 'A badge spins around its centre, then swings like a pendulum from an anchor point above it.' },
      { id: 'k6', title: 'Opacity', idea: 'Opacity runs from 0, invisible, to 100, solid. Pair a short fade with a small move so it feels less flat.', tip: 'press T for Opacity.', alt: 'A title card fades in over a transparency grid while rising slightly.' },
      { id: 'k7', title: 'Combining properties', idea: 'Every property has its own row of keyframes. Start them a few frames apart and the move gains depth.', tip: 'press U to show every keyframed property on a layer.', alt: 'Position, opacity, scale and rotation rows switch on one by one as a title card enters.' },
      { id: 'k8', title: 'Linear or smooth', idea: 'Linear movement has one constant speed. Smooth movement builds up and slows down, as things with weight do.', tip: 'press F9 for Easy Ease. Diamonds are linear keyframes, hourglasses are eased.', alt: 'Two badges race in the same time. The linear one moves evenly, the smooth one speeds up and slows down.' },
      { id: 'k9', title: 'Natural movement', idea: 'Work in order: poses, timing, easing, follow-through. Polishing before the timing is right is wasted effort.', alt: 'A plane flies through three poses, gaining timing, easing and a trailing ribbon in turn.' },
    ],
    quiz: [
      { id: 'k-q1', ask: 'You set opacity to 0% at one second and 100% at two seconds. Both are linear. What is it at one and a half seconds?', options: [
        { text: '0%, until the second keyframe', why: 'That would be a hold keyframe, which stays put until the next one. Linear keyframes fill in the values between.' },
        { text: '50%', ok: true, why: 'Halfway in time is halfway in value when the change is linear. That filling-in is interpolation.' },
        { text: '100%', why: 'It only reaches 100% when the playhead gets to the second keyframe.' }] },
      { id: 'k-q2', ask: 'A title slides in too slowly. It has the right start and end positions. What do you change?', options: [
        { text: 'Move the two keyframes closer together', ok: true, why: 'The same distance in less time is a faster move, and the positions stay right.' },
        { text: 'Move the start position further away', why: 'That does add speed, but it also changes a position that was already right.' },
        { text: 'Add more keyframes between them', why: 'Extra keyframes on the same line do not make it quicker. The gap between the first and last still sets the time.' }] },
      { id: 'k-q3', ask: 'On a motion path, the dots are packed together near the end. What will you see?', options: [
        { text: 'The object speeds up as it arrives', why: 'Speeding up would spread the dots out, because each frame would cover more ground.' },
        { text: 'The object fades out as it arrives', why: 'The dots show position only. Opacity has its own keyframes.' },
        { text: 'The object slows down as it arrives', ok: true, why: 'Each dot is one frame. Small gaps mean little distance per frame, so it is slowing.' }] },
      { id: 'k-q4', ask: 'A clock hand spins around its middle, not the centre of the clock. What needs to move?', options: [
        { text: 'The anchor point', ok: true, why: 'Rotation and scale both work from the anchor point. Put it at the end of the hand.' },
        { text: 'The position keyframes', why: 'That moves the whole hand, but it would still turn around its own middle.' },
        { text: 'The rotation keyframes', why: 'Those set how far and how fast it turns, not the point it turns around.' }] },
    ],
  },
  {
    id: 'masks', accent: 'cyan', title: 'Masks', promise: 'Choose what is seen, and what stays hidden.',
    challenges: ['m-c1', 'm-c2', 'm-c3', 'm-c4'],
    chapters: [
      { id: 'm1', title: 'What a mask is', idea: 'A mask is a shape on a layer that decides which parts are visible. It hides pixels. It never deletes them.', tip: 'select a layer first, then draw with a shape tool. With no layer selected you get a shape layer instead.', alt: 'A card with a round hole covers a mountain lake scene, then turns see-through to show the scene is still whole.' },
      { id: 'm2', title: 'How masking works', idea: 'Picture a greyscale map laid over the layer. White shows, black hides, grey is partly see-through.', tip: 'the Toggle Mask and Shape Path Visibility button hides outlines so you can judge the result.', alt: 'The same frame alternates between the masked picture and its black, white and grey map.' },
      { id: 'm3', title: 'Shapes and paths', idea: 'Use a rectangle, an ellipse, or draw your own with the pen. A mask must be a closed path to hide anything.', tip: 'press Q for shapes and G for the pen. Keyframe Mask Path to change one shape into another.', alt: 'A mask changes from a rectangle to an ellipse to a pen-drawn shape, then morphs from a star to a blob.' },
      { id: 'm4', title: 'Expansion', idea: 'Expansion moves the visible edge out or in and leaves your path alone. A small negative value removes fringes.', tip: 'press M twice to show every mask property, including Mask Expansion.', alt: 'A mask edge grows and shrinks around a fixed dashed path, then trims a green fringe from a moon.' },
      { id: 'm5', title: 'Feather', idea: 'Feather turns a hard edge into a gradient. It spreads equally to both sides of the path.', tip: 'press F to show Mask Feather. A feather is cut off where the layer itself ends.', alt: 'A round mask softens from a hard cut to a wide glow, with rings marking the inner and outer limits.' },
      { id: 'm6', title: 'Mask opacity', idea: 'Mask opacity fades one mask. Layer opacity fades everything on the layer at once.', tip: 'press TT to show Mask Opacity.', alt: 'A mask fades to half, then to nothing, then two masks on one layer show different opacities.' },
      { id: 'm7', title: 'Add and subtract', idea: 'Add shows the inside. Subtract hides it. Each mask works on the result of the masks above it.', tip: 'choose the mode from the menu beside the mask name in the timeline.', alt: 'One circle is added, then subtracted, then two circles make a crescent and finally an overlap.' },
      { id: 'm8', title: 'Reveals and transitions', idea: 'Keyframe the mask and it becomes a wipe or an iris. Reverse the keyframes to conceal.', tip: 'keyframe Mask Path for a wipe, or Mask Expansion for an iris.', alt: 'A soft wipe reveals a title over a desert, then a growing circle opens onto a lake at dusk.' },
      { id: 'm9', title: 'Tracking a mask', idea: 'A moving subject needs a moving mask. The tracker writes the keyframes, and you correct the frames it misses.', tip: 'right-click the mask, choose Track Mask, then pick a method in the Tracker panel.', alt: 'A mask is left behind by a hot air balloon, then follows it by hand, then follows it closely by tracking.' },
    ],
    quiz: [
      { id: 'm-q1', ask: 'You cut out a person and a thin line of the old background shows around them. What do you try first?', options: [
        { text: 'Raise the feather a lot', why: 'A wide feather blurs the fringe into the new background and makes the person look soft.' },
        { text: 'Lower the mask opacity', why: 'That makes the whole person see-through, fringe included.' },
        { text: 'Set the mask expansion to about -1 or -2', ok: true, why: 'Negative expansion pulls the edge in just past the fringe, and the path you drew stays as it was.' }] },
      { id: 'm-q2', ask: 'A layer has one mask, and you want to hide what is inside it and keep the rest. Which mode?', options: [
        { text: 'Subtract', ok: true, why: 'Subtract makes the inside of the shape see-through and leaves the rest of the layer visible.' },
        { text: 'Add', why: 'Add does the reverse. It shows the inside and hides everything else.' },
        { text: 'Intersect', why: 'Intersect needs another mask to work with. It keeps the area both share.' }] },
      { id: 'm-q3', ask: 'Where does a 40 pixel feather put its soft edge?', options: [
        { text: '40 pixels outwards from the path', why: 'Feather is centred on the path, so only half of it goes outwards.' },
        { text: '20 pixels inside the path and 20 outside', ok: true, why: 'Feather spreads both ways equally. Add expansion if you need to shift the whole edge.' },
        { text: '40 pixels inwards from the path', why: 'Only half of it goes inwards. The other half extends beyond the path.' }] },
      { id: 'm-q4', ask: 'A car drives towards the camera and turns slightly. Which should the mask tracker follow?', options: [
        { text: 'Position only', why: 'The mask would follow the car but stay the same size and angle, so the car would outgrow it.' },
        { text: 'Nothing. Feather will hide the slip', why: 'Feather softens the edge. It cannot make up for a mask in the wrong place.' },
        { text: 'Position, scale and rotation', ok: true, why: 'The car moves, grows and turns, so the mask must do all three. Then check it frame by frame.' }] },
    ],
  },
  {
    id: 'graphs', accent: 'violet', title: 'Graphs and easing', promise: 'Shape how a move feels, not just where it goes.',
    challenges: ['g-c1', 'g-c2', 'g-c3', 'g-c4'],
    chapters: [
      { id: 'g1', title: 'What a graph is', idea: 'Time runs across and value runs up. The end points are keyframes, and the line is everything in between.', tip: 'the Graph Editor button sits above the timeline. Shift+F3 also opens it.', alt: 'A graph builds up part by part while a badge rises beside it at the matching height.' },
      { id: 'g2', title: 'The value graph', idea: 'It shows where the property is at each moment. Steep means fast, and flat means still.', tip: 'right-click in the Graph Editor and choose Edit Value Graph. For Position, use Separate Dimensions first to shape X and Y this way.', alt: 'A guide line reads a value off the curve, then the steep and flat parts are marked.' },
      { id: 'g3', title: 'The speed graph', idea: 'It shows how fast the value is changing. A falling line means slowing down, not going backwards.', tip: 'choose Edit Speed Graph. Speed is shown in units per second, such as pixels per second.', alt: 'A speed graph rises from zero, peaks in the middle and falls while a badge crosses the frame.' },
      { id: 'g4', title: 'Linear', idea: 'A straight line on the value graph is a level line on the speed graph. Keep it for things that are truly constant.', alt: 'Even steps along a track, then a turning wheel, scrolling credits and a progress bar.' },
      { id: 'g5', title: 'Ease in', idea: 'Slow start, fast finish. Watch the name: in After Effects, Easy Ease In slows the approach to a keyframe, which is the reverse.', tip: 'for a slow start, apply Easy Ease Out to the first keyframe (Ctrl+Shift+F9, or Cmd+Shift+F9).', alt: 'A plane gathers speed and leaves the frame, then two rows compare the two meanings of ease in.' },
      { id: 'g6', title: 'Ease out', idea: 'Fast start, gentle finish. It responds at once, so it suits things that arrive on screen.', tip: 'for a gentle finish, apply Easy Ease In to the last keyframe (Shift+F9).', alt: 'A menu, a heading and a notification slide into an app window and settle gently.' },
      { id: 'g7', title: 'Ease in and out', idea: 'Slow, fast, slow. Use it for moves that begin and end on screen, and vary the strength so moves do not all feel alike.', tip: 'F9 applies Easy Ease to both sides, with zero speed and 33.33% influence.', alt: 'A card lifts from one slot and glides to another with a soft start and finish.' },
      { id: 'g8', title: 'Bezier handles', idea: 'Handle length sets influence, or how long the easing lasts. Handle angle sets speed at the keyframe.', tip: 'Animation > Keyframe Velocity lets you type exact speed and influence values.', alt: 'Two handles stretch, tilt and pull past the top while the curve and a badge respond.' },
      { id: 'g9', title: 'Curves have character', idea: 'Distance and time can match while the feeling changes completely. That is why professionals live in the graph editor.', alt: 'Four badges cover the same distance in the same time with robotic, calm, eager and playful curves.' },
    ],
    quiz: [
      { id: 'g-q1', ask: 'Which value graph shows a slow start and a fast finish?', options: [
        { text: 'Curve A', curve: EASE_OUT, why: 'This one is steep at the start and level at the end: a fast start and a slow finish.' },
        { text: 'Curve B', curve: LINEAR, why: 'A straight line has the same speed from start to finish.' },
        { text: 'Curve C', curve: EASE_IN, ok: true, why: 'It is nearly flat at the start and steep at the end, so the object gathers speed.' }] },
      { id: 'g-q2', ask: 'On a speed graph, the line falls but stays above zero. What is the object doing?', options: [
        { text: 'Moving backwards', why: 'To move backwards, the property would have to head back towards its earlier value. A falling speed is still forward movement.' },
        { text: 'Slowing down, still moving the same way', ok: true, why: 'The speed graph shows how fast, not where. Lower means slower.' },
        { text: 'Standing still', why: 'It is only still when the line touches zero.' }] },
      { id: 'g-q3', ask: 'A notification should appear quickly and settle softly. Which curve suits it?', options: [
        { text: 'Ease out', ok: true, why: 'The fast start feels responsive, and the gentle finish gives the eye time to settle.' },
        { text: 'Ease in', why: 'It would hesitate first, then stop at full speed. That feels late and abrupt.' },
        { text: 'Linear', why: 'It would stop dead at full speed, which looks mechanical.' }] },
      { id: 'g-q4', ask: 'You drag a handle further out, keeping it level. What happens at that keyframe?', options: [
        { text: 'The object stops for longer in the middle', why: 'Handles shape the curve near their own keyframe. The middle in fact gets faster to make up the time.' },
        { text: 'The move takes longer overall', why: 'Duration is set by the gap between keyframes. Handles only share that time out differently.' },
        { text: 'The slow part lasts longer', ok: true, why: 'Length is influence. A longer level handle keeps the speed near zero for more of the move.' }] },
    ],
  },
]

export const finalQuestions: Question[] = [
  { id: 'f1', ask: 'Two moves cover 600 pixels. Move A takes 12 frames, move B takes 24. How do they compare?', options: [
    { text: 'B is twice as fast', why: 'B takes twice as long to cover the same distance, so it is slower.' },
    { text: 'They have the same average speed', why: 'They cover the same distance, but in different times.' },
    { text: 'A is twice as fast on average', ok: true, why: 'Half the time for the same distance is double the average speed.' }] },
  { id: 'f2', ask: 'A layer has two masks. The first is Add and the second, below it, is Subtract. They partly overlap. What do you see?', options: [
    { text: 'The first shape with a bite taken out', ok: true, why: 'Masks work from top to bottom. The first shows its inside, then the second removes the part it covers.' },
    { text: 'Only the overlap', why: 'That is what Intersect would give you.' },
    { text: 'Both shapes joined together', why: 'That would need both masks set to Add.' }] },
  { id: 'f3', ask: 'Which curve belongs to a card sliding between two places on screen, starting and stopping softly?', options: [
    { text: 'Curve A', curve: EASE_IN, why: 'It starts softly but stops at full speed.' },
    { text: 'Curve B', curve: EASE_IN_OUT, ok: true, why: 'The S shape is level at both ends, so it starts and stops softly.' },
    { text: 'Curve C', curve: LINEAR, why: 'Constant speed, with a sudden start and stop.' }] },
  { id: 'f4', ask: 'In After Effects you apply Easy Ease In to the last keyframe of a move. What changes?', options: [
    { text: 'The move starts more slowly', why: 'The start belongs to the first keyframe. For a slow start, use Easy Ease Out there.' },
    { text: 'The object slows down as it reaches that keyframe', ok: true, why: 'After Effects names easing after the keyframe. In means coming in to it.' },
    { text: 'The move takes longer', why: 'Easing never moves keyframes, so the duration is unchanged.' }] },
]

export const parts = (l: Lesson) => [...l.chapters.map((c) => c.id), ...l.challenges, ...l.quiz.map((q) => q.id)]
export const share = (l: Lesson, done: string[]) => { const ids = parts(l); return ids.filter((i) => done.includes(i)).length / ids.length }
