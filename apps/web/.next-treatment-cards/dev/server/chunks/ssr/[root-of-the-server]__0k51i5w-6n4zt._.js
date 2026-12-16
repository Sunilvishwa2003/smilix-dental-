module.exports=["[project]/apps/web/src/components/PageMotion.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PageMotion
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
'use client';
;
;
function PageMotion() {
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const main = document.querySelector('.route-shell');
        if (!main) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const bookingOrAdmin = pathname === '/appointment' || pathname.startsWith('/admin');
        let transitionTimer = 0;
        if (!reduced && !bookingOrAdmin) {
            main.classList.remove('page-enter');
            void main.offsetWidth;
            main.classList.add('page-enter');
            transitionTimer = window.setTimeout(()=>main.classList.remove('page-enter'), 420);
        }
        const sections = [
            ...main.querySelectorAll(':scope > section, :scope > div > section')
        ];
        if (!reduced && !bookingOrAdmin && 'IntersectionObserver' in window) {
            const reveal = new IntersectionObserver((entries)=>{
                for (const entry of entries){
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        reveal.unobserve(entry.target);
                    }
                }
            }, {
                rootMargin: '0px 0px -10% 0px',
                threshold: .08
            });
            sections.forEach((section, index)=>{
                if (section.classList.contains('hero')) return;
                section.classList.add('scroll-reveal');
                section.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 70}ms`);
                if (section.getBoundingClientRect().top < innerHeight * .82) section.classList.add('is-visible');
                else reveal.observe(section);
            });
            if (pathname === '/') {
                const cards = [
                    ...main.querySelectorAll('.treatment-card')
                ];
                const handleMove = (event)=>{
                    const card = event.currentTarget, rect = card.getBoundingClientRect();
                    const x = (event.clientX - rect.left) / rect.width - .5, y = (event.clientY - rect.top) / rect.height - .5;
                    card.style.setProperty('--card-tilt-x', `${-y * 5}deg`);
                    card.style.setProperty('--card-tilt-y', `${x * 6}deg`);
                };
                const reset = (event)=>{
                    const card = event.currentTarget;
                    card.style.setProperty('--card-tilt-x', '0deg');
                    card.style.setProperty('--card-tilt-y', '0deg');
                };
                cards.forEach((card)=>{
                    card.addEventListener('pointermove', handleMove);
                    card.addEventListener('pointerleave', reset);
                });
                const hero = main.querySelector('.hero');
                let frame = 0;
                const parallax = ()=>{
                    if (frame) return;
                    frame = requestAnimationFrame(()=>{
                        frame = 0;
                        if (!hero) return;
                        const top = hero.getBoundingClientRect().top;
                        hero.style.setProperty('--hero-parallax', `${Math.max(-18, Math.min(38, -top * .12))}px`);
                    });
                };
                if (hero) {
                    window.addEventListener('scroll', parallax, {
                        passive: true
                    });
                    parallax();
                }
                return ()=>{
                    reveal.disconnect();
                    cards.forEach((card)=>{
                        card.removeEventListener('pointermove', handleMove);
                        card.removeEventListener('pointerleave', reset);
                    });
                    if (hero) window.removeEventListener('scroll', parallax);
                    if (frame) cancelAnimationFrame(frame);
                    window.clearTimeout(transitionTimer);
                    main.classList.remove('page-enter');
                };
            }
            return ()=>{
                reveal.disconnect();
                window.clearTimeout(transitionTimer);
                main.classList.remove('page-enter');
            };
        }
        return ()=>{
            window.clearTimeout(transitionTimer);
            main.classList.remove('page-enter');
        };
    }, [
        pathname
    ]);
    return null;
}
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0k51i5w-6n4zt._.js.map