'use strict';
/** Słownik: polski. Klucze muszą być takie same we wszystkich językach (brakujące → polski). */
window.CSPS = window.CSPS || {};
CSPS.translations = CSPS.translations || {};
CSPS.translations.pl = {
    rpmUnit: 'obr/min',
    docTitle: 'CSPS-Fizyka – Cyfrowy Symulator Przekrojów Silników',
    appTitle: 'CSPS-Fizyka',
    appSubtitle: 'Cyfrowy Symulator Przekrojów Silników',
    tabDC: 'Silnik elektryczny DC',
    tabOtto: 'Silnik spalinowy (Otto)',
    tabLesson: 'Scenariusz lekcji',
    langGroup: 'Język',
    themeGroup: 'Motyw',
    themeLight: 'Motyw jasny',
    themeDark: 'Motyw ciemny',

    params: 'Parametry',
    measurements: 'Pomiary',
    reset: 'Reset',

    /* Sterowanie czasem */
    play: 'Odtwórz (spacja)',
    pause: 'Pauza (spacja)',
    stepBack: 'Krok wstecz (←)',
    stepFwd: 'Krok naprzód (→)',
    stepSize: 'Krok',
    slowMotion: 'Slow motion',
    slowest: '1 obrót / 10 s',
    realTime: '1:1',
    speedSlow: 'Tempo 1:{ratio} · 1 obrót = {period} s',
    speedReal: 'Czas rzeczywisty 1:1 · 1 obrót = {period} s',
    speedStopped: 'Wirnik nie obraca się',
    strobe: 'Przy dużej prędkości obraz może sprawiać wrażenie zatrzymanego (efekt stroboskopowy).',
    paused: 'PAUZA',

    /* Moduł A */
    dcTitle: 'Moduł A: Silnik elektryczny prądu stałego (DC)',
    voltage: 'Napięcie zasilania U',
    turns: 'Liczba zwojów ramki n',
    polarity: 'Biegunowość magnesów stojana',
    polNormal: 'N po lewej · S po prawej',
    polReversed: 'S po lewej · N po prawej',
    reversePolarity: 'Odwróć',
    legendB: 'indukcja pola magnetycznego',
    legendI: 'natężenie prądu w ramce',
    legendF: 'siła elektrodynamiczna (Lorentza)',
    rAngle: 'Kąt ramki φ',
    rResistance: 'Opór uzwojenia R',
    rCurrent: 'Natężenie prądu I',
    rEmf: 'SEM indukcji (wsteczna)',
    rTorque: 'Moment obrotowy M',
    rSpeed: 'Prędkość obrotowa',
    rDirection: 'Kierunek obrotów',
    dirCW: 'zgodnie z ruchem wskazówek zegara',
    dirCCW: 'przeciwnie do ruchu wskazówek zegara',
    dirNone: '—',
    stateContact: 'Szczotki stykają się z komutatorem – prąd płynie',
    stateDead: 'Martwy punkt – prąd w ramce chwilowo odcięty',
    stateStopped: 'Silnik stoi – moment siły elektrodynamicznej nie pokonuje tarcia',
    stateNoVoltage: 'Brak napięcia zasilania',
    torqueChart: 'Wykres momentu obrotowego M(φ)',
    torqueAxis: 'M [mN·m]',
    angleAxis: 'kąt ramki φ [°]',
    deadPoint: 'martwy punkt',
    commutator: 'komutator',
    brushes: 'szczotki',
    frontView: 'Widok od strony komutatora',
    outOfPage: '⊙ prąd do nas',
    intoPage: '⊗ prąd od nas',
    meanLine: 'średnio',
    dcInfoHtml: `
      <h3>Jak to działa?</h3>
      <p><b>Siła elektrodynamiczna.</b> Na przewodnik z prądem <b class="c-i">I</b> umieszczony w polu magnetycznym
      <b class="c-b">B</b> działa siła <b class="c-f">F = n·B·I·L</b>. Jej zwrot wyznacza <b>reguła lewej dłoni</b>:
      linie pola wchodzą w dłoń, cztery palce wskazują kierunek prądu, a odchylony kciuk – zwrot siły.
      Siły działające na dwa boki ramki mają przeciwne zwroty i tworzą parę sił obracającą ramkę.</p>
      <p><b>Martwy punkt.</b> Gdy ramka jest pionowa, siły leżą w jednej linii z osią obrotu – ich moment jest równy zeru.
      Właśnie wtedy szczotki trafiają na przerwy w <b>komutatorze</b> (pierścieniu rozciętym) i prąd zostaje chwilowo odcięty.
      Ramka mija ten punkt dzięki bezwładności, a po jego przekroczeniu komutator zamienia połączenia – prąd w ramce
      i siły zmieniają zwrot, więc moment znowu napędza ramkę w tę samą stronę.</p>
      <p><b>Do zbadania:</b> większe napięcie → większy prąd i szybsze obroty; odwrócenie biegunowości magnesów →
      odwrócenie kierunku obrotów; więcej zwojów → większy moment rozruchowy, ale mniejsza prędkość bez obciążenia
      (rośnie siła elektromotoryczna indukcji skierowana przeciwnie do napięcia zasilania).</p>`,

    /* Moduł B */
    ottoTitle: 'Moduł B: Czterosuwowy silnik spalinowy (cykl Otto)',
    compression: 'Stopień sprężania ε',
    advance: 'Wyprzedzenie zapłonu (przed ZZ)',
    idle: 'Obroty biegu jałowego',
    rStroke: 'Suw',
    rCrank: 'Kąt obrotu wału',
    rPiston: 'Położenie tłoka',
    rPressure: 'Ciśnienie p',
    rVolume: 'Objętość V',
    rTemp: 'Temperatura gazu T',
    rPeak: 'Ciśnienie maksymalne',
    rWork: 'Praca netto na cykl',
    rEff: 'Sprawność cyklu (model)',
    rEffOtto: 'Sprawność teoretyczna Otto',
    rTorqueAvg: 'Średni moment obrotowy',
    rPower: 'Moc',
    s0: 'Ssanie', s1: 'Sprężanie', s2: 'Praca', s3: 'Wydech',
    TDC: 'ZZ', BDC: 'ZW',
    tdcLong: 'ZZ – zwrot zewnętrzny', bdcLong: 'ZW – zwrot wewnętrzny',
    open: 'OTWARTY', closed: 'ZAMKNIĘTY',
    posDown: 'Ruch w dół (od ZZ do ZW)',
    posUp: 'Ruch w górę (od ZW do ZZ)',
    pistonDown: '{pct}% skoku od ZZ, ruch w dół',
    pistonUp: '{pct}% skoku od ZZ, ruch w górę',
    ph0: 'Wpływ błękitnej mieszanki paliwowo-powietrznej pod wpływem podciśnienia.',
    ph1: 'Gwałtowny wzrost ciśnienia i temperatury (adiabatyczne sprężanie), gaz zmienia kolor na ciemniejszy.',
    ph2: 'Iskra ze świecy zapłonowej, rozbłysk (eksplozja), wysokie ciśnienie pcha tłok generując pracę mechaniczną.',
    ph3: 'Tłok wypycha szare spaliny przez otwarty zawór wylotowy.',
    strokeTable: 'Etapy pracy silnika',
    thStroke: 'Nazwa suwu', thPiston: 'Pozycja tłoka', thIntake: 'Zawór ssący', thExhaust: 'Zawór wydechowy', thPhen: 'Zjawisko fizyczne / wizualne',
    pvChart: 'Wykres p-V (ciśnienie od objętości)',
    pAxis: 'p [bar]', vAxis: 'V [cm³]',
    ignition: 'zapłon',
    lblIntakeValve: 'zawór ssący',
    lblExhaustValve: 'zawór wydechowy',
    lblSpark: 'świeca zapłonowa',
    lblPiston: 'tłok',
    lblRod: 'korbowód',
    lblCrank: 'wał korbowy',
    lblIntake: 'mieszanka',
    lblExhaust: 'spaliny',
    lblSparkNow: 'ISKRA!',
    knockWarn: '⚠ Bardzo wysokie ciśnienie szczytowe – w prawdziwym silniku groziłoby spalanie stukowe (detonacyjne).',
    lateWarn: '⚠ Zbyt późny zapłon – spalanie trwa jeszcze w czasie suwu pracy, więc sprawność spada. Optimum w tym modelu ≈ {opt}° przed ZZ.',
    earlyWarn: '⚠ Zbyt wczesny zapłon – ciśnienie rośnie jeszcze przed ZZ i hamuje tłok (praca ujemna). Optimum w tym modelu ≈ {opt}° przed ZZ.',
    ottoInfoHtml: `
      <h3>Jak to działa?</h3>
      <p>W czasie dwóch obrotów wału korbowego (720°) tłok wykonuje cztery suwy. Tylko <b>suw pracy</b> dostarcza energii –
      pozostałe suwy odbywają się kosztem energii zgromadzonej w kole zamachowym.</p>
      <p><b>Wykres p-V</b> pokazuje cykl: ssanie przy lekkim podciśnieniu, <b>sprężanie adiabatyczne</b> (pV<sup>γ</sup> = const,
      ciśnienie i temperatura szybko rosną), <b>spalanie</b> – niemal <b>izochoryczny</b> skok ciśnienia w pobliżu ZZ,
      <b>rozprężanie adiabatyczne</b> (praca nad tłokiem), a następnie gwałtowny spadek ciśnienia po otwarciu zaworu wydechowego.
      Pole wewnątrz pętli to praca użyteczna wykonana w jednym cyklu – zamiana energii wewnętrznej spalin na energię mechaniczną.</p>
      <p><b>Do zbadania:</b> jak stopień sprężania wpływa na sprawność i ciśnienie maksymalne? Przy jakim wyprzedzeniu zapłonu
      praca netto jest największa? Dlaczego iskra pojawia się <i>przed</i> ZZ?</p>
      <p class="muted">Model uproszczony: gaz doskonały (γ = 1,4), pojemność skokowa 500 cm³, spalanie opisane funkcją Wiebego (50° obrotu wału),
      zawory otwierają się dokładnie w zwrotach tłoka.</p>`,

    /* Scenariusz */
    lessonTitle: 'Propozycja scenariusza lekcji (45 minut)',
    timerTitle: 'Minutnik lekcji',
    timerStart: 'Start',
    timerPause: 'Pauza',
    timerNext: 'Następna faza',
    timerPhase: 'Faza {n} z 3: {name}',
    timerDone: 'Koniec lekcji',
    phaseShort0: 'wprowadzenie',
    phaseShort1: 'praca z symulatorem',
    phaseShort2: 'podsumowanie',
    goalsTitle: 'Cele edukacyjne',
    goalsHtml: `
      <p>Symulator zastępuje kosztowne i trudne w utrzymaniu modele fizyczne i realizuje podstawę programową fizyki w zakresie:</p>
      <ul>
        <li><b>Elektromagnetyzmu:</b> siła elektrodynamiczna (siła Lorentza), rola komutatora w silniku prądu stałego,
        kierunek linii pola magnetycznego i przepływu prądu.</li>
        <li><b>Termodynamiki:</b> przemiany gazowe (izochoryczna, adiabatyczna), zasada zachowania energii, zamiana energii
        wewnętrznej (spalanie mieszanki) na energię mechaniczną (ruch tłoka).</li>
      </ul>
      <p class="muted">Grupa docelowa: uczniowie klas 7–8 szkoły podstawowej oraz szkół ponadpodstawowych.</p>`,
    scenarioTitle: 'Przebieg lekcji',
    phase1Title: 'Faza organizacyjno-wprowadzająca (10 min)',
    phase1Html: `<p>Przypomnienie pojęć: siła elektrodynamiczna, cykl pracy silnika cieplnego. Sformułowanie problemu:
      <i>Jak zamienić ruch zmienny / energię niewidoczną na ciągły ruch obrotowy?</i></p>`,
    phase2Title: 'Faza badawcza z symulatorem (25 min)',
    phase2Html: `<p>Praca indywidualna lub w parach z arkuszem pytań. Uczniowie zwalniają bieg silnika elektrycznego
      i badają zachowanie wektorów w położeniu pionowym ramki. Następnie przechodzą do silnika spalinowego
      i analizują wykres p-V w korelacji z położeniem tłoka.</p>`,
    phase3Title: 'Faza podsumowująca (10 min)',
    phase3Html: `<p>Wyciągnięcie wniosków, ocena pracy uczniów, zapisanie kluczowej roli komutatora oraz suwu pracy
      jako jedynego etapu dostarczającego energię.</p>`,
    gotoDC: 'Otwórz silnik DC',
    gotoOtto: 'Otwórz silnik Otto',
    worksheetTitle: 'Arkusz pytań dla uczniów',
    worksheetHtml: `<ol class="worksheet">
      <li>Ustaw suwak <i>slow motion</i> w skrajnym lewym położeniu. Jak zmieniają się zwroty wektorów <b>I</b> i <b>F</b>, gdy ramka przechodzi przez położenie pionowe?</li>
      <li>Zatrzymaj symulację w martwym punkcie (pauza i krok co 5°). Ile wynosi natężenie prądu w ramce? Dlaczego ramka mimo to nie zatrzymuje się?</li>
      <li>Odwróć biegunowość magnesów. Co stało się z kierunkiem obrotów? Sprawdź odpowiedź regułą lewej dłoni.</li>
      <li>Zmniejszaj napięcie zasilania. Przy jakim napięciu silnik przestaje się obracać? Jak to wytłumaczysz?</li>
      <li>W silniku spalinowym odczytaj, w których suwach zawory są otwarte. Który suw jest jedynym dostarczającym energii?</li>
      <li>Krokowo przejdź przez suw sprężania. Jak zmieniają się ciśnienie, objętość i temperatura gazu? Jak nazywa się ta przemiana?</li>
      <li>Zmień stopień sprężania z 6 na 12. Jak zmieniły się pole pętli na wykresie p-V oraz sprawność?</li>
      <li>Znajdź wyprzedzenie zapłonu, przy którym praca netto na cykl jest największa. Dlaczego zbyt wczesny zapłon jest niekorzystny?</li>
    </ol>`,
    printSheet: 'Drukuj arkusz',

    /* cappy-a11y v1 */
    skip: 'Przejdź do treści',
    tabsLabel: 'Moduły',
    cvDC: 'Przekrój silnika prądu stałego. {state}. Kąt ramki {angle}, natężenie prądu {I}, kierunek obrotów: {dir}.',
    cvDCRun: 'Animacja: przekrój silnika prądu stałego. Zatrzymaj ją, aby poznać stan; wartości są w tabeli Pomiary.',
    cvTorque: 'Wykres momentu obrotowego w zależności od kąta ramki. Największy moment {max} mN·m, średni {mean} mN·m, zero w martwych punktach przy 90° i 270°.',
    cvOtto: 'Przekrój silnika czterosuwowego. {state}. Kąt wału {angle}, tłok: {piston}.',
    cvOttoRun: 'Animacja: przekrój silnika czterosuwowego. Zatrzymaj ją, aby poznać stan; wartości są w tabeli Pomiary.',
    cvPV: 'Wykres ciśnienia od objętości: zamknięta pętla czterech suwów. Ciśnienie największe {peak} bar, zapłon {adv}° przed ZZ, praca na cykl {work} J.'
};
