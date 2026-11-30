interface JojoCharacterProps {
  reacting?: boolean
  waving?: boolean
  onTap?: () => void
}

/**
 * Avatar kepala Jojo kompak untuk identitas di header Beranda.
 */
export function JojoMiniAvatar({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Avatar Jojo"
    >
      {/* Latar stud avatar */}
      <circle cx="32" cy="32" r="30" fill="#F7F9FC" stroke="#D7DDE5" strokeWidth="2" />
      {/* Leher minifigure */}
      <rect x="26" y="45" width="12" height="7" rx="2" fill="#E5AE12" />
      {/* Kepala silinder membulat */}
      <rect x="18" y="21" width="28" height="26" rx="9" fill="#FFC72C" stroke="#D99B00" strokeWidth="1.2" />
      {/* Highlight pipi */}
      <ellipse cx="23" cy="37" rx="2.5" ry="1.4" fill="#FF9E64" opacity="0.45" />
      <ellipse cx="41" cy="37" rx="2.5" ry="1.4" fill="#FF9E64" opacity="0.45" />
      {/* Kacamata hitam bingkai tebal */}
      <rect x="19" y="29" width="11.5" height="8" rx="2.5" fill="#16191D" />
      <rect x="33.5" y="29" width="11.5" height="8" rx="2.5" fill="#16191D" />
      <rect x="30" y="31.5" width="4" height="2.4" fill="#16191D" />
      <line x1="21.5" y1="31.5" x2="25.5" y2="31.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
      <line x1="36" y1="31.5" x2="40" y2="31.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
      {/* Senyum tipis ramah */}
      <path d="M27.5 41.2 Q32 44.2 36.5 41.2" fill="none" stroke="#16191D" strokeWidth="1.8" strokeLinecap="round" />
      {/* Beanie rajut berlipat */}
      <path d="M16 24 C16 11, 48 11, 48 24 Z" fill="#C8102E" stroke="#9B0B22" strokeWidth="1.2" />
      <rect x="15" y="20" width="34" height="7.5" rx="3.5" fill="#B00D27" stroke="#8C091E" strokeWidth="1.2" />
      <rect x="23" y="21.3" width="18" height="4.8" rx="2" fill="#FFFFFF" opacity="0.92" />
      <text
        x="32"
        y="24.9"
        textAnchor="middle"
        fontSize="3.6"
        fontWeight="800"
        fill="#16191D"
        letterSpacing="0.2"
      >
        Neo Gulp
      </text>
    </svg>
  )
}

/**
 * Karakter minifigure LEGO "Jojo" proporsional dengan animasi idle halus & respons klik.
 */
export function JojoCharacter({ reacting = false, waving = false, onTap }: JojoCharacterProps) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Ajak bicara Jojo"
      className="group relative flex items-center justify-center rounded-[16px] p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brick-blue)] cursor-pointer select-none"
    >
      <svg
        viewBox="0 0 180 226"
        className={`h-[176px] w-[142px] drop-shadow-[0_10px_14px_rgba(16,24,40,0.14)] ${
          reacting ? 'jojo-react-bounce' : 'jojo-breathe'
        }`}
        role="img"
        aria-label="Minifigure LEGO Jojo"
      >
        <defs>
          <linearGradient id="jojoPlasticHighlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="jojoYellow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD34E" />
            <stop offset="100%" stopColor="#F5B400" />
          </linearGradient>
          <linearGradient id="jojoTorsoGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262C36" />
            <stop offset="100%" stopColor="#16191D" />
          </linearGradient>
          <linearGradient id="jojoPantsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#126EC0" />
            <stop offset="100%" stopColor="#0B5FA5" />
          </linearGradient>
          <linearGradient id="jojoBeanieGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DF1C3B" />
            <stop offset="100%" stopColor="#B80D29" />
          </linearGradient>
        </defs>

        {/* Bayangan di atas baseplate */}
        <ellipse cx="90" cy="216" rx="44" ry="7" fill="#16191D" opacity="0.14" />

        {/* ============================================================
            KAKI BALOK TERPISAH + MOTIF TENGKORAK MELELEH + UJUNG SEPATU
           ============================================================ */}
        <g id="jojo-legs">
          {/* Blok pinggang */}
          <rect
            x="55"
            y="141"
            width="70"
            height="13"
            rx="3"
            fill="#094E88"
            stroke="#073D6B"
            strokeWidth="1.4"
          />

          {/* Kaki Kiri */}
          <g>
            <rect
              x="56"
              y="153"
              width="31"
              height="48"
              rx="3"
              fill="url(#jojoPantsGrad)"
              stroke="#073D6B"
              strokeWidth="1.4"
            />
            {/* Motif tengkorak meleleh - bagian kiri */}
            <path
              d="M64 164 C64 159, 79 159, 79 164 L79 170 C79 174, 77 175, 77 179 C77 181, 75 181, 75 178 C75 175, 72 175, 72 181 C72 183, 70 183, 70 179 C70 174, 67 174, 67 178 C67 180, 65 180, 65 176 L65 170 Z"
              fill="#F7F9FC"
              opacity="0.94"
            />
            <circle cx="68.5" cy="165.5" r="2" fill="#0B5FA5" />
            <circle cx="74.8" cy="165.5" r="2" fill="#0B5FA5" />
            <path d="M70.8 169 L72.6 169 L71.7 167.2 Z" fill="#0B5FA5" />

            {/* Ujung kaki tebal seperti sepatu */}
            <path
              d="M54 198 H88 V208 C88 211.5 85.5 213 82 213 H57 C54.5 213 53 211 53 208 V201 C53 199 53.5 198 54 198 Z"
              fill="#C8102E"
              stroke="#8F0A20"
              strokeWidth="1.3"
            />
            <rect x="54" y="207.5" width="33" height="5" rx="2" fill="#FFFFFF" />
            <rect x="55" y="198" width="31" height="4" rx="1.5" fill="#FFFFFF" opacity="0.22" />
          </g>

          {/* Celah pemisah kaki */}
          <rect x="87" y="153" width="6" height="57" fill="#06365E" opacity="0.35" />

          {/* Kaki Kanan */}
          <g>
            <rect
              x="93"
              y="153"
              width="31"
              height="48"
              rx="3"
              fill="url(#jojoPantsGrad)"
              stroke="#073D6B"
              strokeWidth="1.4"
            />
            {/* Motif tengkorak meleleh - bagian kanan */}
            <path
              d="M101 164 C101 159, 116 159, 116 164 L116 170 C116 174, 114 176, 114 180 C114 182, 112 182, 112 178 C112 175, 109 175, 109 182 C109 184, 107 184, 107 179 C107 174, 104 174, 104 177 C104 179, 102 179, 102 175 L102 170 Z"
              fill="#F7F9FC"
              opacity="0.94"
            />
            <circle cx="105.5" cy="165.5" r="2" fill="#0B5FA5" />
            <circle cx="111.8" cy="165.5" r="2" fill="#0B5FA5" />
            <path d="M107.8 169 L109.6 169 L108.7 167.2 Z" fill="#0B5FA5" />

            {/* Ujung kaki tebal seperti sepatu */}
            <path
              d="M92 198 H126 C126.5 198 127 199 127 201 V208 C127 211 125.5 213 123 213 H98 C94.5 213 92 211.5 92 208 V198 Z"
              fill="#C8102E"
              stroke="#8F0A20"
              strokeWidth="1.3"
            />
            <rect x="93" y="207.5" width="33" height="5" rx="2" fill="#FFFFFF" />
            <rect x="94" y="198" width="31" height="4" rx="1.5" fill="#FFFFFF" opacity="0.22" />
          </g>

          {/* Tali serut di pinggang */}
          <g id="jojo-drawstring">
            <rect x="78" y="143" width="24" height="3.5" rx="1.75" fill="#D7DDE5" opacity="0.5" />
            <circle cx="90" cy="145.5" r="3.4" fill="#FFFFFF" stroke="#5B6572" strokeWidth="1" />
            <path
              d="M88.5 148 Q84.5 157 86 164"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M91.5 148 Q95.5 156 94 162"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="86" cy="164.5" r="1.8" fill="#FFC72C" />
            <circle cx="94" cy="162.5" r="1.8" fill="#FFC72C" />
          </g>
        </g>

        {/* ============================================================
            LENGAN PENDEK + TANGAN CAPIT MELENGKUNG (KIRI & KANAN)
           ============================================================ */}
        <g id="jojo-left-arm">
          {/* Lengan atas (lengan pendek baju) */}
          <path
            d="M55 88 L42 93 C39 94 37 97 37 101 L36 112 L49 114 L52 102 Z"
            fill="#232830"
            stroke="#101317"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Lengan bawah kuning */}
          <path
            d="M36 111 L35 126 C35 129 37 131 40 131 L46 131 C48 131 49 128 49 125 L49 113 Z"
            fill="url(#jojoYellow)"
            stroke="#C98F00"
            strokeWidth="1.2"
          />
          {/* Tangan capit melengkung (C-claw) */}
          <path
            d="M36 131 C31 133, 30 142, 36 146 C39 148, 43 147, 44 145 L41 142 C39 143, 36 141, 36 138 C36 135, 39 134, 42 135 L46 135 C47 133, 45 131, 42 131 Z"
            fill="url(#jojoYellow)"
            stroke="#C98F00"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>

        <g id="jojo-right-arm" className={waving ? 'jojo-arm-wave' : ''}>
          {/* Lengan atas (lengan pendek baju) */}
          <path
            d="M125 88 L138 93 C141 94 143 97 143 101 L144 112 L131 114 L128 102 Z"
            fill="#232830"
            stroke="#101317"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Lengan bawah kuning */}
          <path
            d="M144 111 L145 126 C145 129 143 131 140 131 L134 131 C132 131 131 128 131 125 L131 113 Z"
            fill="url(#jojoYellow)"
            stroke="#C98F00"
            strokeWidth="1.2"
          />
          {/* Tangan capit melengkung (C-claw) */}
          <path
            d="M144 131 C149 133, 150 142, 144 146 C141 148, 137 147, 136 145 L139 142 C141 143, 144 141, 144 138 C144 135, 141 134, 138 135 L134 135 C133 133, 135 131, 138 131 Z"
            fill="url(#jojoYellow)"
            stroke="#C98F00"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>

        {/* ============================================================
            TUBUH BALOK TRAPESIUM + CETAKAN MINIMALIS "ACW" + BRACKET
           ============================================================ */}
        <g id="jojo-torso">
          <path
            d="M61 82 H119 L126 140 C126 142 124.5 143 122 143 H58 C55.5 143 54 142 54 140 Z"
            fill="url(#jojoTorsoGrad)"
            stroke="#0F1216"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Highlight gloss 30% atas torso */}
          <path
            d="M62 83 H118 L120.5 101 H59.5 Z"
            fill="#FFFFFF"
            opacity="0.09"
          />
          {/* Garis kerah */}
          <path
            d="M78 82 Q90 89 102 82"
            fill="none"
            stroke="#5B6572"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Garis bracket + cetakan minimalis "ACW" di dada */}
          <path
            d="M71 102 H66 V121 H71"
            fill="none"
            stroke="#FFC72C"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M109 102 H114 V121 H109"
            fill="none"
            stroke="#FFC72C"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="90"
            y="114.5"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            letterSpacing="1.6"
            fill="#FFFFFF"
          >
            ACW
          </text>
          <line
            x1="76"
            y1="120.5"
            x2="104"
            y2="120.5"
            stroke="#5B6572"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>

        {/* ============================================================
            KEPALA SILINDER + KACAMATA TEBAL + BEANIE "NEO GULP"
           ============================================================ */}
        <g id="jojo-head" className="jojo-head-idle">
          {/* Leher silinder LEGO */}
          <rect
            x="80"
            y="72"
            width="20"
            height="11"
            rx="2"
            fill="#E0A500"
            stroke="#B88300"
            strokeWidth="1.2"
          />

          {/* Kepala silinder membulat */}
          <rect
            x="64"
            y="34"
            width="52"
            height="42"
            rx="14"
            fill="url(#jojoYellow)"
            stroke="#C98F00"
            strokeWidth="1.5"
          />
          {/* Kilau plastik kepala */}
          <rect x="68" y="37" width="12" height="32" rx="6" fill="#FFFFFF" opacity="0.18" />

          {/* Rona pipi halus */}
          <ellipse cx="73" cy="61" rx="4" ry="2.1" fill="#FF8A50" opacity="0.32" />
          <ellipse cx="107" cy="61" rx="4" ry="2.1" fill="#FF8A50" opacity="0.32" />

          {/* Kacamata hitam bingkai tebal */}
          <g id="jojo-sunglasses">
            {/* Gagang samping */}
            <rect x="62" y="49" width="5" height="4" rx="1.5" fill="#16191D" />
            <rect x="113" y="49" width="5" height="4" rx="1.5" fill="#16191D" />
            {/* Lensa kiri & kanan */}
            <rect
              x="66"
              y="46"
              width="21"
              height="14"
              rx="4.2"
              fill="#16191D"
              stroke="#0A0C0E"
              strokeWidth="1.6"
            />
            <rect
              x="93"
              y="46"
              width="21"
              height="14"
              rx="4.2"
              fill="#16191D"
              stroke="#0A0C0E"
              strokeWidth="1.6"
            />
            {/* Bridge tebal */}
            <rect x="86.5" y="49" width="7" height="3.8" rx="1.2" fill="#16191D" />
            {/* Kilau kaca animasi */}
            <path
              d="M70 49 L76 49 L72 56 L68.5 56 Z"
              fill="#FFFFFF"
              className="jojo-glint"
            />
            <path
              d="M97 49 L103 49 L99 56 L95.5 56 Z"
              fill="#FFFFFF"
              className="jojo-glint"
            />
          </g>

          {/* Senyum tipis ramah */}
          <path
            d="M82 66.5 Q90 71.5 98 66.5"
            fill="none"
            stroke="#16191D"
            strokeWidth="2.3"
            strokeLinecap="round"
          />

          {/* Beanie rajut berlipat + motif timbul "Neo Gulp" */}
          <g id="jojo-beanie">
            {/* Pom / puncak beanie */}
            <ellipse
              cx="90"
              cy="17"
              rx="8"
              ry="4.5"
              fill="#B80D29"
              stroke="#8F0A20"
              strokeWidth="1.2"
            />
            {/* Kubah beanie rajut */}
            <path
              d="M61 36 C61 17, 119 17, 119 36 Z"
              fill="url(#jojoBeanieGrad)"
              stroke="#8F0A20"
              strokeWidth="1.4"
            />
            {/* Garis tekstur rajut vertikal */}
            <path
              d="M74 21 Q72 28 72 34 M84 19 Q83 27 83 34 M96 19 Q97 27 97 34 M106 21 Q108 28 108 34"
              fill="none"
              stroke="#8F0A20"
              strokeWidth="1.3"
              opacity="0.45"
              strokeLinecap="round"
            />
            {/* Lipatan beanie berlipat (cuff) */}
            <rect
              x="59"
              y="30"
              width="62"
              height="13"
              rx="5.5"
              fill="#C8102E"
              stroke="#8F0A20"
              strokeWidth="1.4"
            />
            <line
              x1="64"
              y1="32.5"
              x2="116"
              y2="32.5"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              opacity="0.28"
              strokeLinecap="round"
            />
            {/* Patch motif timbul "Neo Gulp" di depan */}
            <rect
              x="71"
              y="32"
              width="38"
              height="9.2"
              rx="3"
              fill="#FFFFFF"
              stroke="#8F0A20"
              strokeWidth="1"
            />
            <text
              x="90"
              y="38.5"
              textAnchor="middle"
              fontSize="6.4"
              fontWeight="800"
              fill="#16191D"
              letterSpacing="0.2"
            >
              Neo Gulp
            </text>
          </g>
        </g>
      </svg>
    </button>
  )
}
