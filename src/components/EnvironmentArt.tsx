import React, { useId } from 'react';
import type { EnvironmentId } from '../theme/themes';

// Reusable botanical peony + cherry blossom branch SVG cluster positioned in a
// 260x200 corner viewBox; rotated/mirrored cleanly across all 4 corners of the
// Chinoiserie linen mat.
const ChinoiserieCornerArt: React.FC<{ className: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 280 210" aria-hidden="true">
        {/* Flowing stems & cherry blossom twigs */}
        <path d="M8 178 Q58 140 120 96 Q178 58 248 24" fill="none" stroke="#6d523d" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M52 146 Q104 148 164 118" fill="none" stroke="#6d523d" strokeWidth="2" strokeLinecap="round" />
        <path d="M126 92 Q154 44 196 14" fill="none" stroke="#6d523d" strokeWidth="1.8" strokeLinecap="round" />

        {/* Layered sage & emerald botanical leaves */}
        <g fill="#4d7f63" stroke="#2d543e" strokeWidth="1">
            <path d="M70 124 Q88 94 114 96 Q102 122 70 124 Z" />
            <path d="M104 112 Q128 118 144 138 Q116 138 104 112 Z" fill="#639678" />
            <path d="M148 76 Q174 58 198 66 Q180 88 148 76 Z" />
            <path d="M36 92 Q54 62 78 66 Q66 94 36 92 Z" fill="#6a9e7e" />
            <path d="M174 112 Q196 98 214 106 Q198 122 174 112 Z" fill="#6a9e7e" />
        </g>

        {/* Hero multi-layered pink peony */}
        <g transform="translate(64, 58)">
            <ellipse cx="0" cy="-18" rx="18" ry="14" fill="#f2a7b4" stroke="#bd5c6f" strokeWidth="1" />
            <ellipse cx="18" cy="-8" rx="17" ry="13" transform="rotate(32 18 -8)" fill="#f6bac5" stroke="#bd5c6f" strokeWidth="1" />
            <ellipse cx="15" cy="14" rx="17" ry="13" transform="rotate(72 15 14)" fill="#ee9aa9" stroke="#bd5c6f" strokeWidth="1" />
            <ellipse cx="-8" cy="18" rx="17" ry="13" transform="rotate(-55 -8 18)" fill="#f6bac5" stroke="#bd5c6f" strokeWidth="1" />
            <ellipse cx="-19" cy="-4" rx="17" ry="13" transform="rotate(-25 -19 -4)" fill="#f2a7b4" stroke="#bd5c6f" strokeWidth="1" />
            <circle cx="0" cy="0" r="14" fill="#f9cdd5" stroke="#c7687b" strokeWidth="1" />
            <circle cx="0" cy="0" r="7" fill="#eab54d" />
            <circle cx="-3" cy="-2" r="1.5" fill="#9c6a12" />
            <circle cx="3" cy="-1" r="1.5" fill="#9c6a12" />
            <circle cx="0" cy="3" r="1.5" fill="#9c6a12" />
        </g>

        {/* Secondary blush peony */}
        <g transform="translate(124, 122) scale(0.72)">
            <circle cx="-12" cy="-8" r="14" fill="#f5b8c3" stroke="#be6173" strokeWidth="1.2" />
            <circle cx="12" cy="-8" r="14" fill="#f8ccd4" stroke="#be6173" strokeWidth="1.2" />
            <circle cx="0" cy="12" r="15" fill="#f1a2b1" stroke="#be6173" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="11" fill="#fadbe1" stroke="#be6173" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="5" fill="#eab54d" />
        </g>

        {/* Small cherry blossoms along outer twig */}
        {[
            { x: 184, y: 48, s: 0.78 },
            { x: 222, y: 30, s: 0.65 },
            { x: 248, y: 54, s: 0.55 },
            { x: 162, y: 112, s: 0.62 },
        ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
                {[0, 72, 144, 216, 288].map(a => (
                    <ellipse key={a} cx="0" cy="-9" rx="5.5" ry="7.5" transform={`rotate(${a})`}
                        fill="#fbd8df" stroke="#c86b7f" strokeWidth="0.9" />
                ))}
                <circle cx="0" cy="0" r="3.5" fill="#eab54d" />
            </g>
        ))}

        {/* Small sky-blue forget-me-not accents */}
        <g transform="translate(32, 128) scale(0.75)">
            {[0, 72, 144, 216, 288].map(a => (
                <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 7} cy={-Math.cos((a * Math.PI) / 180) * 7} r="4.5"
                    fill="#8eb8e5" stroke="#4774a8" strokeWidth="0.9" />
            ))}
            <circle cx="0" cy="0" r="3" fill="#f4ca64" />
        </g>
    </svg>
);

// Japanese wave + cloud scroll corner filigree in stitched gold thread for Storybook Woodblock
const StorybookCornerArt: React.FC<{ className: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 220 180" aria-hidden="true">
        <g fill="none" stroke="#e4bc63" strokeLinecap="round" strokeLinejoin="round">
            {/* Layered seigaiha ocean wave arcs */}
            <path d="M12 165 Q48 118 96 142 Q128 118 164 148" strokeWidth="2.2" opacity="0.85" />
            <path d="M12 145 Q42 98 84 124 Q112 96 144 126" strokeWidth="1.7" opacity="0.7" />
            <path d="M12 124 Q34 86 68 106" strokeWidth="1.4" opacity="0.58" />
            {/* Swirled golden cloud tendrils */}
            <path d="M16 74 Q42 42 74 58 Q96 34 128 46 Q150 22 182 30" strokeWidth="2.1" opacity="0.88" />
            <path d="M74 58 Q88 68 82 78 Q72 86 64 76" strokeWidth="1.6" opacity="0.78" />
            <path d="M128 46 Q142 54 136 64 Q126 70 120 62" strokeWidth="1.5" opacity="0.72" />
            <path d="M16 42 Q42 18 76 28 Q98 14 130 18" strokeWidth="1.6" opacity="0.7" />
            {/* Subtle corner wave crests */}
            <circle cx="26" cy="24" r="3" fill="#e4bc63" opacity="0.65" />
            <circle cx="192" cy="24" r="2.2" fill="#e4bc63" opacity="0.55" />
            <circle cx="28" cy="156" r="2.2" fill="#e4bc63" opacity="0.55" />
        </g>
    </svg>
);

// Terracotta mid-century geometric border with inlaid diamond medallions for Palm Springs
const PalmSpringsMatOverlay: React.FC = () => (
    <div className="ps-mat-overlay" aria-hidden="true">
        <svg className="ps-border-svg" viewBox="0 0 1200 760" preserveAspectRatio="none">
            {/* Terracotta outer woven carpet band */}
            <rect x="16" y="16" width="1168" height="728" rx="18" fill="none" stroke="#d86c43" strokeWidth="92" />
            <rect x="62" y="62" width="1076" height="636" rx="10" fill="none" stroke="#f7f1e1" strokeWidth="3.5" />
            <rect x="16" y="16" width="1168" height="728" rx="18" fill="none" stroke="#3b979c" strokeWidth="3" strokeDasharray="6 4" opacity="0.7" />

            {/* 4 Corner Sunburst Starbursts */}
            {[
                { cx: 58, cy: 58 },
                { cx: 1142, cy: 58 },
                { cx: 58, cy: 702 },
                { cx: 1142, cy: 702 },
            ].map((p, i) => (
                <g key={i} transform={`translate(${p.cx}, ${p.cy})`}>
                    <circle r="13" fill="#f4cb58" />
                    {Array.from({ length: 12 }).map((_, r) => (
                        <line key={r} x1="0" y1="-16" x2="0" y2="-28" stroke="#f4cb58" strokeWidth="3.2" strokeLinecap="round"
                            transform={`rotate(${r * 30})`} />
                    ))}
                </g>
            ))}

            {/* Horizontal geometric diamonds along top & bottom bands */}
            {[170, 290, 410, 790, 910, 1030].map((x, idx) => (
                <g key={`h-${x}`}>
                    {[38, 722].map(y => (
                        <g key={y} transform={`translate(${x}, ${y})`}>
                            <polygon points="0,-19 32,0 0,19 -32,0"
                                fill={idx % 2 === 0 ? '#3fa5a9' : '#f4cb58'} stroke="#f7f1e1" strokeWidth="2.5" />
                            <polygon points="0,-9 15,0 0,9 -15,0"
                                fill={idx % 2 === 0 ? '#f7f1e1' : '#e65a4f'} />
                        </g>
                    ))}
                </g>
            ))}

            {/* Vertical geometric diamonds along left & right bands */}
            {[175, 295, 465, 585].map((y, idx) => (
                <g key={`v-${y}`}>
                    {[38, 1162].map(x => (
                        <g key={x} transform={`translate(${x}, ${y})`}>
                            <polygon points="0,-28 19,0 0,28 -19,0"
                                fill={idx % 2 === 0 ? '#f4cb58' : '#3fa5a9'} stroke="#f7f1e1" strokeWidth="2.5" />
                            <polygon points="0,-13 9,0 0,13 -9,0"
                                fill="#f7f1e1" />
                        </g>
                    ))}
                </g>
            ))}

            {/* Sunlit mid-century arch + rising sun at bottom-center border */}
            <g transform="translate(600, 722)">
                <path d="M-86 38 A86 64 0 0 1 86 38 Z" fill="#e65a4f" opacity="0.88" />
                <path d="M-52 38 A52 40 0 0 1 52 38 Z" fill="#f4cb58" />
                {[-54, -36, -18, 0, 18, 36, 54].map(deg => (
                    <line key={deg} x1="0" y1="-26" x2="0" y2="-46" stroke="#f4cb58" strokeWidth="3.5" strokeLinecap="round"
                        transform={`rotate(${deg})`} />
                ))}
            </g>
        </svg>
    </div>
);

export const MatDecorationLayer: React.FC<{ matId: string }> = ({ matId }) => {
    if (matId === 'chinoiserie') {
        return (
            <div className="mat-decor-layer chinoiserie-decor" aria-hidden="true">
                <ChinoiserieCornerArt className="mat-corner corner-tl" />
                <ChinoiserieCornerArt className="mat-corner corner-tr" />
                <ChinoiserieCornerArt className="mat-corner corner-bl" />
                <ChinoiserieCornerArt className="mat-corner corner-br" />
                <span className="mat-compass compass-n">N</span>
                <span className="mat-compass compass-e">E</span>
                <span className="mat-compass compass-s">S</span>
                <span className="mat-compass compass-w">W</span>
            </div>
        );
    }

    if (matId === 'palm-springs') {
        return (
            <div className="mat-decor-layer palm-springs-decor" aria-hidden="true">
                <PalmSpringsMatOverlay />
            </div>
        );
    }

    if (matId === 'storybook') {
        return (
            <div className="mat-decor-layer storybook-decor" aria-hidden="true">
                <StorybookCornerArt className="mat-corner corner-tl" />
                <StorybookCornerArt className="mat-corner corner-tr" />
                <StorybookCornerArt className="mat-corner corner-bl" />
                <StorybookCornerArt className="mat-corner corner-br" />
            </div>
        );
    }

    return null;
};

// Scalloped 10-lobe cream-porcelain dish with sage/jade edge trim matching the
// Chinoiserie Garden Party render.
export const ChinoiserieDiscardDish: React.FC = () => (
    <svg className="chinoiserie-dish-svg" viewBox="0 0 360 230" preserveAspectRatio="none" aria-hidden="true">
        <defs>
            <radialGradient id="dishPorcelain" cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#fdfbf4" />
                <stop offset="72%" stopColor="#f2ecdc" />
                <stop offset="100%" stopColor="#dfd6c0" />
            </radialGradient>
        </defs>
        {/* Soft drop shadow on the linen mat */}
        <path
            d="M44 64 C52 24, 108 12, 146 26 C166 10, 194 10, 214 26 C252 12, 308 24, 316 64 C350 84, 350 150, 316 170 C308 208, 252 218, 214 204 C194 220, 166 220, 146 204 C108 218, 52 208, 44 170 C10 150, 10 84, 44 64 Z"
            fill="rgba(26, 44, 34, 0.24)"
            transform="translate(0, 7)"
        />
        {/* Outer sage rim + cream body */}
        <path
            d="M44 64 C52 24, 108 12, 146 26 C166 10, 194 10, 214 26 C252 12, 308 24, 316 64 C350 84, 350 150, 316 170 C308 208, 252 218, 214 204 C194 220, 166 220, 146 204 C108 218, 52 208, 44 170 C10 150, 10 84, 44 64 Z"
            fill="url(#dishPorcelain)"
            stroke="#599178"
            strokeWidth="5"
        />
        {/* Inner recessed lip hairline */}
        <path
            d="M54 70 C62 34, 112 24, 148 36 C166 22, 194 22, 212 36 C248 24, 298 34, 306 70 C336 88, 336 146, 306 164 C298 198, 248 206, 212 194 C194 208, 166 208, 148 194 C112 206, 62 198, 54 164 C24 146, 24 88, 54 70 Z"
            fill="none"
            stroke="rgba(89, 145, 120, 0.35)"
            strokeWidth="2"
        />
    </svg>
);

export const OpponentAvatar: React.FC<{
    env: EnvironmentId | 'custom';
    position: 'across' | 'left' | 'right';
    name: string;
}> = ({ env, position, name }) => {
    const rawId = useId();
    const clipId = `av-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

    if (env === 'custom') {
        const initial = name.trim().slice(0, 1).toUpperCase() || '?';
        return (
            <span className="opponent-avatar-badge is-initial" aria-hidden="true">
                {initial}
            </span>
        );
    }

    return (
        <span className={`opponent-avatar-badge env-${env}`} aria-hidden="true">
            <svg viewBox="0 0 64 64" className="opponent-avatar-svg">
                <defs>
                    <clipPath id={clipId}>
                        <circle cx="32" cy="32" r="28" />
                    </clipPath>
                </defs>

                {env === 'chinoiserie' && (
                    <g clipPath={`url(#${clipId})`}>
                        <circle cx="32" cy="32" r="28" fill="#d9ece5" />
                        {position === 'across' && (
                            <>
                                {/* Smiling young man in tan jacket */}
                                <path d="M12 64 Q16 44 32 44 Q48 44 52 64 Z" fill="#b7895c" />
                                <path d="M26 44 L32 52 L38 44 Z" fill="#fffaf0" />
                                <rect x="27" y="36" width="10" height="10" rx="4" fill="#eec0a2" />
                                <ellipse cx="32" cy="27" rx="11.5" ry="13.5" fill="#f3cab0" />
                                <path d="M19 25 Q20 11 32 11 Q44 11 45 25 Q40 17 32 18 Q23 17 19 25 Z" fill="#4f3324" />
                                <circle cx="27" cy="26" r="1.6" fill="#2d2018" />
                                <circle cx="37" cy="26" r="1.6" fill="#2d2018" />
                                <path d="M28 33 Q32 36 36 33" fill="none" stroke="#a65b4c" strokeWidth="1.8" strokeLinecap="round" />
                            </>
                        )}
                        {position === 'left' && (
                            <>
                                {/* Woman with yellow collar & pink hair blossom */}
                                <path d="M11 64 Q16 44 32 44 Q48 44 53 64 Z" fill="#e9bd4f" />
                                <rect x="27" y="36" width="10" height="10" rx="4" fill="#f2c6ac" />
                                <path d="M18 39 Q18 13 32 13 Q46 13 46 39 Z" fill="#3a2621" />
                                <ellipse cx="32" cy="28" rx="11" ry="12.5" fill="#f6d2bc" />
                                <path d="M21 24 Q28 16 42 23 Q36 13 24 17 Z" fill="#3a2621" />
                                <circle cx="27" cy="27" r="1.6" fill="#2c1d19" />
                                <circle cx="37" cy="27" r="1.6" fill="#2c1d19" />
                                <path d="M28 34 Q32 37 36 34" fill="none" stroke="#c95b68" strokeWidth="1.8" strokeLinecap="round" />
                                <circle cx="43" cy="21" r="4.5" fill="#f27d93" />
                                <circle cx="43" cy="21" r="1.8" fill="#fae078" />
                            </>
                        )}
                        {position === 'right' && (
                            <>
                                {/* Smiling man in floral aqua collar */}
                                <path d="M12 64 Q16 44 32 44 Q48 44 52 64 Z" fill="#3b7e8c" />
                                <rect x="27" y="36" width="10" height="10" rx="4" fill="#e5b090" />
                                <ellipse cx="32" cy="27" rx="11.5" ry="13.5" fill="#ebb99b" />
                                <path d="M19 25 Q21 10 33 11 Q44 12 45 25 Q39 17 31 18 Q24 18 19 25 Z" fill="#3e271d" />
                                <circle cx="27" cy="26" r="1.6" fill="#281a14" />
                                <circle cx="37" cy="26" r="1.6" fill="#281a14" />
                                <path d="M28 33 Q32 36 36 33" fill="none" stroke="#9e5344" strokeWidth="1.8" strokeLinecap="round" />
                            </>
                        )}
                    </g>
                )}

                {env === 'palm-springs' && (
                    <g clipPath={`url(#${clipId})`}>
                        {position === 'across' && (
                            <>
                                {/* Retro woman with chic bob & white cat-eye sunglasses */}
                                <circle cx="32" cy="32" r="28" fill="#54b6ba" />
                                <path d="M12 64 Q18 45 32 45 Q46 45 52 64 Z" fill="#2b5563" />
                                <path d="M18 38 Q18 11 32 11 Q46 11 46 38 Z" fill="#5e3222" />
                                <ellipse cx="32" cy="29" rx="11" ry="12.5" fill="#f3c6a8" />
                                {/* White cat-eye sunglasses */}
                                <path d="M19 23 L29 25 L28 31 Q23 33 20 28 Z" fill="#1e293b" stroke="#ffffff" strokeWidth="2.2" />
                                <path d="M45 23 L35 25 L36 31 Q41 33 44 28 Z" fill="#1e293b" stroke="#ffffff" strokeWidth="2.2" />
                                <line x1="29" y1="26" x2="35" y2="26" stroke="#ffffff" strokeWidth="2" />
                                <path d="M28 36 Q32 38.5 36 36" fill="none" stroke="#c84b44" strokeWidth="2" strokeLinecap="round" />
                            </>
                        )}
                        {position === 'left' && (
                            <>
                                {/* Retro guy on sunlit turquoise */}
                                <circle cx="32" cy="32" r="28" fill="#63bfc3" />
                                <path d="M12 64 Q17 44 32 44 Q47 44 52 64 Z" fill="#d96b43" />
                                <rect x="27" y="36" width="10" height="9" rx="3" fill="#e8b28d" />
                                <ellipse cx="32" cy="27" rx="11" ry="13" fill="#f0bf9e" />
                                <path d="M20 23 Q22 10 34 11 Q44 12 44 23 Q38 16 28 17 Z" fill="#613722" />
                                <circle cx="27" cy="26" r="1.7" fill="#1f2937" />
                                <circle cx="37" cy="26" r="1.7" fill="#1f2937" />
                                <path d="M27 33 Q32 37 37 33" fill="#ffffff" stroke="#a64f3b" strokeWidth="1.2" />
                            </>
                        )}
                        {position === 'right' && (
                            <>
                                {/* Retro woman with teal cat-eye glasses on coral */}
                                <circle cx="32" cy="32" r="28" fill="#e87958" />
                                <path d="M12 64 Q17 45 32 45 Q47 45 52 64 Z" fill="#328d94" />
                                <path d="M18 37 Q18 11 32 11 Q46 11 46 37 Z" fill="#4f291c" />
                                <ellipse cx="32" cy="29" rx="11" ry="12.5" fill="#f5ccb2" />
                                <path d="M19 23 L29 25 L28 31 Q23 33 20 28 Z" fill="#13252d" stroke="#53d6d9" strokeWidth="2.2" />
                                <path d="M45 23 L35 25 L36 31 Q41 33 44 28 Z" fill="#13252d" stroke="#53d6d9" strokeWidth="2.2" />
                                <line x1="29" y1="26" x2="35" y2="26" stroke="#53d6d9" strokeWidth="2" />
                                <path d="M28 36 Q32 38.5 36 36" fill="none" stroke="#c84b44" strokeWidth="2" strokeLinecap="round" />
                            </>
                        )}
                    </g>
                )}

                {env === 'storybook' && (
                    <g clipPath={`url(#${clipId})`}>
                        <circle cx="32" cy="32" r="28" fill="#234843" />
                        {position === 'across' && (
                            <>
                                {/* Wise Owl with round spectacles */}
                                <ellipse cx="32" cy="38" rx="18" ry="20" fill="#8b623f" />
                                <ellipse cx="32" cy="44" rx="11" ry="13" fill="#e5d0ad" />
                                <polygon points="15,20 22,12 25,22" fill="#6f4c2e" />
                                <polygon points="49,20 42,12 39,22" fill="#6f4c2e" />
                                <circle cx="24" cy="28" r="8" fill="#f6ead3" stroke="#593c23" strokeWidth="1.5" />
                                <circle cx="40" cy="28" r="8" fill="#f6ead3" stroke="#593c23" strokeWidth="1.5" />
                                <circle cx="24" cy="28" r="3" fill="#1e1914" />
                                <circle cx="40" cy="28" r="3" fill="#1e1914" />
                                <circle cx="24" cy="28" r="7" fill="none" stroke="#d4af37" strokeWidth="1.6" />
                                <circle cx="40" cy="28" r="7" fill="none" stroke="#d4af37" strokeWidth="1.6" />
                                <line x1="31" y1="28" x2="33" y2="28" stroke="#d4af37" strokeWidth="1.6" />
                                <polygon points="29,33 35,33 32,39" fill="#df912a" />
                            </>
                        )}
                        {position === 'left' && (
                            <>
                                {/* Cozy Badger holding a warm teacup */}
                                <path d="M12 64 Q16 42 32 42 Q48 42 52 64 Z" fill="#9c6c39" />
                                <ellipse cx="32" cy="31" rx="15" ry="13.5" fill="#f5efe2" />
                                <path d="M20 20 Q23 28 24 38 L17 35 Q16 25 20 20 Z" fill="#2c2a29" />
                                <path d="M44 20 Q41 28 40 38 L47 35 Q48 25 44 20 Z" fill="#2c2a29" />
                                <circle cx="19" cy="18" r="4" fill="#3a3634" />
                                <circle cx="45" cy="18" r="4" fill="#3a3634" />
                                <circle cx="25" cy="28" r="2" fill="#181512" />
                                <circle cx="39" cy="28" r="2" fill="#181512" />
                                <ellipse cx="32" cy="36" rx="3.2" ry="2.2" fill="#181512" />
                                {/* Tiny ceramic teacup */}
                                <rect x="26" y="47" width="12" height="10" rx="2" fill="#639a93" stroke="#e4bc63" strokeWidth="1.2" />
                            </>
                        )}
                        {position === 'right' && (
                            <>
                                {/* Smiling Red Panda */}
                                <path d="M13 64 Q17 44 32 44 Q47 44 51 64 Z" fill="#5e3a28" />
                                <circle cx="19" cy="19" r="6" fill="#d96a2b" />
                                <circle cx="45" cy="19" r="6" fill="#d96a2b" />
                                <circle cx="19" cy="19" r="3.2" fill="#faeed7" />
                                <circle cx="45" cy="19" r="3.2" fill="#faeed7" />
                                <ellipse cx="32" cy="31" rx="15.5" ry="13.5" fill="#d96a2b" />
                                <ellipse cx="25" cy="28" rx="4.5" ry="3.8" fill="#faeed7" />
                                <ellipse cx="39" cy="28" rx="4.5" ry="3.8" fill="#faeed7" />
                                <ellipse cx="32" cy="36" rx="7" ry="5.5" fill="#faeed7" />
                                <circle cx="25" cy="28" r="1.9" fill="#1c1510" />
                                <circle cx="39" cy="28" r="1.9" fill="#1c1510" />
                                <ellipse cx="32" cy="34.5" rx="2.8" ry="2" fill="#1c1510" />
                                <path d="M29 38 Q32 40.5 35 38" fill="none" stroke="#5e3a28" strokeWidth="1.5" strokeLinecap="round" />
                            </>
                        )}
                    </g>
                )}

                {/* Frame ring */}
                <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke={env === 'palm-springs' ? '#ffffff' : '#d8b458'}
                    strokeWidth="3.5"
                />
            </svg>
        </span>
    );
};
