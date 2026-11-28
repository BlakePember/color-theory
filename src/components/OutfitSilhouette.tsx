import {
  GarmentSlot,
  OutfitState,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getGarmentShading,
  resolveGarmentTypes,
} from '../data/colors';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
} from '../data/garments';

interface OutfitSilhouetteProps {
  outfit: OutfitState;
  activeSlot?: GarmentSlot | null;
  lockedSlots?: Set<GarmentSlot>;
  missingSlot?: GarmentSlot | null;
  onSelectSlot?: (slot: GarmentSlot) => void;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
}

export function OutfitSilhouette({
  outfit,
  activeSlot = null,
  lockedSlots,
  missingSlot = null,
  onSelectSlot,
  size = 'lg',
  showLabels = false,
}: OutfitSilhouetteProps) {
  const types = resolveGarmentTypes(outfit);
  const hasOuter = types.outerType !== 'none';
  const hasMid = types.midType !== 'none';
  const hasBelt = Boolean(outfit.hasBelt);

  const jacketColor = getColor(outfit.jacket);
  const midColor = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
  const topColor = getColor(outfit.top);
  const beltColor = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
  const bottomsColor = getColor(outfit.bottoms);
  const shoesColor = getColor(outfit.shoes);

  const jacketShade = getGarmentShading(jacketColor.hex, jacketColor.value);
  const midShade = getGarmentShading(midColor.hex, midColor.value);
  const topShade = getGarmentShading(topColor.hex, topColor.value);
  const beltShade = getGarmentShading(beltColor.hex, beltColor.value);
  const bottomsShade = getGarmentShading(bottomsColor.hex, bottomsColor.value);
  const shoesShade = getGarmentShading(shoesColor.hex, shoesColor.value);

  const buckleColor = beltColor.undertone === 'warm' ? '#C4A362' : '#B5BAC0';
  const buckleStroke = beltColor.undertone === 'warm' ? '#8A6F3B' : '#73787F';

  const interactive = Boolean(onSelectSlot);
  const slotCursor = interactive ? 'cursor-pointer' : 'cursor-default';

  const widthClass =
    size === 'sm'
      ? 'w-[175px]'
      : size === 'md'
      ? 'w-[220px]'
      : 'w-[255px] sm:w-[285px]';

  const isMissing = (slot: GarmentSlot) => missingSlot === slot;
  const isActive = (slot: GarmentSlot) => activeSlot === slot;

  const missingFill = '#ECEAE4';
  const missingStroke = '#9D998E';

  const fillFor = (slot: GarmentSlot, hex: string) =>
    isMissing(slot) ? missingFill : hex;

  const strokeFor = (slot: GarmentSlot, defaultStroke: string) => {
    if (isMissing(slot)) return missingStroke;
    if (isActive(slot)) return '#1A1A19';
    return defaultStroke;
  };

  const strokeWidthFor = (slot: GarmentSlot) => {
    if (isMissing(slot)) return 1.6;
    if (isActive(slot)) return 2.1;
    return 1.25;
  };

  const dashFor = (slot: GarmentSlot) => (isMissing(slot) ? '5 4' : undefined);

  const hasMidArms = hasMid && !hasOuter;
  const isBaseStandalone = !hasOuter && !hasMid;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg
        viewBox="0 0 280 432"
        className={`${widthClass} h-auto overflow-visible`}
        role="img"
        aria-label={`Outfit preview: ${
          hasOuter ? `${jacketColor.name} ${getOuterMeta(types.outerType).label}, ` : ''
        }${hasMid ? `${midColor.name} ${getMidMeta(types.midType).label}, ` : ''}${
          topColor.name
        } ${getBaseMeta(types.baseType).label}, ${
          hasBelt ? `${beltColor.name} belt, ` : ''
        }${bottomsColor.name} ${getBottomsMeta(types.bottomsType).label}, and ${
          shoesColor.name
        } ${getShoesMeta(types.shoesType).label}`}
      >
        <defs>
          <filter id="garmentShadow" x="-12%" y="-10%" width="124%" height="122%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3.5"
              floodColor="#1A1A19"
              floodOpacity="0.06"
            />
          </filter>
          <linearGradient id="fabricSheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.07" />
          </linearGradient>
        </defs>

        {/* Ground shadow beneath shoes */}
        <ellipse cx="106" cy="412" rx="34" ry="5.5" fill="#1A1A19" opacity="0.07" />
        <ellipse cx="174" cy="412" rx="34" ry="5.5" fill="#1A1A19" opacity="0.07" />

        {/* Subtle minimalist hanger hook */}
        <path
          d="M126 16 C126 10, 134 7, 140 7 C146 7, 152 10, 152 15 C152 19, 146 21, 140 23"
          fill="none"
          stroke="#C2BEB4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* ============================================================
            1. BOTTOMS (Jeans | Chinos | Wool Trousers | Shorts)
           ============================================================ */}
        <g
          onClick={() => onSelectSlot?.('bottoms')}
          className={`${slotCursor} transition-opacity`}
          filter="url(#garmentShadow)"
        >
          {types.bottomsType === 'shorts' ? (
            <>
              <path
                d="M92 197
                   L188 197
                   L194 282
                   Q194 286 189 286
                   L149 286
                   Q145 286 144 281
                   L142 246
                   Q140 241 138 246
                   L136 281
                   Q135 286 131 286
                   L91 286
                   Q86 286 86 282 Z"
                fill={fillFor('bottoms', bottomsColor.hex)}
                stroke={strokeFor('bottoms', bottomsShade.stroke)}
                strokeWidth={strokeWidthFor('bottoms')}
                strokeDasharray={dashFor('bottoms')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('bottoms') && (
                <>
                  <path
                    d="M92 208 L188 208"
                    stroke={bottomsShade.detail}
                    strokeWidth="1.1"
                  />
                  <path
                    d="M140 198 L140 235 Q140 241 135 242"
                    fill="none"
                    stroke={bottomsShade.detail}
                    strokeWidth="1.1"
                  />
                  <path
                    d="M95 210 Q105 224 103 240 M185 210 Q175 224 177 240"
                    fill="none"
                    stroke={bottomsShade.detail}
                    strokeWidth="1.1"
                  />
                  <path
                    d="M87 279 L135 279 M145 279 L193 279"
                    stroke={bottomsShade.detail}
                    strokeWidth="1"
                  />
                </>
              )}
            </>
          ) : (
            <>
              <path
                d="M92 197
                   L188 197
                   L194 358
                   Q194 363 189 363
                   L155 363
                   Q151 363 150 358
                   L143 248
                   Q140 243 137 248
                   L130 358
                   Q129 363 125 363
                   L91 363
                   Q86 363 86 358 Z"
                fill={fillFor('bottoms', bottomsColor.hex)}
                stroke={strokeFor('bottoms', bottomsShade.stroke)}
                strokeWidth={strokeWidthFor('bottoms')}
                strokeDasharray={dashFor('bottoms')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('bottoms') && (
                <>
                  <path
                    d="M92 197 L188 197 L194 358 L150 358 L140 245 L130 358 L86 358 Z"
                    fill="url(#fabricSheen)"
                    pointerEvents="none"
                  />
                  {/* Waistband */}
                  <path
                    d="M92 208 L188 208"
                    stroke={bottomsShade.detail}
                    strokeWidth="1.1"
                  />
                  {/* Fly seam */}
                  <path
                    d="M140 198 L140 236 Q140 242 135 243"
                    fill="none"
                    stroke={bottomsShade.detail}
                    strokeWidth="1.1"
                  />

                  {/* Jeans: curved scoop pockets + coin pocket + topstitching */}
                  {types.bottomsType === 'jeans' && (
                    <>
                      <path
                        d="M93 224 Q109 224 113 209 M187 224 Q171 224 167 209"
                        fill="none"
                        stroke={bottomsShade.detail}
                        strokeWidth="1.25"
                      />
                      {/* Coin pocket */}
                      <path
                        d="M172 213 L182 213 L181 220 L173 220 Z"
                        fill="none"
                        stroke={bottomsShade.detail}
                        strokeWidth="0.9"
                      />
                      {/* Rivets & outseam topstitch */}
                      <circle cx="112" cy="212" r="1.2" fill={bottomsShade.detail} />
                      <circle cx="168" cy="212" r="1.2" fill={bottomsShade.detail} />
                      <path
                        d="M87 353 L129 353 M151 353 L193 353"
                        stroke={bottomsShade.detail}
                        strokeWidth="1.3"
                        strokeDasharray="3 2"
                      />
                    </>
                  )}

                  {/* Chinos: clean diagonal slash pockets, flat front */}
                  {types.bottomsType === 'chinos' && (
                    <>
                      <path
                        d="M96 209 Q104 224 102 242 M184 209 Q176 224 178 242"
                        fill="none"
                        stroke={bottomsShade.detail}
                        strokeWidth="1.1"
                      />
                      <path
                        d="M87 355 L129 355 M151 355 L193 355"
                        stroke={bottomsShade.detail}
                        strokeWidth="1"
                      />
                    </>
                  )}

                  {/* Wool Trousers: front pleats + sharp center press creases */}
                  {types.bottomsType === 'wool-trousers' && (
                    <>
                      <path
                        d="M95 210 L100 238 M185 210 L180 238"
                        stroke={bottomsShade.detail}
                        strokeWidth="1"
                      />
                      {/* Twin pleats */}
                      <path
                        d="M114 209 L114 226 M121 209 L120 222 M166 209 L166 226 M159 209 L160 222"
                        stroke={bottomsShade.detail}
                        strokeWidth="1.15"
                      />
                      {/* Crisp center tailored creases */}
                      <path
                        d="M114 228 L108 358 M166 228 L172 358"
                        stroke={bottomsShade.detail}
                        strokeWidth="1.1"
                        opacity="0.9"
                      />
                      <path
                        d="M87 356 L129 356 M151 356 L193 356"
                        stroke={bottomsShade.detail}
                        strokeWidth="1"
                      />
                    </>
                  )}
                </>
              )}
            </>
          )}

          {isMissing('bottoms') && (
            <g>
              <circle
                cx="140"
                cy="226"
                r="14"
                fill="#FFFFFF"
                stroke="#B5B1A6"
                strokeWidth="1.2"
              />
              <text
                x="140"
                y="231"
                textAnchor="middle"
                className="fill-[#5E5C56] font-mono text-[15px] font-semibold"
              >
                ?
              </text>
            </g>
          )}
        </g>

        {/* ============================================================
            2. BELT (Optional Threaded Waistband Strap & Metal Buckle)
           ============================================================ */}
        {hasBelt && !isMissing('bottoms') && (
          <g
            onClick={() => onSelectSlot?.('belt')}
            className={`${slotCursor} transition-opacity`}
          >
            <rect
              x="91"
              y="198"
              width="98"
              height="9.5"
              rx="2"
              fill={fillFor('belt', beltColor.hex)}
              stroke={strokeFor('belt', beltShade.stroke)}
              strokeWidth={strokeWidthFor('belt')}
              style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
            />
            <line
              x1="93"
              y1="200.5"
              x2="187"
              y2="200.5"
              stroke={beltShade.detail}
              strokeWidth="0.65"
              strokeDasharray="2 2"
            />
            <line
              x1="93"
              y1="205"
              x2="187"
              y2="205"
              stroke={beltShade.detail}
              strokeWidth="0.65"
              strokeDasharray="2 2"
            />
            <rect
              x="125"
              y="197.2"
              width="4.2"
              height="11.1"
              rx="1"
              fill={beltColor.hex}
              stroke={beltShade.stroke}
              strokeWidth="0.9"
              style={{ transition: 'fill 220ms ease' }}
            />
            {[102, 118, 158, 174].map((lx) => (
              <rect
                key={lx}
                x={lx}
                y="196.8"
                width="3.8"
                height="11.8"
                rx="0.8"
                fill={bottomsColor.hex}
                stroke={bottomsShade.stroke}
                strokeWidth="0.8"
                style={{ transition: 'fill 220ms ease' }}
              />
            ))}
            <rect
              x="133"
              y="197.2"
              width="14"
              height="11.1"
              rx="2"
              fill="none"
              stroke={buckleColor}
              strokeWidth="2.2"
            />
            <rect
              x="133"
              y="197.2"
              width="14"
              height="11.1"
              rx="2"
              fill="none"
              stroke={buckleStroke}
              strokeWidth="0.6"
            />
            <line
              x1="134"
              y1="202.75"
              x2="142.5"
              y2="202.75"
              stroke={buckleColor}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ============================================================
            3. BASE TOP (T-Shirt | Polo | Oxford Button-Down | Henley)
           ============================================================ */}
        <g
          onClick={() => onSelectSlot?.('top')}
          className={`${slotCursor} transition-opacity`}
          filter="url(#garmentShadow)"
        >
          {isBaseStandalone ? (
            <>
              {/* Short-sleeve body for T-Shirt & Polo; Long-sleeve body for Oxford & Henley */}
              {types.baseType === 'tshirt' || types.baseType === 'polo' ? (
                <path
                  d="M113 30
                     Q140 42 167 30
                     L203 42
                     Q214 47 220 62
                     L232 104
                     Q233 110 227 112
                     L205 117
                     Q199 117 197 111
                     L191 88
                     L191 179
                     Q191 186 184 187
                     L96 187
                     Q89 186 89 179
                     L89 88
                     L83 111
                     Q81 117 75 117
                     L53 112
                     Q47 110 48 104
                     L60 62
                     Q66 47 77 42 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={strokeFor('top', topShade.stroke)}
                  strokeWidth={strokeWidthFor('top')}
                  strokeDasharray={dashFor('top')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
              ) : (
                <path
                  d="M113 30
                     Q140 42 167 30
                     L204 42
                     Q215 47 220 62
                     L236 164
                     Q237 170 231 172
                     L212 174
                     Q206 174 204 167
                     L192 92
                     L191 179
                     Q191 186 184 187
                     L96 187
                     Q89 186 89 179
                     L88 92
                     L76 167
                     Q74 174 68 174
                     L49 172
                     Q43 170 44 164
                     L60 62
                     Q65 47 76 42 Z"
                  fill={fillFor('top', topColor.hex)}
                  stroke={strokeFor('top', topShade.stroke)}
                  strokeWidth={strokeWidthFor('top')}
                  strokeDasharray={dashFor('top')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
              )}

              {!isMissing('top') && (
                <>
                  {/* T-Shirt details */}
                  {types.baseType === 'tshirt' && (
                    <>
                      <path
                        d="M113 30 Q140 43 167 30"
                        fill="none"
                        stroke={topShade.detail}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M50 106 L80 112 M200 112 L230 106 M90 179 L190 179"
                        stroke={topShade.detail}
                        strokeWidth="1"
                      />
                    </>
                  )}

                  {/* Polo details: folded spread collar + 2-button placket + cuff bands */}
                  {types.baseType === 'polo' && (
                    <>
                      <path
                        d="M112 28 L124 49 L140 40 L156 49 L168 28 Q140 34 112 28 Z"
                        fill={topColor.hex}
                        stroke={topShade.stroke}
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      {/* Placket */}
                      <rect
                        x="136.5"
                        y="40"
                        width="7"
                        height="36"
                        rx="1.5"
                        fill={topShade.highlight}
                        fillOpacity="0.28"
                        stroke={topShade.detail}
                        strokeWidth="1"
                      />
                      <circle cx="140" cy="52" r="1.5" fill={topShade.detail} />
                      <circle cx="140" cy="65" r="1.5" fill={topShade.detail} />
                      <path
                        d="M50 105 L81 111 M199 111 L230 105 M90 179 L190 179"
                        stroke={topShade.detail}
                        strokeWidth="1.3"
                      />
                    </>
                  )}

                  {/* Oxford Button-Down: pointed collar + full placket + chest pocket + cuffs */}
                  {types.baseType === 'oxford' && (
                    <>
                      <path
                        d="M112 26 L124 51 L140 40 L156 51 L168 26 Q140 32 112 26 Z"
                        fill={topColor.hex}
                        stroke={topShade.stroke}
                        strokeWidth="1.25"
                        strokeLinejoin="round"
                      />
                      {/* Button-down collar tips */}
                      <circle cx="124" cy="46.5" r="1.1" fill={topShade.detail} />
                      <circle cx="156" cy="46.5" r="1.1" fill={topShade.detail} />
                      {/* Center button placket */}
                      <line
                        x1="136.5"
                        y1="40"
                        x2="136.5"
                        y2="186"
                        stroke={topShade.detail}
                        strokeWidth="0.9"
                      />
                      <line
                        x1="143.5"
                        y1="40"
                        x2="143.5"
                        y2="186"
                        stroke={topShade.detail}
                        strokeWidth="0.9"
                      />
                      {[56, 82, 108, 134, 160].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.5" fill={topShade.detail} />
                      ))}
                      {/* Left chest pocket */}
                      <path
                        d="M156 78 L178 78 L178 99 L167 104 L156 99 Z"
                        fill="none"
                        stroke={topShade.detail}
                        strokeWidth="1"
                      />
                      {/* Button cuffs */}
                      <path
                        d="M46 158 L74 162 M206 162 L234 158"
                        stroke={topShade.detail}
                        strokeWidth="1.2"
                      />
                    </>
                  )}

                  {/* Henley: collarless bound neck + 3-button placket */}
                  {types.baseType === 'henley' && (
                    <>
                      <path
                        d="M113 30 Q140 43 167 30"
                        fill="none"
                        stroke={topShade.detail}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <rect
                        x="136.2"
                        y="38"
                        width="7.6"
                        height="44"
                        rx="2"
                        fill={topShade.highlight}
                        fillOpacity="0.24"
                        stroke={topShade.detail}
                        strokeWidth="1"
                      />
                      {[48, 60, 72].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.5" fill={topShade.detail} />
                      ))}
                      <path
                        d="M47 161 L73 164 M207 164 L233 161 M90 179 L190 179"
                        stroke={topShade.detail}
                        strokeWidth="1.1"
                      />
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              {/* Inner Base Top layered cleanly under Mid Layer and/or Outer Layer */}
              <path
                d="M112 29 Q140 42 168 29 L178 36 L178 186 L102 186 L102 36 Z"
                fill={fillFor('top', topColor.hex)}
                stroke={strokeFor('top', topShade.stroke)}
                strokeWidth={strokeWidthFor('top')}
                strokeDasharray={dashFor('top')}
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('top') && (
                <>
                  {types.baseType === 'tshirt' && (
                    <path
                      d="M113 31 Q140 44 167 31"
                      fill="none"
                      stroke={topShade.detail}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  )}
                  {types.baseType === 'henley' && (
                    <>
                      <path
                        d="M113 31 Q140 44 167 31"
                        fill="none"
                        stroke={topShade.detail}
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <rect
                        x="136.5"
                        y="39"
                        width="7"
                        height="42"
                        rx="1.5"
                        fill={topShade.highlight}
                        fillOpacity="0.22"
                        stroke={topShade.detail}
                        strokeWidth="0.95"
                      />
                      {[49, 61, 73].map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.4" fill={topShade.detail} />
                      ))}
                    </>
                  )}
                  {(types.baseType === 'oxford' || types.baseType === 'polo') && (
                    <>
                      {/* Center placket visible through open jackets/cardigans */}
                      <line
                        x1="137"
                        y1="40"
                        x2="137"
                        y2={types.baseType === 'oxford' ? 185 : 74}
                        stroke={topShade.detail}
                        strokeWidth="0.9"
                      />
                      <line
                        x1="143"
                        y1="40"
                        x2="143"
                        y2={types.baseType === 'oxford' ? 185 : 74}
                        stroke={topShade.detail}
                        strokeWidth="0.9"
                      />
                      {(types.baseType === 'oxford'
                        ? [56, 82, 108, 134, 160]
                        : [52, 65]
                      ).map((by) => (
                        <circle key={by} cx="140" cy={by} r="1.4" fill={topShade.detail} />
                      ))}
                    </>
                  )}
                </>
              )}
            </>
          )}

          {isMissing('top') && (
            <g>
              <circle
                cx="140"
                cy="112"
                r="14"
                fill="#FFFFFF"
                stroke="#B5B1A6"
                strokeWidth="1.2"
              />
              <text
                x="140"
                y="117"
                textAnchor="middle"
                className="fill-[#5E5C56] font-mono text-[15px] font-semibold"
              >
                ?
              </text>
            </g>
          )}
        </g>

        {/* ============================================================
            4. MID LAYER (Crewneck Sweater | Cardigan | Quarter-Zip)
           ============================================================ */}
        {hasMid && (
          <g
            onClick={() => onSelectSlot?.('midLayer')}
            className={`${slotCursor} transition-opacity`}
            filter="url(#garmentShadow)"
          >
            {/* CREWNECK SWEATER */}
            {types.midType === 'crewneck' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M111 33
                       Q140 50 169 33
                       L204 43
                       Q215 48 220 63
                       L236 164
                       Q237 170 231 172
                       L212 174
                       Q206 174 204 167
                       L192 92
                       L191 180
                       Q191 187 184 188
                       L96 188
                       Q89 187 89 180
                       L88 92
                       L76 167
                       Q74 174 68 174
                       L49 172
                       Q43 170 44 164
                       L60 63
                       Q65 48 76 43 Z"
                    fill={midColor.hex}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                    style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                  />
                ) : (
                  <path
                    d="M111 34
                       Q140 51 169 34
                       L179 40
                       L179 188
                       L101 188
                       L101 40 Z"
                    fill={midColor.hex}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                    style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                  />
                )}
                {/* Ribbed crew collar & waist hem */}
                <path
                  d="M112 35 Q140 52 168 35"
                  fill="none"
                  stroke={midShade.detail}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d={hasMidArms ? 'M90 177 L190 177' : 'M102 178 L178 178'}
                  stroke={midShade.detail}
                  strokeWidth="1.2"
                />
                {hasMidArms && (
                  <path
                    d="M47 161 L73 164 M207 164 L233 161"
                    stroke={midShade.detail}
                    strokeWidth="1.3"
                  />
                )}
              </>
            )}

            {/* CARDIGAN (Deep V-neck open front revealing Base Top & collar) */}
            {types.midType === 'cardigan' && (
              <>
                {hasMidArms ? (
                  <>
                    {/* Left Cardigan Half */}
                    <path
                      d="M115 31
                         L76 43
                         Q65 48 60 63
                         L44 164
                         Q43 170 49 172
                         L68 174
                         Q74 174 76 167
                         L88 92
                         L89 180
                         Q89 188 96 188
                         L136 188
                         L136 96
                         L115 31 Z"
                      fill={midColor.hex}
                      stroke={strokeFor('midLayer', midShade.stroke)}
                      strokeWidth={strokeWidthFor('midLayer')}
                      strokeLinejoin="round"
                      style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                    />
                    {/* Right Cardigan Half */}
                    <path
                      d="M165 31
                         L204 43
                         Q215 48 220 63
                         L236 164
                         Q237 170 231 172
                         L212 174
                         Q206 174 204 167
                         L192 92
                         L191 180
                         Q191 188 184 188
                         L144 188
                         L144 96
                         L165 31 Z"
                      fill={midColor.hex}
                      stroke={strokeFor('midLayer', midShade.stroke)}
                      strokeWidth={strokeWidthFor('midLayer')}
                      strokeLinejoin="round"
                      style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M116 32 L101 40 L101 188 L136 188 L136 96 Z"
                      fill={midColor.hex}
                      stroke={strokeFor('midLayer', midShade.stroke)}
                      strokeWidth={strokeWidthFor('midLayer')}
                      strokeLinejoin="round"
                      style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                    />
                    <path
                      d="M164 32 L179 40 L179 188 L144 188 L144 96 Z"
                      fill={midColor.hex}
                      stroke={strokeFor('midLayer', midShade.stroke)}
                      strokeWidth={strokeWidthFor('midLayer')}
                      strokeLinejoin="round"
                      style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                    />
                  </>
                )}
                {/* Ribbed V-placket + buttons */}
                <path
                  d="M115 32 L136 96 L136 187 M165 32 L144 96 L144 187"
                  fill="none"
                  stroke={midShade.detail}
                  strokeWidth="1.6"
                />
                {[108, 130, 152, 174].map((by) => (
                  <circle key={by} cx="132" cy={by} r="1.8" fill={midShade.detail} />
                ))}
                {hasMidArms && (
                  <>
                    <rect
                      x="97"
                      y="148"
                      width="20"
                      height="22"
                      rx="2"
                      fill="none"
                      stroke={midShade.detail}
                      strokeWidth="1"
                    />
                    <rect
                      x="163"
                      y="148"
                      width="20"
                      height="22"
                      rx="2"
                      fill="none"
                      stroke={midShade.detail}
                      strokeWidth="1"
                    />
                  </>
                )}
              </>
            )}

            {/* QUARTER-ZIP (Standing funnel neck opening into central metal zipper V) */}
            {types.midType === 'quarter-zip' && (
              <>
                {hasMidArms ? (
                  <path
                    d="M114 25
                       L122 25
                       L128 45
                       L140 72
                       L152 45
                       L158 25
                       L166 25
                       L171 35
                       L204 44
                       Q215 49 220 63
                       L236 164
                       Q237 170 231 172
                       L212 174
                       Q206 174 204 167
                       L192 92
                       L191 180
                       Q191 187 184 188
                       L96 188
                       Q89 187 89 180
                       L88 92
                       L76 167
                       Q74 174 68 174
                       L49 172
                       Q43 170 44 164
                       L60 63
                       Q65 49 76 44
                       L109 35 Z"
                    fill={midColor.hex}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                    style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                  />
                ) : (
                  <path
                    d="M115 26
                       L123 26
                       L129 46
                       L140 72
                       L151 46
                       L157 26
                       L165 26
                       L179 40
                       L179 188
                       L101 188
                       L101 40 Z"
                    fill={midColor.hex}
                    stroke={strokeFor('midLayer', midShade.stroke)}
                    strokeWidth={strokeWidthFor('midLayer')}
                    strokeLinejoin="round"
                    style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                  />
                )}
                {/* Funnel collar fold & metallic zip track */}
                <path
                  d="M115 26 L128 46 L140 72 L152 46 L165 26"
                  fill="none"
                  stroke={midShade.detail}
                  strokeWidth="1.5"
                />
                {/* Zipper track + metallic pull tab */}
                <line
                  x1="140"
                  y1="72"
                  x2="140"
                  y2="92"
                  stroke="#B5BAC0"
                  strokeWidth="1.8"
                  strokeDasharray="2 1.5"
                />
                <rect
                  x="138.2"
                  y="70"
                  width="3.6"
                  height="7.5"
                  rx="1"
                  fill="#B5BAC0"
                  stroke="#66686D"
                  strokeWidth="0.6"
                />
                <path
                  d={hasMidArms ? 'M90 178 L190 178' : 'M102 178 L178 178'}
                  stroke={midShade.detail}
                  strokeWidth="1.2"
                />
              </>
            )}
          </g>
        )}

        {/* Base Top Collar Overlay (keeps crisp Oxford / Polo collar points visible peeking above Crewneck or inside Cardigan/Jacket!) */}
        {!isBaseStandalone &&
          !isMissing('top') &&
          (types.baseType === 'oxford' || types.baseType === 'polo') && (
            <g
              onClick={() => onSelectSlot?.('top')}
              className={slotCursor}
            >
              <path
                d="M114 25 L125 46 L140 37 L155 46 L166 25 Q140 30 114 25 Z"
                fill={topColor.hex}
                stroke={topShade.stroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease' }}
              />
              {types.baseType === 'oxford' && (
                <>
                  <circle cx="125" cy="42.5" r="1" fill={topShade.detail} />
                  <circle cx="155" cy="42.5" r="1" fill={topShade.detail} />
                </>
              )}
            </g>
          )}

        {/* ============================================================
            5. OUTER LAYER (Blazer | Bomber | Denim Jacket | Overshirt | Overcoat)
           ============================================================ */}
        {hasOuter && (
          <g
            onClick={() => onSelectSlot?.('jacket')}
            className={`${slotCursor} transition-opacity`}
            filter="url(#garmentShadow)"
          >
            {/* OVERSHIRT (Classic Chore / Shirt-Jacket) */}
            {types.outerType === 'overshirt' && (
              <>
                <path
                  d="M114 27 L73 39 Q60 44 55 60 L36 170 Q35 176 41 178 L62 180 Q68 180 70 173 L84 98 L83 185 Q83 192 90 192 L119 192 Q123 192 123 187 L121 56 L114 27 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M166 27 L207 39 Q220 44 225 60 L244 170 Q245 176 239 178 L218 180 Q212 180 210 173 L196 98 L197 185 Q197 192 190 192 L161 192 Q157 192 157 187 L159 56 L166 27 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M114 27 L102 47 L119 64 M166 27 L178 47 L161 64"
                  fill={jacketShade.highlight}
                  fillOpacity="0.32"
                  stroke={jacketShade.detail}
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
                <rect x="91" y="142" width="23" height="25" rx="2.5" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <rect x="166" y="142" width="23" height="25" rx="2.5" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <rect x="168" y="86" width="19" height="20" rx="2" fill="none" stroke={jacketShade.detail} strokeWidth="1" />
                <path d="M39 167 L68 170 M212 170 L241 167" stroke={jacketShade.detail} strokeWidth="1.1" />
                <circle cx="116" cy="94" r="1.7" fill={jacketShade.detail} />
                <circle cx="116" cy="123" r="1.7" fill={jacketShade.detail} />
                <circle cx="116" cy="152" r="1.7" fill={jacketShade.detail} />
              </>
            )}

            {/* BLAZER (Tailored Notched Lapels, Structured Shoulders, Cutaway Hem) */}
            {types.outerType === 'blazer' && (
              <>
                <path
                  d="M115 26
                     L71 37
                     Q58 41 54 57
                     L37 169
                     Q36 175 42 177
                     L62 179
                     Q68 179 70 172
                     L85 97
                     L85 184
                     Q86 193 97 193
                     L118 193
                     Q126 192 128 182
                     L125 118
                     L115 26 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M165 26
                     L209 37
                     Q222 41 226 57
                     L243 169
                     Q244 175 238 177
                     L218 179
                     Q212 179 210 172
                     L195 97
                     L195 184
                     Q194 193 183 193
                     L162 193
                     Q154 192 152 182
                     L155 118
                     L165 26 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                {/* Crisp Notched Lapels */}
                <path
                  d="M115 26 L101 52 L110 56 L101 66 L125 118"
                  fill={jacketShade.highlight}
                  fillOpacity="0.34"
                  stroke={jacketShade.detail}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path
                  d="M165 26 L179 52 L170 56 L179 66 L155 118"
                  fill={jacketShade.highlight}
                  fillOpacity="0.34"
                  stroke={jacketShade.detail}
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                {/* Chest Welt Pocket & Flap Hip Pockets */}
                <path d="M166 86 L186 83" stroke={jacketShade.detail} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M91 148 L115 148 L114 155 L92 155 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                <path d="M165 148 L189 148 L188 155 L166 155 Z" fill="none" stroke={jacketShade.detail} strokeWidth="1.1" />
                {/* 2-Button Single-Breasted Buttons */}
                <circle cx="119" cy="126" r="2.2" fill={jacketShade.detail} />
                <circle cx="119" cy="152" r="2.2" fill={jacketShade.detail} />
              </>
            )}

            {/* BOMBER JACKET (Cropped Ribbed Baseball Collar, Zip Track, Ribbed Cuffs & Hem) */}
            {types.outerType === 'bomber' && (
              <>
                <path
                  d="M114 31
                     L74 41
                     Q59 46 54 62
                     L37 166
                     Q36 173 43 175
                     L64 176
                     Q70 176 72 169
                     L84 99
                     L83 180
                     Q83 187 90 187
                     L122 187
                     L122 50
                     L114 31 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M166 31
                     L206 41
                     Q221 46 226 62
                     L243 166
                     Q244 173 237 175
                     L216 176
                     Q210 176 208 169
                     L196 99
                     L197 180
                     Q197 187 190 187
                     L158 187
                     L158 50
                     L166 31 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                {/* Ribbed Baseball Collar */}
                <path
                  d="M114 31 Q117 44 122 50 M166 31 Q163 44 158 50"
                  fill="none"
                  stroke={jacketShade.detail}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Metallic Open Zip Edges */}
                <line x1="121" y1="52" x2="121" y2="185" stroke="#B5BAC0" strokeWidth="1.5" strokeDasharray="2.2 1.8" />
                <line x1="159" y1="52" x2="159" y2="185" stroke="#B5BAC0" strokeWidth="1.5" strokeDasharray="2.2 1.8" />
                {/* Ribbed Waist Hem & Sleeve Cuffs */}
                <path d="M84 174 L121 174 M159 174 L196 174" stroke={jacketShade.detail} strokeWidth="1.3" />
                {[90, 98, 106, 114, 166, 174, 182, 190].map((rx) => (
                  <line key={rx} x1={rx} y1="175" x2={rx} y2="186" stroke={jacketShade.detail} strokeWidth="0.7" />
                ))}
                <path d="M39 163 L69 166 M211 166 L241 163" stroke={jacketShade.detail} strokeWidth="1.4" />
                {/* Diagonal Welt Pockets */}
                <path d="M93 138 L108 156 M187 138 L172 156" stroke={jacketShade.detail} strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}

            {/* DENIM JACKET (Cropped Type III Trucker: V-Seams, Chest Flap Pockets, Tack Buttons) */}
            {types.outerType === 'denim-jacket' && (
              <>
                <path
                  d="M114 27 L73 39 Q60 44 55 60 L37 168 Q36 174 42 176 L62 178 Q68 178 70 171 L84 98 L84 182 Q84 187 90 187 L122 187 L122 52 L114 27 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M166 27 L207 39 Q220 44 225 60 L243 168 Q244 174 238 176 L218 178 Q212 178 210 171 L196 98 L196 182 Q196 187 190 187 L158 187 L158 52 L166 27 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                {/* Pointed Collar */}
                <path
                  d="M114 27 L100 47 L120 60 M166 27 L180 47 L160 60"
                  fill={jacketShade.highlight}
                  fillOpacity="0.3"
                  stroke={jacketShade.detail}
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                {/* Signature Type III Chest Flap Pockets & Converging V-Seams */}
                <path d="M90 79 L112 79 L111 102 L91 102 Z M90 80 L101 89 L112 80" fill="none" stroke={jacketShade.detail} strokeWidth="1.15" />
                <path d="M168 79 L190 79 L189 102 L169 102 Z M168 80 L179 89 L190 80" fill="none" stroke={jacketShade.detail} strokeWidth="1.15" />
                <path d="M93 102 L98 177 M111 102 L109 177 M169 102 L171 177 M187 102 L182 177" stroke={jacketShade.detail} strokeWidth="1" strokeDasharray="3 1.5" />
                {/* Waistband Hem & Metal Tack Buttons */}
                <path d="M84 177 L122 177 M158 177 L196 177" stroke={jacketShade.detail} strokeWidth="1.2" />
                {[78, 108, 138, 168].map((by) => (
                  <circle key={by} cx="116" cy={by} r="1.9" fill="#C4A362" stroke={jacketShade.stroke} strokeWidth="0.6" />
                ))}
              </>
            )}

            {/* OVERCOAT (Long Tailored Wool Coat Extending Past Hip to Mid-Thigh) */}
            {types.outerType === 'overcoat' && (
              <>
                <path
                  d="M115 25
                     L70 37
                     Q56 42 51 59
                     L34 174
                     Q33 180 39 182
                     L60 184
                     Q66 184 68 177
                     L82 100
                     L78 265
                     Q78 271 85 271
                     L118 271
                     Q122 271 122 266
                     L122 114
                     L115 25 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                <path
                  d="M165 25
                     L210 37
                     Q224 42 229 59
                     L246 174
                     Q247 180 241 182
                     L220 184
                     Q214 184 212 177
                     L198 100
                     L202 265
                     Q202 271 195 271
                     L162 271
                     Q158 271 158 266
                     L158 114
                     L165 25 Z"
                  fill={jacketColor.hex}
                  stroke={strokeFor('jacket', jacketShade.stroke)}
                  strokeWidth={strokeWidthFor('jacket')}
                  strokeLinejoin="round"
                  style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                />
                {/* Wide Overcoat Notched Lapels */}
                <path
                  d="M115 25 L96 54 L106 59 L95 72 L122 122"
                  fill={jacketShade.highlight}
                  fillOpacity="0.34"
                  stroke={jacketShade.detail}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path
                  d="M165 25 L184 54 L174 59 L185 72 L158 122"
                  fill={jacketShade.highlight}
                  fillOpacity="0.34"
                  stroke={jacketShade.detail}
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                {/* Deep Slanted Overcoat Pockets & Coat Buttons */}
                <path d="M87 166 L108 186 M193 166 L172 186" stroke={jacketShade.detail} strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="115" cy="134" r="2.3" fill={jacketShade.detail} />
                <circle cx="115" cy="166" r="2.3" fill={jacketShade.detail} />
                <circle cx="115" cy="198" r="2.3" fill={jacketShade.detail} />
              </>
            )}
          </g>
        )}

        {/* ============================================================
            6. SHOES (Sneakers | Loafers | Chelsea Boots | Dress Shoes)
           ============================================================ */}
        <g
          onClick={() => onSelectSlot?.('shoes')}
          className={`${slotCursor} transition-opacity`}
          filter="url(#garmentShadow)"
        >
          {/* MINIMALIST SNEAKERS */}
          {types.shoesType === 'sneakers' && (
            <>
              <path
                d="M95 375 L126 375 L130 392 Q131 404 118 405 L84 405 Q74 405 74 398 Q74 391 84 388 L93 383 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              <path
                d="M154 375 L185 375 L187 383 L196 388 Q206 391 206 398 Q206 405 196 405 L162 405 Q149 404 150 392 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('shoes') && (
                <>
                  {/* Clean flat cupsole */}
                  <path
                    d="M75 399 L129 399 M151 399 L205 399"
                    stroke={shoesColor.value < 35 ? '#E9E6DE' : shoesShade.detail}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* Minimalist lace bars */}
                  <path
                    d="M93 384 L103 387 M89 388 L99 391 M187 384 L177 387 M191 388 L181 391"
                    stroke={shoesShade.detail}
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </>
              )}
            </>
          )}

          {/* LOAFERS (Sleek Low Slip-On + Penny Keeper Strap + Low Heel) */}
          {types.shoesType === 'loafers' && (
            <>
              <path
                d="M99 381 Q113 387 127 380 L130 395 Q130 404 119 404 L111 404 L110 402 L82 402 Q72 402 72 396 Q73 389 85 387 L96 384 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              <path
                d="M181 381 Q167 387 153 380 L150 395 Q150 404 161 404 L169 404 L170 402 L198 402 Q208 402 208 396 Q207 389 195 387 L184 384 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('shoes') && (
                <>
                  {/* Penny keeper saddle strap */}
                  <path
                    d="M91 387 L102 396 M86 389 L97 397 M189 387 L178 396 M194 389 L183 397"
                    stroke={shoesShade.detail}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M74 399 L110 399 L112 403 L128 403 M206 399 L170 399 L168 403 L152 403"
                    fill="none"
                    stroke={shoesShade.detail}
                    strokeWidth="1.4"
                  />
                </>
              )}
            </>
          )}

          {/* CHELSEA BOOTS (Taller Ankle Shaft + Elastic Side Gore Panel + Pull Tab) */}
          {types.shoesType === 'chelsea-boots' && (
            <>
              <path
                d="M97 359 L126 359 L129 394 Q130 405 118 405 L110 405 L109 402 L82 402 Q72 402 72 395 Q73 387 86 384 L95 378 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              <path
                d="M154 359 L183 359 L185 378 L194 384 Q207 387 208 395 Q208 402 198 402 L171 402 L170 405 L162 405 Q150 405 151 394 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('shoes') && (
                <>
                  {/* Signature U-shaped Elastic Side Gore */}
                  <path
                    d="M107 360 L107 380 Q113 386 119 380 L119 360"
                    fill={shoesShade.shadow}
                    fillOpacity="0.45"
                    stroke={shoesShade.detail}
                    strokeWidth="1.2"
                  />
                  <path
                    d="M161 360 L161 380 Q167 386 173 380 L173 360"
                    fill={shoesShade.shadow}
                    fillOpacity="0.45"
                    stroke={shoesShade.detail}
                    strokeWidth="1.2"
                  />
                  {/* Back pull tabs */}
                  <path d="M126 356 L128 361 M154 356 L152 361" stroke={shoesShade.stroke} strokeWidth="1.8" strokeLinecap="round" />
                  {/* Boot sole & heel line */}
                  <path
                    d="M73 399 L110 399 L111 404 L128 404 M207 399 L170 399 L169 404 L152 404"
                    fill="none"
                    stroke={shoesShade.detail}
                    strokeWidth="1.7"
                  />
                </>
              )}
            </>
          )}

          {/* DRESS SHOES (Sleek Almond-Toe Cap-Toe Oxford/Derby + Stacked Heel) */}
          {types.shoesType === 'dress-shoes' && (
            <>
              <path
                d="M97 375 L127 375 L130 395 Q130 405 119 405 L110 405 L109 401 L76 401 Q68 401 69 395 Q70 389 83 387 L94 382 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              <path
                d="M153 375 L183 375 L186 382 L197 387 Q210 389 211 395 Q212 401 204 401 L171 401 L170 405 L161 405 Q150 405 150 395 Z"
                fill={fillFor('shoes', shoesColor.hex)}
                stroke={strokeFor('shoes', shoesShade.stroke)}
                strokeWidth={strokeWidthFor('shoes')}
                strokeDasharray={dashFor('shoes')}
                strokeLinejoin="round"
                style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
              />
              {!isMissing('shoes') && (
                <>
                  {/* Stitched Toe-Cap Seam */}
                  <path
                    d="M82 388 L85 399 M198 388 L195 399"
                    stroke={shoesShade.detail}
                    strokeWidth="1.2"
                  />
                  {/* Fine Oxford Laces */}
                  <path
                    d="M95 381 L103 384 M92 384 L100 387 M89 387 L97 390 M185 381 L177 384 M188 384 L180 387 M191 387 L183 390"
                    stroke={shoesShade.detail}
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                  {/* Stacked heel outline */}
                  <path
                    d="M70 398 L109 398 L111 403 L128 403 M210 398 L171 398 L169 403 L152 403"
                    fill="none"
                    stroke={shoesShade.detail}
                    strokeWidth="1.4"
                  />
                </>
              )}
            </>
          )}

          {isMissing('shoes') && (
            <g>
              <circle
                cx="140"
                cy="391"
                r="12"
                fill="#FFFFFF"
                stroke="#B5B1A6"
                strokeWidth="1.2"
              />
              <text
                x="140"
                y="395.5"
                textAnchor="middle"
                className="fill-[#5E5C56] font-mono text-[13px] font-semibold"
              >
                ?
              </text>
            </g>
          )}
        </g>

        {/* Clean Non-Overlapping Editorial Slot Callouts */}
        {showLabels && (
          <g className="pointer-events-none">
            {hasOuter && (
              <SlotTag
                x={254}
                y={82}
                label={getOuterMeta(types.outerType).shortLabel}
                colorName={jacketColor.shortName}
                active={isActive('jacket')}
                locked={lockedSlots?.has('jacket')}
                align="left"
              />
            )}
            <SlotTag
              x={26}
              y={74}
              label={getBaseMeta(types.baseType).shortLabel}
              colorName={isMissing('top') ? '?' : topColor.shortName}
              active={isActive('top')}
              locked={lockedSlots?.has('top')}
              align="right"
            />
            {hasMid && (
              <SlotTag
                x={26}
                y={136}
                label={getMidMeta(types.midType).shortLabel}
                colorName={midColor.shortName}
                active={isActive('midLayer')}
                locked={lockedSlots?.has('midLayer')}
                align="right"
              />
            )}
            {hasBelt && (
              <SlotTag
                x={26}
                y={205}
                label="Belt"
                colorName={beltColor.shortName}
                active={isActive('belt')}
                locked={lockedSlots?.has('belt')}
                align="right"
              />
            )}
            <SlotTag
              x={254}
              y={types.bottomsType === 'shorts' ? 256 : 282}
              label={getBottomsMeta(types.bottomsType).shortLabel}
              colorName={isMissing('bottoms') ? '?' : bottomsColor.shortName}
              active={isActive('bottoms')}
              locked={lockedSlots?.has('bottoms')}
              align="left"
            />
            <SlotTag
              x={254}
              y={390}
              label={getShoesMeta(types.shoesType).shortLabel}
              colorName={isMissing('shoes') ? '?' : shoesColor.shortName}
              active={isActive('shoes')}
              locked={lockedSlots?.has('shoes')}
              align="left"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

function SlotTag({
  x,
  y,
  label,
  colorName,
  active,
  locked,
  align,
}: {
  x: number;
  y: number;
  label: string;
  colorName: string;
  active: boolean;
  locked?: boolean;
  align: 'left' | 'right';
}) {
  const anchor = align === 'left' ? 'start' : 'end';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <text
        x="0"
        y="-4"
        textAnchor={anchor}
        className={`font-mono text-[8.5px] uppercase tracking-[0.11em] ${
          active ? 'fill-[#1A1A19] font-semibold' : 'fill-[#8A8780]'
        }`}
      >
        {label}
        {locked ? ' • LOCKED' : ''}
      </text>
      <text
        x="0"
        y="9"
        textAnchor={anchor}
        className={`text-[10.5px] ${
          active ? 'fill-[#1A1A19] font-semibold' : 'fill-[#4B4945] font-medium'
        }`}
      >
        {colorName}
      </text>
    </g>
  );
}
