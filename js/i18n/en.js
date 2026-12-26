'use strict';
/** Słownik: English. Klucze muszą być takie same we wszystkich językach (brakujące → polski). */
window.CSPS = window.CSPS || {};
CSPS.translations = CSPS.translations || {};
CSPS.translations.en = {
    rpmUnit: 'rpm',
    docTitle: 'CSPS-Physics – Digital Engine Cross-Section Simulator',
    appTitle: 'CSPS-Physics',
    appSubtitle: 'Digital Engine Cross-Section Simulator',
    tabDC: 'DC electric motor',
    tabOtto: 'Combustion engine (Otto)',
    tabLesson: 'Lesson plan',
    langGroup: 'Language',
    themeGroup: 'Theme',
    themeLight: 'Light theme',
    themeDark: 'Dark theme',

    params: 'Parameters',
    measurements: 'Measurements',
    reset: 'Reset',

    play: 'Play (space)',
    pause: 'Pause (space)',
    stepBack: 'Step back (←)',
    stepFwd: 'Step forward (→)',
    stepSize: 'Step',
    slowMotion: 'Slow motion',
    slowest: '1 rev / 10 s',
    realTime: '1:1',
    speedSlow: 'Speed 1:{ratio} · 1 revolution = {period} s',
    speedReal: 'Real time 1:1 · 1 revolution = {period} s',
    speedStopped: 'The rotor is not turning',
    strobe: 'At high speed the image may appear frozen (stroboscopic effect).',
    paused: 'PAUSED',

    dcTitle: 'Module A: Direct current (DC) electric motor',
    voltage: 'Supply voltage U',
    turns: 'Number of coil turns n',
    polarity: 'Stator magnet polarity',
    polNormal: 'N on the left · S on the right',
    polReversed: 'S on the left · N on the right',
    reversePolarity: 'Reverse',
    legendB: 'magnetic flux density',
    legendI: 'current in the coil',
    legendF: 'electrodynamic (Lorentz) force',
    rAngle: 'Coil angle φ',
    rResistance: 'Winding resistance R',
    rCurrent: 'Current I',
    rEmf: 'Induced (back) EMF',
    rTorque: 'Torque M',
    rSpeed: 'Rotational speed',
    rDirection: 'Direction of rotation',
    dirCW: 'clockwise',
    dirCCW: 'counter-clockwise',
    dirNone: '—',
    stateContact: 'Brushes touch the commutator – current flows',
    stateDead: 'Dead point – current in the coil is momentarily cut off',
    stateStopped: 'Motor at rest – the electrodynamic torque cannot overcome friction',
    stateNoVoltage: 'No supply voltage',
    torqueChart: 'Torque vs. coil angle M(φ)',
    torqueAxis: 'M [mN·m]',
    angleAxis: 'coil angle φ [°]',
    deadPoint: 'dead point',
    commutator: 'commutator',
    brushes: 'brushes',
    frontView: 'View from the commutator side',
    outOfPage: '⊙ current towards us',
    intoPage: '⊗ current away from us',
    meanLine: 'mean',
    dcInfoHtml: `
      <h3>How does it work?</h3>
      <p><b>Electrodynamic force.</b> A conductor carrying current <b class="c-i">I</b> in a magnetic field
      <b class="c-b">B</b> experiences a force <b class="c-f">F = n·B·I·L</b>. Its direction is given by
      <b>Fleming's left-hand rule</b>: the field enters the palm, the four fingers point along the current and the
      outstretched thumb shows the force. The forces on the two sides of the coil point in opposite directions and form
      a couple that turns the coil.</p>
      <p><b>Dead point.</b> When the coil is vertical the forces act along the line through the axis – their torque is zero.
      Exactly then the brushes reach the gaps in the <b>commutator</b> (split ring) and the current is momentarily cut off.
      The coil passes this point thanks to its inertia; afterwards the commutator swaps the connections, so the current in the
      coil and the forces reverse and the torque keeps driving the coil in the same direction.</p>
      <p><b>Try it:</b> higher voltage → larger current and faster rotation; reversed magnet polarity → reversed direction
      of rotation; more turns → larger starting torque but lower no-load speed (the induced back EMF, opposing the supply
      voltage, grows).</p>`,

    ottoTitle: 'Module B: Four-stroke combustion engine (Otto cycle)',
    compression: 'Compression ratio ε',
    advance: 'Ignition advance (before TDC)',
    idle: 'Idle speed',
    rStroke: 'Stroke',
    rCrank: 'Crank angle',
    rPiston: 'Piston position',
    rPressure: 'Pressure p',
    rVolume: 'Volume V',
    rTemp: 'Gas temperature T',
    rPeak: 'Peak pressure',
    rWork: 'Net work per cycle',
    rEff: 'Cycle efficiency (model)',
    rEffOtto: 'Theoretical Otto efficiency',
    rTorqueAvg: 'Mean torque',
    rPower: 'Power',
    s0: 'Intake', s1: 'Compression', s2: 'Power', s3: 'Exhaust',
    TDC: 'TDC', BDC: 'BDC',
    tdcLong: 'TDC – top dead centre', bdcLong: 'BDC – bottom dead centre',
    open: 'OPEN', closed: 'CLOSED',
    posDown: 'Moving down (TDC → BDC)',
    posUp: 'Moving up (BDC → TDC)',
    pistonDown: '{pct}% of stroke from TDC, moving down',
    pistonUp: '{pct}% of stroke from TDC, moving up',
    ph0: 'The light-blue fuel–air mixture flows in, drawn by the partial vacuum.',
    ph1: 'Rapid rise of pressure and temperature (adiabatic compression); the gas turns darker.',
    ph2: 'Spark from the spark plug, flash (explosion); the high pressure pushes the piston, producing mechanical work.',
    ph3: 'The piston pushes the grey exhaust gases out through the open exhaust valve.',
    strokeTable: 'Engine strokes',
    thStroke: 'Stroke', thPiston: 'Piston position', thIntake: 'Intake valve', thExhaust: 'Exhaust valve', thPhen: 'Physical / visual phenomenon',
    pvChart: 'p-V diagram (pressure vs. volume)',
    pAxis: 'p [bar]', vAxis: 'V [cm³]',
    ignition: 'ignition',
    lblIntakeValve: 'intake valve',
    lblExhaustValve: 'exhaust valve',
    lblSpark: 'spark plug',
    lblPiston: 'piston',
    lblRod: 'connecting rod',
    lblCrank: 'crankshaft',
    lblIntake: 'mixture',
    lblExhaust: 'exhaust',
    lblSparkNow: 'SPARK!',
    knockWarn: '⚠ Very high peak pressure – a real engine would risk knocking (detonation).',
    lateWarn: '⚠ Ignition too late – combustion continues during the power stroke, so efficiency drops. Optimum in this model ≈ {opt}° before TDC.',
    earlyWarn: '⚠ Ignition too early – pressure rises before TDC and pushes against the piston (negative work). Optimum in this model ≈ {opt}° before TDC.',
    ottoInfoHtml: `
      <h3>How does it work?</h3>
      <p>During two revolutions of the crankshaft (720°) the piston performs four strokes. Only the <b>power stroke</b>
      delivers energy – the other strokes are driven by the energy stored in the flywheel.</p>
      <p>The <b>p-V diagram</b> shows the cycle: intake at a slight partial vacuum, <b>adiabatic compression</b>
      (pV<sup>γ</sup> = const, pressure and temperature rise quickly), <b>combustion</b> – an almost <b>isochoric</b> pressure jump
      near TDC, <b>adiabatic expansion</b> (work done on the piston), and finally a sharp pressure drop when the exhaust valve
      opens. The area enclosed by the loop is the useful work of one cycle – internal energy of the gas turned into mechanical energy.</p>
      <p><b>Try it:</b> how does the compression ratio affect efficiency and peak pressure? Which ignition advance gives the
      largest net work? Why does the spark occur <i>before</i> TDC?</p>
      <p class="muted">Simplified model: ideal gas (γ = 1.4), 500 cm³ displacement, combustion described by a Wiebe function
      (50° of crank rotation), valves open exactly at the dead centres.</p>`,

    lessonTitle: 'Suggested lesson plan (45 minutes)',
    timerTitle: 'Lesson timer',
    timerStart: 'Start',
    timerPause: 'Pause',
    timerNext: 'Next phase',
    timerPhase: 'Phase {n} of 3: {name}',
    timerDone: 'End of lesson',
    phaseShort0: 'introduction',
    phaseShort1: 'simulator work',
    phaseShort2: 'summary',
    goalsTitle: 'Learning objectives',
    goalsHtml: `
      <p>The simulator replaces expensive, hard-to-maintain physical models and covers the physics curriculum on:</p>
      <ul>
        <li><b>Electromagnetism:</b> the electrodynamic (Lorentz) force, the role of the commutator in a DC motor,
        the direction of magnetic field lines and of current flow.</li>
        <li><b>Thermodynamics:</b> gas processes (isochoric, adiabatic), conservation of energy, conversion of internal
        energy (combustion of the mixture) into mechanical energy (piston motion).</li>
      </ul>
      <p class="muted">Target group: primary school grades 7–8 and secondary school students.</p>`,
    scenarioTitle: 'Lesson outline',
    phase1Title: 'Organisation and introduction (10 min)',
    phase1Html: `<p>Review of key ideas: electrodynamic force, the working cycle of a heat engine. Stating the problem:
      <i>How can reciprocating motion / invisible energy be turned into continuous rotation?</i></p>`,
    phase2Title: 'Investigation with the simulator (25 min)',
    phase2Html: `<p>Individual or pair work with a question sheet. Students slow down the electric motor and examine
      how the vectors behave when the coil is vertical. Then they move on to the combustion engine and analyse the
      p-V diagram in relation to the piston position.</p>`,
    phase3Title: 'Summary (10 min)',
    phase3Html: `<p>Drawing conclusions, assessing students' work, noting the key role of the commutator and of the power stroke
      as the only stage that delivers energy.</p>`,
    gotoDC: 'Open DC motor',
    gotoOtto: 'Open Otto engine',
    worksheetTitle: 'Student worksheet',
    worksheetHtml: `<ol class="worksheet">
      <li>Move the <i>slow motion</i> slider all the way to the left. How do the directions of vectors <b>I</b> and <b>F</b> change as the coil passes the vertical position?</li>
      <li>Stop the simulation at the dead point (pause and step by 5°). What is the current in the coil? Why does the coil not stop anyway?</li>
      <li>Reverse the magnet polarity. What happened to the direction of rotation? Check your answer with the left-hand rule.</li>
      <li>Decrease the supply voltage. At what voltage does the motor stop turning? How would you explain this?</li>
      <li>In the combustion engine, find in which strokes the valves are open. Which is the only stroke that delivers energy?</li>
      <li>Step through the compression stroke. How do the pressure, volume and temperature of the gas change? What is this process called?</li>
      <li>Change the compression ratio from 6 to 12. How did the area of the p-V loop and the efficiency change?</li>
      <li>Find the ignition advance that gives the largest net work per cycle. Why is too early ignition unfavourable?</li>
    </ol>`,
    printSheet: 'Print worksheet',

    /* cappy-a11y v1 */
    skip: 'Skip to content',
    tabsLabel: 'Modules',
    cvDC: 'Cross-section of a DC motor. {state}. Loop angle {angle}, current {I}, direction of rotation: {dir}.',
    cvDCRun: 'Animation: cross-section of a DC motor. Pause it to hear the state; the values are in the measurements table.',
    cvTorque: 'Torque against loop angle. Highest torque {max} mN·m, mean {mean} mN·m, zero at the dead points at 90° and 270°.',
    cvOtto: 'Cross-section of a four-stroke engine. {state}. Crank angle {angle}, piston: {piston}.',
    cvOttoRun: 'Animation: cross-section of a four-stroke engine. Pause it to hear the state; the values are in the measurements table.',
    cvPV: 'Pressure against volume: a closed loop of four strokes. Highest pressure {peak} bar, ignition {adv}° before TDC, work per cycle {work} J.'
};
