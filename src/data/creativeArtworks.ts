// High-resolution SVG generators and data URIs for Creative Works & Posters

export function createSvgDataUri(svgContent: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`
}

export const CREATIVE_ARTWORKS = {
  // 1. AFIQ Cyber Monogram & Brand Identity
  afiqBrand: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="100%" height="100%">
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.25"/>
          <stop offset="60%" stop-color="#8b5cf6" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#030014" stop-opacity="1"/>
        </radialGradient>
        <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f0ff"/>
          <stop offset="50%" stop-color="#8b5cf6"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#c084fc"/>
        </linearGradient>
        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <rect width="800" height="800" fill="#050212"/>
      <rect width="800" height="800" fill="url(#bgGlow)"/>
      
      <!-- Tech Grid Lines -->
      <g stroke="#ffffff" stroke-opacity="0.05" stroke-width="1">
        <line x1="0" y1="200" x2="800" y2="200"/>
        <line x1="0" y1="400" x2="800" y2="400"/>
        <line x1="0" y1="600" x2="800" y2="600"/>
        <line x1="200" y1="0" x2="200" y2="800"/>
        <line x1="400" y1="0" x2="400" y2="800"/>
        <line x1="600" y1="0" x2="600" y2="800"/>
      </g>
      
      <!-- Hexagonal Frame -->
      <polygon points="400,120 640,260 640,540 400,680 160,540 160,260" 
               fill="none" stroke="url(#neonGrad)" stroke-width="3" stroke-dasharray="12,6" opacity="0.6"/>
      <polygon points="400,140 620,270 620,530 400,660 180,530 180,270" 
               fill="#0c0721" fill-opacity="0.5" stroke="#00f0ff" stroke-width="1" opacity="0.4"/>

      <!-- Center Monogram A F I Q -->
      <g filter="url(#neonGlow)">
        <!-- Stylized A -->
        <path d="M400 230 L490 480 L440 480 L420 420 L380 420 L360 480 L310 480 Z M400 320 L388 380 L412 380 Z" 
              fill="url(#neonGrad)"/>
        <!-- Inner Futuristic Slash -->
        <line x1="330" y1="400" x2="470" y2="400" stroke="#00f0ff" stroke-width="6" stroke-linecap="round"/>
      </g>

      <!-- Typography -->
      <text x="400" y="560" font-family="'Space Grotesk', sans-serif" font-size="34" font-weight="900" 
            letter-spacing="12" fill="#ffffff" text-anchor="middle">AFIQ</text>
      <text x="400" y="595" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="500" 
            letter-spacing="6" fill="#00f0ff" text-anchor="middle">VISUAL IDENTITY &amp; SYSTEM</text>
      
      <!-- Tech Callouts -->
      <text x="180" y="240" font-family="'JetBrains Mono', monospace" font-size="11" fill="#8b5cf6" opacity="0.8">SPEC: V4.8_NEO</text>
      <text x="620" y="240" font-family="'JetBrains Mono', monospace" font-size="11" fill="#00f0ff" text-anchor="end" opacity="0.8">GRID: 0x800</text>
    </svg>
  `),

  // 2. VisionMatrix Cyber Poster
  neuroPoster: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1000" width="100%" height="100%">
      <defs>
        <linearGradient id="posterBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#090518"/>
          <stop offset="50%" stop-color="#04020a"/>
          <stop offset="100%" stop-color="#020005"/>
        </linearGradient>
        <radialGradient id="portal" cx="50%" cy="45%" r="45%">
          <stop offset="0%" stop-color="#ec4899" stop-opacity="0.3"/>
          <stop offset="40%" stop-color="#8b5cf6" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="accentBeam" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f0ff"/>
          <stop offset="100%" stop-color="#8b5cf6"/>
        </linearGradient>
      </defs>
      <rect width="700" height="1000" fill="url(#posterBg)"/>
      <rect width="700" height="1000" fill="url(#portal)"/>

      <!-- Top Header Telemetry -->
      <g transform="translate(60, 70)">
        <text font-family="'JetBrains Mono', monospace" font-size="12" fill="#00f0ff" letter-spacing="4">EXHIBIT 01 // SPATIAL MATRIX</text>
        <text y="24" font-family="'JetBrains Mono', monospace" font-size="11" fill="#64748b">RESEARCHED &amp; DESIGNED BY AFIQ</text>
      </g>
      
      <!-- Central Geometric Spatial Matrix -->
      <g transform="translate(350, 460)">
        <!-- Concentric Cyber Rings -->
        <circle r="180" fill="none" stroke="#8b5cf6" stroke-width="1" stroke-dasharray="4,8" opacity="0.4"/>
        <circle r="140" fill="none" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="16,8" opacity="0.6"/>
        <circle r="100" fill="#0d0826" stroke="#ec4899" stroke-width="2" opacity="0.8"/>
        
        <!-- Spatial Geometric Nodes -->
        <line x1="-120" y1="-80" x2="0" y2="0" stroke="#00f0ff" stroke-width="1.5" opacity="0.7"/>
        <line x1="120" y1="-60" x2="0" y2="0" stroke="#8b5cf6" stroke-width="1.5" opacity="0.7"/>
        <line x1="-90" y1="110" x2="0" y2="0" stroke="#ec4899" stroke-width="1.5" opacity="0.7"/>
        <line x1="110" y1="100" x2="0" y2="0" stroke="#00f0ff" stroke-width="1.5" opacity="0.7"/>
        
        <circle cx="-120" cy="-80" r="8" fill="#00f0ff"/>
        <circle cx="120" cy="-60" r="7" fill="#8b5cf6"/>
        <circle cx="-90" cy="110" r="9" fill="#ec4899"/>
        <circle cx="110" cy="100" r="8" fill="#00f0ff"/>
        <circle cx="0" cy="0" r="18" fill="#ffffff" filter="drop-shadow(0 0 10px #00f0ff)"/>
      </g>

      <!-- Main Poster Typography -->
      <text x="60" y="740" font-family="'Space Grotesk', sans-serif" font-size="52" font-weight="900" 
            letter-spacing="2" fill="#ffffff">VISIONMATRIX</text>
      <text x="60" y="785" font-family="'Space Grotesk', sans-serif" font-size="28" font-weight="700" 
            fill="url(#accentBeam)">SPATIAL DESIGN POSTER</text>
      
      <text x="60" y="830" font-family="'Plus Jakarta Sans', sans-serif" font-size="14" fill="#94a3b8" width="580">
        Exploring the synthesis of spatial geometry, dynamic color matrix transformations, and visual telemetry.
      </text>

      <!-- Poster Footer -->
      <line x1="60" y1="890" x2="640" y2="890" stroke="#1e293b" stroke-width="1"/>
      <g transform="translate(60, 925)">
        <text font-family="'JetBrains Mono', monospace" font-size="11" fill="#00f0ff">YEAR: 2025</text>
        <text x="200" font-family="'JetBrains Mono', monospace" font-size="11" fill="#64748b">EDITION: 1 OF 1</text>
        <text x="580" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="11" fill="#8b5cf6">AFIQ STUDIO</text>
      </g>
    </svg>
  `),

  // 3. Dhaka Cyber City 2030 Architecture Poster
  dhakaPoster: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1000" width="100%" height="100%">
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#02010a"/>
          <stop offset="60%" stop-color="#180c38"/>
          <stop offset="100%" stop-color="#2a0845"/>
        </linearGradient>
        <linearGradient id="neonSun" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ff007f"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <rect width="700" height="1000" fill="url(#skyGrad)"/>

      <!-- Giant Synth Sun -->
      <circle cx="350" cy="380" r="160" fill="url(#neonSun)" opacity="0.85"/>
      <g fill="#0c0721">
        <rect x="180" y="380" width="340" height="4"/>
        <rect x="180" y="394" width="340" height="6"/>
        <rect x="180" y="410" width="340" height="9"/>
        <rect x="180" y="429" width="340" height="12"/>
        <rect x="180" y="452" width="340" height="18"/>
      </g>

      <!-- Skyline Silhouettes -->
      <polygon points="100,520 140,420 180,520" fill="#08021c"/>
      <rect x="220" y="360" width="80" height="240" fill="#0b0324"/>
      <rect x="340" y="300" width="60" height="300" fill="#060114"/>
      <polygon points="370,220 368,300 372,300" stroke="#00f0ff" stroke-width="2"/>
      <rect x="440" y="380" width="90" height="220" fill="#0b0324"/>
      <rect x="560" y="450" width="70" height="150" fill="#08021c"/>

      <!-- Perspective Neon Highway Grid -->
      <g stroke="#00f0ff" stroke-opacity="0.4" stroke-width="1.5">
        <line x1="350" y1="580" x2="0" y2="1000"/>
        <line x1="350" y1="580" x2="140" y2="1000"/>
        <line x1="350" y1="580" x2="280" y2="1000"/>
        <line x1="350" y1="580" x2="420" y2="1000"/>
        <line x1="350" y1="580" x2="560" y2="1000"/>
        <line x1="350" y1="580" x2="700" y2="1000"/>
        <!-- Horizontal grid speedlines -->
        <line x1="300" y1="620" x2="400" y2="620"/>
        <line x1="240" y1="680" x2="460" y2="680"/>
        <line x1="160" y1="760" x2="540" y2="760"/>
        <line x1="60" y1="860" x2="640" y2="860"/>
      </g>

      <!-- Typography -->
      <text x="350" y="110" font-family="'Space Grotesk', sans-serif" font-size="44" font-weight="900" 
            letter-spacing="14" fill="#ffffff" text-anchor="middle">DHAKA 2030</text>
      <text x="350" y="145" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="600" 
            letter-spacing="8" fill="#00f0ff" text-anchor="middle">CYBERNETIC HORIZON // CONCEPT ART</text>
      
      <text x="350" y="940" font-family="'JetBrains Mono', monospace" font-size="12" fill="#a78bfa" text-anchor="middle" letter-spacing="3">
        DESIGNED BY AFIQ • DIGITAL ARTWORK
      </text>
    </svg>
  `),

  // 4. Nexus Creative Brand Identity
  nexusLogo: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="100%" height="100%">
      <defs>
        <radialGradient id="gradCenter" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#020008"/>
        </radialGradient>
        <linearGradient id="prism1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f0ff"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
        <linearGradient id="prism2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8b5cf6"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#gradCenter)"/>

      <!-- Infinite Knot / Mobius Strip Symbol -->
      <g transform="translate(400, 360)">
        <path d="M-120,-60 C-180,-120 -180,60 -80,60 C-20,60 20,-60 80,-60 C180,-60 180,120 120,60 C80,20 -20,20 -120,-60 Z" 
              fill="none" stroke="url(#prism1)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M120,60 C180,120 180,-60 80,-60 C20,-60 -20,60 -80,60 C-180,60 -180,-120 -120,-60" 
              fill="none" stroke="url(#prism2)" stroke-width="18" stroke-linecap="round" opacity="0.85"/>
        <circle cx="0" cy="0" r="14" fill="#00f0ff" filter="drop-shadow(0 0 12px #00f0ff)"/>
      </g>

      <!-- Typography -->
      <text x="400" y="550" font-family="'Space Grotesk', sans-serif" font-size="42" font-weight="900" 
            letter-spacing="10" fill="#ffffff" text-anchor="middle">NEXUS</text>
      <text x="400" y="590" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="500" 
            letter-spacing="6" fill="#38bdf8" text-anchor="middle">CREATIVE BRAND IDENTITY</text>
      
      <text x="400" y="680" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" fill="#64748b" text-anchor="middle">
        Created by AFIQ • Minimalist Vector Exploration
      </text>
    </svg>
  `),

  // 5. Social Media Developer Kit
  socialBanner: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="100%" height="100%">
      <defs>
        <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b0424"/>
          <stop offset="50%" stop-color="#040112"/>
          <stop offset="100%" stop-color="#010005"/>
        </linearGradient>
        <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00f0ff"/>
          <stop offset="50%" stop-color="#8b5cf6"/>
          <stop offset="100%" stop-color="#d946ef"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bannerBg)"/>

      <!-- Tech Pattern Background -->
      <g stroke="#ffffff" stroke-opacity="0.04" stroke-width="1">
        <line x1="0" y1="150" x2="1200" y2="150"/>
        <line x1="0" y1="315" x2="1200" y2="315"/>
        <line x1="0" y1="480" x2="1200" y2="480"/>
        <line x1="300" y1="0" x2="300" y2="630"/>
        <line x1="600" y1="0" x2="600" y2="630"/>
        <line x1="900" y1="0" x2="900" y2="630"/>
      </g>

      <!-- Code Window Card -->
      <g transform="translate(680, 120)">
        <rect width="440" height="380" rx="16" fill="#090518" stroke="#1e1b4b" stroke-width="1.5"/>
        <!-- Title bar -->
        <rect width="440" height="42" rx="16" fill="#130b30"/>
        <circle cx="28" cy="21" r="5.5" fill="#ef4444"/>
        <circle cx="48" cy="21" r="5.5" fill="#f59e0b"/>
        <circle cx="68" cy="21" r="5.5" fill="#10b981"/>
        <text x="220" y="26" font-family="'JetBrains Mono', monospace" font-size="12" fill="#94a3b8" text-anchor="middle">afiq_engine.py</text>
        
        <!-- Code lines -->
        <text x="30" y="80" font-family="'JetBrains Mono', monospace" font-size="14" fill="#ec4899">import <tspan fill="#38bdf8">three_js, framer</tspan></text>
        <text x="30" y="115" font-family="'JetBrains Mono', monospace" font-size="14" fill="#a855f7">class <tspan fill="#00f0ff">AfiqPortfolio</tspan>:</text>
        <text x="50" y="150" font-family="'JetBrains Mono', monospace" font-size="13" fill="#cbd5e1">role = <tspan fill="#facc15">"Creative Developer"</tspan></text>
        <text x="50" y="185" font-family="'JetBrains Mono', monospace" font-size="13" fill="#cbd5e1">vision = <tspan fill="#facc15">"Spatial Web Engineer"</tspan></text>
        <text x="50" y="220" font-family="'JetBrains Mono', monospace" font-size="13" fill="#cbd5e1">technologies = [</text>
        <text x="70" y="255" font-family="'JetBrains Mono', monospace" font-size="12" fill="#10b981">"TypeScript", "React", "Three.js", "Framer"</text>
        <text x="50" y="285" font-family="'JetBrains Mono', monospace" font-size="13" fill="#cbd5e1">]</text>
        <text x="50" y="325" font-family="'JetBrains Mono', monospace" font-size="13" fill="#38bdf8">build_extraordinary_world()</text>
      </g>

      <!-- Left Branding -->
      <g transform="translate(100, 180)">
        <rect width="170" height="34" rx="8" fill="#1e1040" stroke="#8b5cf6" stroke-width="1"/>
        <text x="85" y="22" font-family="'JetBrains Mono', monospace" font-size="12" fill="#00f0ff" text-anchor="middle" letter-spacing="2">
          SOCIAL BANNER KIT
        </text>

        <text y="100" font-family="'Space Grotesk', sans-serif" font-size="64" font-weight="900" fill="#ffffff" letter-spacing="1">
          AFIQ
        </text>
        <text y="145" font-family="'Space Grotesk', sans-serif" font-size="28" font-weight="700" fill="url(#brandGrad)">
          Creative Developer &amp; Spatial Web Engineer
        </text>
        <text y="195" font-family="'Plus Jakarta Sans', sans-serif" font-size="16" fill="#94a3b8" width="500">
          Crafting next-generation 3D spatial web interfaces &amp; interactive experiences.
        </text>

        <!-- Social Badges -->
        <g transform="translate(0, 240)">
          <text font-family="'JetBrains Mono', monospace" font-size="13" fill="#38bdf8">github.com/afiq16 • linkedin.com/in/afiq-dev</text>
        </g>
      </g>
    </svg>
  `),

  // 6. Holographic Spatial UI Design Concept
  holoUi: createSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
      <defs>
        <linearGradient id="uiBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#02000a"/>
          <stop offset="100%" stop-color="#0d0426"/>
        </linearGradient>
        <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#uiBg)"/>

      <!-- Ambient Glow Balls -->
      <circle cx="200" cy="200" r="180" fill="#00f0ff" opacity="0.15" filter="blur(40px)"/>
      <circle cx="600" cy="400" r="220" fill="#ec4899" opacity="0.12" filter="blur(50px)"/>

      <!-- Floating 3D Spatial Card 1 -->
      <g transform="translate(100, 100)">
        <rect width="360" height="240" rx="20" fill="url(#glassGrad)" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.4"/>
        <text x="30" y="50" font-family="'Space Grotesk', sans-serif" font-size="20" font-weight="700" fill="#ffffff">SPATIAL HUD</text>
        <text x="30" y="75" font-family="'JetBrains Mono', monospace" font-size="11" fill="#00f0ff">FPS: 120 // LATENCY: 2.1ms</text>
        
        <!-- Graph Bar -->
        <rect x="30" y="110" width="40" height="90" rx="4" fill="#00f0ff" opacity="0.8"/>
        <rect x="80" y="130" width="40" height="70" rx="4" fill="#8b5cf6" opacity="0.8"/>
        <rect x="130" y="90" width="40" height="110" rx="4" fill="#ec4899" opacity="0.8"/>
        <rect x="180" y="150" width="40" height="50" rx="4" fill="#38bdf8" opacity="0.8"/>
        <rect x="230" y="100" width="40" height="100" rx="4" fill="#10b981" opacity="0.8"/>
        <line x1="25" y1="205" x2="285" y2="205" stroke="#475569" stroke-width="1"/>
      </g>

      <!-- Floating 3D Spatial Card 2 (Overlapping) -->
      <g transform="translate(360, 240)">
        <rect width="340" height="260" rx="20" fill="#090518" fill-opacity="0.85" stroke="#ec4899" stroke-width="1.5" stroke-opacity="0.5"/>
        <text x="30" y="50" font-family="'Space Grotesk', sans-serif" font-size="20" font-weight="700" fill="#ffffff">SYSTEM CORE TELEMETRY</text>
        
        <!-- Radar Circle -->
        <circle cx="170" cy="150" r="60" fill="none" stroke="#ec4899" stroke-width="1" stroke-dasharray="4,4"/>
        <circle cx="170" cy="150" r="40" fill="none" stroke="#8b5cf6" stroke-width="1.5"/>
        <line x1="170" y1="150" x2="210" y2="120" stroke="#00f0ff" stroke-width="2"/>
        <circle cx="210" cy="120" r="4" fill="#00f0ff"/>
        <text x="170" y="235" font-family="'JetBrains Mono', monospace" font-size="11" fill="#94a3b8" text-anchor="middle">
          RADAR SYNCHRONIZED
        </text>
      </g>
    </svg>
  `),
}
