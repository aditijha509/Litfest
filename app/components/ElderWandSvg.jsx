'use client';

import { forwardRef } from 'react';

/**
 * Inline Elder Wand SVG with:
 * - `#wand-morph-shape`: starts as the LUMOS button pill in local SVG coords and morphs into `#wand-silhouette-target`
 * - `#wand-silhouette-target`: hidden target silhouette matching the Elder Wand outline
 * - `#wand-art-layers`: full realistic wood-grain, ivory rune band, pitted nodes, and pommel from public/wand.svg
 * - `#wand-tip-fx`: realistic multi-layered Lumos tip glow + tip coordinate anchor at (-120, 500)
 */
const ElderWandSvg = forwardRef(function ElderWandSvg(
  {
    elderGroupRef,
    morphShapeRef,
    silhouetteRef,
    artLayersRef,
    tipGlowGroupRef,
    tipCoreRef,
    tipCoronaRef,
    tipAnchorRef,
  },
  svgRef
) {
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      className="wand-svg"
      aria-label="The Elder Wand"
    >
      <defs>
        <filter id="wandShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#0d0603" floodOpacity="0.45" />
        </filter>

        <filter id="woodNoise" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.25" numOctaves="3" seed="7" result="noise" />
          <feColorMatrix
            type="matrix"
            values="
              0.25 0    0    0 0.08
              0    0.16 0    0 0.04
              0    0    0.10 0 0.02
              0    0    0    0.18 0"
            in="noise"
            result="coloredNoise"
          />
          <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="clippedNoise" />
          <feBlend mode="multiply" in="SourceGraphic" in2="clippedNoise" />
        </filter>

        <linearGradient id="woodShaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2a160c" />
          <stop offset="18%" stopColor="#7c4e32" />
          <stop offset="32%" stopColor="#9b6745" />
          <stop offset="52%" stopColor="#5e3922" />
          <stop offset="78%" stopColor="#241209" />
          <stop offset="92%" stopColor="#3c2214" />
          <stop offset="100%" stopColor="#190c06" />
        </linearGradient>

        <linearGradient id="darkWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1b0e08" />
          <stop offset="22%" stopColor="#543523" />
          <stop offset="38%" stopColor="#3a2315" />
          <stop offset="68%" stopColor="#180c06" />
          <stop offset="88%" stopColor="#2d1a0f" />
          <stop offset="100%" stopColor="#110704" />
        </linearGradient>

        <radialGradient id="nodeGrad" cx="42%" cy="28%" r="68%" fx="38%" fy="24%">
          <stop offset="0%" stopColor="#613e28" />
          <stop offset="35%" stopColor="#3b2315" />
          <stop offset="72%" stopColor="#1d0f08" />
          <stop offset="100%" stopColor="#100703" />
        </radialGradient>

        <linearGradient id="ivoryGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7c6c46" />
          <stop offset="16%" stopColor="#dfd09e" />
          <stop offset="34%" stopColor="#fbf3d1" />
          <stop offset="56%" stopColor="#e7d9a6" />
          <stop offset="82%" stopColor="#9e8b5c" />
          <stop offset="100%" stopColor="#5c4e2e" />
        </linearGradient>

        <radialGradient id="pitGrad" cx="55%" cy="58%" r="55%">
          <stop offset="0%" stopColor="#0a0402" />
          <stop offset="62%" stopColor="#190c06" />
          <stop offset="100%" stopColor="#3f2516" />
        </radialGradient>

        <linearGradient id="pommelSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5b3c" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#4e2f1d" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#0d0603" stopOpacity="0.6" />
        </linearGradient>

        {/* Morphing silver-obsidian gradient */}
        <linearGradient id="morphChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="50%" stopColor="#141418" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>

        {/* Realistic Lumos Wand Tip Glow Gradients & Filters */}
        <radialGradient id="lumosAtmosphericGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="22%" stopColor="#e0f2fe" stopOpacity="0.55" />
          <stop offset="52%" stopColor="#93c5fd" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="lumosCoronaGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="35%" stopColor="#f0f9ff" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#bae6fd" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
        </radialGradient>

        <filter id="lumosCoreBlur" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g
        ref={elderGroupRef}
        id="elder-wand"
        transform="rotate(45.5 500 500)"
        filter="url(#wandShadow)"
      >
        {/* Hidden target silhouette path for MorphSVGPlugin */}
        <path
          ref={silhouetteRef}
          id="wand-silhouette-target"
          d="M -120,496 C -116,494 -108,494 -95,494.2 L 20,492.5 C 24,487 30,487 40,492.5 L 164,489.5 C 180,478 216,478 232,489.5 L 358,486.5 C 378,473 420,473 439,486.5 L 558,483 C 580,467 628,467 649,482 L 724,480.5 C 752,476 775,468 815,460 C 845,458 860,466 872,478 L 960,479 C 982,466 1020,466 1042,482.5 C 1068,480 1090,473 1110,466 C 1118,465 1121,472 1121,500 C 1121,528 1118,535 1110,534 C 1090,527 1068,520 1042,517.5 C 1020,534 982,534 960,521 L 872,522 C 860,534 845,542 815,540 C 775,532 752,524 724,519.5 L 649,518 C 628,533 580,533 558,517 L 439,513.5 C 420,527 378,527 358,513.5 L 232,510.5 C 216,522 180,522 164,510.5 L 40,507.5 C 30,513 24,513 20,507.5 L -95,505.8 C -108,506 -116,506 -120,504 C -123,502 -123,498 -120,496 Z"
          fill="none"
          stroke="none"
          opacity="0"
          pointerEvents="none"
        />

        {/* Active morphing path: starts as LUMOS pill button, morphs into Elder Wand */}
        <path
          ref={morphShapeRef}
          id="wand-morph-shape"
          d="M 350,450 L 650,450 Z"
          fill="url(#morphChromeGrad)"
          stroke="rgba(255, 255, 255, 0.85)"
          strokeWidth="3.5"
          opacity="0"
        />

        {/* Full Detailed Elder Wand Artwork (fades in smoothly as morph completes) */}
        <g ref={artLayersRef} id="wand-art-layers" opacity="0">
          <g id="wand-shaft">
            <path
              d="
                M -120,496
                C -116,494 -108,494 -95,494.2
                L 20,492.5
                L 195,489.5
                L 395,486.5
                L 605,483
                L 652,482
                L 652,518
                L 605,517
                L 395,513.5
                L 195,510.5
                L 20,507.5
                L -95,505.8
                C -108,506 -116,506 -120,504
                C -123,502 -123,498 -120,496 Z"
              fill="url(#woodShaftGrad)"
              filter="url(#woodNoise)"
            />

            <ellipse cx="-119" cy="500" rx="3.2" ry="4.4" fill="#3a2114" stroke="#1f1008" strokeWidth="0.8" />

            <g fill="none" strokeLinecap="round">
              <path d="M -112,497.2 Q 80,494 260,492.5 T 620,489.2" stroke="#b9835c" strokeWidth="1.3" opacity="0.45" />
              <path d="M 45,495.5 Q 115,493.5 180,494.8" stroke="#c7926b" strokeWidth="1" opacity="0.35" />
              <path d="M 235,493.8 Q 310,491 375,493.2" stroke="#c7926b" strokeWidth="1.2" opacity="0.38" />
              <path d="M 445,491.5 Q 520,489.2 585,491.8" stroke="#c7926b" strokeWidth="1.4" opacity="0.42" />

              <path d="M -105,500.5 Q 50,498.5 190,501 T 595,502" stroke="#241208" strokeWidth="1.1" opacity="0.55" />
              <path d="M 40,503.2 Q 110,506 182,502.5" stroke="#1b0d06" strokeWidth="1.2" opacity="0.5" />
              <path d="M 230,502 Q 305,507.5 380,503.5" stroke="#1b0d06" strokeWidth="1.4" opacity="0.55" />
              <path d="M 255,497.5 Q 315,499.8 365,496.5" stroke="#30180c" strokeWidth="1" opacity="0.45" />
              <path d="M 440,501.2 Q 515,508.8 585,503.5" stroke="#1b0d06" strokeWidth="1.8" opacity="0.6" />
              <path d="M 455,495.8 Q 525,499.2 575,495.5" stroke="#2b150a" strokeWidth="1.2" opacity="0.5" />
            </g>
          </g>

          <g id="handle-core">
            <path
              d="
                M 724,481.5
                C 752,480 775,475 815,468
                L 868,478
                L 965,479
                L 1042,482.5
                L 1042,517.5
                L 965,521
                L 868,522
                L 815,532
                C 775,525 752,520 724,518.5 Z"
              fill="url(#darkWoodGrad)"
            />

            <g fill="url(#pitGrad)" stroke="#5b3924" strokeWidth="0.7" opacity="0.92">
              <ellipse cx="742" cy="489" rx="4.5" ry="3.2" transform="rotate(-12 742 489)" />
              <ellipse cx="744" cy="500" rx="5" ry="3.8" />
              <ellipse cx="742" cy="511" rx="4.5" ry="3.1" transform="rotate(12 742 511)" />
              <ellipse cx="757" cy="485" rx="4.8" ry="3.2" transform="rotate(-15 757 485)" />
              <ellipse cx="758" cy="495" rx="5.4" ry="4.1" />
              <ellipse cx="758" cy="506" rx="5.2" ry="4" />
              <ellipse cx="756" cy="515" rx="4.4" ry="2.8" transform="rotate(14 756 515)" />
              <ellipse cx="772" cy="482" rx="5" ry="3.4" transform="rotate(-12 772 482)" />
              <ellipse cx="773" cy="493" rx="5.5" ry="4.4" />
              <ellipse cx="773" cy="505" rx="5.5" ry="4.4" />
              <ellipse cx="771" cy="516" rx="4.8" ry="3.2" transform="rotate(12 771 516)" />
            </g>

            <g id="handle-grip" fill="url(#pitGrad)" stroke="#5c3a25" strokeWidth="0.75">
              <ellipse cx="878" cy="485" rx="5.2" ry="3.2" />
              <ellipse cx="892" cy="484" rx="5.4" ry="3.2" />
              <ellipse cx="906" cy="485" rx="5.2" ry="3.1" />
              <ellipse cx="920" cy="485" rx="5.4" ry="3.2" />
              <ellipse cx="934" cy="485" rx="5.2" ry="3.1" />
              <ellipse cx="948" cy="486" rx="5.2" ry="3.2" />
              <ellipse cx="961" cy="486" rx="5" ry="3.1" />
              <ellipse cx="872" cy="495" rx="5.5" ry="4.2" />
              <ellipse cx="885" cy="494" rx="5.6" ry="4.3" />
              <ellipse cx="899" cy="495" rx="5.4" ry="4.2" />
              <ellipse cx="913" cy="495" rx="5.6" ry="4.3" />
              <ellipse cx="927" cy="495" rx="5.5" ry="4.2" />
              <ellipse cx="941" cy="495" rx="5.4" ry="4.1" />
              <ellipse cx="955" cy="495" rx="5.4" ry="4.1" />
              <ellipse cx="878" cy="505" rx="5.5" ry="4.2" />
              <ellipse cx="892" cy="506" rx="5.6" ry="4.3" />
              <ellipse cx="906" cy="505" rx="5.5" ry="4.2" />
              <ellipse cx="920" cy="506" rx="5.6" ry="4.2" />
              <ellipse cx="934" cy="505" rx="5.5" ry="4.2" />
              <ellipse cx="948" cy="505" rx="5.4" ry="4.1" />
              <ellipse cx="961" cy="505" rx="5.2" ry="4" />
              <ellipse cx="873" cy="515" rx="5.1" ry="3" />
              <ellipse cx="887" cy="516" rx="5.2" ry="2.9" />
              <ellipse cx="901" cy="515" rx="5.2" ry="3" />
              <ellipse cx="915" cy="516" rx="5.2" ry="2.9" />
              <ellipse cx="929" cy="515" rx="5.1" ry="3" />
              <ellipse cx="943" cy="515" rx="5.1" ry="2.9" />
              <ellipse cx="956" cy="514" rx="4.9" ry="2.8" />
            </g>
          </g>

          <g id="rune-band">
            <path
              d="
                M 648,481.5
                Q 653,481 726,480.5
                C 731,488 731,512 726,519.5
                Q 653,519 648,518.5
                C 643,511 643,489 648,481.5 Z"
              fill="url(#ivoryGrad)"
              stroke="#24150b"
              strokeWidth="1.2"
            />
            <path d="M 649,482 C 644.5,489.5 644.5,510.5 649,518" fill="none" stroke="#1e1108" strokeWidth="2" />
            <path d="M 725,481 C 729.5,488.5 729.5,511.5 725,519" fill="none" stroke="#1e1108" strokeWidth="2" />
            <path d="M 664,483 L 668,492 M 705,516 L 709,508" stroke="#8c7a52" strokeWidth="0.9" opacity="0.6" />
            <g fill="none" stroke="#1d130c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="662" cy="492" r="4.8" />
              <path d="M 660,496.5 L 657,507 M 665,495.5 L 672,506 M 666,488 L 671,485" />
              <path d="M 681,486 L 681,513 M 676,492 L 686,496 M 678,505 L 686,501" />
              <path d="M 695,486 L 695,514 M 690,492 L 702,492 M 691,499 L 703,499 M 690,506 L 702,506" />
              <path d="M 712,487 L 712,513 M 712,495 L 720,489 M 712,502 L 720,509" />
            </g>
          </g>

          <g id="nodes">
            <g id="node-1">
              <path
                d="M 2,492.5 C 8,487 16,486 22,486.5 C 29,486.5 35,489 40,492.5 L 40,507.5 C 35,511 29,513.5 22,513.5 C 16,514 8,513 2,507.5 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#5c3a24" strokeWidth="0.6">
                <ellipse cx="14" cy="494" rx="3.2" ry="2.3" />
                <ellipse cx="23" cy="493" rx="3.4" ry="2.4" />
                <ellipse cx="31" cy="495" rx="3" ry="2.1" />
                <ellipse cx="18" cy="500" rx="3.5" ry="2.7" />
                <ellipse cx="27" cy="501" rx="3.4" ry="2.6" />
                <ellipse cx="14" cy="506" rx="3.1" ry="2.2" />
                <ellipse cx="23" cy="507" rx="3.3" ry="2.3" />
                <ellipse cx="31" cy="505" rx="2.9" ry="2" />
              </g>
            </g>

            <g id="node-2">
              <path
                d="M 164,489.5 C 174,481 188,478 200,479 C 214,478.5 224,483 232,489.5 L 232,510.5 C 224,517 214,521.5 200,521 C 188,522 174,519 164,510.5 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#5e3b25" strokeWidth="0.65">
                <ellipse cx="180" cy="489" rx="4.2" ry="2.8" />
                <ellipse cx="193" cy="486" rx="4.6" ry="3.1" />
                <ellipse cx="206" cy="486" rx="4.6" ry="3.1" />
                <ellipse cx="218" cy="489" rx="4.1" ry="2.8" />
                <ellipse cx="176" cy="498" rx="4.5" ry="3.5" />
                <ellipse cx="189" cy="496" rx="4.8" ry="3.8" />
                <ellipse cx="202" cy="497" rx="4.9" ry="3.9" />
                <ellipse cx="215" cy="497" rx="4.6" ry="3.6" />
                <ellipse cx="183" cy="506" rx="4.6" ry="3.6" />
                <ellipse cx="196" cy="507" rx="4.8" ry="3.7" />
                <ellipse cx="209" cy="506" rx="4.6" ry="3.6" />
                <ellipse cx="221" cy="504" rx="3.9" ry="3" />
                <ellipse cx="190" cy="514" rx="4.3" ry="2.7" />
                <ellipse cx="204" cy="514" rx="4.4" ry="2.8" />
                <ellipse cx="216" cy="512" rx="3.8" ry="2.5" />
              </g>
            </g>

            <g id="node-3">
              <path
                d="M 358,486.5 C 368,476 384,472.5 400,473.5 C 416,473 429,478 439,486.5 L 439,513.5 C 429,522 416,527 400,526.5 C 384,527.5 368,524 358,513.5 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#623e27" strokeWidth="0.7">
                <ellipse cx="378" cy="484" rx="4.8" ry="3.1" />
                <ellipse cx="393" cy="481" rx="5.2" ry="3.3" />
                <ellipse cx="408" cy="481" rx="5.2" ry="3.3" />
                <ellipse cx="422" cy="484" rx="4.7" ry="3.1" />
                <ellipse cx="371" cy="494" rx="5" ry="4" />
                <ellipse cx="385" cy="492" rx="5.4" ry="4.3" />
                <ellipse cx="400" cy="492" rx="5.5" ry="4.4" />
                <ellipse cx="415" cy="493" rx="5.4" ry="4.3" />
                <ellipse cx="428" cy="495" rx="4.8" ry="3.8" />
                <ellipse cx="376" cy="504" rx="5.2" ry="4.1" />
                <ellipse cx="391" cy="504" rx="5.6" ry="4.4" />
                <ellipse cx="406" cy="504" rx="5.6" ry="4.4" />
                <ellipse cx="421" cy="504" rx="5.2" ry="4" />
                <ellipse cx="382" cy="514" rx="5" ry="3.4" />
                <ellipse cx="397" cy="516" rx="5.4" ry="3.6" />
                <ellipse cx="412" cy="515" rx="5.2" ry="3.5" />
                <ellipse cx="425" cy="513" rx="4.4" ry="3" />
                <ellipse cx="393" cy="522" rx="4.6" ry="2.4" />
                <ellipse cx="408" cy="522" rx="4.6" ry="2.4" />
              </g>
            </g>

            <g id="node-4">
              <path
                d="M 558,483 C 570,471 588,466.5 606,468 C 624,467.5 638,473 649,482 L 649,518 C 638,527 624,532.5 606,532 C 588,533.5 570,529 558,517 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#68422a" strokeWidth="0.75">
                <ellipse cx="585" cy="477" rx="5.2" ry="3.1" />
                <ellipse cx="601" cy="474" rx="5.6" ry="3.2" />
                <ellipse cx="617" cy="475" rx="5.6" ry="3.2" />
                <ellipse cx="632" cy="478" rx="5.1" ry="3" />
                <ellipse cx="574" cy="487" rx="5.4" ry="4.1" />
                <ellipse cx="589" cy="486" rx="5.8" ry="4.6" />
                <ellipse cx="605" cy="485" rx="6" ry="4.8" />
                <ellipse cx="621" cy="486" rx="5.9" ry="4.6" />
                <ellipse cx="636" cy="488" rx="5.3" ry="4.1" />
                <ellipse cx="569" cy="499" rx="5.4" ry="4.4" />
                <ellipse cx="584" cy="498" rx="6.1" ry="5" />
                <ellipse cx="600" cy="498" rx="6.3" ry="5.1" />
                <ellipse cx="616" cy="498" rx="6.2" ry="5.1" />
                <ellipse cx="632" cy="499" rx="5.8" ry="4.7" />
                <ellipse cx="642" cy="500" rx="4.2" ry="3.6" />
                <ellipse cx="576" cy="511" rx="5.5" ry="4.2" />
                <ellipse cx="591" cy="511" rx="6" ry="4.7" />
                <ellipse cx="607" cy="511" rx="6.1" ry="4.8" />
                <ellipse cx="623" cy="511" rx="5.9" ry="4.6" />
                <ellipse cx="637" cy="511" rx="5.2" ry="4" />
                <ellipse cx="586" cy="522" rx="5.3" ry="3.2" />
                <ellipse cx="602" cy="524" rx="5.6" ry="3.3" />
                <ellipse cx="618" cy="523" rx="5.5" ry="3.2" />
                <ellipse cx="632" cy="521" rx="4.8" ry="2.8" />
              </g>
            </g>

            <g id="node-5">
              <path
                d="M 774,475 C 786,462 806,458 824,459.5 C 844,458.5 860,465 872,478 L 872,522 C 860,535 844,541.5 824,540.5 C 806,542 786,538 774,525 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#6a442c" strokeWidth="0.8">
                <ellipse cx="802" cy="468" rx="6" ry="3.4" />
                <ellipse cx="820" cy="465" rx="6.4" ry="3.5" />
                <ellipse cx="838" cy="466" rx="6.2" ry="3.5" />
                <ellipse cx="853" cy="471" rx="5.6" ry="3.2" />
                <ellipse cx="789" cy="479" rx="6.1" ry="4.7" />
                <ellipse cx="806" cy="477" rx="6.6" ry="5.2" />
                <ellipse cx="824" cy="476" rx="6.8" ry="5.4" />
                <ellipse cx="842" cy="477" rx="6.6" ry="5.2" />
                <ellipse cx="858" cy="481" rx="5.9" ry="4.6" />
                <ellipse cx="784" cy="493" rx="6.2" ry="5.2" />
                <ellipse cx="801" cy="491" rx="7" ry="5.8" />
                <ellipse cx="819" cy="490" rx="7.2" ry="6" />
                <ellipse cx="838" cy="491" rx="7" ry="5.8" />
                <ellipse cx="855" cy="493" rx="6.4" ry="5.2" />
                <ellipse cx="786" cy="507" rx="6.2" ry="5.2" />
                <ellipse cx="803" cy="507" rx="7" ry="5.8" />
                <ellipse cx="821" cy="507" rx="7.2" ry="6" />
                <ellipse cx="840" cy="507" rx="7" ry="5.8" />
                <ellipse cx="857" cy="507" rx="6.2" ry="5" />
                <ellipse cx="793" cy="521" rx="6" ry="4.5" />
                <ellipse cx="810" cy="522" rx="6.6" ry="5" />
                <ellipse cx="828" cy="522" rx="6.6" ry="5" />
                <ellipse cx="845" cy="521" rx="6.3" ry="4.7" />
                <ellipse cx="860" cy="518" rx="5.4" ry="4" />
                <ellipse cx="804" cy="533" rx="5.8" ry="3.3" />
                <ellipse cx="822" cy="534" rx="6.2" ry="3.4" />
                <ellipse cx="840" cy="533" rx="5.8" ry="3.3" />
              </g>
            </g>

            <g id="node-6">
              <path
                d="M 960,479 C 972,469 988,465.5 1004,467 C 1020,466.5 1033,472 1043,482.5 L 1043,517.5 C 1033,528 1020,533.5 1004,533 C 988,534.5 972,531 960,521 Z"
                fill="url(#nodeGrad)"
              />
              <g fill="url(#pitGrad)" stroke="#633f28" strokeWidth="0.75">
                <ellipse cx="984" cy="476" rx="5.4" ry="3.1" />
                <ellipse cx="1001" cy="474" rx="5.8" ry="3.3" />
                <ellipse cx="1018" cy="475" rx="5.6" ry="3.2" />
                <ellipse cx="1031" cy="480" rx="4.8" ry="2.9" />
                <ellipse cx="974" cy="487" rx="5.5" ry="4.2" />
                <ellipse cx="990" cy="486" rx="6" ry="4.8" />
                <ellipse cx="1006" cy="486" rx="6.1" ry="4.8" />
                <ellipse cx="1022" cy="487" rx="5.8" ry="4.6" />
                <ellipse cx="1035" cy="490" rx="4.9" ry="3.9" />
                <ellipse cx="972" cy="500" rx="5.6" ry="4.5" />
                <ellipse cx="988" cy="500" rx="6.2" ry="5.1" />
                <ellipse cx="1005" cy="500" rx="6.3" ry="5.2" />
                <ellipse cx="1021" cy="500" rx="6" ry="4.9" />
                <ellipse cx="1035" cy="501" rx="5" ry="4.1" />
                <ellipse cx="977" cy="513" rx="5.5" ry="4.2" />
                <ellipse cx="993" cy="513" rx="6" ry="4.7" />
                <ellipse cx="1009" cy="513" rx="6" ry="4.7" />
                <ellipse cx="1025" cy="512" rx="5.5" ry="4.3" />
                <ellipse cx="987" cy="524" rx="5.3" ry="3.1" />
                <ellipse cx="1004" cy="525" rx="5.6" ry="3.2" />
                <ellipse cx="1020" cy="523" rx="5.2" ry="3" />
              </g>
            </g>
          </g>

          <g id="pommel">
            <path
              d="
                M 1039,482.5
                C 1062,482 1086,475 1110,466
                C 1115,465 1119,467 1120,473
                C 1122,486 1122,514 1120,527
                C 1119,533 1115,535 1110,534
                C 1086,525 1062,518 1039,517.5 Z"
              fill="url(#darkWoodGrad)"
            />
            <path
              d="
                M 1041,484
                C 1064,483.5 1087,476.5 1110,468
                L 1112,486
                C 1088,490 1065,492 1041,492 Z"
              fill="url(#pommelSheen)"
            />
            <path d="M 1041,483 C 1037,491 1037,509 1041,517" fill="none" stroke="#120804" strokeWidth="2.4" />
            <path d="M 1046,485.5 Q 1078,482 1108,471.5" fill="none" stroke="#9e6d4b" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
            <path d="M 1112,468 C 1117,482 1117,518 1112,532" fill="none" stroke="#5f3c26" strokeWidth="1.5" opacity="0.7" />
            <path d="M 1115,469 C 1120,483 1120,517 1115,531" fill="none" stroke="#110704" strokeWidth="2" />
          </g>
        </g>

        {/* Realistic Circular Lumos Tip Glow anchored at (-120, 500) */}
        <g ref={tipGlowGroupRef} id="wand-tip-fx" transform="translate(-120 500)" opacity="0">
          {/* Wide circular atmospheric bloom */}
          <circle cx="0" cy="0" r="118" fill="url(#lumosAtmosphericGrad)" style={{ mixBlendMode: 'screen' }} />
          {/* Soft circular silver-blue corona */}
          <circle ref={tipCoronaRef} cx="0" cy="0" r="52" fill="url(#lumosCoronaGrad)" style={{ mixBlendMode: 'screen' }} />
          {/* Intense hot white circular core */}
          <circle ref={tipCoreRef} cx="0" cy="0" r="10" fill="#ffffff" filter="url(#lumosCoreBlur)" />
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
          {/* Invisible coordinate anchor for live getBoundingClientRect() */}
          <circle ref={tipAnchorRef} cx="0" cy="0" r="1.5" fill="transparent" />
        </g>
      </g>
    </svg>
  );
});

export default ElderWandSvg;
