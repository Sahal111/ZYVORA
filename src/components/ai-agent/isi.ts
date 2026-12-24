// @ts-nocheck
// Dikonversi dari template Stitch: markup dan script asli.
export const MARKUP = `<div class="flex-1 min-w-0 bg-white flex flex-col">
      <div class="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-[1440px] w-full mx-auto">

        
        <header id="workspace-header" class="flex flex-wrap xl:flex-nowrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
          <div class="flex items-center gap-3 min-w-0">
            <div class="flex flex-col gap-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h1 class=" text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">AI Agent Command Center</h1>
                
              </div>
              <p class="text-[14px] leading-5 text-[#3F4142] m-0">Pemetaan lahan, pencocokan pembeli &amp; rute distribusi.</p>
            </div>
          </div>

          <div class="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            
            <div class="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
              <span class="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="9"></circle>
                  <polyline points="12 7 12 12 15 14"></polyline>
                </svg>
              </span>
              <div class="flex flex-col leading-tight">
                <span class="font-bold text-[#121315] tabular-nums text-xs">09:15:00</span>
                <span class="text-[11px] text-[#3F4142]">23 Des 2026</span>
              </div>
            </div>

            
            <div class="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
              <span class="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
                </svg>
              </span>
              <div class="flex flex-col leading-tight">
                <span class="font-semibold text-[#121315] text-xs">Garut</span>
                <span class="font-semibold text-[#3F7F20] tabular-nums text-[11px]">24°C · Cerah</span>
              </div>
            </div>
          </div>
        </header>

        
        

        
        <div class="flex flex-col gap-4">

          
          <div class="w-full flex flex-col gap-4">
            <section id="peta-radar-jabar" class="py-1 flex flex-col justify-between gap-3 relative">
                
                <div class="flex flex-wrap items-center justify-between gap-3 z-10">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon>
                        <line x1="9" y1="3" x2="9" y2="18"></line>
                        <line x1="15" y1="6" x2="15" y2="21"></line>
                      </svg>
                    </span>
                    <div class="flex flex-wrap items-center gap-2 min-w-0">
                      <h2 class=" font-bold text-base text-[#121315] m-0">Peta Distribusi &amp; Jaringan Pembeli</h2>
                      <span class="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] shrink-0">Jawa Barat</span>
                    </div>
                  </div>

                  <div class="inline-flex flex-wrap items-center gap-1 text-[11px]">
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#3F7F20]/35 px-3 py-1 font-semibold text-[#3F7F20] shadow-[0_2px_8px_rgba(63,127,32,0.08)]">
                      <span class="w-2 h-2 rounded-full bg-[#57A530] shrink-0" aria-hidden="true"></span>
                      <span>Pembeli Aktif (Top 3)</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFEFEF] px-3 py-1 font-semibold text-[#121315] shadow-[0_2px_8px_rgba(18,19,21,0.04)]">
                      <span class="w-2 h-2 rounded-full bg-[#252C24] shrink-0" aria-hidden="true"></span>
                      <span>Terverifikasi</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFEFEF] px-3 py-1 font-semibold text-[#121315] shadow-[0_2px_8px_rgba(18,19,21,0.04)]">
                      <span class="w-2 h-2 rounded-full bg-[#121315] shrink-0" aria-hidden="true"></span>
                      <span>Lahan Petani</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFEFEF] px-3 py-1 font-medium text-[#3F4142] shadow-[0_2px_8px_rgba(18,19,21,0.04)]">
                      <span class="w-2 h-2 rounded-full border-[1.5px] border-[#121315] bg-white shrink-0" aria-hidden="true"></span>
                      <span>Prospek</span>
                    </span>
                  </div>
                </div>

                
                <div class="relative min-h-[420px] flex flex-col items-center justify-center gap-3 py-2">
                  <div class="relative w-full max-w-[1080px] mx-auto aspect-[4/3] flex items-center justify-center">
                    <img src="/agen/gambar-1.jpg" alt="Peta 3D distribusi hasil panen dan jaringan pembeli AgriTrade" class="w-full h-full object-contain block mix-blend-multiply brightness-[1.08] contrast-[1.06] select-none pointer-events-none">
                    
                    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(255,255,255,0.85)_74%,#FFFFFF_92%)]" aria-hidden="true"></div>

                    
                    <svg viewBox="0 0 800 600" class="absolute inset-0 w-full h-full" role="img" aria-label="Titik distribusi dan rute AI Agent pada peta 3D">
                      <defs>
                        
                        <path id="teardrop-pin" d="M 0 0 C -6 -9 -11 -14 -11 -20 A 11 11 0 1 1 11 -20 C 11 -14 6 -9 0 0 Z"></path>

                        
                        <radialGradient id="pin-green-3d" cx="32%" cy="26%" r="72%">
                          <stop offset="0%" stop-color="#9BE368"></stop>
                          <stop offset="48%" stop-color="#57A530"></stop>
                          <stop offset="100%" stop-color="#275614"></stop>
                        </radialGradient>

                        <radialGradient id="pin-forest-3d" cx="32%" cy="26%" r="72%">
                          <stop offset="0%" stop-color="#537870"></stop>
                          <stop offset="48%" stop-color="#25342E"></stop>
                          <stop offset="100%" stop-color="#111916"></stop>
                        </radialGradient>

                        <radialGradient id="pin-ivory-3d" cx="32%" cy="26%" r="72%">
                          <stop offset="0%" stop-color="#FFFFFF"></stop>
                          <stop offset="55%" stop-color="#EBF0E8"></stop>
                          <stop offset="100%" stop-color="#B0BCB0"></stop>
                        </radialGradient>

                        <radialGradient id="hub-dome-3d" cx="34%" cy="28%" r="70%">
                          <stop offset="0%" stop-color="#6B786C"></stop>
                          <stop offset="48%" stop-color="#242C24"></stop>
                          <stop offset="100%" stop-color="#0E130F"></stop>
                        </radialGradient>

                        <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stop-color="#8CE05A" stop-opacity="0.45"></stop>
                          <stop offset="65%" stop-color="#57A530" stop-opacity="0.16"></stop>
                          <stop offset="100%" stop-color="#57A530" stop-opacity="0"></stop>
                        </radialGradient>

                        <filter id="pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
                          <feDropShadow dx="1.5" dy="3.5" stdDeviation="2.4" flood-color="#0F1F1A" flood-opacity="0.38"></feDropShadow>
                        </filter>

                        <filter id="arc-glow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="4" stdDeviation="2.5" flood-color="#0D2228" flood-opacity="0.42"></feDropShadow>
                        </filter>
                      </defs>

                      
                      <g id="map-routes-layer" fill="none" stroke-linecap="round" filter="url(#arc-glow)">
                        
                        <path d="M 272 432 Q 395 245 512 276" stroke="#F6F8F4" stroke-width="1.8" stroke-dasharray="6 6" stroke-opacity="0.78"></path>
                        <path d="M 272 432 Q 360 375 434 452" stroke="#F6F8F4" stroke-width="1.8" stroke-dasharray="6 6" stroke-opacity="0.78"></path>
                        <path d="M 272 432 Q 278 380 292 404" stroke="#F6F8F4" stroke-width="1.8" stroke-dasharray="5 5" stroke-opacity="0.82"></path>

                        
                        <path d="M 272 432 Q 285 235 384 192" stroke="#E8F0E6" stroke-width="2" stroke-dasharray="7 6" stroke-opacity="0.88"></path>
                        <path d="M 272 432 Q 180 295 168 286" stroke="#E8F0E6" stroke-width="2" stroke-dasharray="7 6" stroke-opacity="0.88"></path>

                        
                        <path d="M 272 432 Q 235 350 216 384" stroke="#F4FAEE" stroke-width="3.6" stroke-dasharray="7 6" stroke-opacity="0.82"></path>
                        <path d="M 272 432 Q 235 350 216 384" stroke="#6CC23E" stroke-width="2.2" stroke-dasharray="7 6"></path>
                        <path d="M 272 432 Q 318 370 352 456" stroke="#F4FAEE" stroke-width="3.6" stroke-dasharray="7 6" stroke-opacity="0.82"></path>
                        <path d="M 272 432 Q 318 370 352 456" stroke="#6CC23E" stroke-width="2.2" stroke-dasharray="7 6"></path>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="garut-aktif" data-min-stage="1" transform="translate(272, 432)">
                        <circle r="20" fill="url(#hub-glow)"></circle>
                        <ellipse cx="0" cy="2" rx="9" ry="3.5" fill="#0F1F1A" fill-opacity="0.4"></ellipse>
                        <circle r="8.5" fill="url(#hub-dome-3d)" stroke="#F6F8F4" stroke-width="2" filter="url(#pin-shadow)"></circle>
                        <circle cx="-2.2" cy="-2.5" r="2.2" fill="#FFFFFF" fill-opacity="0.45"></circle>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="bandung-aktif" data-min-stage="4" transform="translate(216, 384)">
                        <ellipse cx="0" cy="1" rx="7" ry="2.6" fill="#0F1F1A" fill-opacity="0.42"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-green-3d)" stroke="#F6F9F2" stroke-width="1.6"></use>
                          <circle cx="-3" cy="-23.5" r="2.2" fill="#FFFFFF" fill-opacity="0.35"></circle>
                          <circle cx="0" cy="-20" r="4.2" fill="#F8FAF6"></circle>
                          <circle cx="0" cy="-20" r="2" fill="#3F7F20" fill-opacity="0.22"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="tasik-aktif" data-min-stage="4" transform="translate(352, 456)">
                        <ellipse cx="0" cy="1" rx="7" ry="2.6" fill="#0F1F1A" fill-opacity="0.42"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-green-3d)" stroke="#F6F9F2" stroke-width="1.6"></use>
                          <circle cx="-3" cy="-23.5" r="2.2" fill="#FFFFFF" fill-opacity="0.35"></circle>
                          <circle cx="0" cy="-20" r="4.2" fill="#F8FAF6"></circle>
                          <circle cx="0" cy="-20" r="2" fill="#3F7F20" fill-opacity="0.22"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="kalimantan-verif" data-min-stage="3" transform="translate(384, 192)">
                        <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fill-opacity="0.42"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-forest-3d)" stroke="#F2F5F0" stroke-width="1.5"></use>
                          <circle cx="-3" cy="-23.5" r="2" fill="#FFFFFF" fill-opacity="0.28"></circle>
                          <circle cx="0" cy="-20" r="4" fill="#F6F8F4"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="sumatra-verif" data-min-stage="3" transform="translate(168, 286)">
                        <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fill-opacity="0.42"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-forest-3d)" stroke="#F2F5F0" stroke-width="1.5"></use>
                          <circle cx="-3" cy="-23.5" r="2" fill="#FFFFFF" fill-opacity="0.28"></circle>
                          <circle cx="0" cy="-20" r="4" fill="#F6F8F4"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="ciawi-prospek" data-min-stage="2" transform="translate(292, 404)">
                        <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fill-opacity="0.4"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" stroke-width="1.5"></use>
                          <circle cx="0" cy="-20" r="4" fill="#25342E"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="sulawesi-prospek" data-min-stage="2" transform="translate(512, 276)">
                        <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fill-opacity="0.4"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" stroke-width="1.5"></use>
                          <circle cx="0" cy="-20" r="4" fill="#25342E"></circle>
                        </g>
                      </g>

                      
                      <g class="map-node cursor-pointer" data-node-key="jatim-prospek" data-min-stage="2" transform="translate(434, 452)">
                        <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fill-opacity="0.4"></ellipse>
                        <g filter="url(#pin-shadow)">
                          <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" stroke-width="1.5"></use>
                          <circle cx="0" cy="-20" r="4" fill="#25342E"></circle>
                        </g>
                      </g>
                    </svg>

                    
                    <div id="map-pin-popover" class="hidden absolute z-30 w-[236px] rounded-[20px] glass-panel-login text-white p-3 flex flex-col gap-2" role="dialog" aria-label="Detail titik peta">
                      <div class="flex items-center justify-between gap-2">
                        <span id="pin-pop-badge" class="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <span id="pin-pop-dot" class="w-1.5 h-1.5 rounded-full bg-[#57A530]"></span>
                          <span id="pin-pop-status">Pembeli Aktif</span>
                        </span>
                        <button type="button" id="pin-pop-close" aria-label="Tutup detail titik" class="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center text-xs leading-none transition-colors">×</button>
                      </div>
                      <div>
                        <div id="pin-pop-title" class="text-xs font-bold text-white leading-tight">Koperasi Tani</div>
                        <div id="pin-pop-sub" class="text-[10px] text-white/80 mt-0.5">Bandung · 64 km · Cabai Rawit</div>
                      </div>
                      <div class="grid grid-cols-2 gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-1.5">
                        <div>
                          <div class="text-[9px] uppercase tracking-wider text-white/75">Volume</div>
                          <div id="pin-pop-vol" class="text-[11px] font-bold text-white tabular-nums">1.000 kg</div>
                        </div>
                        <div>
                          <div class="text-[9px] uppercase tracking-wider text-white/75">Estimasi</div>
                          <div id="pin-pop-val" class="text-[11px] font-bold text-white tabular-nums">Rp750rb</div>
                        </div>
                      </div>
                      <button type="button" id="pin-pop-open-drawer" class="w-full inline-flex items-center justify-between rounded-full bg-white hover:bg-[#F7F8F7] text-[#252C24] px-3 py-1.5 text-[10px] font-semibold transition-colors shadow-xs">
                        <span>Buka Analitik Lengkap</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>

                  
                  <div id="map-stage-card" class="w-full md:w-[216px] md:absolute md:bottom-28 md:left-0 z-20 relative py-2 flex flex-col gap-2" role="group" aria-label="Tahap visualisasi peta">
                    
                    <div class="pointer-events-none absolute left-3 top-1 bottom-1 stage-spine-rail rounded-full" aria-hidden="true">
                      <span class="absolute -top-1 -left-[3px] w-2 h-2 rounded-full bg-white/85 ring-2 ring-[#57A530]/60 shadow-xs"></span>
                      <span class="absolute -bottom-1 -left-[4px] w-2.5 h-2.5 rounded-full bg-[#57A530] ring-2 ring-white shadow-[0_0_8px_rgba(87,165,48,0.85)]"></span>
                    </div>

                    
                    <button type="button" data-map-stage="1" class="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5">
                      <span class="stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all">01</span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                        <span class="stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                          </svg>
                        </span>
                      </span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all">
                        <span class="min-w-0">
                          <span class="stage-title block text-[11px] font-semibold leading-tight truncate">Lahan</span>
                          <span class="stage-sub block text-[10px] text-[#252C24] leading-tight truncate">Garut Blok A</span>
                        </span>
                        <span class="stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0"></span>
                      </span>
                    </button>

                    
                    <button type="button" data-map-stage="2" class="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5">
                      <span class="stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all">02</span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                        <span class="stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9"></circle>
                            <circle cx="12" cy="12" r="4"></circle>
                            <path d="M12 3v2M12 19v2M3 12h2M19 12h2"></path>
                          </svg>
                        </span>
                      </span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all">
                        <span class="min-w-0">
                          <span class="stage-title block text-[11px] font-semibold leading-tight truncate">Prospek</span>
                          <span class="stage-sub block text-[10px] text-[#252C24] leading-tight truncate">12 Titik Jabar</span>
                        </span>
                        <span class="stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0"></span>
                      </span>
                    </button>

                    
                    <button type="button" data-map-stage="3" class="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5">
                      <span class="stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all">03</span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                        <span class="stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                            <path d="m9 12 2 2 4-4"></path>
                          </svg>
                        </span>
                      </span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all">
                        <span class="min-w-0">
                          <span class="stage-title block text-[11px] font-semibold leading-tight truncate">Verifikasi</span>
                          <span class="stage-sub block text-[10px] text-[#252C24] leading-tight truncate">5 Mitra Valid</span>
                        </span>
                        <span class="stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0"></span>
                      </span>
                    </button>

                    
                    <button type="button" data-map-stage="4" class="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5">
                      <span class="stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all">04</span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                        <span class="stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                          </svg>
                        </span>
                      </span>
                      <span class="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true"></span>
                      <span class="stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all">
                        <span class="min-w-0">
                          <span class="stage-title block text-[11px] font-semibold leading-tight truncate">Pembeli Aktif</span>
                          <span class="stage-sub block text-[10px] text-[#252C24] leading-tight truncate">3 Terpilih</span>
                        </span>
                        <span class="stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0"></span>
                      </span>
                    </button>

                    
                    <button type="button" data-map-stage="5" class="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5">
                      <span class="stage-badge relative z-10 w-6 h-6 rounded-full bg-[#3F7F20] backdrop-blur-md border-2 border-white text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(63,127,32,0.42)] transition-all">05</span>
                      <span class="w-1.5 h-px bg-[#57A530]/80 shrink-0" aria-hidden="true"></span>
                      <span class="stage-icon w-7 h-7 rounded-full glass-frost-active p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                        <span class="stage-icon-ring w-full h-full rounded-full border border-[#57A530] bg-[#57A530]/20 text-[#252C24] inline-flex items-center justify-center transition-colors">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="6" cy="19" r="3"></circle>
                            <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"></path>
                            <circle cx="18" cy="5" r="3"></circle>
                          </svg>
                        </span>
                      </span>
                      <span class="w-1.5 h-px bg-[#57A530]/80 shrink-0" aria-hidden="true"></span>
                      <span class="stage-pill flex-1 min-w-0 rounded-full glass-frost-active px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all">
                        <span class="min-w-0">
                          <span class="stage-title block text-[11px] font-semibold leading-tight truncate">Rute</span>
                          <span class="stage-sub block text-[10px] text-[#374631] leading-tight truncate">Koridor Jabar</span>
                        </span>
                        <span class="stage-dot w-1.5 h-1.5 rounded-full bg-[#57A530] shadow-[0_0_8px_rgba(87,165,48,0.95)] shrink-0"></span>
                      </span>
                    </button>
                  </div>
                </div>

                
                <section aria-label="Instruksi Cepat Petani" class="relative z-30 w-full max-w-[540px] xl:max-w-[600px] mx-auto md:-mt-24 rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 overflow-hidden shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
                  <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_circle_at_96%_6%,rgba(255,255,255,0.35),transparent_70%)]" aria-hidden="true"></div>

                  <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5">
                      <span class="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]" aria-hidden="true">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M12 3l1.9 5.8L20 10.7l-5.8 1.9L12 18.4l-1.9-5.8L4.3 10.7l5.8-1.9z"></path>
                        </svg>
                      </span>
                      <span class="text-xs font-semibold uppercase tracking-wider text-[#121315]">Asisten AI AgriTrade</span>
                      
                    </div>
                    <span class="text-[11px] font-medium text-[#3F4142]">Tulis target panen atau pilih skenario cepat</span>
                  </div>

                  <div class="relative z-10 flex flex-col sm:flex-row sm:items-center gap-2">
                    <div class="flex-1 min-w-0 flex items-center gap-2 rounded-full bg-white/55 border border-white/75 px-4 py-2 focus-within:bg-white/85 focus-within:border-[#57A530]/60 focus-within:ring-2 focus-within:ring-[#57A530]/20 transition-all">
                      <input id="agent-instruction-input" type="text" value="Saya memiliki 1.800 kg cabai rawit merah siap panen di Garut. Cari pembeli terverifikasi &amp; rute ongkir terbaik." aria-label="Instruksi untuk AI Agent" class="w-full min-w-0 bg-transparent border-0 p-0 text-xs text-[#121315] placeholder:text-[#3F4142] focus:outline-hidden focus:ring-0">
                    </div>
                    <button id="btn-submit-prompt" type="button" class="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white pl-4 pr-1.5 py-1.5 text-xs font-semibold shrink-0 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors">
                      <span>Analisis</span>
                      <span class="w-6 h-6 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M5 12h14"></path>
                          <path d="M13 6l6 6-6 6"></path>
                        </svg>
                      </span>
                    </button>
                  </div>

                  <div class="relative z-10 flex flex-wrap items-center gap-1 pt-1 border-t border-white/45">
                    <span class="text-[11px] font-medium text-[#121315] mr-1">Saran cepat:</span>
                    <button type="button" data-prompt-preset="Saya memiliki 1.800 kg cabai rawit merah siap panen di Garut. Cari pembeli terverifikasi &amp; rute ongkir terbaik." class="prompt-preset-btn px-3 py-1 rounded-full bg-[#121315] text-white text-[11px] font-semibold transition-all">Cabai Rawit 1.800 kg</button>
                    <button type="button" data-prompt-preset="Bandingkan peluang penjualan 950 kg bawang merah antara pasar Bandung dan Cirebon." class="prompt-preset-btn px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 border border-white/75 text-[#121315] text-[11px] font-medium transition-all">Bawang Merah 950 kg</button>
                    <button type="button" data-prompt-preset="Evaluasi harga acuan produsen, grosir, dan eceran komoditas hortikultura hari ini." class="prompt-preset-btn px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 border border-white/75 text-[#121315] text-[11px] font-medium transition-all">Cek Harga Acuan</button>
                  </div>
                </section>
              </section>
          </div>

          
          <div id="right-dock-wrapper" class="group xl:fixed xl:right-5 xl:top-1/2 xl:-translate-y-1/2 xl:z-40 xl:flex xl:items-center">
            <div id="right-analytics-drawer" class="flex flex-col gap-3 xl:hidden xl:group-hover:flex xl:absolute xl:right-full xl:top-1/2 xl:-translate-y-1/2 xl:w-[340px] xl:max-h-[860px] xl:overflow-y-auto xl:pr-2.5" data-stitch-vh="xl:max-h-[860px]===xl:max-h-[84vh]">

            
            <section id="map-floating-popover" class="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <span id="popover-title" class="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">Top 3 Pembeli</span>
                <span id="popover-badge" class="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-[#57A530]/35 text-[#3F7F20] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums shrink-0">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true"></span>
                  <span>2.300 kg</span>
                </span>
              </div>

              <div id="popover-list" class="flex flex-col divide-y divide-white/45">
                
                <div class="pb-2 flex flex-col gap-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-7 h-7 rounded-full bg-[#3F7F20] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0 shadow-xs">A</span>
                      <div class="min-w-0">
                        <div class="font-semibold text-[#121315] truncate text-xs leading-tight">Koperasi Tani</div>
                        <div class="text-[10px] text-[#3F4142]">Bandung · 64 km · <span class="text-[#374631] font-semibold">Prioritas #1</span></div>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="font-bold text-[#374631] tabular-nums text-xs leading-tight">1.000 kg</div>
                      <div class="text-[10px] font-medium text-[#3F4142] tabular-nums">Rp750rb · 43,5%</div>
                    </div>
                  </div>
                  <div class="h-1 w-full rounded-full bg-white/55 overflow-hidden">
                    <div class="h-full rounded-full bg-[#57A530]" style="width: 43.5%"></div>
                  </div>
                </div>

                
                <div class="py-2 flex flex-col gap-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-7 h-7 rounded-full bg-[#252C24] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">B</span>
                      <div class="min-w-0">
                        <div class="font-semibold text-[#121315] truncate text-xs leading-tight">PD Sumber Segar</div>
                        <div class="text-[10px] text-[#3F4142]">Tasikmalaya · 52 km · Prioritas #2</div>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="font-bold text-[#121315] tabular-nums text-xs leading-tight">800 kg</div>
                      <div class="text-[10px] font-medium text-[#3F4142] tabular-nums">Rp580rb · 34,8%</div>
                    </div>
                  </div>
                  <div class="h-1 w-full rounded-full bg-white/55 overflow-hidden">
                    <div class="h-full rounded-full bg-[#252C24]" style="width: 34.8%"></div>
                  </div>
                </div>

                
                <div class="pt-2 flex flex-col gap-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-7 h-7 rounded-full bg-[#121315] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">C</span>
                      <div class="min-w-0">
                        <div class="font-semibold text-[#121315] truncate text-xs leading-tight">Distributor Garut</div>
                        <div class="text-[10px] text-[#3F4142]">Garut · 14 km · Prioritas #3</div>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="font-bold text-[#121315] tabular-nums text-xs leading-tight">500 kg</div>
                      <div class="text-[10px] font-medium text-[#3F4142] tabular-nums">Rp220rb · 21,7%</div>
                    </div>
                  </div>
                  <div class="h-1 w-full rounded-full bg-white/55 overflow-hidden">
                    <div class="h-full rounded-full bg-[#121315]/75" style="width: 21.7%"></div>
                  </div>
                </div>
              </div>

              <a href="#persetujuan-card" class="group/cta inline-flex items-center justify-between rounded-full bg-[#252C24] hover:bg-[#374631] text-white pl-4 pr-1.5 py-1.5 text-[11px] font-semibold transition-colors">
                <span>Tinjau Draf Penawaran</span>
                <span class="w-5 h-5 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover/cta:translate-x-0.5" aria-hidden="true">→</span>
              </a>
            </section>

            
            <section id="card-kebutuhan" class="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">Kebutuhan &amp; Lahan</span>
                <span class=" font-bold text-sm text-[#374631] tabular-nums whitespace-nowrap shrink-0">2.300 kg</span>
              </div>

              <div class="grid grid-cols-3 gap-2 pt-1">
                <div class="flex flex-col gap-1">
                  <span class="h-0.5 w-full rounded-full bg-[#57A530]"></span>
                  <div class="text-[10px] text-[#3F4142]">Bandung</div>
                  <div class="font-bold text-xs text-[#121315] tabular-nums">1.000 kg</div>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="h-0.5 w-full rounded-full bg-[#252C24]"></span>
                  <div class="text-[10px] text-[#3F4142]">Tasik</div>
                  <div class="font-bold text-xs text-[#121315] tabular-nums">800 kg</div>
                </div>
                <div class="flex flex-col gap-1">
                  <span class="h-0.5 w-full rounded-full bg-[#121315]"></span>
                  <div class="text-[10px] text-[#3F4142]">Garut</div>
                  <div class="font-bold text-xs text-[#121315] tabular-nums">500 kg</div>
                </div>
              </div>

              <div class="grid grid-cols-4 gap-1 pt-2 border-t border-white/45 text-center">
                <div>
                  <div class="text-[10px] text-[#3F4142]">Lahan</div>
                  <div class=" font-bold text-[11px] text-[#121315] tabular-nums">2 Blok</div>
                </div>
                <div>
                  <div class="text-[10px] text-[#3F4142]">Stok</div>
                  <div class=" font-bold text-[11px] text-[#374631] tabular-nums">1.800 kg</div>
                </div>
                <div>
                  <div class="text-[10px] text-[#3F4142]">Prospek</div>
                  <div class=" font-bold text-[11px] text-[#121315] tabular-nums">12 Titik</div>
                </div>
                <div>
                  <div class="text-[10px] text-[#3F4142]">Mitra</div>
                  <div class=" font-bold text-[11px] text-[#374631] tabular-nums">5 Valid</div>
                </div>
              </div>
            </section>

            
            <section id="analisis-harga-card" class="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">Kapasitas &amp; Harga</span>
                <a href="/dasbor/analisis-pasar" class="text-[11px] font-semibold text-[#374631] hover:underline whitespace-nowrap shrink-0">Detail →</a>
              </div>

              <div class="flex flex-col gap-2">
                <div class="flex flex-col gap-1">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-[#3F4142]">Stok Siap Panen</span>
                    <span class="font-semibold text-[#374631] tabular-nums">1.800 kg · 100%</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-white/55 overflow-hidden">
                    <div class="h-full bg-[#57A530] rounded-full" style="width: 100%;"></div>
                  </div>
                </div>

                <div class="flex flex-col gap-1">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-[#3F4142]">Serapan Terverifikasi</span>
                    <span class="font-semibold text-[#121315] tabular-nums">2.300 kg · 78%</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-white/55 overflow-hidden">
                    <div class="h-full bg-[#252C24] rounded-full" style="width: 78%;"></div>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-1 pt-2 border-t border-white/45 text-center">
                <div>
                  <div class="text-[10px] text-[#3F4142]">Produsen</div>
                  <div class="font-bold text-xs text-[#121315] tabular-nums mt-0.5">Rp38,5rb</div>
                </div>
                <div>
                  <div class="text-[10px] text-[#3F4142]">Grosir</div>
                  <div class="font-bold text-xs text-[#374631] tabular-nums mt-0.5">Rp45,2rb</div>
                </div>
                <div>
                  <div class="text-[10px] text-[#3F4142]">Eceran</div>
                  <div class="font-bold text-xs text-[#121315] tabular-nums mt-0.5">Rp52,0rb</div>
                </div>
              </div>
            </section>

            
            <section id="persetujuan-card" class="rounded-[20px] bg-[#252C24]/85 backdrop-blur-md border border-white/30 ring-1 ring-[#252C24]/20 p-4 shadow-[0_14px_34px_-8px_rgba(37,44,36,0.32)] text-white flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full px-3 py-0.5 bg-[#374631]/80 border border-white/25 text-[10px] font-semibold uppercase tracking-wider text-white">Persetujuan Draf</span>
                <span id="approval-status-pill" class="inline-flex items-center rounded-full bg-white/95 text-[#252C24] px-2.5 py-0.5 text-[10px] font-semibold shrink-0">Menunggu</span>
              </div>

              <div class="flex flex-col divide-y divide-white/15 text-xs">
                <div class="pb-1.5 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-full bg-[#3F7F20] text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0">1</span>
                    <span class="font-medium text-white truncate text-[11px]">Koperasi Tani</span>
                  </div>
                  <span class="font-bold text-white tabular-nums text-[11px] shrink-0">1.000 kg</span>
                </div>

                <div class="py-1.5 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-full bg-[#374631] border border-white/20 text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0">2</span>
                    <span class="font-medium text-white/90 truncate text-[11px]">PD Sumber Segar</span>
                  </div>
                  <span class="font-bold text-white/90 tabular-nums text-[11px] shrink-0">800 kg</span>
                </div>

                <div class="pt-1.5 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-full bg-white/15 text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0">3</span>
                    <span class="font-medium text-white/85 truncate text-[11px]">Distributor Garut</span>
                  </div>
                  <span class="font-bold text-white/85 tabular-nums text-[11px] shrink-0">500 kg</span>
                </div>
              </div>

              <div class="pt-2 border-t border-white/15 flex flex-col gap-2">
                <div class="grid grid-cols-3 gap-1.5">
                  <button type="button" data-approval-action="approved" class="approval-action-btn rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white py-1.5 text-[11px] font-semibold transition-colors">Setujui</button>
                  <button type="button" data-approval-action="revision" class="approval-action-btn rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white py-1.5 text-[11px] font-semibold transition-colors">Sesuaikan</button>
                  <button type="button" data-approval-action="rejected" class="approval-action-btn rounded-full bg-transparent hover:bg-white/10 border border-white/25 text-white/85 py-1.5 text-[11px] font-semibold transition-colors">Tolak</button>
                </div>
                <p id="approval-feedback" class="text-[10px] text-white/80 leading-tight m-0">
                  Data simulasi. Persetujuan tidak mengirim penawaran otomatis.
                </p>
              </div>
            </section>

            </div>

            
            <button id="agent-mascot-trigger" type="button" title="Panel Analitik Cepat" aria-label="Buka Panel Analitik Cepat" aria-expanded="false" class="hidden xl:flex items-center justify-center w-14 h-14 rounded-2xl bg-[#121315] border border-white/15 shadow-[0_14px_34px_rgba(18,19,21,0.22)] cursor-pointer shrink-0 transition-transform duration-150 hover:scale-105">
              <span class="w-8 h-5 rounded-full bg-white flex items-center justify-center shadow-inner overflow-hidden" aria-hidden="true">
                <span id="mascot-eyes" class="flex items-center gap-1.5 transition-transform duration-75 ease-out">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#121315]"></span>
                  <span class="w-1.5 h-1.5 rounded-full bg-[#121315]"></span>
                </span>
              </span>
            </button>

          </div>
        </div>
      </div>
    </div>

  `;

export function jalankan(document, setTimeout, setInterval) {

    (function () {
      const mobileToggle = document.getElementById('mobile-menu-toggle');
      const mobileDrawer = document.getElementById('mobile-nav-drawer');
      if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener('click', function () {
          mobileDrawer.hidden = !mobileDrawer.hidden;
        });
      }

      // Prompt preset chips
      const instructionInput = document.getElementById('agent-instruction-input');
      const presetBtns = document.querySelectorAll('.prompt-preset-btn');
      presetBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const text = btn.getAttribute('data-prompt-preset');
          if (instructionInput && text) instructionInput.value = text;
          presetBtns.forEach(function (b) {
            b.className = 'prompt-preset-btn px-3 py-1 rounded-full bg-white hover:bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] hover:text-[#121315] text-[11px] font-medium transition-all';
          });
          btn.className = 'prompt-preset-btn px-3 py-1 rounded-full bg-[#121315] text-white text-[11px] font-semibold transition-all';
        });
      });

      // Mode tabs
      const modeTabs = document.querySelectorAll('.mode-tab-btn');
      modeTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          modeTabs.forEach(function (t) {
            t.className = 'mode-tab-btn px-2.5 py-1 rounded-full text-[#3F4142] hover:text-[#121315] text-[11px] font-medium whitespace-nowrap transition-colors';
          });
          tab.className = 'mode-tab-btn px-2.5 py-1 rounded-full bg-[#121315] text-white text-[11px] font-semibold whitespace-nowrap transition-colors';
        });
      });

      // Map Stage Filtering
      const stageBtns = document.querySelectorAll('.map-stage-btn');
      const mapNodes = document.querySelectorAll('.map-node');
      const routesLayer = document.getElementById('map-routes-layer');
      const stageCaptions = {
        '1': 'Tahap 1/5: Lokasi lahan petani Blok A Cikajang ditampilkan',
        '2': 'Tahap 2/5: Titik prospek di Jawa Barat dipetakan',
        '3': 'Tahap 3/5: Mitra terverifikasi disaring dari prospek awal',
        '4': 'Tahap 4/5: 3 pembeli aktif dengan kebutuhan terkonfirmasi',
        '5': 'Tahap 5/5: Rute distribusi & 3 pembeli aktif ditampilkan'
      };

      function setMapStage(stageStr) {
        const stage = parseInt(stageStr, 10) || 5;
        stageBtns.forEach(function (b) {
          const s = b.getAttribute('data-map-stage');
          const badge = b.querySelector('.stage-badge');
          const iconWrap = b.querySelector('.stage-icon');
          const iconRing = b.querySelector('.stage-icon-ring');
          const pill = b.querySelector('.stage-pill');
          const sub = b.querySelector('.stage-sub');
          const dot = b.querySelector('.stage-dot');
          if (s === stageStr) {
            if (badge) badge.className = 'stage-badge relative z-10 w-6 h-6 rounded-full bg-[#3F7F20] backdrop-blur-md border-2 border-white text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(63,127,32,0.42)] transition-all';
            if (iconWrap) iconWrap.className = 'stage-icon w-7 h-7 rounded-full glass-frost-active p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105';
            if (iconRing) iconRing.className = 'stage-icon-ring w-full h-full rounded-full border border-[#57A530] bg-[#57A530]/20 text-[#252C24] inline-flex items-center justify-center transition-colors';
            if (pill) pill.className = 'stage-pill flex-1 min-w-0 rounded-full glass-frost-active px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all';
            if (sub) sub.className = 'stage-sub block text-[10px] text-[#252C24] leading-tight truncate';
            if (dot) dot.className = 'stage-dot w-1.5 h-1.5 rounded-full bg-[#57A530] shadow-[0_0_8px_rgba(87,165,48,0.95)] shrink-0';
          } else {
            if (badge) badge.className = 'stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all';
            if (iconWrap) iconWrap.className = 'stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105';
            if (iconRing) iconRing.className = 'stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors';
            if (pill) pill.className = 'stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all';
            if (sub) sub.className = 'stage-sub block text-[10px] text-[#252C24] leading-tight truncate';
            if (dot) dot.className = 'stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0';
          }
        });
        mapNodes.forEach(function (n) {
          const minStage = parseInt(n.getAttribute('data-min-stage') || '1', 10);
          n.style.opacity = stage >= minStage ? '1' : '0.15';
        });
        if (routesLayer) routesLayer.style.opacity = stage >= 5 ? '1' : '0.12';
      }

      stageBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          setMapStage(btn.getAttribute('data-map-stage'));
        });
      });

      function runAgentSequence() {
        setMapStage('2');
        setTimeout(function () { setMapStage('3'); }, 450);
        setTimeout(function () { setMapStage('4'); }, 900);
        setTimeout(function () { setMapStage('5'); }, 1350);
      }

      const submitPromptBtn = document.getElementById('btn-submit-prompt');
      if (submitPromptBtn) submitPromptBtn.addEventListener('click', runAgentSequence);

      // Rank tabs
      const rankTabs = document.querySelectorAll('.rank-tab-btn');
      rankTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          rankTabs.forEach(function (t) {
            t.className = 'rank-tab-btn px-2.5 py-1 rounded-full text-[#3F4142] text-[11px] font-medium';
          });
          tab.className = 'rank-tab-btn px-2.5 py-1 rounded-full bg-[#57A530]/10 text-[#3F7F20] text-[11px] font-semibold';
        });
      });

      // Human-in-the-loop Approval Actions
      const approvalBtns = document.querySelectorAll('.approval-action-btn');
      const approvalPill = document.getElementById('approval-status-pill');
      const approvalFeedback = document.getElementById('approval-feedback');
      approvalBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const action = btn.getAttribute('data-approval-action');
          if (action === 'approved') {
            approvalPill.textContent = 'Draf Disetujui';
            approvalPill.className = 'inline-flex items-center rounded-full bg-[#3F7F20] text-white px-2.5 py-0.5 text-[10px] font-semibold shrink-0';
            approvalFeedback.textContent = 'Draf penawaran disetujui. Pengiriman ke pembeli tetap memerlukan konfirmasi kirim terpisah.';
          } else if (action === 'revision') {
            approvalPill.textContent = 'Penyesuaian';
            approvalPill.className = 'inline-flex items-center rounded-full bg-white text-[#252C24] px-2.5 py-0.5 text-[10px] font-semibold shrink-0';
            approvalFeedback.textContent = 'Permintaan penyesuaian volume/harga dicatat untuk dihitung ulang AI Agent.';
          } else {
            approvalPill.textContent = 'Ditolak';
            approvalPill.className = 'inline-flex items-center rounded-full bg-white text-[#C62828] px-2.5 py-0.5 text-[10px] font-semibold shrink-0';
            approvalFeedback.textContent = 'Rekomendasi ditolak. Tidak ada draf penawaran yang dibuat.';
          }
        });
      });

      // Mascot Face Cursor-Tracking Eyes + Click-to-Pin Drawer
      const mascotBtn = document.getElementById('agent-mascot-trigger');
      const mascotEyes = document.getElementById('mascot-eyes');
      const rightDrawer = document.getElementById('right-analytics-drawer');
      let dockPinned = false;

      if (mascotBtn && mascotEyes) {
        document.addEventListener('mousemove', function (e) {
          const rect = mascotBtn.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const angle = Math.atan2(dy, dx);
          const dist = Math.min(Math.hypot(dx, dy) / 28, 1);
          const moveX = Math.cos(angle) * 5 * dist;
          const moveY = Math.sin(angle) * 3 * dist;
          mascotEyes.style.transform = 'translate(' + moveX.toFixed(2) + 'px, ' + moveY.toFixed(2) + 'px)';
        });

        mascotBtn.addEventListener('click', function () {
          dockPinned = !dockPinned;
          mascotBtn.setAttribute('aria-expanded', dockPinned ? 'true' : 'false');
          if (rightDrawer) {
            if (dockPinned) {
              rightDrawer.classList.remove('xl:hidden');
              rightDrawer.classList.add('xl:flex');
            } else {
              rightDrawer.classList.add('xl:hidden');
              rightDrawer.classList.remove('xl:flex');
            }
          }
        });
      }

      // 3D Map Pin Click Popover
      const pinPopover = document.getElementById('map-pin-popover');
      const pinPopBadge = document.getElementById('pin-pop-badge');
      const pinPopDot = document.getElementById('pin-pop-dot');
      const pinPopStatus = document.getElementById('pin-pop-status');
      const pinPopTitle = document.getElementById('pin-pop-title');
      const pinPopSub = document.getElementById('pin-pop-sub');
      const pinPopVol = document.getElementById('pin-pop-vol');
      const pinPopVal = document.getElementById('pin-pop-val');
      const pinPopClose = document.getElementById('pin-pop-close');
      const pinPopOpenDrawer = document.getElementById('pin-pop-open-drawer');

      const MAP_PIN_DATA = {
        'garut-aktif': {
          status: 'Lahan Asal',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
          title: 'Lahan Garut Blok A',
          sub: 'Titik Panen · Distributor Garut 14 km',
          vol: '2.300 kg',
          val: 'Siap Kirim',
          x: 272,
          y: 432
        },
        'bandung-aktif': {
          status: 'Pembeli Aktif #1',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/30 border border-[#57A530]/50 px-2 py-0.5 text-[10px] font-semibold text-white',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-[#57A530]',
          title: 'Koperasi Tani Bandung',
          sub: 'Bandung · 64 km · Cabai Rawit',
          vol: '1.000 kg',
          val: 'Rp750rb',
          x: 216,
          y: 384
        },
        'tasik-aktif': {
          status: 'Pembeli Aktif #2',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/30 border border-[#57A530]/50 px-2 py-0.5 text-[10px] font-semibold text-white',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-[#57A530]',
          title: 'PD Sumber Segar',
          sub: 'Tasikmalaya · 52 km · Cabai Rawit',
          vol: '800 kg',
          val: 'Rp580rb',
          x: 352,
          y: 456
        },
        'kalimantan-verif': {
          status: 'Mitra Terverifikasi',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
          title: 'Hub Koridor Kalimantan',
          sub: 'Balikpapan · Rute Laut Terverifikasi',
          vol: '1.200 kg',
          val: 'Rp920rb',
          x: 384,
          y: 192
        },
        'sumatra-verif': {
          status: 'Mitra Terverifikasi',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
          title: 'Koperasi Tani Sumatra',
          sub: 'Lampung · Rute Pelabuhan Terverifikasi',
          vol: '950 kg',
          val: 'Rp710rb',
          x: 168,
          y: 286
        },
        'ciawi-prospek': {
          status: 'Prospek Baru',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
          title: 'Pasar Induk Ciawi',
          sub: 'Bogor · 118 km · Penjajakan Harga',
          vol: '650 kg',
          val: 'Rp490rb',
          x: 292,
          y: 404
        },
        'sulawesi-prospek': {
          status: 'Prospek Baru',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
          title: 'Distributor Makassar',
          sub: 'Sulawesi Selatan · Ekspansi Timur',
          vol: '1.100 kg',
          val: 'Rp860rb',
          x: 512,
          y: 276
        },
        'jatim-prospek': {
          status: 'Prospek Baru',
          badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
          dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
          title: 'Sentra Pangan Surabaya',
          sub: 'Jawa Timur · 610 km · Prospek',
          vol: '900 kg',
          val: 'Rp680rb',
          x: 434,
          y: 452
        }
      };

      function openPinPopover(nodeKey) {
        if (!pinPopover) return;
        const info = MAP_PIN_DATA[nodeKey];
        if (!info) return;
        if (pinPopBadge) pinPopBadge.className = info.badgeClass;
        if (pinPopDot) pinPopDot.className = info.dotClass;
        if (pinPopStatus) pinPopStatus.textContent = info.status;
        if (pinPopTitle) pinPopTitle.textContent = info.title;
        if (pinPopSub) pinPopSub.textContent = info.sub;
        if (pinPopVol) pinPopVol.textContent = info.vol;
        if (pinPopVal) pinPopVal.textContent = info.val;

        const pctX = Math.min(76, Math.max(20, (info.x / 800) * 100));
        const pctY = (info.y / 600) * 100;
        pinPopover.style.left = pctX.toFixed(1) + '%';
        if (info.y < 230) {
          pinPopover.style.top = (pctY + 4).toFixed(1) + '%';
          pinPopover.style.transform = 'translate(-50%, 0)';
        } else {
          pinPopover.style.top = Math.max(22, pctY - 4).toFixed(1) + '%';
          pinPopover.style.transform = 'translate(-50%, -100%)';
        }
        pinPopover.classList.remove('hidden');
        pinPopover.classList.add('flex');
      }

      function closePinPopover() {
        if (!pinPopover) return;
        pinPopover.classList.add('hidden');
        pinPopover.classList.remove('flex');
      }

      mapNodes.forEach(function (nodeEl) {
        nodeEl.addEventListener('click', function (e) {
          e.stopPropagation();
          openPinPopover(nodeEl.getAttribute('data-node-key'));
        });
      });

      if (pinPopClose) {
        pinPopClose.addEventListener('click', function (e) {
          e.stopPropagation();
          closePinPopover();
        });
      }

      if (pinPopOpenDrawer) {
        pinPopOpenDrawer.addEventListener('click', function (e) {
          e.stopPropagation();
          dockPinned = true;
          if (mascotBtn) mascotBtn.setAttribute('aria-expanded', 'true');
          if (rightDrawer) {
            rightDrawer.classList.remove('xl:hidden');
            rightDrawer.classList.add('xl:flex');
          }
          closePinPopover();
        });
      }

      document.addEventListener('click', function (e) {
        if (!pinPopover || pinPopover.classList.contains('hidden')) return;
        if (!pinPopover.contains(e.target)) {
          closePinPopover();
        }
      });
    })();
  
}
