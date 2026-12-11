
const scrollWrapper = document.getElementById('horizontal-scroll-wrapper');
if (scrollWrapper) {
    window.addEventListener('wheel', (e) => {
        
        if (window.innerWidth >= 768) {
            
            const path = e.composedPath();
            const isScrollable = path.some(el => {
                if (el === scrollWrapper || el === document.body || el === window || el === document) return false;
                if (el instanceof Element) {
                    const style = window.getComputedStyle(el);
                    const hasScrollableY = style.overflowY === 'auto' || style.overflowY === 'scroll';
                    
                    
                    if (hasScrollableY && el.scrollHeight > Math.ceil(el.clientHeight) + 5) {
                        
                        const isAtTop = el.scrollTop <= 0 && e.deltaY < 0;
                        const isAtBottom = Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight - 5 && e.deltaY > 0;
                        if (!isAtTop && !isAtBottom) {
                            return true;
                        }
                    }
                }
                return false;
            });
            
            if (!isScrollable) {
                
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                    
                    
                    if (window.isPageScrolling) return;
                    window.isPageScrolling = true;
                    
                    
                    const isCollapsed = document.body.classList.contains('is-collapsed');
                    const sidebarWidthVar = getComputedStyle(document.documentElement).getPropertyValue('--sidebar-width').trim();
                    const actualSidebarWidth = isCollapsed ? 0 : parseInt(sidebarWidthVar.replace('px', '')) || 256;
                    const sectionWidth = window.innerWidth - actualSidebarWidth;
                    
                    
                    scrollWrapper.scrollBy({ 
                        left: e.deltaY > 0 ? sectionWidth : -sectionWidth, 
                        behavior: 'smooth' 
                    });
                    
                    
                    setTimeout(() => {
                        window.isPageScrolling = false;
                    }, 380); 
                }
                
                
            }
        }
    }, { passive: false });
}


const cursor = document.getElementById('custom-cursor');

document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
});


const hoverables = document.querySelectorAll('.hoverable, button, a');
hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});


let hasInteracted = false;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let soundMuted = localStorage.getItem('soundMuted') === 'true';

const soundToggle = document.getElementById('sound-toggle');
function renderSoundToggle() {
    if (!soundToggle) return;
    const label = soundMuted ? 'Unmute sound effects' : 'Mute sound effects';
    soundToggle.setAttribute('aria-pressed', String(soundMuted));
    soundToggle.setAttribute('aria-label', label);
    soundToggle.title = label;
    soundToggle.querySelector('.sound-on-icon').classList.toggle('hidden', soundMuted);
    soundToggle.querySelector('.sound-off-icon').classList.toggle('hidden', !soundMuted);
}
if (soundToggle) {
    soundToggle.addEventListener('click', () => {
        soundMuted = !soundMuted;
        localStorage.setItem('soundMuted', String(soundMuted));
        renderSoundToggle();
    });
    renderSoundToggle();
}

const SoundEngine = {
    ctx: null,

    
    getContext(force = false) {
        if (soundMuted) return null;
        if (!hasInteracted && !force) return null;

        if (force) {
            hasInteracted = true;
        }

        if (!this.ctx) {
            try {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) {
                    this.ctx = new AudioContextClass();
                }
            } catch (e) {
                
            }
        }

        if (!this.ctx) return null;

        
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    },

    
    playCreamySwitch() {
        const context = this.getContext(false);
        if (!context) return;

        try {
            const now = context.currentTime;

            
            const osc = context.createOscillator();
            const gainNode = context.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.04);

            gainNode.gain.setValueAtTime(0.06, now); 
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

            osc.connect(gainNode);
            gainNode.connect(context.destination);

            
            const bufferSize = Math.floor(context.sampleRate * 0.025);
            if (bufferSize > 0) {
                const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
                const data = buffer.getChannelData(0);
                for (let j = 0; j < bufferSize; j++) {
                    data[j] = Math.random() * 2 - 1;
                }
                const noise = context.createBufferSource();
                noise.buffer = buffer;

                const filter = context.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(280, now); 

                const noiseGain = context.createGain();
                noiseGain.gain.setValueAtTime(0.02, now); 
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

                noise.connect(filter);
                filter.connect(noiseGain);
                noiseGain.connect(context.destination);

                noise.start(now);
                noise.stop(now + 0.025);
            }

            osc.start(now);
            osc.stop(now + 0.04);
        } catch (e) {
            
        }
    },

    
    playClack() {
        const context = this.getContext(true); 
        if (!context) return;

        try {
            const now = context.currentTime;

            
            const osc1 = context.createOscillator();
            const gain1 = context.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(1200, now);
            osc1.frequency.exponentialRampToValueAtTime(400, now + 0.015);

            gain1.gain.setValueAtTime(0.07, now); 
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

            osc1.connect(gain1);
            gain1.connect(context.destination);
            osc1.start(now);
            osc1.stop(now + 0.015);

            
            const osc2 = context.createOscillator();
            const gain2 = context.createGain();
            osc2.type = 'square';
            osc2.frequency.setValueAtTime(700, now + 0.01);
            osc2.frequency.exponentialRampToValueAtTime(150, now + 0.03);

            gain2.gain.setValueAtTime(0.03, now + 0.01);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

            osc2.connect(gain2);
            gain2.connect(context.destination);
            osc2.start(now + 0.01);
            osc2.stop(now + 0.03);
        } catch (e) {
            
        }
    },

    
    playSwoosh() {
        const context = this.getContext(false);
        if (!context) return;

        try {
            const bufferSize = Math.floor(context.sampleRate * 0.3);
            const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.8;
            }

            const noise = context.createBufferSource();
            noise.buffer = buffer;

            const filter = context.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(200, context.currentTime);
            filter.frequency.exponentialRampToValueAtTime(1500, context.currentTime + 0.1);
            filter.frequency.exponentialRampToValueAtTime(200, context.currentTime + 0.3);

            const gain = context.createGain();
            
            gain.gain.setValueAtTime(0.001, context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.5, context.currentTime + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(context.destination);

            noise.start(context.currentTime);
        } catch (e) {
            
        }
    }
};


const unlockAudioEvents = ['mousedown', 'touchstart', 'pointerdown', 'keydown', 'click'];
function unlockAudioEngine() {
    hasInteracted = true;
    const ctx = SoundEngine.getContext(true);
    
    if (ctx) {
        unlockAudioEvents.forEach(evt => {
            document.removeEventListener(evt, unlockAudioEngine, { capture: true });
        });
    }
}
unlockAudioEvents.forEach(evt => {
    document.addEventListener(evt, unlockAudioEngine, { capture: true, passive: true });
});


function playCreamySwitch() { SoundEngine.playCreamySwitch(); }
function playClack() { SoundEngine.playClack(); }
function playSwoosh() { SoundEngine.playSwoosh(); }


hoverables.forEach(el => {
    el.addEventListener('click', playClack);
});


const terminalTriggerEl = document.getElementById('terminal-trigger');
const terminalHeader = document.getElementById('terminal-header');
let isDragging = false, startX, startY, initialX = 0, initialY = 0, currentX = 0, currentY = 0;


const bootScreen = document.getElementById('mac-boot-screen');
const bootOutput = document.getElementById('boot-terminal-output');
const mainContent = document.getElementById('horizontal-scroll-wrapper');

let dvdAnimationId;
let dvdSpeedX = 2; 
let dvdSpeedY = 2;

function startDvdBounce() {
    if (!terminalTriggerEl) return;
    
    function animate() {
        if (isDragging) {
            dvdAnimationId = requestAnimationFrame(animate);
            return;
        }

        const rect = terminalTriggerEl.getBoundingClientRect();
        
        
        
        const maxX = (window.innerWidth - rect.width) / 2;
        const maxY = (window.innerHeight - rect.height) / 2;
        
        currentX += dvdSpeedX;
        currentY += dvdSpeedY;
        
        if (currentX >= maxX) {
            currentX = maxX;
            dvdSpeedX = -Math.abs(dvdSpeedX);
        } else if (currentX <= -maxX) {
            currentX = -maxX;
            dvdSpeedX = Math.abs(dvdSpeedX);
        }
        
        if (currentY >= maxY) {
            currentY = maxY;
            dvdSpeedY = -Math.abs(dvdSpeedY);
        } else if (currentY <= -maxY) {
            currentY = -maxY;
            dvdSpeedY = Math.abs(dvdSpeedY);
        }
        
        initialX = currentX;
        initialY = currentY;
        
        terminalTriggerEl.style.transform = `translate(${currentX}px, ${currentY}px)`;
        
        dvdAnimationId = requestAnimationFrame(animate);
    }
    
    dvdAnimationId = requestAnimationFrame(animate);
}

function stopDvdBounce() {
    if (dvdAnimationId) {
        cancelAnimationFrame(dvdAnimationId);
    }
    
    currentX = 0;
    currentY = 0;
    initialX = 0;
    initialY = 0;
    if (terminalTriggerEl) {
        terminalTriggerEl.style.transform = `translate(0px, 0px)`;
    }
}

let bootSkipped = false;
// Shows the site without the boot animation (repeat visit, skip button, Esc, or reduced motion).
function revealSiteNow() {
        bootSkipped = true;
        initialLoadComplete = true;
        stopDvdBounce();
        if (terminalTriggerEl) terminalTriggerEl.style.display = 'none';
        const editorTarget = document.getElementById('code-editor-trigger');
        if (editorTarget) editorTarget.style.visibility = 'visible';
        sessionStorage.setItem('bootComplete', 'true');
        const bootScreen = document.getElementById('mac-boot-screen');
        const mainContent = document.getElementById('horizontal-scroll-wrapper');
        const sidebar = document.getElementById('sidebar');
        const collapseBtn = document.getElementById('sidebar-collapse-btn');
        
        if (bootScreen) bootScreen.style.display = 'none';
        document.body.classList.remove('h-screen', 'overflow-hidden');
        if (mainContent) {
            mainContent.classList.remove('opacity-0');
            mainContent.classList.add('opacity-100');
        }
        if (sidebar) {
            sidebar.classList.remove('opacity-0');
            sidebar.classList.add('opacity-100');
        }
        if (collapseBtn) {
            collapseBtn.classList.remove('opacity-0');
            collapseBtn.classList.add('opacity-100');
        }
        
        
        if (window.location.hash) {
            const targetElement = document.querySelector(window.location.hash);
            if (targetElement) {
                targetElement.scrollIntoView();
            }
        }
        updateActiveSection();
}

const bootSkipBtn = document.getElementById('boot-skip-btn');
if (bootSkipBtn) bootSkipBtn.addEventListener('click', revealSiteNow);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !bootSkipped && bootScreen && bootScreen.style.display !== 'none') revealSiteNow();
});

window.addEventListener('load', () => {
    if (sessionStorage.getItem('bootComplete') === 'true' || prefersReducedMotion) {
        revealSiteNow();
        return;
    }

    
    startDvdBounce();
    
    const command = "sudo update parth's portfolio";
    const tw = document.getElementById('boot-typewriter');
    const cursorBlink = document.getElementById('boot-cursor');
    let i = 0;
    
    setTimeout(() => {
        function typeChar() {
            if (bootSkipped) return;
            if (i < command.length) {
                tw.textContent += command.charAt(i);
                
                if (command.charAt(i) !== ' ') {
                    playCreamySwitch();
                }
                i++;
                
                const delay = 90 + Math.random() * 60;
                setTimeout(typeChar, delay);
            } else {
                setTimeout(() => {
                    if (bootSkipped) return;
                    playClack();
                    cursorBlink.style.display = 'none'; 
                    bootOutput.style.display = 'flex';
                    
                    bootOutput.innerHTML = `
                        <p class="text-gray-400">[INIT] KERNEL MOUNTED...</p>
                        <p class="text-gray-400">[SYS] REBUILDING ASSETS...</p>
                        <p class="text-green mt-2">[OK] Update successful. Systems online.</p>
                        <p class="mt-4"><span class="text-pink font-bold">guest@parth</span>:<span class="text-blue font-bold">~</span>$ <span class="animate-blink text-orange">_</span></p>
                    `;

                    setTimeout(() => {
                        if (bootSkipped) return;
                        if (dvdAnimationId) {
                            cancelAnimationFrame(dvdAnimationId);
                        }
                        isDragging = false;

                        
                        const startRect = terminalTriggerEl.getBoundingClientRect();
                        const targetEl = document.getElementById('code-editor-trigger');
                        const targetRect = targetEl ? targetEl.getBoundingClientRect() : null;

                        if (targetRect) {
                            
                            const terminalBodyEl = document.getElementById('boot-terminal-body');
                            const bootEditorEl = document.getElementById('boot-editor-view');
                            const terminalTitleEl = document.getElementById('boot-terminal-title');
                            
                            if (terminalBodyEl) terminalBodyEl.style.display = 'none';
                            if (bootEditorEl) {
                                bootEditorEl.style.display = 'flex';
                                bootEditorEl.classList.remove('hidden');
                            }
                            if (terminalTitleEl) {
                                terminalTitleEl.textContent = 'parth.ts';
                            }

                            
                            document.body.appendChild(terminalTriggerEl);

                            
                            terminalTriggerEl.style.position = 'fixed';
                            terminalTriggerEl.style.margin = '0';
                            terminalTriggerEl.style.transform = 'none';
                            terminalTriggerEl.style.left = startRect.left + 'px';
                            terminalTriggerEl.style.top = startRect.top + 'px';
                            terminalTriggerEl.style.width = startRect.width + 'px';
                            terminalTriggerEl.style.height = startRect.height + 'px';
                            terminalTriggerEl.style.zIndex = '1000';
                            terminalTriggerEl.style.willChange = 'left, top, width, height, border-radius';
                            
                            
                            terminalTriggerEl.offsetHeight;

                            
                            terminalTriggerEl.style.transition = 'all 1.0s cubic-bezier(0.16, 1, 0.3, 1)';
                            terminalTriggerEl.style.left = targetRect.left + 'px';
                            terminalTriggerEl.style.top = targetRect.top + 'px';
                            terminalTriggerEl.style.width = targetRect.width + 'px';
                            terminalTriggerEl.style.height = targetRect.height + 'px';
                            terminalTriggerEl.style.borderRadius = '0px';

                            
                            targetEl.style.visibility = 'hidden';
                        }

                        
                        bootScreen.style.transition = 'opacity 1.0s cubic-bezier(0.16, 1, 0.3, 1)';
                        bootScreen.style.opacity = '0';

                        
                        document.body.classList.remove('h-screen', 'overflow-hidden');
                        if (mainContent) {
                            mainContent.classList.remove('opacity-0');
                            mainContent.classList.add('opacity-100');
                        }
                        const sidebar = document.getElementById('sidebar');
                        if (sidebar) {
                            sidebar.classList.remove('opacity-0');
                            sidebar.classList.add('opacity-100');
                        }
                        const collapseBtn = document.getElementById('sidebar-collapse-btn');
                        if (collapseBtn) {
                            collapseBtn.classList.remove('opacity-0');
                            collapseBtn.classList.add('opacity-100');
                        }

                        
                        setTimeout(() => {
                            if (bootSkipped) return;
                            bootScreen.style.display = 'none';
                            if (targetEl) {
                                targetEl.style.visibility = 'visible';
                            }
                            
                            
                            terminalTriggerEl.style.display = 'none';
                            terminalTriggerEl.style.position = '';
                            terminalTriggerEl.style.top = '';
                            terminalTriggerEl.style.left = '';
                            terminalTriggerEl.style.width = '';
                            terminalTriggerEl.style.height = '';
                            terminalTriggerEl.style.margin = '';
                            terminalTriggerEl.style.transform = '';
                            terminalTriggerEl.style.transition = '';
                            terminalTriggerEl.style.borderRadius = '';
                            terminalTriggerEl.style.willChange = '';
                            
                            
                            sessionStorage.setItem('bootComplete', 'true');
                        }, 1000);
                    }, 1000); 
                }, 340); 
            }
        }
        typeChar(); 
    }, 500); 
});


if(terminalHeader) {
    terminalHeader.addEventListener('mousedown', (e) => {
        isDragging = true;
        terminalHeader.style.cursor = 'grabbing';
        startX = e.clientX;
        startY = e.clientY;
        document.body.classList.add('cursor-hover');
    });

    terminalHeader.addEventListener('touchstart', (e) => {
        isDragging = true;
        terminalHeader.style.cursor = 'grabbing';
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        document.body.classList.add('cursor-hover');
    }, { passive: true });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        currentX = initialX + dx;
        currentY = initialY + dy;
        terminalTriggerEl.style.transform = `translate(${currentX}px, ${currentY}px)`;
    });

    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        currentX = initialX + dx;
        currentY = initialY + dy;
        terminalTriggerEl.style.transform = `translate(${currentX}px, ${currentY}px)`;
    }, { passive: true });

    const stopDrag = () => {
        if (isDragging) {
            isDragging = false;
            terminalHeader.style.cursor = 'grab';
            initialX = currentX;
            initialY = currentY;
            document.body.classList.remove('cursor-hover');
        }
    };

    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchend', stopDrag, { passive: true });
}


const revealElements = document.querySelectorAll('.reveal');
const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');

            const counters = entry.target.querySelectorAll('.counter');
            counters.forEach(counter => {
                if (!counter.classList.contains('counted')) {
                    animateCounter(counter);
                    counter.classList.add('counted');
                }
            });
        }
    });
};

const revealObserver = new IntersectionObserver(revealCallback, {
    threshold: 0.1,
    rootMargin: "0px" 
});

revealElements.forEach(el => revealObserver.observe(el));


function animateCounter(element) {
    const target = parseFloat(element.getAttribute('data-target'));
    const isDecimal = element.getAttribute('data-decimal') === 'true';
    const duration = 2000;
    const step = 30;
    let current = 0;
    const increment = target / (duration / step);
    
    const scrambleChars = "0123456789!@#$%^&*";

    const timer = setInterval(() => {
        current += increment;
        
        if (current >= target) {
            current = target;
            clearInterval(timer);
            if (isDecimal) {
                element.innerText = target.toFixed(1);
            } else {
                element.innerText = target + (target > 3 ? '+' : '');
            }
            return;
        }

        
        let displayStr = "";
        let currentStr = isDecimal ? current.toFixed(1) : Math.floor(current).toString();
        
        for (let i = 0; i < currentStr.length; i++) {
            if (currentStr[i] === '.') {
                displayStr += '.';
            } else {
                
                if (Math.random() < 0.3) {
                    displayStr += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
                } else {
                    displayStr += currentStr[i];
                }
            }
        }

        if (!isDecimal && target > 3) {
            displayStr += (Math.random() < 0.5 ? '+' : scrambleChars[Math.floor(Math.random() * scrambleChars.length)]);
        }
        
        element.innerText = displayStr;
        
    }, step);
}


function copyEmail() {
    const email = "parthsharmaro2@gmail.com";
    navigator.clipboard.writeText(email).then(() => {
        const tooltip = document.getElementById('email-tooltip');
        tooltip.classList.remove('opacity-0');
        tooltip.classList.add('opacity-100', '-translate-y-2');
        setTimeout(() => {
            tooltip.classList.add('opacity-0');
            tooltip.classList.remove('opacity-100', '-translate-y-2');
        }, 2000);
    });
}


const collapseBtn = document.getElementById('sidebar-collapse-btn');
const sidebarArrow = document.getElementById('sidebar-arrow');
let isSidebarCollapsed = false;

if (collapseBtn) {
    collapseBtn.addEventListener('click', () => {
        const root = document.documentElement;
        if (!isSidebarCollapsed) {
            
            root.style.setProperty('--sidebar-width', '80px');
            sidebarArrow.style.transform = 'rotate(180deg)';
            document.body.classList.add('is-collapsed');
            isSidebarCollapsed = true;
            collapseBtn.setAttribute('aria-expanded', 'false');
            collapseBtn.setAttribute('aria-label', 'Expand sidebar');
        } else {
            
            root.style.setProperty('--sidebar-width', '220px');
            sidebarArrow.style.transform = 'rotate(0deg)';
            document.body.classList.remove('is-collapsed');
            isSidebarCollapsed = false;
            collapseBtn.setAttribute('aria-expanded', 'true');
            collapseBtn.setAttribute('aria-label', 'Collapse sidebar');
        }
    });
}


const logoTextEl = document.getElementById('logo-text');
const logoContainer = document.getElementById('logo-container');
if (logoTextEl && logoContainer) {
    const textToType = "PARTH";
    const colors = ['text-orange', 'text-pink', 'text-blue', 'text-green', 'text-yellow'];
    let colorIndex = 0;
    
    function typeLogo() {
        logoTextEl.textContent = "";
        let charIndex = 0;
        
        
        logoContainer.classList.remove(...colors);
        logoContainer.classList.add(colors[colorIndex]);
        colorIndex = (colorIndex + 1) % colors.length;
        
        const typeInterval = setInterval(() => {
            if (charIndex < textToType.length) {
                logoTextEl.textContent += textToType.charAt(charIndex);
                charIndex++;
            } else {
                clearInterval(typeInterval);
                
                setTimeout(() => {
                    const deleteInterval = setInterval(() => {
                        if (logoTextEl.textContent.length > 0) {
                            logoTextEl.textContent = logoTextEl.textContent.slice(0, -1);
                        } else {
                            clearInterval(deleteInterval);
                            setTimeout(typeLogo, 500); 
                        }
                    }, 50); 
                }, 4000); 
            }
        }, 150); 
    }
    
    
    setTimeout(typeLogo, 3000);
}


let initialLoadComplete = false;
setTimeout(() => { 
    initialLoadComplete = true; 
    
    
    if (window.location.hash) {
        const targetElement = document.querySelector(window.location.hash);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
        }
    }
    
    updateActiveSection(); 
}, 3500); 

const navLinks = document.querySelectorAll('.nav-link');

function updateActiveSection() {
    const sections = document.querySelectorAll('.horizontal-section');
    if (sections.length === 0) return;
    
    let activeSection = null;
    
    if (window.innerWidth >= 768) {
        
        const isCollapsed = document.body.classList.contains('is-collapsed');
        const sidebarWidthVar = getComputedStyle(document.documentElement).getPropertyValue('--sidebar-width').trim();
        const sidebarWidth = isCollapsed ? 80 : (parseInt(sidebarWidthVar) || 220);
        
        const viewportWidth = window.innerWidth;
        
        const activeCenter = sidebarWidth + (viewportWidth - sidebarWidth) / 2;
        
        let minDistance = Infinity;
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const sectionCenter = rect.left + rect.width / 2;
            const distance = Math.abs(sectionCenter - activeCenter);
            if (distance < minDistance) {
                minDistance = distance;
                activeSection = section;
            }
        });
    } else {
        
        const activeCenter = window.innerHeight / 2;
        
        let minDistance = Infinity;
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const sectionCenter = rect.top + rect.height / 2;
            const distance = Math.abs(sectionCenter - activeCenter);
            if (distance < minDistance) {
                minDistance = distance;
                activeSection = section;
            }
        });
    }
    
    if (activeSection) {
        const id = activeSection.getAttribute('id');
        if (id) {
            const currentActiveLink = document.querySelector('.nav-link.active-nav-link');
            const targetHref = `#${id}`;
            
            if (!currentActiveLink || currentActiveLink.getAttribute('href') !== targetHref) {
                navLinks.forEach(link => {
                    link.classList.remove('active-nav-link');
                    if (link.getAttribute('href') === targetHref) {
                        link.classList.add('active-nav-link');
                    }
                });
                
                if (initialLoadComplete) {
                    playSwoosh();
                }
            }
        }
    }
}


if (scrollWrapper) {
    scrollWrapper.addEventListener('scroll', updateActiveSection, { passive: true });
}
window.addEventListener('resize', updateActiveSection, { passive: true });

// Arrow keys / Page Up / Page Down move between sections on desktop.
document.addEventListener('keydown', (e) => {
    if (window.innerWidth < 768 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (bootScreen && bootScreen.style.display !== 'none') return;
    const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!dir) return;
    const sections = [...document.querySelectorAll('.horizontal-section')];
    const active = document.querySelector('.nav-link.active-nav-link');
    const idx = Math.max(0, sections.findIndex(sec => active && active.getAttribute('href') === '#' + sec.id));
    const next = sections[Math.min(sections.length - 1, Math.max(0, idx + dir))];
    e.preventDefault();
    next.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + next.id);
});
window.addEventListener('pageshow', updateActiveSection);
window.addEventListener('hashchange', updateActiveSection);


const clickableLinks = document.querySelectorAll('.nav-link, #logo-container');
clickableLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth' });
                history.pushState(null, null, targetId);
                updateActiveSection();
            }
        }
    });
});


updateActiveSection();


const editorCode = document.getElementById('editor-code-content');
const editorLines = document.getElementById('editor-line-numbers');
const editorActiveTitle = document.getElementById('editor-active-file-title');
const codeTabs = document.querySelectorAll('.code-tab');

const fileContents = {
    'parth.ts': {
        language: 'TypeScript',
        lines: 7,
        code: `<span class="text-pink">export</span> <span class="text-pink">const</span> <span class="text-blue">developer</span> = {
    name: <span class="text-green">"Parth Sharma"</span>,
    role: <span class="text-green">"AI/ML & Full-Stack Developer"</span>,
    focus: [<span class="text-orange">"deep_learning"</span>, <span class="text-orange">"fullstack"</span>],
    available: <span class="text-blue">true</span>
};`
    },
    'skills.md': {
        language: 'Markdown',
        lines: 8,
        code: `<span class="text-pink"># Core Capabilities</span>

<span class="text-orange">*</span> <span class="text-blue">Languages</span>: Python, Java, JavaScript
<span class="text-orange">*</span> <span class="text-blue">AI/ML</span>: TensorFlow, Keras, OpenCV, Scikit-learn, Prompt Engineering
<span class="text-orange">*</span> <span class="text-blue">Data</span>: NumPy, Pandas, Matplotlib, MongoDB
<span class="text-orange">*</span> <span class="text-blue">Web</span>: React.js, Node.js, HTML5, CSS3, Tailwind CSS
<span class="text-orange">*</span> <span class="text-blue">Tools</span>: Git, GitHub, VS Code, IntelliJ IDEA, Vercel, Claude Code
<span class="text-orange">*</span> <span class="text-blue">Design</span>: Figma, Streamlit, Tkinter, Photoshop, Premiere Pro, DaVinci Resolve, GIMP`
    },
    'research.md': {
        language: 'Markdown',
        lines: 6,
        code: `<span class="text-pink"># Research Publication</span>

<span class="text-orange">*</span> Title: <span class="text-green">"Automated Skin Disease Detection"</span>
<span class="text-orange">*</span> Venue: <span class="text-blue">ICAISS 2025</span> (Amity Univ)
<span class="text-orange">*</span> Metrics: <span class="text-blue">89% Accuracy, 99% recall</span>`
    }
};

if (codeTabs.length > 0 && editorCode && editorLines && editorActiveTitle) {
    codeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const file = tab.getAttribute('data-file');
            if (!fileContents[file]) return;
            
            
            if (typeof playClack === 'function') {
                playClack();
            }
            
            
            codeTabs.forEach(t => {
                t.classList.remove('active');
            });
            tab.classList.add('active');
            
            
            editorActiveTitle.textContent = file;
            
            
            const lineCount = fileContents[file].lines;
            let lineHTML = '';
            for (let i = 1; i <= lineCount; i++) {
                lineHTML += `<span>${i}</span>`;
            }
            editorLines.innerHTML = lineHTML;
            
            
            editorCode.innerHTML = `<code class="language-${fileContents[file].language.toLowerCase()}">${fileContents[file].code}</code>`;
        });
    });
}


const tiltCards = document.querySelectorAll('.tilt-card');
if (window.matchMedia('(hover: hover)').matches) {
    tiltCards.forEach(card => {
        
        card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s';
        
        card.addEventListener('mousemove', (e) => {
            
            card.style.transition = 'transform 0.1s ease, box-shadow 0.2s';
            
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            
            const tiltX = ((y - centerY) / centerY) * -8; 
            const tiltY = ((x - centerX) / centerX) * 8;
            
            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.1, 1.1, 1.1)`;
        });
        
        card.addEventListener('mouseleave', () => {
            
            card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s';
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}


document.addEventListener('DOMContentLoaded', function() {
    const bookEl = document.getElementById('research-book');
    if (bookEl && typeof St !== 'undefined' && St.PageFlip) {
        const isMobileSize = window.innerWidth < 768;
        const minW = isMobileSize ? Math.min(280, window.innerWidth - 90) : 315;
        const minH = isMobileSize ? 380 : 420;

        const pageFlip = new St.PageFlip(bookEl, {
            width: 500, 
            height: 700, 
            size: "stretch",
            minWidth: minW,
            maxWidth: 600,
            minHeight: minH,
            maxHeight: 800,
            maxShadowOpacity: 0.5,
            showCover: true,
            mobileScrollSupport: false, 
            usePortrait: true 
        });

        const pages = document.querySelectorAll('.flip-book .page');
        pageFlip.loadFromHTML(pages);

        
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const pageCurrent = document.getElementById('page-current');
        const pageTotal = document.getElementById('page-total');

        if (btnPrev) {
            btnPrev.addEventListener('click', () => {
                pageFlip.flipPrev();
            });
        }
        if (btnNext) {
            btnNext.addEventListener('click', () => {
                pageFlip.flipNext();
            });
        }

        pageFlip.on('flip', (e) => {
            
            if (pageCurrent) {
                pageCurrent.textContent = e.data + 1;
            }
            
            
            const orientation = pageFlip.getOrientation();
            const totalPages = pageFlip.getPageCount();
            if (orientation === 'landscape') {
                if (e.data === 0) {
                    
                    bookEl.style.transform = 'translateX(-25%)';
                } else if (e.data === totalPages - 1) {
                    
                    bookEl.style.transform = 'translateX(25%)';
                } else {
                    
                    bookEl.style.transform = 'translateX(0)';
                }
            } else {
                
                bookEl.style.transform = 'translateX(0)';
            }
        });

        
        setTimeout(() => {
            const orientation = pageFlip.getOrientation();
            if (orientation === 'landscape') {
                bookEl.style.transform = 'translateX(-25%)';
            } else {
                bookEl.style.transform = 'translateX(0)';
            }
        }, 100);

        
        if (pageTotal) {
            pageTotal.textContent = pageFlip.getPageCount();
        }
    }
});


// Live GitHub stats in Summary (public API, cached per session to respect the 60 req/hour limit).
(async function loadGithubStats() {
    const box = document.getElementById('github-stats');
    if (!box) return;
    let stats;
    try {
        stats = JSON.parse(sessionStorage.getItem('ghStats') || 'null');
    } catch { stats = null; }
    if (!stats) {
        try {
            const res = await fetch('https://api.github.com/users/Pogth/repos?per_page=100&sort=pushed');
            if (!res.ok) return;
            const repos = (await res.json()).filter(r => !r.fork);
            const langs = {};
            // Markup-only repos would always win, so count programming languages only.
            repos.forEach(r => {
                const lang = r.language === 'Jupyter Notebook' ? 'Python' : r.language;
                if (lang && !['HTML', 'CSS'].includes(lang)) langs[lang] = (langs[lang] || 0) + 1;
            });
            stats = {
                repos: repos.length,
                stars: repos.reduce((n, r) => n + r.stargazers_count, 0),
                lang: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]).join(' / ') || '—',
                pushed: repos[0]?.pushed_at || null,
            };
            sessionStorage.setItem('ghStats', JSON.stringify(stats));
        } catch { return; }
    }
    document.getElementById('gh-repos').textContent = stats.repos;
    document.getElementById('gh-stars').textContent = stats.stars;
    document.getElementById('gh-lang').textContent = stats.lang.toUpperCase();
    document.getElementById('gh-push').textContent = stats.pushed
        ? new Date(stats.pushed).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
        : '—';
    box.hidden = false;
})();
