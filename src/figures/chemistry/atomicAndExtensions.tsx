import { computeElectronShells, getElementByZ, PSE_ELEMENTS } from '../../data/pseElements';
import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgArrow, SvgAxes } from '../../utils/svgPrimitives';
import { OrganicStructureEditor } from './editors/OrganicStructureEditor';

const ELEMENT_OPTIONS = PSE_ELEMENTS.map((e) => ({
  value: String(e.z),
  label: `${e.z} ${e.symbol} – ${e.name}`,
}));

export const CHEMISTRY_ATOMIC_EXTENSIONS_FIGURES: FigureDefinition[] = [
  {
    id: 'particle-diagram',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Teilchenmodell (Fest / Flüssig / Gas)',
    shortDescription: 'Teilchenanordnung im Kasten: regelmäßiges Kristallgitter, bewegliche Flüssigkeit oder freies Gas.',
    gradeHint: 'Kl. 5–8',
    tags: ['Teilchenmodell', 'Aggregatzustand', 'Gitter', 'Gas'],
    defaultParams: { state: 'solid', count: 24 },
    controls: [
      { key: 'state', label: 'Zustand', type: 'radio', group: 'Modell', options: [{ value: 'solid', label: 'Fest (Gitter)' }, { value: 'liquid', label: 'Flüssig' }, { value: 'gas', label: 'Gasförmig' }] },
      { key: 'count', label: 'Teilchenzahl', type: 'slider', min: 8, max: 32, step: 4, group: 'Modell' },
    ],
    presets: [
      { id: 's', label: 'Feststoff-Gitter', params: { state: 'solid', count: 20 } },
      { id: 'g', label: 'Gas im Gefäß', params: { state: 'gas', count: 12 } },
    ],
    renderSvg: (ctx) => {
      const st = ctx.params.state || 'solid';
      const n = Number(ctx.params.count || 20);
      const particles: { x: number; y: number }[] = [];
      if (st === 'solid') {
        const cols = 5;
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          particles.push({ x: 240 + c * 40, y: 295 - r * 40 });
        }
      } else if (st === 'liquid') {
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / 6);
          const c = i % 6;
          particles.push({ x: 205 + c * 44 + ((r % 2) * 16), y: 310 - r * 36 + Math.sin(i * 2.1) * 6 });
        }
      } else {
        for (let i = 0; i < n; i++) {
          const px = 195 + ((i * 73) % 250);
          const py = 95 + ((i * 119) % 225);
          particles.push({ x: px, y: py });
        }
      }

      return (
        <g>
          <rect x={170} y={70} width={300} height={270} rx={10} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.8} />
          {particles.map((p, idx) => (
            <circle key={idx} cx={p.x} cy={p.y} r={14} fill={ctx.palette.primary} fillOpacity={0.85} stroke={ctx.palette.ink} strokeWidth={1.6} />
          ))}
          <DraggableLabel id="pm-lbl" x={320} y={372} text={st === 'solid' ? 'Feststoff (geordnet)' : st === 'liquid' ? 'Flüssigkeit (beweglich)' : 'Gas (großer Abstand)'} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'bohr-model',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Bohrsches Atommodell (alle 118 Elemente)',
    shortDescription: 'Protonen, Neutronen und Elektronen auf Schalen (K–Q) für jedes Element & Ion – inkl. Leer-Schalen-Modus.',
    gradeHint: 'Kl. 7–10',
    tags: ['Bohr', 'Atommodell', 'Schalen', 'Elektronen', 'Ion'],
    defaultParams: { z: '6', charge: 0, nucleusStyle: 'counts', emptyRings: false },
    controls: [
      { key: 'z', label: 'Element (1–118)', type: 'select', group: 'Atom / Ion', options: ELEMENT_OPTIONS },
      { key: 'charge', label: 'Ionenladung', type: 'slider', min: -4, max: 4, step: 1, group: 'Atom / Ion' },
      { key: 'nucleusStyle', label: 'Atomkern-Darstellung', type: 'radio', group: 'Zeichnung', options: [{ value: 'counts', label: 'Protonen/Neutronen-Zahl' }, { value: 'balls', label: 'Kugeln' }, { value: 'blank', label: 'Leer' }] },
      { key: 'emptyRings', label: 'Leere Schalen (Schüler zeichnen Elektronen)', type: 'checkbox', group: 'Zeichnung' },
    ],
    presets: [
      { id: 'c', label: 'Kohlenstoff (6 C)', params: { z: '6', charge: 0, nucleusStyle: 'balls' } },
      { id: 'na', label: 'Natrium-Ion (Na⁺)', params: { z: '11', charge: 1, nucleusStyle: 'counts' } },
      { id: 'cl', label: 'Chlorid-Ion (Cl⁻)', params: { z: '17', charge: -1, nucleusStyle: 'counts' } },
    ],
    renderSvg: (ctx) => {
      const el = getElementByZ(Number(ctx.params.z || 6));
      const charge = Number(ctx.params.charge || 0);
      const protons = el.z;
      const neutrons = Math.max(0, Math.round(el.mass) - protons);
      const electrons = Math.max(0, protons - charge);
      const shells = computeElectronShells(electrons);
      const cx = 320;
      const cy = 205;

      return (
        <g>
          {shells.map((eCount, sIdx) => {
            const R = 48 + sIdx * 24;
            return (
              <g key={sIdx}>
                <circle cx={cx} cy={cy} r={R} fill="none" stroke={ctx.palette.ink} strokeWidth={1.6} />
                {!ctx.params.emptyRings &&
                  Array.from({ length: eCount }).map((_, eIdx) => {
                    const a = -Math.PI / 2 + (eIdx / Math.max(1, eCount)) * Math.PI * 2;
                    return (
                      <circle
                        key={eIdx}
                        cx={cx + Math.cos(a) * R}
                        cy={cy + Math.sin(a) * R}
                        r={5}
                        fill={ctx.palette.primary}
                        stroke="#FFFFFF"
                        strokeWidth={1.2}
                      />
                    );
                  })}
              </g>
            );
          })}
          {/* Kern */}
          <circle cx={cx} cy={cy} r={26} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          {ctx.params.nucleusStyle === 'counts' && (
            <>
              <text x={cx} y={cy - 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={ctx.palette.danger}>{protons} p⁺</text>
              <text x={cx} y={cy + 11} textAnchor="middle" fontSize={11} fontWeight={700} fill={ctx.palette.muted}>{neutrons} n⁰</text>
            </>
          )}
          {ctx.params.nucleusStyle === 'balls' &&
            Array.from({ length: Math.min(14, protons + neutrons) }).map((_, i) => {
              const a = i * 2.39;
              const rr = Math.sqrt(i) * 4.8;
              return (
                <circle
                  key={i}
                  cx={cx + Math.cos(a) * rr}
                  cy={cy + Math.sin(a) * rr}
                  r={4.2}
                  fill={i % 2 === 0 ? ctx.palette.danger : '#94A3B8'}
                  stroke="#FFFFFF"
                  strokeWidth={0.8}
                />
              );
            })}
          <DraggableLabel
            id="bohr-lbl"
            x={cx}
            y={392}
            text={`${el.name} (${el.symbol}${charge === 0 ? '' : charge > 0 ? `${charge === 1 ? '' : charge}+` : `${Math.abs(charge) === 1 ? '' : Math.abs(charge)}−`}) · Schalen: ${shells.join(', ')}`}
            ctx={ctx}
            fontSize={13}
          />
        </g>
      );
    },
  },
  {
    id: 'nuclide-notation',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Nuklidschreibweise (Isotop / Ion)',
    shortDescription: 'Elementsymbol mit Massenzahl A oben links, Ordnungszahl Z unten links und optionaler Ladung.',
    gradeHint: 'Kl. 8–10',
    tags: ['Nuklid', 'Isotop', 'Massenzahl', 'Ordnungszahl'],
    defaultParams: { symbol: 'C', massNum: '14', atomicNum: '6', charge: '' },
    controls: [
      { key: 'symbol', label: 'Elementsymbol', type: 'text', group: 'Nuklid' },
      { key: 'massNum', label: 'Massenzahl A', type: 'text', group: 'Nuklid' },
      { key: 'atomicNum', label: 'Ordnungszahl Z', type: 'text', group: 'Nuklid' },
      { key: 'charge', label: 'Ladung (optional)', type: 'text', group: 'Nuklid', placeholder: 'z. B. 2+' },
    ],
    presets: [
      { id: 'c14', label: 'Kohlenstoff-14', params: { symbol: 'C', massNum: '14', atomicNum: '6', charge: '' } },
      { id: 'ca2', label: 'Calcium-Ion Ca²⁺', params: { symbol: 'Ca', massNum: '40', atomicNum: '20', charge: '2+' } },
    ],
    renderSvg: (ctx) => {
      return (
        <g>
          <DraggableLabel id="nuc-sym" x={325} y={215} text={String(ctx.params.symbol)} ctx={ctx} fontSize={92} fontWeight={800} />
          <DraggableLabel id="nuc-a" x={255} y={170} text={String(ctx.params.massNum)} ctx={ctx} fontSize={32} color={ctx.palette.primary} anchor="end" />
          <DraggableLabel id="nuc-z" x={255} y={252} text={String(ctx.params.atomicNum)} ctx={ctx} fontSize={32} color={ctx.palette.teal} anchor="end" />
          {ctx.params.charge && (
            <DraggableLabel id="nuc-q" x={392} y={168} text={String(ctx.params.charge)} ctx={ctx} fontSize={30} color={ctx.palette.amber} anchor="start" />
          )}
        </g>
      );
    },
  },
  {
    id: 'lewis-structures',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Lewis-Strukturen (Elektronenformeln)',
    shortDescription: 'Bindende & freie Elektronenpaare für über 10 Moleküle (H₂O, CO₂, NH₃, CH₄, N₂, O₂, HCl, C₂H₄, C₂H₂, CH₃OH) mit Frage- & Fehler-Modus.',
    gradeHint: 'Kl. 8–10',
    tags: ['Lewis-Formel', 'Elektronenpaarbindung', 'Oktettregel'],
    defaultParams: { molecule: 'H2O', questionMode: 'full' },
    controls: [
      {
        key: 'molecule',
        label: 'Molekül',
        type: 'select',
        group: 'Molekül',
        options: [
          { value: 'H2O', label: 'Wasser (H₂O)' },
          { value: 'CO2', label: 'Kohlenstoffdioxid (CO₂)' },
          { value: 'NH3', label: 'Ammoniak (NH₃)' },
          { value: 'CH4', label: 'Methan (CH₄)' },
          { value: 'N2', label: 'Stickstoff (N₂)' },
          { value: 'O2', label: 'Sauerstoff (O₂)' },
          { value: 'HCl', label: 'Chlorwasserstoff (HCl)' },
          { value: 'C2H4', label: 'Ethen (C₂H₄)' },
          { value: 'C2H2', label: 'Ethin (C₂H₂)' },
          { value: 'CH3OH', label: 'Methanol (CH₃OH)' },
        ],
      },
      {
        key: 'questionMode',
        label: 'Aufgaben-Modus',
        type: 'radio',
        group: 'Didaktik',
        options: [
          { value: 'full', label: 'Vollständig' },
          { value: 'missing-lp', label: 'Freie Elektronenpaare fehlen' },
          { value: 'missing-bonds', label: 'Bindungen fehlen' },
          { value: 'mistake', label: 'Oktett-Fehler eingebaut' },
        ],
      },
    ],
    presets: [
      { id: 'h2o', label: 'Wasser H₂O', params: { molecule: 'H2O', questionMode: 'full' } },
      { id: 'ethen', label: 'Ethen C₂H₄', params: { molecule: 'C2H4', questionMode: 'full' } },
      { id: 'lp', label: 'CO₂ (Elektronenpaare ergänzen)', params: { molecule: 'CO2', questionMode: 'missing-lp' } },
    ],
    renderSvg: (ctx) => {
      const m = ctx.params.molecule || 'H2O';
      const qm = ctx.blankMode ? 'missing-lp' : ctx.params.questionMode || 'full';
      const ink = ctx.palette.ink;
      const showLP = qm === 'full';
      const showBonds = qm !== 'missing-bonds';
      const lpCol = ctx.palette.primary;

      if (m === 'CO2') {
        return (
          <g>
            <text x={180} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={ctx.palette.danger}>O</text>
            <text x={320} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={ink}>C</text>
            <text x={460} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={ctx.palette.danger}>O</text>
            {showBonds && (
              <>
                <line x1={206} y1={202} x2={292} y2={202} stroke={ink} strokeWidth={3} />
                <line x1={206} y1={214} x2={292} y2={214} stroke={ink} strokeWidth={3} />
                <line x1={348} y1={202} x2={434} y2={202} stroke={ink} strokeWidth={3} />
                <line x1={348} y1={214} x2={434} y2={214} stroke={ink} strokeWidth={3} />
              </>
            )}
            {showLP && (
              <>
                <line x1={165} y1={182} x2={195} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={165} y1={236} x2={195} y2={236} stroke={lpCol} strokeWidth={3} />
                <line x1={445} y1={182} x2={475} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={445} y1={236} x2={475} y2={236} stroke={lpCol} strokeWidth={3} />
              </>
            )}
          </g>
        );
      }
      if (m === 'O2' || m === 'HCl' || m === 'N2') {
        const left = m === 'HCl' ? 'H' : m === 'O2' ? 'O' : 'N';
        const right = m === 'HCl' ? 'Cl' : m === 'O2' ? 'O' : 'N';
        const order = m === 'N2' ? 3 : m === 'O2' ? 2 : 1;
        return (
          <g>
            <text x={240} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={left === 'O' ? ctx.palette.danger : ctx.palette.primary}>{left}</text>
            <text x={400} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={right === 'O' ? ctx.palette.danger : ctx.palette.primary}>{right}</text>
            {showBonds &&
              Array.from({ length: order }).map((_, idx) => {
                const dy = (idx - (order - 1) / 2) * 10;
                return <line key={idx} x1={270} y1={208 + dy} x2={370} y2={208 + dy} stroke={ink} strokeWidth={3} />;
              })}
            {showLP && right === 'Cl' && (
              <>
                <line x1={385} y1={182} x2={415} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={385} y1={236} x2={415} y2={236} stroke={lpCol} strokeWidth={3} />
                <line x1={426} y1={194} x2={426} y2={222} stroke={lpCol} strokeWidth={3} />
              </>
            )}
            {showLP && m === 'O2' && (
              <>
                <line x1={225} y1={182} x2={255} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={225} y1={236} x2={255} y2={236} stroke={lpCol} strokeWidth={3} />
                <line x1={385} y1={182} x2={415} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={385} y1={236} x2={415} y2={236} stroke={lpCol} strokeWidth={3} />
              </>
            )}
            {showLP && m === 'N2' && (
              <>
                <line x1={212} y1={194} x2={212} y2={224} stroke={lpCol} strokeWidth={3} />
                <line x1={428} y1={194} x2={428} y2={224} stroke={lpCol} strokeWidth={3} />
              </>
            )}
          </g>
        );
      }
      if (m === 'C2H4' || m === 'C2H2') {
        const isEthene = m === 'C2H4';
        return (
          <g>
            <text x={255} y={218} textAnchor="middle" fontSize={32} fontWeight={800} fill={ink}>C</text>
            <text x={385} y={218} textAnchor="middle" fontSize={32} fontWeight={800} fill={ink}>C</text>
            {showBonds && (
              <>
                <line x1={278} y1={202} x2={362} y2={202} stroke={ink} strokeWidth={3} />
                <line x1={278} y1={214} x2={362} y2={214} stroke={ink} strokeWidth={3} />
                {!isEthene && <line x1={278} y1={226} x2={362} y2={226} stroke={ink} strokeWidth={3} />}
              </>
            )}
            {isEthene ? (
              <>
                <line x1={238} y1={190} x2={195} y2={145} stroke={ink} strokeWidth={2.6} />
                <line x1={238} y1={228} x2={195} y2={275} stroke={ink} strokeWidth={2.6} />
                <line x1={402} y1={190} x2={445} y2={145} stroke={ink} strokeWidth={2.6} />
                <line x1={402} y1={228} x2={445} y2={275} stroke={ink} strokeWidth={2.6} />
                <text x={182} y={142} fontSize={24} fontWeight={700}>H</text>
                <text x={182} y={295} fontSize={24} fontWeight={700}>H</text>
                <text x={450} y={142} fontSize={24} fontWeight={700}>H</text>
                <text x={450} y={295} fontSize={24} fontWeight={700}>H</text>
              </>
            ) : (
              <>
                <line x1={230} y1={208} x2={175} y2={208} stroke={ink} strokeWidth={2.8} />
                <line x1={410} y1={208} x2={465} y2={208} stroke={ink} strokeWidth={2.8} />
                <text x={156} y={218} fontSize={26} fontWeight={700}>H</text>
                <text x={480} y={218} fontSize={26} fontWeight={700}>H</text>
              </>
            )}
          </g>
        );
      }
      if (m === 'CH3OH') {
        return (
          <g>
            <text x={260} y={218} textAnchor="middle" fontSize={32} fontWeight={800} fill={ink}>C</text>
            <text x={375} y={218} textAnchor="middle" fontSize={32} fontWeight={800} fill={ctx.palette.danger}>O</text>
            <text x={465} y={218} textAnchor="middle" fontSize={28} fontWeight={700} fill={ink}>H</text>
            <text x={170} y={218} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            <text x={260} y={128} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            <text x={260} y={310} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            {showBonds && (
              <>
                <line x1={284} y1={208} x2={352} y2={208} stroke={ink} strokeWidth={2.8} />
                <line x1={398} y1={208} x2={446} y2={208} stroke={ink} strokeWidth={2.8} />
                <line x1={236} y1={208} x2={188} y2={208} stroke={ink} strokeWidth={2.8} />
                <line x1={260} y1={184} x2={260} y2={138} stroke={ink} strokeWidth={2.8} />
                <line x1={260} y1={230} x2={260} y2={280} stroke={ink} strokeWidth={2.8} />
              </>
            )}
            {showLP && (
              <>
                <line x1={360} y1={182} x2={390} y2={182} stroke={lpCol} strokeWidth={3} />
                <line x1={360} y1={236} x2={390} y2={236} stroke={lpCol} strokeWidth={3} />
              </>
            )}
          </g>
        );
      }
      if (m === 'NH3' || m === 'CH4') {
        const center = m === 'CH4' ? 'C' : 'N';
        return (
          <g>
            <text x={320} y={218} textAnchor="middle" fontSize={34} fontWeight={800} fill={ink}>{center}</text>
            {showBonds && (
              <>
                <line x1={288} y1={208} x2={215} y2={208} stroke={ink} strokeWidth={3} />
                <line x1={352} y1={208} x2={425} y2={208} stroke={ink} strokeWidth={3} />
                <line x1={320} y1={232} x2={320} y2={298} stroke={ink} strokeWidth={3} />
              </>
            )}
            <text x={192} y={218} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            <text x={448} y={218} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            <text x={320} y={326} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
            {m === 'CH4' ? (
              <>
                {showBonds && <line x1={320} y1={182} x2={320} y2={116} stroke={ink} strokeWidth={3} />}
                <text x={320} y={102} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
              </>
            ) : (
              showLP && <line x1={304} y1={178} x2={336} y2={178} stroke={lpCol} strokeWidth={3} />
            )}
          </g>
        );
      }
      // H2O Standard
      return (
        <g>
          <text x={320} y={195} textAnchor="middle" fontSize={34} fontWeight={800} fill={ctx.palette.danger}>O</text>
          {showBonds && (
            <>
              <line x1={300} y1={208} x2={240} y2={264} stroke={ink} strokeWidth={3} />
              <line x1={340} y1={208} x2={400} y2={264} stroke={ink} strokeWidth={3} />
            </>
          )}
          <text x={224} y={288} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
          <text x={416} y={288} textAnchor="middle" fontSize={28} fontWeight={700}>H</text>
          {showLP && (
            <>
              <line x1={296} y1={154} x2={316} y2={154} stroke={lpCol} strokeWidth={3} />
              <line x1={324} y1={154} x2={344} y2={154} stroke={lpCol} strokeWidth={3} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'vsepr-shapes',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'VSEPR-Molekülgeometrie',
    shortDescription: '3D-Struktur nach dem Elektronenpaarabstoßungs-Modell (linear, gewinkelt, trigonal-planar, tetraedrisch) inkl. Bindungswinkel.',
    gradeHint: 'Sek II',
    tags: ['VSEPR', 'EPA-Modell', 'Bindungswinkel', 'Tetraeder'],
    defaultParams: { shape: 'tetrahedral' },
    controls: [
      { key: 'shape', label: 'Geometrie', type: 'select', group: 'EPA-Modell', options: [{ value: 'linear', label: 'Linear (180°)' }, { value: 'bent', label: 'Gewinkelt (104,5°)' }, { value: 'trigonal', label: 'Trigonal-planar (120°)' }, { value: 'tetrahedral', label: 'Tetraedrisch (109,5°)' }] },
    ],
    presets: [{ id: 'tet', label: 'Tetraeder (CH₄)', params: { shape: 'tetrahedral' } }],
    renderSvg: (ctx) => {
      const sh = ctx.params.shape || 'tetrahedral';
      const cx = 320;
      const cy = 210;
      const atoms: { x: number; y: number; r: number; c: string; lbl: string }[] = [];
      const lines: { x1: number; y1: number; x2: number; y2: number; wedge?: 'solid' | 'dash' }[] = [];
      let angLbl = '109,5°';

      if (sh === 'linear') {
        angLbl = '180°';
        lines.push({ x1: cx - 120, y1: cy, x2: cx + 120, y2: cy });
        atoms.push({ x: cx - 120, y: cy, r: 22, c: ctx.palette.danger, lbl: 'O' }, { x: cx + 120, y: cy, r: 22, c: ctx.palette.danger, lbl: 'O' }, { x: cx, y: cy, r: 26, c: ctx.palette.ink, lbl: 'C' });
      } else if (sh === 'bent') {
        angLbl = '104,5°';
        lines.push({ x1: cx, y1: cy - 20, x2: cx - 95, y2: cy + 65 }, { x1: cx, y1: cy - 20, x2: cx + 95, y2: cy + 65 });
        atoms.push({ x: cx, y: cy - 20, r: 26, c: ctx.palette.danger, lbl: 'O' }, { x: cx - 95, y: cy + 65, r: 18, c: ctx.palette.primary, lbl: 'H' }, { x: cx + 95, y: cy + 65, r: 18, c: ctx.palette.primary, lbl: 'H' });
      } else if (sh === 'trigonal') {
        angLbl = '120°';
        [0, 120, 240].forEach((d) => {
          const r = ((d - 90) * Math.PI) / 180;
          const ax = cx + Math.cos(r) * 110;
          const ay = cy + Math.sin(r) * 110;
          lines.push({ x1: cx, y1: cy, x2: ax, y2: ay });
          atoms.push({ x: ax, y: ay, r: 20, c: ctx.palette.teal, lbl: 'F' });
        });
        atoms.push({ x: cx, y: cy, r: 26, c: ctx.palette.amber, lbl: 'B' });
      } else {
        lines.push(
          { x1: cx, y1: cy, x2: cx, y2: cy - 115 },
          { x1: cx, y1: cy, x2: cx - 105, y2: cy + 58 },
          { x1: cx, y1: cy, x2: cx + 95, y2: cy + 70, wedge: 'solid' },
          { x1: cx, y1: cy, x2: cx + 80, y2: cy - 28, wedge: 'dash' }
        );
        atoms.push(
          { x: cx, y: cy - 115, r: 18, c: ctx.palette.primary, lbl: 'H' },
          { x: cx - 105, y: cy + 58, r: 18, c: ctx.palette.primary, lbl: 'H' },
          { x: cx + 95, y: cy + 70, r: 18, c: ctx.palette.primary, lbl: 'H' },
          { x: cx + 80, y: cy - 28, r: 18, c: ctx.palette.primary, lbl: 'H' },
          { x: cx, y: cy, r: 26, c: ctx.palette.ink, lbl: 'C' }
        );
      }

      return (
        <g>
          {lines.map((l, i) => (
            <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={ctx.palette.ink} strokeWidth={l.wedge === 'solid' ? 7 : 3} strokeDasharray={l.wedge === 'dash' ? '5 4' : undefined} />
          ))}
          {atoms.map((a, i) => (
            <g key={i}>
              <circle cx={a.x} cy={a.y} r={a.r} fill={a.c} stroke="#FFFFFF" strokeWidth={2} />
              <text x={a.x} y={a.y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#FFFFFF">{a.lbl}</text>
            </g>
          ))}
          <DraggableLabel id="vs-ang" x={320} y={374} text={`Bindungswinkel: ${angLbl}`} ctx={ctx} color={ctx.palette.primary} fontSize={14} />
        </g>
      );
    },
  },
  {
    id: 'dot-and-cross',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Schalen-Überlappungsdiagramm',
    shortDescription: 'Elektronenpaarbindung (z. B. H₂O, Cl₂, CH₄) als überlappende Valenzschalen.',
    gradeHint: 'Kl. 8–10',
    tags: ['Bindung', 'Elektronenpaar', 'Valenzschale'],
    defaultParams: { compound: 'HCl' },
    controls: [{ key: 'compound', label: 'Verbindung', type: 'radio', group: 'Molekül', options: [{ value: 'HCl', label: 'HCl' }, { value: 'H2', label: 'H₂' }, { value: 'Cl2', label: 'Cl₂' }] }],
    presets: [{ id: 'hcl', label: 'Chlorwasserstoff (HCl)', params: { compound: 'HCl' } }],
    renderSvg: (ctx) => {
      const c = ctx.params.compound || 'HCl';
      const leftSym = c === 'Cl2' ? 'Cl' : 'H';
      const rightSym = c === 'H2' ? 'H' : 'Cl';
      return (
        <g>
          <circle cx={250} cy={210} r={95} fill="none" stroke={ctx.palette.primary} strokeWidth={2.2} />
          <circle cx={390} cy={210} r={95} fill="none" stroke={ctx.palette.teal} strokeWidth={2.2} />
          <text x={225} y={216} textAnchor="middle" fontSize={26} fontWeight={800} fill={ctx.palette.primary}>{leftSym}</text>
          <text x={415} y={216} textAnchor="middle" fontSize={26} fontWeight={800} fill={ctx.palette.teal}>{rightSym}</text>
          {/* Gemeinsames Elektronenpaar in der Überlappung */}
          <circle cx={320} cy={195} r={6} fill={ctx.palette.primary} />
          <path d="M 314 220 L 326 232 M 326 220 L 314 232" stroke={ctx.palette.teal} strokeWidth={2.8} />
          <DraggableLabel id="dc-lbl" x={320} y={356} text={`${c} – gemeinsames Elektronenpaar`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'orbital-diagram',
    subject: 'chemistry',
    category: 'Atombau & Bindung',
    title: 'Orbitaldiagramm (Kästchenschreibweise)',
    shortDescription: 'Elektronenkonfiguration mit Auf- und Ab-Spin-Pfeilen in 1s, 2s, 2p, 3s, 3p Kästchen.',
    gradeHint: 'Sek II',
    tags: ['Orbital', 'Hundsche Regel', 'Pauli-Prinzip', 'Elektronenkonfiguration'],
    defaultParams: { z: '7' },
    controls: [{ key: 'z', label: 'Element (1–18)', type: 'select', group: 'Atom', options: ELEMENT_OPTIONS.slice(0, 18) }],
    presets: [{ id: 'n', label: 'Stickstoff (7 N – Hundsche Regel)', params: { z: '7' } }],
    renderSvg: (ctx) => {
      const z = Math.min(18, Number(ctx.params.z || 7));
      const el = getElementByZ(z);
      const boxes = [
        { lbl: '1s', count: 1, x: 60 },
        { lbl: '2s', count: 1, x: 130 },
        { lbl: '2p', count: 3, x: 200 },
        { lbl: '3s', count: 1, x: 350 },
        { lbl: '3p', count: 3, x: 420 },
      ];
      let rem = z;
      const fill: number[][] = boxes.map((b) => Array(b.count).fill(0));
      boxes.forEach((b, bi) => {
        for (let i = 0; i < b.count && rem > 0; i++) {
          fill[bi][i] += 1;
          rem--;
        }
        for (let i = 0; i < b.count && rem > 0; i++) {
          fill[bi][i] += 1;
          rem--;
        }
      });

      return (
        <g>
          <DraggableLabel id="orb-t" x={320} y={100} text={`Orbitaldiagramm: ${el.name} (${el.symbol}, Z = ${el.z})`} ctx={ctx} fontSize={16} />
          {boxes.map((b, bi) => (
            <g key={b.lbl}>
              {Array.from({ length: b.count }).map((_, i) => {
                const bx = b.x + i * 42;
                const occ = fill[bi][i];
                return (
                  <g key={i}>
                    <rect x={bx} y={185} width={40} height={40} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
                    {occ >= 1 && <text x={bx + 13} y={211} textAnchor="middle" fontSize={20} fontWeight={800} fill={ctx.palette.primary}>↑</text>}
                    {occ >= 2 && <text x={bx + 27} y={211} textAnchor="middle" fontSize={20} fontWeight={800} fill={ctx.palette.amber}>↓</text>}
                  </g>
                );
              })}
              <text x={b.x + (b.count * 42) / 2} y={248} textAnchor="middle" fontSize={13} fontWeight={700} fill={ctx.palette.ink}>{b.lbl}</text>
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'line-spectrum',
    subject: 'chemistry',
    category: 'Spektroskopie & Organik',
    title: 'Linienspektrum (Emission & Absorption)',
    shortDescription: 'Charakteristische Spektrallinien von Wasserstoff, Helium, Natrium und Quecksilber (400–700 nm).',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Linienspektrum', 'Spektralanalyse', 'Wellenlänge'],
    defaultParams: { element: 'H', kind: 'emission' },
    controls: [
      { key: 'element', label: 'Element', type: 'radio', group: 'Spektrum', options: [{ value: 'H', label: 'Wasserstoff (H)' }, { value: 'Na', label: 'Natrium (Na)' }, { value: 'He', label: 'Helium (He)' }] },
      { key: 'kind', label: 'Art', type: 'radio', group: 'Spektrum', options: [{ value: 'emission', label: 'Emissionsspektrum' }, { value: 'absorption', label: 'Absorptionsspektrum' }] },
    ],
    presets: [{ id: 'h', label: 'Wasserstoff-Balmer', params: { element: 'H', kind: 'emission' } }],
    renderSvg: (ctx) => {
      const linesMap: Record<string, { nm: number; c: string }[]> = {
        H: [{ nm: 410, c: '#8B5CF6' }, { nm: 434, c: '#3B82F6' }, { nm: 486, c: '#06B6D4' }, { nm: 656, c: '#EF4444' }],
        Na: [{ nm: 589, c: '#F59E0B' }, { nm: 589.6, c: '#FBBF24' }],
        He: [{ nm: 447, c: '#3B82F6' }, { nm: 501, c: '#10B981' }, { nm: 587, c: '#F59E0B' }, { nm: 667, c: '#EF4444' }],
      };
      const lines = linesMap[ctx.params.element || 'H'];
      const isAbs = ctx.params.kind === 'absorption';
      return (
        <g>
          <defs>
            <linearGradient id="visGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="25%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="75%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect x={60} y={140} width={520} height={110} rx={8} fill={isAbs ? 'url(#visGrad)' : '#091D2E'} stroke={ctx.palette.ink} strokeWidth={2} />
          {lines.map((l, i) => {
            const x = mapToSvg(l.nm, 400, 700, 60, 520);
            return <line key={i} x1={x} y1={140} x2={x} y2={250} stroke={isAbs ? '#091D2E' : l.c} strokeWidth={3.5} />;
          })}
          {[400, 500, 600, 700].map((nm) => (
            <text key={nm} x={mapToSvg(nm, 400, 700, 60, 520)} y={276} textAnchor="middle" fontSize={12}>{nm} nm</text>
          ))}
          <DraggableLabel id="ls-lbl" x={320} y={108} text={`${ctx.params.element}-${isAbs ? 'Absorptionsspektrum' : 'Emissionsspektrum'}`} ctx={ctx} fontSize={15} />
        </g>
      );
    },
  },
  {
    id: 'photoelectron-spectrum',
    subject: 'chemistry',
    category: 'Spektroskopie & Organik',
    title: 'Photoelektronenspektrum (PES)',
    shortDescription: 'Bindungsenergie-Peaks je Unterschale (1s, 2s, 2p, …) bis Z = 18.',
    gradeHint: 'Sek II',
    tags: ['PES', 'Photoelektronenspektrum', 'Ionisierungsenergie'],
    defaultParams: { z: '8' },
    controls: [{ key: 'z', label: 'Element', type: 'select', group: 'Element', options: ELEMENT_OPTIONS.slice(0, 18) }],
    presets: [{ id: 'o', label: 'Sauerstoff (1s² 2s² 2p⁴)', params: { z: '8' } }],
    renderSvg: (ctx) => {
      const z = Math.min(18, Number(ctx.params.z || 8));
      const el = getElementByZ(z);
      const subshells = [
        { lbl: '1s', cap: 2, x: 130 },
        { lbl: '2s', cap: 2, x: 245 },
        { lbl: '2p', cap: 6, x: 320 },
        { lbl: '3s', cap: 2, x: 430 },
        { lbl: '3p', cap: 6, x: 500 },
      ];
      let rem = z;
      const peaks = subshells
        .map((s) => {
          const cnt = Math.min(rem, s.cap);
          rem -= cnt;
          return { ...s, cnt };
        })
        .filter((p) => p.cnt > 0);
      const base = 320;
      return (
        <g>
          <line x1={65} y1={base} x2={575} y2={base} stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={65} y1={base} x2={65} y2={65} stroke={ctx.palette.ink} strokeWidth={2} />
          {peaks.map((p) => {
            const h = p.cnt * 36;
            return (
              <g key={p.lbl}>
                <path d={`M ${p.x - 16} ${base} L ${p.x} ${base - h} L ${p.x + 16} ${base}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2.6} />
                <DraggableLabel id={`pes-${p.lbl}`} x={p.x} y={base - h - 14} text={`${p.lbl}^${p.cnt}`} ctx={ctx} fontSize={12} />
              </g>
            );
          })}
          <DraggableLabel id="pes-t" x={320} y={42} text={`PES: ${el.name} (${el.symbol})`} ctx={ctx} fontSize={15} />
          <DraggableLabel id="pes-x" x={320} y={362} text="Bindungsenergie (hoch → niedrig)" ctx={ctx} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'mass-spectrum',
    subject: 'chemistry',
    category: 'Spektroskopie & Organik',
    title: 'Massenspektrum (Isotopenpeaks)',
    shortDescription: 'Isotopen-Häufigkeiten als Stabdiagramm (z. B. Chlor 35/37, Bor 10/11, Neon 20/22).',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Massenspektrum', 'Isotope', 'Relative Häufigkeit'],
    defaultParams: { element: 'Cl' },
    controls: [{ key: 'element', label: 'Element', type: 'radio', group: 'Probe', options: [{ value: 'Cl', label: 'Chlor (35 / 37)' }, { value: 'B', label: 'Bor (10 / 11)' }, { value: 'Mg', label: 'Magnesium (24 / 25 / 26)' }] }],
    presets: [{ id: 'cl', label: 'Chlor (75,8 % / 24,2 %)', params: { element: 'Cl' } }],
    renderSvg: (ctx) => {
      const dataMap: Record<string, { m: number; h: number }[]> = {
        Cl: [{ m: 35, h: 75.8 }, { m: 37, h: 24.2 }],
        B: [{ m: 10, h: 19.9 }, { m: 11, h: 80.1 }],
        Mg: [{ m: 24, h: 79.0 }, { m: 25, h: 10.0 }, { m: 26, h: 11.0 }],
      };
      const peaks = dataMap[ctx.params.element || 'Cl'];
      const minM = peaks[0].m - 2;
      const maxM = peaks[peaks.length - 1].m + 2;
      const box = { x: 82, y: 45, w: 490, h: 295, xMin: minM, xMax: maxM, yMin: 0, yMax: 100, xLabel: 'm/z (u)', yLabel: 'Häufigkeit (%)' };
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {peaks.map((p) => {
            const px = mapToSvg(p.m, minM, maxM, box.x, box.w);
            const py = mapToSvg(p.h, 0, 100, box.y + box.h, -box.h);
            return (
              <g key={p.m}>
                <line x1={px} y1={box.y + box.h} x2={px} y2={py} stroke={ctx.palette.primary} strokeWidth={10} />
                <DraggableLabel id={`ms-${p.m}`} x={px} y={py - 14} text={`${formatGermanNumber(p.h, 1)} %`} ctx={ctx} fontSize={12} />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'structure-editor',
    subject: 'chemistry',
    category: 'Spektroskopie & Organik',
    title: 'Organischer Strukturformel-Editor',
    shortDescription: 'Zeichne organische Moleküle und schalte zwischen Skelett-, Halbstruktur- und Valenzstrichformel um.',
    gradeHint: 'Kl. 9–10 / Sek II',
    isEditor: true,
    tags: ['Organik', 'Strukturformel', 'Skelettformel', 'Benzol', 'Editor'],
    defaultParams: { viewStyle: 'skeletal', caption: 'Butansäure' },
    controls: [],
    presets: [],
    renderSvg: () => null,
    customEditorComponent: OrganicStructureEditor,
  },
  // 4 HBS-Erweiterungen Chemie
  {
    id: 'lab-apparatus-builder',
    subject: 'chemistry',
    category: 'Unterrichtspraxis (Erweiterung)',
    title: 'Versuchsaufbau-Baukasten (Protokoll)',
    shortDescription: 'Standardisierte Laboraufbauten (Titration, Filtration, Destillation, Erhitzen) für Versuchsprotokolle.',
    gradeHint: 'Kl. 6–10',
    isExtension: true,
    tags: ['Versuchsprotokoll', 'Filtration', 'Destillation', 'Titration', 'Bunsenbrenner'],
    defaultParams: { setup: 'filtration' },
    controls: [
      { key: 'setup', label: 'Versuchsaufbau', type: 'radio', group: 'Aufbau', options: [{ value: 'filtration', label: 'Filtration' }, { value: 'heating', label: 'Erhitzen über Brenner' }, { value: 'titration', label: 'Titrations-Aufbau' }] },
    ],
    presets: [{ id: 'filt', label: 'Filtration', params: { setup: 'filtration' } }],
    renderSvg: (ctx) => {
      const s = ctx.params.setup || 'filtration';
      if (s === 'heating') {
        return (
          <g>
            <line x1={220} y1={220} x2={420} y2={220} stroke={ctx.palette.ink} strokeWidth={4} />
            <line x1={235} y1={220} x2={220} y2={350} stroke={ctx.palette.ink} strokeWidth={3} />
            <line x1={405} y1={220} x2={420} y2={350} stroke={ctx.palette.ink} strokeWidth={3} />
            <path d="M 270 115 L 270 215 L 370 215 L 370 115" fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <rect x={308} y={285} width={24} height={65} fill="#64748B" />
            <path d="M 320 242 Q 304 268 320 285 Q 336 268 320 242 Z" fill={ctx.palette.amber} />
            <DraggableLabel id="lab-b" x={390} y={310} text="Bunsenbrenner" ctx={ctx} anchor="start" fontSize={12} />
            <DraggableLabel id="lab-g" x={390} y={165} text="Becherglas" ctx={ctx} anchor="start" fontSize={12} />
          </g>
        );
      }
      if (s === 'titration') {
        return (
          <g>
            <line x1={210} y1={60} x2={210} y2={355} stroke={ctx.palette.ink} strokeWidth={4} />
            <line x1={170} y1={355} x2={420} y2={355} stroke={ctx.palette.ink} strokeWidth={4} />
            <rect x={312} y={70} width={16} height={145} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            <path d="M 295 250 L 295 275 L 265 350 L 375 350 L 345 275 L 345 250 Z" fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <DraggableLabel id="lab-bur" x={348} y={135} text="Bürette (Maßlösung)" ctx={ctx} anchor="start" fontSize={12} />
            <DraggableLabel id="lab-erk" x={390} y={325} text="Erlenmeyerkolben" ctx={ctx} anchor="start" fontSize={12} />
          </g>
        );
      }
      return (
        <g>
          <polygon points="270,95 370,95 330,175 330,220 310,220 310,175" fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <path d="M 290 205 L 290 235 L 260 345 L 380 345 L 350 235 L 350 205" fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <DraggableLabel id="lab-tr" x={395} y={130} text="Trichter + Filterpapier" ctx={ctx} anchor="start" fontSize={12} />
          <DraggableLabel id="lab-fl" x={395} y={300} text="Filtrat" ctx={ctx} anchor="start" fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'pse-card',
    subject: 'chemistry',
    category: 'Unterrichtspraxis (Erweiterung)',
    title: 'Periodensystem-Steckbrief (PSE-Kachel)',
    shortDescription: 'Anpassbare PSE-Elementkarte mit Ordnungszahl, Atommasse, Elektronegativität & Aggregatzustand.',
    gradeHint: 'Kl. 7–10',
    isExtension: true,
    tags: ['Periodensystem', 'PSE', 'Elektronegativität', 'Elementkarte'],
    defaultParams: { z: '17', showEn: true, showMass: true },
    controls: [
      { key: 'z', label: 'Element', type: 'select', group: 'PSE', options: ELEMENT_OPTIONS },
      { key: 'showEn', label: 'Elektronegativität (EN) zeigen', type: 'checkbox', group: 'Felder' },
      { key: 'showMass', label: 'Atommasse zeigen', type: 'checkbox', group: 'Felder' },
    ],
    presets: [{ id: 'cl', label: 'Chlor (17 Cl)', params: { z: '17', showEn: true, showMass: true } }],
    renderSvg: (ctx) => {
      const el = getElementByZ(Number(ctx.params.z || 17));
      return (
        <g>
          <rect x={200} y={60} width={240} height={295} rx={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={3} />
          <DraggableLabel id="pse-z" x={232} y={96} text={String(el.z)} ctx={ctx} fontSize={26} color={ctx.palette.primary} />
          {ctx.params.showEn && el.en !== null && (
            <DraggableLabel id="pse-en" x={408} y={96} text={`EN ${formatGermanNumber(el.en, 2)}`} ctx={ctx} fontSize={14} color={ctx.palette.amber} anchor="end" />
          )}
          <DraggableLabel id="pse-sym" x={320} y={190} text={el.symbol} ctx={ctx} fontSize={78} fontWeight={800} />
          <DraggableLabel id="pse-name" x={320} y={266} text={el.name} ctx={ctx} fontSize={20} />
          {ctx.params.showMass && (
            <DraggableLabel id="pse-m" x={320} y={302} text={`${formatGermanNumber(el.mass, 2)} u · ${el.state}`} ctx={ctx} fontSize={13} color={ctx.palette.muted} />
          )}
          <text x={320} y={334} textAnchor="middle" fontSize={11} fontWeight={600} fill={ctx.palette.teal}>{el.category}</text>
        </g>
      );
    },
  },
  {
    id: 'redox-transfer',
    subject: 'chemistry',
    category: 'Unterrichtspraxis (Erweiterung)',
    title: 'Redox- & Elektronenübergang',
    shortDescription: 'Darstellung von Oxidation (Elektronenabgabe) und Reduktion (Elektronenaufnahme) mit Pfeilen.',
    gradeHint: 'Kl. 9–10',
    isExtension: true,
    tags: ['Redoxreaktion', 'Oxidation', 'Reduktion', 'Elektronenübergang'],
    defaultParams: { donor: 'Mg → Mg²⁺ + 2 e⁻', acceptor: 'Cl₂ + 2 e⁻ → 2 Cl⁻', electrons: '2 e⁻' },
    controls: [
      { key: 'donor', label: 'Oxidation (Donator)', type: 'text', group: 'Teilgleichungen' },
      { key: 'acceptor', label: 'Reduktion (Akzeptor)', type: 'text', group: 'Teilgleichungen' },
      { key: 'electrons', label: 'Übertragene Elektronen', type: 'text', group: 'Teilgleichungen' },
    ],
    presets: [{ id: 'mgcl', label: 'Magnesium + Chlor', params: { donor: 'Mg → Mg²⁺ + 2 e⁻', acceptor: 'Cl₂ + 2 e⁻ → 2 Cl⁻', electrons: '2 e⁻' } }],
    renderSvg: (ctx) => {
      return (
        <g>
          <rect x={60} y={145} width={220} height={110} rx={16} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2.2} />
          <rect x={360} y={145} width={220} height={110} rx={16} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2.2} />
          <DraggableLabel id="rx-ox" x={170} y={175} text="Oxidation" ctx={ctx} color={ctx.palette.primary} fontSize={15} />
          <DraggableLabel id="rx-oxe" x={170} y={215} text={String(ctx.params.donor)} ctx={ctx} fontSize={13} />
          <DraggableLabel id="rx-red" x={470} y={175} text="Reduktion" ctx={ctx} color={ctx.palette.teal} fontSize={15} />
          <DraggableLabel id="rx-rede" x={470} y={215} text={String(ctx.params.acceptor)} ctx={ctx} fontSize={13} />
          <SvgArrow x1={285} y1={200} x2={355} y2={200} color={ctx.palette.amber} strokeWidth={3} />
          <DraggableLabel id="rx-e" x={320} y={174} text={String(ctx.params.electrons)} ctx={ctx} color={ctx.palette.amber} fontSize={14} />
        </g>
      );
    },
  },
  {
    id: 'solubility-curve',
    subject: 'chemistry',
    category: 'Unterrichtspraxis (Erweiterung)',
    title: 'Löslichkeitsdiagramm von Salzen',
    shortDescription: 'Temperaturabhängige Löslichkeit (g/100 g Wasser) für KNO₃, NaCl und CuSO₄.',
    gradeHint: 'Kl. 7–10',
    isExtension: true,
    tags: ['Löslichkeit', 'Kristallisation', 'Salze', 'Temperatur'],
    defaultParams: { showKno3: true, showNacl: true, showCuso4: true },
    controls: [
      { key: 'showKno3', label: 'Kaliumnitrat (KNO₃)', type: 'checkbox', group: 'Kurven' },
      { key: 'showNacl', label: 'Natriumchlorid (NaCl)', type: 'checkbox', group: 'Kurven' },
      { key: 'showCuso4', label: 'Kupfersulfat (CuSO₄)', type: 'checkbox', group: 'Kurven' },
    ],
    presets: [{ id: 'all', label: 'Vergleich KNO₃ / NaCl / CuSO₄', params: { showKno3: true, showNacl: true, showCuso4: true } }],
    renderSvg: (ctx) => {
      const box = { x: 78, y: 40, w: 495, h: 315, xMin: 0, xMax: 100, yMin: 0, yMax: 120, xLabel: 'T (°C)', yLabel: 'g / 100g H₂O' };
      const drawCurve = (pts: [number, number][], col: string, label: string, id: string) => {
        const d = pts.map(([t, s], i) => `${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, 100, box.x, box.w).toFixed(1)} ${mapToSvg(s, 0, 120, box.y + box.h, -box.h).toFixed(1)}`).join(' ');
        const last = pts[pts.length - 1];
        return (
          <g>
            <path d={d} fill="none" stroke={col} strokeWidth={2.8} />
            <DraggableLabel id={id} x={mapToSvg(last[0], 0, 100, box.x, box.w) - 24} y={mapToSvg(last[1], 0, 120, box.y + box.h, -box.h) - 14} text={label} ctx={ctx} color={col} fontSize={12} />
          </g>
        );
      };
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {ctx.params.showKno3 && drawCurve([[0, 13], [20, 32], [40, 64], [60, 110]], ctx.palette.primary, 'KNO₃', 'sc-k')}
          {ctx.params.showNacl && drawCurve([[0, 35], [20, 36], [60, 37], [100, 39]], ctx.palette.amber, 'NaCl', 'sc-n')}
          {ctx.params.showCuso4 && drawCurve([[0, 14], [20, 21], [60, 40], [100, 75]], ctx.palette.teal, 'CuSO₄', 'sc-c')}
        </g>
      );
    },
  },
];
