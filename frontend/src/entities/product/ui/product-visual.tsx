import React, { useState, useEffect } from 'react';

interface ProductVisualProps {
  type?: 'laptop' | 'gpu' | 'cpu' | 'monitor' | 'keyboard' | 'mouse' | 'headset' | 'ssd' | 'ram' | 'desktop' | 'router';
  productId?: string;
  imageUrl?: string;
  alt?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark';
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  type = 'laptop',
  productId,
  imageUrl,
  alt,
  className = '',
  size = 'md',
  variant = 'light'
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-full h-44',
    lg: 'w-full h-64',
    xl: 'w-full h-80'
  };

  const isDark = variant === 'dark';

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-xl select-none transition-all duration-300 ${sizeClasses[size]} ${
          isDark ? 'bg-zinc-900/40' : 'bg-slate-100/60'
        } ${className}`}
      >
        <img
          src={imageUrl}
          alt={alt || 'Producto DataComp'}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  // Determine specific product visual if productId provided
  const isVictusLaptop = productId === 'prod-hp-victus-16';
  const isRogLaptop = productId === 'prod-rog-strix-g16' || (!isVictusLaptop && type === 'laptop');
  const isTufGpu = type === 'gpu';
  const isRyzenCpu = type === 'cpu';
  const isMonitor = type === 'monitor';
  const isSsd = type === 'ssd';
  const isRam = type === 'ram';
  const isKeyboard = type === 'keyboard';
  const isMouse = type === 'mouse';
  const isHeadset = type === 'headset';
  const isDesktop = type === 'desktop';
  const isRouter = type === 'router';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl select-none transition-all duration-300 ${sizeClasses[size]} ${
        isDark ? 'bg-transparent text-white' : 'bg-transparent text-slate-800'
      } ${className}`}
    >
      {/* 1. ASUS ROG STRIX G16 GAMING LAPTOP */}
      {isRogLaptop && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-h-40 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          {/* Desk shadow */}
          <ellipse cx="160" cy="198" rx="120" ry="8" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />

          {/* Bottom chassis base */}
          <path
            d="M 36 172 L 284 172 L 270 190 L 50 190 Z"
            fill="url(#rogChassisGrad)"
            stroke="#1E293B"
            strokeWidth="1.2"
          />
          {/* Front RGB Lightbar */}
          <path d="M 60 188 L 260 188 L 256 190 L 64 190 Z" fill="url(#rogRgbBar)" />
          {/* Front opening notch */}
          <rect x="146" y="172" width="28" height="3" rx="1.5" fill="#64748B" />

          {/* Keyboard deck */}
          <path
            d="M 44 140 L 276 140 L 282 172 L 38 172 Z"
            fill="#181824"
            stroke="#262638"
            strokeWidth="1"
          />
          {/* Trackpad */}
          <rect
            x="132"
            y="173"
            width="56"
            height="14"
            rx="2"
            fill="#232334"
            stroke="#38384E"
            strokeWidth="0.8"
          />

          {/* RGB Keyboard layout */}
          <g opacity="0.95">
            {[144, 150, 156, 162, 168].map((y, rowIdx) => (
              <g key={rowIdx}>
                {Array.from({ length: 18 }).map((_, colIdx) => {
                  const x = 54 + colIdx * 11.8;
                  const isSpacebar = rowIdx === 4 && colIdx >= 5 && colIdx <= 11;
                  if (rowIdx === 4 && colIdx > 5 && colIdx <= 11) return null;
                  const width = isSpacebar ? 76 : 9.5;
                  const keyColors = ['#EC4899', '#A855F7', '#3B82F6', '#06B6D4', '#10B981'];
                  const color = keyColors[(rowIdx + colIdx) % keyColors.length];
                  return (
                    <rect
                      key={colIdx}
                      x={x}
                      y={y}
                      width={width}
                      height="4.5"
                      rx="1"
                      fill="#0B0B12"
                      stroke={color}
                      strokeWidth="0.7"
                    />
                  );
                })}
              </g>
            ))}
          </g>

          {/* Display Lid / Screen Glass */}
          <path
            d="M 48 24 L 272 24 L 278 140 L 42 140 Z"
            fill="#09090F"
            stroke="#1E293B"
            strokeWidth="1.5"
          />
          {/* Thin Screen Bezels */}
          <path d="M 52 28 L 268 28 L 274 136 L 46 136 Z" fill="#04040A" />

          {/* Display Screen with ROG Wallpaper */}
          <path d="M 54 30 L 266 30 L 272 134 L 48 134 Z" fill="url(#rogScreenWallpaper)" />

          {/* ROG Stylized Eye Logo on Screen */}
          <g transform="translate(160, 82) scale(0.65)" filter="url(#rogGlow)">
            {/* ROG Left Brow */}
            <path
              d="M -50 -25 C -20 -35 15 -25 45 -5 L 35 2 C 10 -15 -18 -22 -44 -14 Z"
              fill="#FF0055"
            />
            {/* ROG Right Pupil Slash */}
            <path
              d="M -30 5 C 0 -12 32 -10 50 15 L 42 22 C 28 0 2 -2 -24 12 Z"
              fill="#00F0FF"
            />
            {/* Center geometric shard */}
            <polygon points="-15,0 15,-10 25,5 -5,12" fill="#FFFFFF" opacity="0.9" />
          </g>

          {/* ROG Brand microtext */}
          <text
            x="160"
            y="114"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7"
            fontWeight="900"
            letterSpacing="2.5"
            opacity="0.9"
          >
            REPUBLIC OF GAMERS
          </text>
          {/* Subtle screen glossy sheen */}
          <path
            d="M 54 30 L 160 30 L 80 134 L 48 134 Z"
            fill="url(#glossySheen)"
            opacity="0.25"
          />
          {/* Webcam dot */}
          <circle cx="160" cy="26" r="1.2" fill="#475569" />
        </svg>
      )}

      {/* 2. HP VICTUS 16 GAMING LAPTOP */}
      {isVictusLaptop && (
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full max-h-40 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="160" cy="198" rx="120" ry="8" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />

          {/* Mica silver chassis base */}
          <path
            d="M 38 174 L 282 174 L 268 191 L 52 191 Z"
            fill="#2A2E39"
            stroke="#1E222D"
            strokeWidth="1.2"
          />
          {/* Front lip */}
          <rect x="144" y="174" width="32" height="2" rx="1" fill="#64748B" />

          {/* Keyboard deck */}
          <path
            d="M 46 142 L 274 142 L 280 174 L 40 174 Z"
            fill="#1E222D"
            stroke="#333846"
            strokeWidth="1"
          />
          {/* Trackpad */}
          <rect
            x="130"
            y="175"
            width="60"
            height="13"
            rx="2"
            fill="#272D3B"
            stroke="#3E465A"
            strokeWidth="0.8"
          />

          {/* Keyboard keys */}
          <g opacity="0.9">
            {[146, 152, 158, 164, 170].map((y, rowIdx) => (
              <g key={rowIdx}>
                {Array.from({ length: 18 }).map((_, colIdx) => {
                  const x = 56 + colIdx * 11.6;
                  const isSpacebar = rowIdx === 4 && colIdx >= 5 && colIdx <= 11;
                  if (rowIdx === 4 && colIdx > 5 && colIdx <= 11) return null;
                  const width = isSpacebar ? 74 : 9.2;
                  return (
                    <rect
                      key={colIdx}
                      x={x}
                      y={y}
                      width={width}
                      height="4.5"
                      rx="1"
                      fill="#12151D"
                      stroke="#0EA5E9"
                      strokeWidth="0.5"
                    />
                  );
                })}
              </g>
            ))}
          </g>

          {/* Display Lid */}
          <path
            d="M 50 26 L 270 26 L 276 142 L 44 142 Z"
            fill="#181B22"
            stroke="#2B303C"
            strokeWidth="1.5"
          />
          {/* Screen Glass */}
          <path d="M 54 30 L 266 30 L 272 138 L 48 138 Z" fill="#0A0D14" />
          {/* Victus Screen Wallpaper */}
          <path d="M 56 32 L 264 32 L 270 136 L 50 136 Z" fill="url(#victusScreenWallpaper)" />

          {/* Iconic VICTUS "V" geometric logo */}
          <g transform="translate(160, 84) scale(0.85)" filter="url(#victusGlow)">
            {/* Left wing of V */}
            <polygon points="-36,-30 -16,-30 0,18 -10,18" fill="#0284C7" />
            {/* Right wing of V */}
            <polygon points="36,-30 16,-30 0,18 10,18" fill="#38BDF8" />
            {/* Center geometric reflection */}
            <polygon points="-8,-5 8,-5 0,14" fill="#FFFFFF" opacity="0.8" />
          </g>

          <text
            x="160"
            y="118"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="8"
            fontWeight="800"
            letterSpacing="3"
            opacity="0.9"
          >
            VICTUS 16
          </text>
        </svg>
      )}

      {/* 3. ASUS TUF GAMING RTX 5070 GRAPHICS CARD */}
      {isTufGpu && (
        <svg
          viewBox="0 0 320 200"
          className="w-full h-full max-h-40 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          {/* Soft drop shadow */}
          <ellipse cx="160" cy="178" rx="135" ry="9" fill="rgba(15,23,42,0.15)" filter="blur(2px)" />

          {/* PCIe Gold contact fingers & PCB */}
          <rect x="70" y="152" width="100" height="12" fill="#B45309" rx="1.5" />
          <g>
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1={74 + i * 4}
                y1="154"
                x2={74 + i * 4}
                y2="162"
                stroke="#FBBF24"
                strokeWidth="1.8"
              />
            ))}
          </g>

          {/* Backplate / PCB base */}
          <rect
            x="28"
            y="42"
            width="264"
            height="112"
            rx="8"
            fill="#1E232B"
            stroke="#333A48"
            strokeWidth="1.5"
          />

          {/* TUF Rugged Aluminum Heatsink Shroud */}
          <path
            d="M 32 46 L 288 46 L 284 150 L 36 150 Z"
            fill="url(#tufArmorGrad)"
            stroke="#475163"
            strokeWidth="1.2"
          />

          {/* Heatsink fin vents */}
          <g opacity="0.35">
            {Array.from({ length: 32 }).map((_, i) => (
              <line
                key={i}
                x1={40 + i * 7.6}
                y1="50"
                x2={40 + i * 7.6}
                y2="146"
                stroke="#0F172A"
                strokeWidth="1.5"
              />
            ))}
          </g>

          {/* TUF Gaming Geometric Accents & Screws */}
          <rect x="42" y="52" width="236" height="92" rx="6" fill="#141820" />
          <polygon points="50,56 70,56 60,66 40,66" fill="#D97706" opacity="0.8" />
          <polygon points="270,140 250,140 260,130 280,130" fill="#D97706" opacity="0.8" />

          {/* Triple Axial-tech Fans */}
          {[82, 160, 238].map((cx, idx) => (
            <g key={idx}>
              {/* Fan outer bezel */}
              <circle
                cx={cx}
                cy="98"
                r="35"
                fill="#0A0C10"
                stroke="#374151"
                strokeWidth="2"
              />
              <circle cx={cx} cy="98" r="33" fill="url(#fanShine)" />

              {/* Fan sculpted blades */}
              {Array.from({ length: 9 }).map((_, bIdx) => {
                const angle = (bIdx * 360) / 9;
                return (
                  <path
                    key={bIdx}
                    d={`M ${cx} ${98} Q ${cx + 18} ${98 - 14} ${cx + 28} ${98 - 2}`}
                    fill="none"
                    stroke="#2D3748"
                    strokeWidth="5"
                    strokeLinecap="round"
                    transform={`rotate(${angle} ${cx} 98)`}
                  />
                );
              })}

              {/* Center Hub with TUF Logo / Brushed Metal */}
              <circle
                cx={cx}
                cy="98"
                r="11"
                fill="url(#tufHubMetal)"
                stroke="#64748B"
                strokeWidth="1"
              />
              <circle cx={cx} cy="98" r="7" fill="#1E293B" />
              {/* TUF Wing symbol */}
              <polygon
                points={`${cx - 4},${98 - 2} ${cx + 4},${98 - 2} ${cx},${98 + 4}`}
                fill="#F59E0B"
              />
            </g>
          ))}

          {/* Top TUF Gaming RGB Emblem */}
          <rect x="110" y="44" width="100" height="4" rx="2" fill="#F59E0B" filter="url(#goldGlow)" />
          <text
            x="160"
            y="40"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="7"
            fontWeight="900"
            letterSpacing="2.5"
          >
            TUF GAMING · GEFORCE RTX 5070
          </text>
        </svg>
      )}

      {/* 4. AMD RYZEN 7 7800X3D RETAIL BOX PACKAGING */}
      {isRyzenCpu && (
        <svg
          viewBox="0 0 240 220"
          className="w-full h-full max-h-40 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          {/* Shadow */}
          <ellipse cx="120" cy="198" rx="80" ry="8" fill="rgba(15,23,42,0.18)" filter="blur(2px)" />

          {/* 3D Isometric Retail Cube Box */}
          {/* Top Face */}
          <polygon
            points="120,24 195,54 120,84 45,54"
            fill="#1E2024"
            stroke="#2B2F38"
            strokeWidth="1"
          />
          {/* Left Dark Matte Face */}
          <polygon
            points="45,54 120,84 120,188 45,158"
            fill="#141619"
            stroke="#22262E"
            strokeWidth="1"
          />
          {/* Right Main Branded Face */}
          <polygon
            points="120,84 195,54 195,158 120,188"
            fill="url(#ryzenBoxGrad)"
            stroke="#2D323E"
            strokeWidth="1.2"
          />

          {/* Prominent Orange Cutout Window on Right Face */}
          <g transform="translate(132, 92)">
            {/* Orange Corner Flange */}
            <polygon
              points="0,0 48,0 48,58 12,58 0,46"
              fill="#FF5500"
              filter="url(#orangeGlow)"
            />
            {/* Window Glass Cutout showing Heatspreader */}
            <polygon points="6,6 42,6 42,52 16,52 6,42" fill="#0A0C0E" />
            {/* AM5 Heatspreader inside */}
            <rect
              x="12"
              y="12"
              width="24"
              height="28"
              rx="3"
              fill="url(#metalHeatspreader)"
              stroke="#CBD5E1"
              strokeWidth="0.8"
            />
            <circle cx="24" cy="26" r="4" fill="#FF5500" />
            <text x="24" y="36" textAnchor="middle" fill="#0F172A" fontSize="5" fontWeight="900">
              AMD
            </text>
          </g>

          {/* Bold White "RYZEN" Typography on Front Face */}
          <g transform="translate(130, 164) skewY(-22)">
            <text
              x="0"
              y="0"
              fill="#FFFFFF"
              fontSize="16"
              fontWeight="900"
              letterSpacing="2"
            >
              RYZEN
            </text>
          </g>

          {/* AMD Ryzen "7" Badge */}
          <g transform="translate(172, 172) skewY(-22)">
            <rect x="0" y="-12" width="16" height="15" rx="2" fill="#FF5500" />
            <text x="8" y="-1" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
              7
            </text>
          </g>

          {/* 3D V-Cache micro-badge */}
          <g transform="translate(56, 120) skewY(22)">
            <text x="0" y="0" fill="#94A3B8" fontSize="7" fontWeight="700">
              96MB 3D V-CACHE
            </text>
            <text x="0" y="10" fill="#64748B" fontSize="6" fontWeight="600">
              AM5 PROCESSOR
            </text>
          </g>
        </svg>
      )}

      {/* 5. HERO CURVED MONITOR WITH VIBRANT ART & PLANT (Hero Slide Visual) */}
      {isMonitor && (
        <svg
          viewBox="0 0 420 260"
          className="w-full h-full max-h-56 object-contain drop-shadow-lg transition-transform duration-300 group-hover:scale-102"
        >
          {/* Desk surface shadow */}
          <ellipse cx="210" cy="242" rx="170" ry="12" fill="rgba(15,23,42,0.14)" filter="blur(3px)" />

          {/* Potted Plant on Desk (Right background) */}
          <g transform="translate(340, 150)">
            {/* Plant Pot Shadow */}
            <ellipse cx="24" cy="74" rx="22" ry="5" fill="rgba(15,23,42,0.18)" />
            {/* White Ceramic Minimalist Pot */}
            <path
              d="M 6 42 L 42 42 L 38 72 L 10 72 Z"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1.2"
            />
            {/* Soil */}
            <ellipse cx="24" cy="42" rx="18" ry="4" fill="#3E2723" />
            {/* Lush green succulent leaves */}
            <path d="M 24 40 C 24 20, 10 24, 6 28 C 12 36, 20 38, 24 40 Z" fill="#2E7D32" />
            <path d="M 24 40 C 24 16, 38 18, 42 22 C 36 32, 28 36, 24 40 Z" fill="#388E3C" />
            <path d="M 24 40 C 18 10, 30 10, 24 40 Z" fill="#4CAF50" />
            <path d="M 24 40 C 12 28, 4 36, 2 44 C 10 46, 18 42, 24 40 Z" fill="#1B5E20" />
            <path d="M 24 40 C 36 28, 44 36, 46 44 C 38 46, 30 42, 24 40 Z" fill="#43A047" />
          </g>

          {/* Monitor Stand Base */}
          <ellipse cx="200" cy="238" rx="55" ry="6" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          {/* Ergonomic Metal Stand Neck */}
          <path d="M 194 236 L 206 236 L 204 150 L 196 150 Z" fill="#0F172A" stroke="#1E293B" strokeWidth="1" />

          {/* Curved Ultra-WQHD Monitor Chassis */}
          <path
            d="M 30 36 Q 200 28 370 36 L 366 172 Q 200 180 34 172 Z"
            fill="#090B10"
            stroke="#1E293B"
            strokeWidth="2"
          />
          {/* Ultra-thin screen border */}
          <path
            d="M 34 40 Q 200 32 366 40 L 362 168 Q 200 176 38 168 Z"
            fill="#030407"
          />

          {/* Screen with Vibrant Liquid Wave Wallpaper (Violet, Magenta, Warm Orange) */}
          <path
            d="M 36 42 Q 200 34 364 42 L 360 166 Q 200 174 40 166 Z"
            fill="url(#heroMonitorWallpaper)"
          />

          {/* Vibrant Fluid Abstract Wave Layers */}
          <path
            d="M 36 120 Q 140 180 230 110 T 360 80 L 360 166 Q 200 174 40 166 Z"
            fill="url(#waveVioletOrange)"
            opacity="0.9"
          />
          <path
            d="M 36 145 Q 120 70 240 130 T 360 120 L 360 166 Q 200 174 40 166 Z"
            fill="url(#waveMagenta)"
            opacity="0.8"
          />
          <path
            d="M 120 160 Q 200 80 290 140 T 360 100 L 360 166 Q 200 174 120 166 Z"
            fill="url(#wavePeachGlow)"
            opacity="0.85"
          />

          {/* Delicate Screen Sheen */}
          <path
            d="M 36 42 Q 130 38 180 42 L 80 166 Q 50 166 40 166 Z"
            fill="url(#glossySheen)"
            opacity="0.2"
          />

          {/* Monitor Chin Subtle Logo */}
          <rect x="194" y="169" width="12" height="2" rx="1" fill="#475569" />
        </svg>
      )}

      {/* 6. SSD NVMe M.2 WITH HEATSINK */}
      {isSsd && (
        <svg
          viewBox="0 0 300 160"
          className="w-full h-full max-h-36 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="150" cy="142" rx="110" ry="7" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />
          {/* PCB Plate */}
          <rect x="35" y="45" width="230" height="72" rx="6" fill="#064E3B" stroke="#047857" strokeWidth="1.2" />
          {/* PCIe Gold Pins */}
          <rect x="35" y="58" width="14" height="46" fill="#D97706" rx="2" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={36 + (i % 3) * 3} y1={60 + i * 3.4} x2={46} y2={60 + i * 3.4} stroke="#FDE047" strokeWidth="1.5" />
          ))}
          {/* Aluminum Heatsink Shroud */}
          <rect x="58" y="48" width="202" height="66" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          {/* Cooling Fins */}
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={68 + i * 10} y1="52" x2={68 + i * 10} y2="110" stroke="#1E293B" strokeWidth="2.5" />
          ))}
          {/* Brand Badge */}
          <rect x="85" y="68" width="125" height="26" rx="3" fill="#18181B" stroke="#A855F7" strokeWidth="0.8" />
          <text x="147" y="81" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="900" letterSpacing="1.5">
            SAMSUNG 990 PRO
          </text>
          <text x="147" y="90" textAnchor="middle" fill="#EC4899" fontSize="6" fontWeight="700">
            PCIe 4.0 NVMe 2TB · 7450 MB/s
          </text>
        </svg>
      )}

      {/* 7. RAM DDR5 RGB MODULES */}
      {isRam && (
        <svg
          viewBox="0 0 300 160"
          className="w-full h-full max-h-36 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="150" cy="142" rx="100" ry="6" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />
          {/* Stick 1 (Back) */}
          <g transform="translate(10, -8)">
            <rect x="40" y="55" width="210" height="70" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="1" />
            <rect x="40" y="46" width="210" height="10" rx="2" fill="url(#rogRgbBar)" opacity="0.6" />
          </g>
          {/* Stick 2 (Front) */}
          <rect x="50" y="65" width="210" height="70" rx="4" fill="#0B0F17" stroke="#475569" strokeWidth="1.2" />
          {/* Gold pins */}
          <rect x="65" y="130" width="180" height="6" fill="#D97706" />
          {Array.from({ length: 28 }).map((_, i) => (
            <line key={i} x1={68 + i * 6.2} y1="130" x2={68 + i * 6.2} y2="136" stroke="#FDE047" strokeWidth="1.5" />
          ))}
          {/* Geometric Armor Cutouts */}
          <polygon points="70,75 140,75 125,120 55,120" fill="#1E293B" opacity="0.6" />
          <polygon points="170,75 240,75 255,120 185,120" fill="#1E293B" opacity="0.6" />
          {/* Top RGB Lightbar */}
          <rect x="50" y="56" width="210" height="10" rx="3" fill="url(#rogRgbBar)" filter="url(#rogGlow)" />
          {/* Text */}
          <text x="155" y="100" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" letterSpacing="2">
            FURY BEAST DDR5
          </text>
          <text x="155" y="112" textAnchor="middle" fill="#94A3B8" fontSize="7" fontWeight="700">
            6000MHz CL36 32GB KIT
          </text>
        </svg>
      )}

      {/* 8. MECHANICAL KEYBOARD */}
      {isKeyboard && (
        <svg
          viewBox="0 0 320 180"
          className="w-full h-full max-h-36 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="160" cy="158" rx="120" ry="7" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />
          {/* Keyboard Frame */}
          <rect x="30" y="45" width="260" height="96" rx="8" fill="#1E222D" stroke="#374151" strokeWidth="1.5" />
          {/* Keys Matrix */}
          <g>
            {[52, 68, 84, 100, 116].map((y, row) => (
              <g key={row}>
                {Array.from({ length: 16 }).map((_, col) => {
                  const isSpace = row === 4 && col >= 4 && col <= 10;
                  if (row === 4 && col > 4 && col <= 10) return null;
                  const w = isSpace ? 88 : 12;
                  const x = 38 + col * 15.5;
                  const rgbColors = ['#EC4899', '#8B5CF6', '#3B82F6', '#06B6D4', '#10B981'];
                  return (
                    <rect
                      key={col}
                      x={x}
                      y={y}
                      width={w}
                      height="11"
                      rx="2"
                      fill="#0B0D14"
                      stroke={rgbColors[(row + col) % rgbColors.length]}
                      strokeWidth="0.8"
                    />
                  );
                })}
              </g>
            ))}
          </g>
          {/* Volume Roller Top Right */}
          <rect x="254" y="47" width="28" height="6" rx="2" fill="#94A3B8" />
        </svg>
      )}

      {/* 9. GAMING MOUSE */}
      {isMouse && (
        <svg
          viewBox="0 0 240 180"
          className="w-full h-full max-h-36 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="120" cy="150" rx="60" ry="8" fill="rgba(15,23,42,0.14)" filter="blur(2px)" />
          {/* Mouse Body */}
          <path
            d="M 85 45 C 85 25, 155 25, 155 45 L 160 115 C 160 145, 80 145, 80 115 Z"
            fill="url(#mouseGrad)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {/* Center Split Line */}
          <line x1="120" y1="28" x2="120" y2="76" stroke="#0F172A" strokeWidth="1.5" />
          {/* Scroll Wheel */}
          <rect x="116" y="40" width="8" height="20" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
          {/* Side Buttons */}
          <path d="M 79 72 L 79 92" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          {/* RGB G-Logo */}
          <circle cx="120" cy="115" r="9" fill="none" stroke="url(#rogRgbBar)" strokeWidth="2.5" />
          <path d="M 120 115 L 126 115" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {/* 10. WIRELESS HEADSET */}
      {isHeadset && (
        <svg
          viewBox="0 0 240 200"
          className="w-full h-full max-h-38 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="120" cy="178" rx="70" ry="7" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />
          {/* Headband arch */}
          <path
            d="M 60 100 C 60 30, 180 30, 180 100"
            fill="none"
            stroke="#1E293B"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 68 95 C 68 40, 172 40, 172 95"
            fill="none"
            stroke="#00D2FF"
            strokeWidth="5"
          />
          {/* Left Ear Cup */}
          <rect x="42" y="85" width="28" height="52" rx="14" fill="#0B0F17" stroke="#64748B" strokeWidth="1.5" />
          <rect x="46" y="90" width="12" height="42" rx="6" fill="#09090B" />
          {/* Right Ear Cup */}
          <rect x="170" y="85" width="28" height="52" rx="14" fill="#0B0F17" stroke="#64748B" strokeWidth="1.5" />
          <rect x="182" y="90" width="12" height="42" rx="6" fill="#09090B" />
          {/* Boom Mic */}
          <path
            d="M 56 125 Q 60 160 95 155"
            fill="none"
            stroke="#334155"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="98" cy="155" r="4.5" fill="#EF4444" />
        </svg>
      )}

      {/* 11. DESKTOP TOWER PC */}
      {isDesktop && (
        <svg
          viewBox="0 0 260 220"
          className="w-full h-full max-h-42 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="130" cy="202" rx="80" ry="7" fill="rgba(15,23,42,0.14)" filter="blur(2px)" />
          {/* Chassis */}
          <rect x="60" y="25" width="140" height="170" rx="8" fill="#0B0E14" stroke="#334155" strokeWidth="2" />
          {/* Glass Side Panel with Visible Interior */}
          <rect x="70" y="35" width="120" height="150" rx="4" fill="#141824" stroke="#475569" strokeWidth="1" />
          {/* 360mm AIO Cooler on Top with 3 RGB Fans */}
          <g>
            <circle cx="95" cy="55" r="14" fill="#000" stroke="#EC4899" strokeWidth="2" />
            <circle cx="130" cy="55" r="14" fill="#000" stroke="#8B5CF6" strokeWidth="2" />
            <circle cx="165" cy="55" r="14" fill="#000" stroke="#3B82F6" strokeWidth="2" />
          </g>
          {/* Motherboard & CPU Cooler Block */}
          <rect x="80" y="80" width="100" height="50" rx="3" fill="#1E293B" />
          <circle cx="110" cy="100" r="12" fill="#0F172A" stroke="url(#rogRgbBar)" strokeWidth="2.5" />
          {/* RAM Sticks */}
          <rect x="135" y="86" width="3" height="24" fill="#EC4899" />
          <rect x="142" y="86" width="3" height="24" fill="#8B5CF6" />
          {/* Massive GPU with RGB edge */}
          <rect x="75" y="132" width="110" height="26" rx="4" fill="#090D16" stroke="#475569" strokeWidth="1" />
          <line x1="80" y1="152" x2="180" y2="152" stroke="#38BDF8" strokeWidth="2" />
        </svg>
      )}

      {/* 12. WI-FI GAMING ROUTER */}
      {isRouter && (
        <svg
          viewBox="0 0 280 180"
          className="w-full h-full max-h-36 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          <ellipse cx="140" cy="155" rx="90" ry="7" fill="rgba(15,23,42,0.12)" filter="blur(2px)" />
          {/* Antennas */}
          <line x1="75" y1="75" x2="50" y2="25" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="110" y1="70" x2="95" y2="20" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="170" y1="70" x2="185" y2="20" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="205" y1="75" x2="230" y2="25" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          {/* Hexagonal Futuristic Base */}
          <polygon points="60,110 90,75 190,75 220,110 190,145 90,145" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
          {/* RGB Core */}
          <polygon points="110,110 125,95 155,95 170,110 155,125 125,125" fill="#1E293B" stroke="url(#rogRgbBar)" strokeWidth="2" />
          {/* Status LEDs */}
          <circle cx="130" cy="110" r="2.5" fill="#10B981" />
          <circle cx="140" cy="110" r="2.5" fill="#3B82F6" />
          <circle cx="150" cy="110" r="2.5" fill="#EC4899" />
        </svg>
      )}

      {/* Shared Gradient & Filter Definitions */}
      <svg className="absolute w-0 h-0 pointer-events-none">
        <defs>
          {/* ROG Gradients */}
          <linearGradient id="rogChassisGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1C2130" />
            <stop offset="50%" stopColor="#2D3546" />
            <stop offset="100%" stopColor="#1C2130" />
          </linearGradient>

          <linearGradient id="rogRgbBar" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="35%" stopColor="#A855F7" />
            <stop offset="70%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>

          <linearGradient id="mouseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="60%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>

          <linearGradient id="rogScreenWallpaper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0A0618" />
            <stop offset="40%" stopColor="#1E0B38" />
            <stop offset="80%" stopColor="#3B0764" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <filter id="rogGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* VICTUS Gradients */}
          <linearGradient id="victusScreenWallpaper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06121E" />
            <stop offset="50%" stopColor="#0C243B" />
            <stop offset="100%" stopColor="#07192C" />
          </linearGradient>

          <filter id="victusGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* TUF Gradients */}
          <linearGradient id="tufArmorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#374151" />
            <stop offset="50%" stopColor="#1F2937" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>

          <radialGradient id="fanShine" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="70%" stopColor="#111827" />
            <stop offset="100%" stopColor="#030712" />
          </radialGradient>

          <radialGradient id="tufHubMetal" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </radialGradient>

          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#F59E0B" floodOpacity="0.8" />
          </filter>

          {/* RYZEN Gradients */}
          <linearGradient id="ryzenBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A2D35" />
            <stop offset="60%" stopColor="#181B20" />
            <stop offset="100%" stopColor="#0D0E11" />
          </linearGradient>

          <linearGradient id="metalHeatspreader" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>

          <filter id="orangeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="3" floodColor="#FF5500" floodOpacity="0.6" />
          </filter>

          {/* HERO MONITOR WALLPAPER & LIQUID ABSTRACT WAVES */}
          <linearGradient id="heroMonitorWallpaper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E0854" />
            <stop offset="45%" stopColor="#4B1278" />
            <stop offset="100%" stopColor="#18042B" />
          </linearGradient>

          <linearGradient id="waveVioletOrange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="50%" stopColor="#C026D3" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          <linearGradient id="waveMagenta" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="60%" stopColor="#DB2777" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>

          <linearGradient id="wavePeachGlow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF7755" />
            <stop offset="60%" stopColor="#FFAA44" />
            <stop offset="100%" stopColor="#FFCC66" />
          </linearGradient>

          <linearGradient id="glossySheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
