import React, { useMemo } from 'react';
import { DesignerMode, GarmentViewId, NormalizedArtworkItem } from '../types';
import {
  PRINT_BOX_STROKE_HEX,
  SILHOUETTE_PATHS,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  VIEW_SPECS,
  adjustLightness,
  isLightFabric,
} from '../src/lib/printfulGarmentEngine';

interface TShirtMockupProps {
  colorHex: string;
  activeTab: GarmentViewId;
  mode?: DesignerMode;
  normalizedArt?: NormalizedArtworkItem[];
  neckBoundaryWidth?: number;
  neckBoundaryHeight?: number;
}

export const TShirtMockup: React.FC<TShirtMockupProps> = ({
  colorHex,
  activeTab,
  mode = 'edit',
  normalizedArt = [],
  neckBoundaryWidth,
  neckBoundaryHeight,
}) => {
  const spec = VIEW_SPECS[activeTab];
  const innerCrescentHex = useMemo(() => adjustLightness(colorHex, -22), [colorHex]);
  const tapeHex = useMemo(() => adjustLightness(colorHex, -10), [colorHex]);
  const lightFabric = useMemo(() => isLightFabric(colorHex), [colorHex]);

  // Crisp outer contour always contrasts cleanly against #f6f5f0 studio background
  const contourStroke = lightFabric ? '#1c1c19' : '#141412';
  // Internal seams (armhole sleeve lines, collar seams, neck-tape seams) adapt to fabric brightness
  const seamLine = lightFabric ? 'rgba(28, 28, 25, 0.84)' : 'rgba(255, 255, 255, 0.54)';
  // Twin-needle dashed stitches (sleeve cuffs, bottom hem, neck tape) adapt cleanly on all swatches
  const stitchStroke = lightFabric ? 'rgba(28, 28, 25, 0.46)' : 'rgba(255, 255, 255, 0.45)';

  const fillTransition: React.CSSProperties = {
    transition: 'fill 180ms ease',
  };

  // Compute print area box (respect custom neck size if provided in Edit mode)
  const effectiveBox = useMemo(() => {
    if (
      mode === 'edit' &&
      activeTab === 'neck' &&
      neckBoundaryWidth &&
      neckBoundaryHeight
    ) {
      const w = neckBoundaryWidth * spec.stagePxPerInch;
      const h = neckBoundaryHeight * spec.stagePxPerInch;
      return {
        x: (STAGE_WIDTH - w) / 2,
        y: spec.box.centerY - h / 2,
        width: w,
        height: h,
        widthLabel: `${neckBoundaryWidth}" × ${neckBoundaryHeight}"`,
      };
    }
    const target = mode === 'preview' ? spec.previewBox : spec.box;
    return {
      x: target.x,
      y: target.y,
      width: target.width,
      height: target.height,
      widthLabel: `${spec.widthInch}" × ${spec.heightInch}"`,
    };
  }, [activeTab, mode, neckBoundaryHeight, neckBoundaryWidth, spec]);

  return (
    <div className="w-[450px] h-[520px] relative pointer-events-none select-none">
      <svg
        viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Vertical Ribbed Collar Texture Lines */}
          <pattern id="pfCollarRibVertical" width="3.2" height="14" patternUnits="userSpaceOnUse">
            <line x1="1" y1="0" x2="1" y2="14" stroke="rgba(25,24,20,0.2)" strokeWidth="0.7" />
            <line x1="2.4" y1="0" x2="2.4" y2="14" stroke="rgba(255,255,255,0.22)" strokeWidth="0.55" />
          </pattern>

          <pattern id="pfCollarRibDark" width="3.2" height="14" patternUnits="userSpaceOnUse">
            <line x1="1" y1="0" x2="1" y2="14" stroke="rgba(255,255,255,0.18)" strokeWidth="0.65" />
          </pattern>

          {/* Macro Neck Label Vertical Rib */}
          <pattern id="pfMacroCollarRib" width="6" height="24" patternUnits="userSpaceOnUse">
            <line x1="2" y1="0" x2="2" y2="24" stroke="rgba(25,24,20,0.22)" strokeWidth="1.5" />
            <line x1="4.5" y1="0" x2="4.5" y2="24" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          </pattern>

          {/* Herringbone Neck-Tape Seam Pattern */}
          <pattern id="pfHerringboneTape" width="12" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M 0,5 L 6,1 L 12,5 M 0,10 L 6,6 L 12,10"
              fill="none"
              stroke="rgba(30,28,24,0.18)"
              strokeWidth="1"
            />
          </pattern>

          <clipPath id="pfFrontInnerNeckClip">
            <path d={SILHOUETTE_PATHS.frontInnerNeckCrescent} />
          </clipPath>

          <clipPath id="pfSleeveActiveClip">
            <path
              d={
                activeTab === 'sleeve_right'
                  ? SILHOUETTE_PATHS.sleeveRightSilhouette
                  : SILHOUETTE_PATHS.sleeveLeftSilhouette
              }
            />
          </clipPath>

          <clipPath id="pfNeckMacroClip">
            <path d={SILHOUETTE_PATHS.neckMacroBody} />
          </clipPath>

          {/* Inner Collar Cavity Depth Gradient (strictly inside neck opening, zero center torso shadow) */}
          <linearGradient id="pfNeckCavityAO" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(0,0,0,0.12)" />
            <stop offset="65%" stopColor="rgba(0,0,0,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </linearGradient>

          <linearGradient id="pfMannequinStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E1DCD3" />
            <stop offset="100%" stopColor="#CBC4B8" />
          </linearGradient>

          <clipPath id={`pfPreviewClip-${activeTab}`}>
            <rect
              x={effectiveBox.x}
              y={effectiveBox.y}
              width={effectiveBox.width}
              height={effectiveBox.height}
            />
          </clipPath>
        </defs>

        {/* ================================================================= */}
        {/* ZERO-CREDIT PREVIEW MODE: MINIMAL STUDIO MANNEQUIN / TORSO BASE   */}
        {/* ================================================================= */}
        {mode === 'preview' && (
          <g id="previewMannequinBase">
            {(activeTab === 'front' || activeTab === 'back') && (
              <>
                <path
                  d={
                    activeTab === 'front'
                      ? 'M 192,4 L 258,4 L 264,34 Q 225,56 186,34 Z'
                      : 'M 190,4 L 260,4 L 268,28 Q 225,20 182,28 Z'
                  }
                  fill="url(#pfMannequinStone)"
                  stroke="#C2BBB0"
                  strokeWidth="0.8"
                />
                {/* Relaxed Upper Arms protruding cleanly from sleeves */}
                <path d="M 32,140 L 66,184 L 54,232 L 26,220 Z" fill="url(#pfMannequinStone)" />
                <path d="M 418,140 L 384,184 L 396,232 L 424,220 Z" fill="url(#pfMannequinStone)" />
                <ellipse cx="225" cy="466" rx="120" ry="10" fill="rgba(74,73,62,0.08)" />
              </>
            )}

            {(activeTab === 'sleeve_left' || activeTab === 'sleeve_right') && (
              <>
                <path d="M 116,418 L 334,418 L 316,482 L 134,482 Z" fill="url(#pfMannequinStone)" />
                <ellipse cx="225" cy="492" rx="95" ry="8" fill="rgba(74,73,62,0.07)" />
              </>
            )}

            {activeTab === 'neck' && (
              <rect x="38" y="36" width="374" height="436" rx="22" fill="rgba(74,73,62,0.06)" />
            )}
          </g>
        )}

        {/* ================================================================= */}
        {/* LAYER 1: PRECISION GARMENT SILHOUETTE FILL (DYNAMIC COLOR LAYER)  */}
        {/* ================================================================= */}
        <g id="layer1-dynamic-silhouette">
          {activeTab === 'front' && (
            <>
              <path
                d={SILHOUETTE_PATHS.torsoFrontSilhouette}
                fill={colorHex}
                style={fillTransition}
              />
              <path
                d={SILHOUETTE_PATHS.frontInnerNeckCrescent}
                fill={innerCrescentHex}
                style={fillTransition}
              />
              <path
                d={SILHOUETTE_PATHS.frontCollarBand}
                fill={colorHex}
                style={fillTransition}
              />
            </>
          )}

          {activeTab === 'back' && (
            <>
              <path
                d={SILHOUETTE_PATHS.backOuterSilhouette}
                fill={colorHex}
                style={fillTransition}
              />
              <path
                d={SILHOUETTE_PATHS.backCollarBand}
                fill={colorHex}
                style={fillTransition}
              />
            </>
          )}

          {activeTab === 'sleeve_left' && (
            <path
              d={SILHOUETTE_PATHS.sleeveLeftSilhouette}
              fill={colorHex}
              style={fillTransition}
            />
          )}

          {activeTab === 'sleeve_right' && (
            <path
              d={SILHOUETTE_PATHS.sleeveRightSilhouette}
              fill={colorHex}
              style={fillTransition}
            />
          )}

          {activeTab === 'neck' && (
            <>
              <path
                d={SILHOUETTE_PATHS.neckMacroBody}
                fill={colorHex}
                style={fillTransition}
              />
              <path
                d={SILHOUETTE_PATHS.neckMacroCollarRib}
                fill={innerCrescentHex}
                style={fillTransition}
              />
              <path
                d={SILHOUETTE_PATHS.neckMacroHerringboneTape}
                fill={tapeHex}
                style={fillTransition}
              />
            </>
          )}
        </g>

        {/* ================================================================= */}
        {/* LAYER 2A: TONAL COLLAR RIB & NECK CAVITY TEXTURE (MULTIPLY)       */}
        {/* ================================================================= */}
        <g id="layer2-fabric-shading" style={{ mixBlendMode: lightFabric ? 'multiply' : 'normal' }}>
          {activeTab === 'front' && (
            <>
              <path
                d={SILHOUETTE_PATHS.frontCollarBand}
                fill={lightFabric ? 'url(#pfCollarRibVertical)' : 'url(#pfCollarRibDark)'}
                opacity="0.78"
              />
              <path d={SILHOUETTE_PATHS.frontInnerNeckCrescent} fill="url(#pfNeckCavityAO)" opacity="0.4" />
            </>
          )}

          {activeTab === 'back' && (
            <path
              d={SILHOUETTE_PATHS.backCollarBand}
              fill={lightFabric ? 'url(#pfCollarRibVertical)' : 'url(#pfCollarRibDark)'}
              opacity="0.78"
            />
          )}

          {activeTab === 'neck' && (
            <g clipPath="url(#pfNeckMacroClip)">
              <path d={SILHOUETTE_PATHS.neckMacroCollarRib} fill="url(#pfMacroCollarRib)" />
              <path d={SILHOUETTE_PATHS.neckMacroHerringboneTape} fill="url(#pfHerringboneTape)" />
            </g>
          )}
        </g>

        {/* ================================================================= */}
        {/* LAYER 2B: CRYSTAL-SHARP CONTOURS, SLEEVE SEAMS & STITCHES         */}
        {/* Rendered in normal blend mode so sleeve & seam lines stay crisp   */}
        {/* across White, Cream, Jet Black, Charcoal, Navy, Olive & Maroon    */}
        {/* ================================================================= */}
        <g id="layer2-seam-linework">
          {activeTab === 'front' && (
            <>
              {/* Crisp Silhouette Contour */}
              <path
                d={SILHOUETTE_PATHS.torsoFrontSilhouette}
                fill="none"
                stroke={contourStroke}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />

              {/* Ribbed Crew Collar Seams */}
              <path d="M 176,26 C 186,86 264,86 274,26" fill="none" stroke={seamLine} strokeWidth="1.05" />
              <path d="M 166,30 C 177,99 273,99 284,30" fill="none" stroke={seamLine} strokeWidth="1.05" />

              {/* Inner Back-Neck Tape & Twin Stitch Lines (clipped cleanly inside neck crescent) */}
              <g clipPath="url(#pfFrontInnerNeckClip)">
                <path
                  d="M 176,29.5 Q 225,55.5 274,29.5"
                  fill="none"
                  stroke={stitchStroke}
                  strokeWidth="0.8"
                  strokeDasharray="2.5,2"
                />
                <path d="M 176,35 Q 225,61 274,35" fill="none" stroke={seamLine} strokeWidth="0.95" />
                <path
                  d="M 176,38.5 Q 225,64.5 274,38.5"
                  fill="none"
                  stroke={stitchStroke}
                  strokeWidth="0.8"
                  strokeDasharray="2.5,2"
                />
              </g>

              {/* Curved Set-In Armhole Sleeve Seams */}
              <path d="M 104,52 C 107,94 106,136 96,178" fill="none" stroke={seamLine} strokeWidth="1.05" />
              <path d="M 346,52 C 343,94 344,136 354,178" fill="none" stroke={seamLine} strokeWidth="1.05" />

              {/* Left & Right Sleeve Cuff Parallel Twin-Needle Stitches */}
              <path d="M 26.7,114 L 66.9,186" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 29.1,112.1 L 69.9,185.2" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 423.3,114 L 383.1,186" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 420.9,112.1 L 380.1,185.2" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />

              {/* Bottom Hem Twin-Needle Stitch Lines */}
              <path d="M 92,437 L 358,437" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 92,433 L 358,433" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
            </>
          )}

          {activeTab === 'back' && (
            <>
              <path
                d={SILHOUETTE_PATHS.backOuterSilhouette}
                fill="none"
                stroke={contourStroke}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <path d="M 166,30 Q 225,52 284,30" fill="none" stroke={seamLine} strokeWidth="1.05" />
              <path
                d="M 163,33.5 Q 225,56.5 287,33.5"
                fill="none"
                stroke={stitchStroke}
                strokeWidth="0.85"
                strokeDasharray="2.5,2"
              />
              <path d="M 104,52 C 107,94 106,136 96,178" fill="none" stroke={seamLine} strokeWidth="1.05" />
              <path d="M 346,52 C 343,94 344,136 354,178" fill="none" stroke={seamLine} strokeWidth="1.05" />
              <path d="M 26.7,114 L 66.9,186" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 29.1,112.1 L 69.9,185.2" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 423.3,114 L 383.1,186" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 420.9,112.1 L 380.1,185.2" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 92,437 L 358,437" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
              <path d="M 92,433 L 358,433" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
            </>
          )}

          {(activeTab === 'sleeve_left' || activeTab === 'sleeve_right') && (
            <>
              <g clipPath="url(#pfSleeveActiveClip)">
                <path d="M 122,128 C 190,104 260,104 328,128" fill="none" stroke={seamLine} strokeWidth="1.15" />
                <path d="M 120,134 C 190,110 260,110 330,134" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
                <path d="M 124,122 C 190,98 260,98 326,122" fill="none" stroke={stitchStroke} strokeWidth="0.9" strokeDasharray="3,2.5" />
                <path d="M 82,395 C 174,410 276,410 368,395" fill="none" stroke={stitchStroke} strokeWidth="0.95" strokeDasharray="3.5,2.5" />
                <path d="M 81,401 C 174,416 276,416 369,401" fill="none" stroke={stitchStroke} strokeWidth="0.95" strokeDasharray="3.5,2.5" />
              </g>
              <path
                d={
                  activeTab === 'sleeve_left'
                    ? SILHOUETTE_PATHS.sleeveLeftSilhouette
                    : SILHOUETTE_PATHS.sleeveRightSilhouette
                }
                fill="none"
                stroke={contourStroke}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
            </>
          )}

          {activeTab === 'neck' && (
            <>
              <g clipPath="url(#pfNeckMacroClip)">
                <path d="M 52.8,108 C 126,142 324,142 397.2,108" fill="none" stroke={seamLine} strokeWidth="1.1" />
                <path d="M 52.1,140 C 126,174 324,174 397.9,140" fill="none" stroke={seamLine} strokeWidth="1.1" />
                <path d="M 52,145 C 126,179 324,179 398,145" fill="none" stroke={stitchStroke} strokeWidth="0.95" strokeDasharray="3,2.5" />
                <path d="M 52.7,112 C 126,146 324,146 397.3,112" fill="none" stroke={stitchStroke} strokeWidth="0.95" strokeDasharray="3,2.5" />
              </g>
              <path d={SILHOUETTE_PATHS.neckMacroBody} fill="none" stroke={contourStroke} strokeWidth="1.35" />
            </>
          )}
        </g>

        {/* ================================================================= */}
        {/* LAYER 3 (EDIT MODE): DASHED PRINT BOX + CORNER CROSSHAIRS + LABEL */}
        {/* ================================================================= */}
        {mode === 'edit' && (
          <g id="layer3-print-boundary">
            <rect
              x={effectiveBox.x}
              y={effectiveBox.y}
              width={effectiveBox.width}
              height={effectiveBox.height}
              fill="none"
              stroke={lightFabric ? '#525148' : PRINT_BOX_STROKE_HEX}
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            {/* + Corner Crosshairs */}
            <g stroke={lightFabric ? '#525148' : PRINT_BOX_STROKE_HEX} strokeWidth="1.1">
              {/* Top-Left */}
              <line x1={effectiveBox.x - 4} y1={effectiveBox.y} x2={effectiveBox.x + 4} y2={effectiveBox.y} />
              <line x1={effectiveBox.x} y1={effectiveBox.y - 4} x2={effectiveBox.x} y2={effectiveBox.y + 4} />
              {/* Top-Right */}
              <line
                x1={effectiveBox.x + effectiveBox.width - 4}
                y1={effectiveBox.y}
                x2={effectiveBox.x + effectiveBox.width + 4}
                y2={effectiveBox.y}
              />
              <line
                x1={effectiveBox.x + effectiveBox.width}
                y1={effectiveBox.y - 4}
                x2={effectiveBox.x + effectiveBox.width}
                y2={effectiveBox.y + 4}
              />
              {/* Bottom-Left */}
              <line
                x1={effectiveBox.x - 4}
                y1={effectiveBox.y + effectiveBox.height}
                x2={effectiveBox.x + 4}
                y2={effectiveBox.y + effectiveBox.height}
              />
              <line
                x1={effectiveBox.x}
                y1={effectiveBox.y + effectiveBox.height - 4}
                x2={effectiveBox.x}
                y2={effectiveBox.y + effectiveBox.height + 4}
              />
              {/* Bottom-Right */}
              <line
                x1={effectiveBox.x + effectiveBox.width - 4}
                y1={effectiveBox.y + effectiveBox.height}
                x2={effectiveBox.x + effectiveBox.width + 4}
                y2={effectiveBox.y + effectiveBox.height}
              />
              <line
                x1={effectiveBox.x + effectiveBox.width}
                y1={effectiveBox.y + effectiveBox.height - 4}
                x2={effectiveBox.x + effectiveBox.width}
                y2={effectiveBox.y + effectiveBox.height + 4}
              />
            </g>

            {/* Small Uppercase Inch Label Above Box */}
            <text
              x={effectiveBox.x + effectiveBox.width / 2}
              y={effectiveBox.y - 7}
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="700"
              letterSpacing="0.8"
              fill={lightFabric ? '#6d6b63' : '#d6d4cc'}
            >
              PRINT AREA {effectiveBox.widthLabel}
            </text>
          </g>
        )}

        {/* ================================================================= */}
        {/* LAYER 3 (PREVIEW MODE): PROJECTED NORMALIZED ARTWORK ON GARMENT   */}
        {/* ================================================================= */}
        {mode === 'preview' && normalizedArt.length > 0 && (
          <g
            id="layer3-preview-projected-art"
            clipPath={`url(#pfPreviewClip-${activeTab})`}
            transform={
              spec.previewBox.rotateDeg
                ? `rotate(${spec.previewBox.rotateDeg} ${
                    effectiveBox.x + effectiveBox.width / 2
                  } ${effectiveBox.y + effectiveBox.height / 2})`
                : undefined
            }
          >
            {normalizedArt.map((item) => {
              const cx = effectiveBox.x + item.nx * effectiveBox.width;
              const cy = effectiveBox.y + item.ny * effectiveBox.height;
              const w = Math.max(2, item.nw * effectiveBox.width);
              const h = Math.max(2, item.nh * effectiveBox.height);
              const rotateTransform = `rotate(${item.angle || 0} ${cx} ${cy})`;

              if (item.type === 'image' && item.src) {
                return (
                  <image
                    key={item.id}
                    href={item.src}
                    x={cx - w / 2}
                    y={cy - h / 2}
                    width={w}
                    height={h}
                    preserveAspectRatio="none"
                    opacity={item.opacity ?? 1}
                    transform={rotateTransform}
                    style={{
                      mixBlendMode: lightFabric ? 'multiply' : 'normal',
                    }}
                  />
                );
              }

              if (item.type === 'text' && item.text) {
                const fontSize = Math.max(6, (item.fontSizeRatio || 0.08) * effectiveBox.height);
                return (
                  <text
                    key={item.id}
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={item.fill || '#000000'}
                    fontFamily={item.fontFamily || 'Inter, sans-serif'}
                    fontWeight={item.fontWeight || 600}
                    fontStyle={item.fontStyle || 'normal'}
                    fontSize={fontSize}
                    opacity={item.opacity ?? 1}
                    transform={rotateTransform}
                  >
                    {item.text}
                  </text>
                );
              }

              return null;
            })}

          </g>
        )}
      </svg>
    </div>
  );
};
