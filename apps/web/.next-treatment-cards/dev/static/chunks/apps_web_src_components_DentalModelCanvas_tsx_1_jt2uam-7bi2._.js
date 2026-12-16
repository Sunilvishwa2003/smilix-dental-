(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/apps/web/src/components/DentalModelCanvas.tsx [app-client] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DentalModelCanvas,
    "modelFallbacks",
    ()=>modelFallbacks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$react$2d$three$2d$fiber$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/react-three-fiber.esm.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__F__as__useFrame$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/events-e51d7528.esm.js [app-client] (ecmascript) <export F as useFrame>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__H__as__useLoader$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/events-e51d7528.esm.js [app-client] (ecmascript) <export H as useLoader>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/loaders/GLTFLoader.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const modelPaths = {
    implant: '/models/dental-implant.glb',
    anatomy: '/models/tooth-anatomy.glb',
    restorative: '/models/crowns-bridges.glb',
    filling: '/models/tooth-filling.glb',
    extraction: '/models/tooth-extraction.glb',
    braces: '/models/dental-braces.glb',
    aligner: '/models/clear-aligner.glb',
    denture: '/models/complete-denture.glb',
    laser: '/models/laser-equipment.glb',
    pediatric: '/models/pediatric-anatomy.glb',
    cleaning: '/models/scaling-instruments.glb',
    whitening: '/models/teeth-whitening.glb',
    chair: '/models/dental-chair.glb',
    instruments: '/models/exam-instruments.glb'
};
const modelFallbacks = {
    implant: '/assets/models/dental-implant.webp',
    anatomy: '/assets/models/tooth-anatomy.webp',
    restorative: '/assets/models/crowns-bridges.webp',
    filling: '/assets/models/tooth-filling.webp',
    extraction: '/assets/models/tooth-extraction.webp',
    braces: '/assets/models/dental-braces.webp',
    aligner: '/assets/models/clear-aligner.webp',
    denture: '/assets/models/complete-denture.webp',
    laser: '/assets/models/laser-equipment.webp',
    pediatric: '/assets/models/pediatric-anatomy.webp',
    cleaning: '/assets/models/scaling-instruments.webp',
    whitening: '/assets/models/teeth-whitening.webp',
    chair: '/assets/models/dental-chair.webp',
    instruments: '/assets/models/exam-instruments.webp'
};
function pickHotspot(name, mode) {
    const lower = name.toLowerCase();
    if (mode === 'implant') return lower.includes('crown') ? 0 : lower.includes('abutment') || lower.includes('collar') ? 1 : 2;
    if (mode === 'anatomy') return lower.includes('enamel') ? 0 : lower.includes('dentin') ? 1 : 2;
    if (mode === 'restorative') return lower.includes('pontic') ? 1 : lower.includes('connector') ? 2 : 0;
    if (mode === 'filling') return lower.includes('restoration') || lower.includes('composite') ? 1 : lower.includes('root') ? 2 : 0;
    if (mode === 'extraction') return lower.includes('forceps') ? 2 : lower.includes('root') ? 1 : 0;
    if (mode === 'braces') return lower.includes('wire') ? 1 : lower.includes('tooth') ? 2 : 0;
    if (mode === 'aligner') return lower.includes('underlying') || lower.includes('enamel') ? 1 : lower.includes('gingival') ? 2 : 0;
    if (mode === 'denture') return lower.includes('lower') ? 2 : lower.includes('base') ? 1 : 0;
    if (mode === 'laser') return lower.includes('beam') || lower.includes('tip') ? 2 : lower.includes('handpiece') || lower.includes('cable') ? 1 : 0;
    if (mode === 'pediatric') return lower.includes('enamel') ? 0 : lower.includes('dentin') || lower.includes('root') ? 1 : 2;
    if (mode === 'cleaning') return lower.includes('curette') ? 1 : lower.includes('ultrasonic') ? 2 : 0;
    if (mode === 'whitening') return lower.includes('lighter') ? 1 : lower.includes('light') || lower.includes('lamp') ? 2 : 0;
    if (mode === 'chair') return lower.includes('headrest') || lower.includes('back cushion') ? 0 : lower.includes('seat') || lower.includes('armrest') ? 1 : 2;
    if (mode === 'instruments') return lower.includes('explorer') ? 1 : lower.includes('pliers') ? 2 : 0;
    return 0;
}
function LoadedGlb({ mode, modelUrl, paused, zoom, reset, exploded, selected, onSelect, onReady }) {
    _s();
    const { scene } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__H__as__useLoader$3e$__["useLoader"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLTFLoader"], modelUrl || modelPaths[mode]);
    const model = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "LoadedGlb.useMemo[model]": ()=>{
            const clone = scene.clone(true);
            const bounds = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Box3"]().setFromObject(clone);
            const center = bounds.getCenter(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"]());
            clone.position.sub(center);
            clone.traverse({
                "LoadedGlb.useMemo[model]": (child)=>{
                    if (child instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"]) {
                        const copyMaterial = {
                            "LoadedGlb.useMemo[model].copyMaterial": (source)=>source.clone()
                        }["LoadedGlb.useMemo[model].copyMaterial"];
                        child.material = Array.isArray(child.material) ? child.material.map(copyMaterial) : copyMaterial(child.material);
                    }
                }
            }["LoadedGlb.useMemo[model]"]);
            return clone;
        }
    }["LoadedGlb.useMemo[model]"], [
        scene,
        mode
    ]);
    const group = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null), drag = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(false), parts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])([]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LoadedGlb.useEffect": ()=>{
            parts.current = [];
            model.traverse({
                "LoadedGlb.useEffect": (object)=>{
                    if (!(object instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"])) return;
                    const n = object.name.toLowerCase();
                    const offset = n.includes('crown') ? 0.70 : n.includes('abutment') ? 0.38 : n.includes('collar') ? 0.16 : n.includes('fixture') || n.includes('thread') || n.includes('tip') ? -0.24 : 0;
                    parts.current.push({
                        object,
                        base: object.position.clone(),
                        offset
                    });
                }
            }["LoadedGlb.useEffect"]);
            onReady();
        }
    }["LoadedGlb.useEffect"], [
        model,
        onReady
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LoadedGlb.useEffect": ()=>{
            if (group.current) group.current.rotation.set(.08, -.3, 0);
        }
    }["LoadedGlb.useEffect"], [
        reset
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LoadedGlb.useEffect": ()=>{
            for (const { object } of parts.current){
                const materials = Array.isArray(object.material) ? object.material : [
                    object.material
                ];
                for (const material of materials){
                    const standard = material, name = object.name.toLowerCase();
                    const targets = {
                        implant: [
                            'crown',
                            'abutment',
                            'fixture|thread|tip'
                        ],
                        anatomy: [
                            'enamel',
                            'dentin',
                            'pulp'
                        ],
                        restorative: [
                            'abutment',
                            'pontic',
                            'connector'
                        ],
                        filling: [
                            'cavity',
                            'restoration|composite',
                            'root'
                        ],
                        extraction: [
                            'crown',
                            'root',
                            'forceps'
                        ],
                        braces: [
                            'bracket',
                            'wire',
                            'tooth'
                        ],
                        aligner: [
                            'transparent fitted cap',
                            'underlying enamel',
                            'gingival'
                        ],
                        denture: [
                            'upper',
                            'acrylic base',
                            'lower'
                        ],
                        laser: [
                            'console|display|screen',
                            'handpiece|cable',
                            'beam|tip'
                        ],
                        pediatric: [
                            'enamel',
                            'dentin|root',
                            'pulp'
                        ],
                        cleaning: [
                            'sickle scaler',
                            'curette',
                            'ultrasonic'
                        ],
                        whitening: [
                            'warmer',
                            'lighter',
                            'light|lamp'
                        ],
                        chair: [
                            'headrest|back cushion',
                            'seat|armrest',
                            'pedestal|base|footrest'
                        ],
                        instruments: [
                            'mirror',
                            'explorer',
                            'pliers'
                        ]
                    };
                    const target = targets[mode][selected ?? 0];
                    if (standard.emissive) {
                        standard.emissive.set(selected !== null && target.split('|').some({
                            "LoadedGlb.useEffect": (part)=>name.includes(part)
                        }["LoadedGlb.useEffect"]) ? '#1e7777' : '#000000');
                        standard.emissiveIntensity = selected === null ? 0 : .24;
                    }
                }
            }
        }
    }["LoadedGlb.useEffect"], [
        selected,
        model
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__F__as__useFrame$3e$__["useFrame"])({
        "LoadedGlb.useFrame": (_, delta)=>{
            if (group.current && !paused && !drag.current) group.current.rotation.y += delta * .15;
            const ease = 1 - Math.exp(-6 * delta);
            for (const part of parts.current){
                const target = part.base.clone();
                if (exploded) target.y += part.offset;
                part.object.position.lerp(target, ease);
            }
        }
    }["LoadedGlb.useFrame"]);
    const activate = (event)=>{
        event.stopPropagation();
        onSelect(pickHotspot(event.object.name, mode));
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("group", {
        ref: group,
        scale: zoom,
        rotation: [
            .08,
            -.3,
            0
        ],
        onClick: activate,
        onPointerDown: (e)=>{
            e.stopPropagation();
            drag.current = true;
        },
        onPointerUp: ()=>{
            drag.current = false;
        },
        onPointerOut: ()=>{
            drag.current = false;
        },
        onPointerMove: (e)=>{
            if (drag.current && group.current) group.current.rotation.y += e.movementX * .008;
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("primitive", {
            object: model
        }, void 0, false, {
            fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
            lineNumber: 75,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
        lineNumber: 74,
        columnNumber: 10
    }, this);
}
_s(LoadedGlb, "8N+ETZRvshMtMKdPtgMwiK8eTsU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__H__as__useLoader$3e$__["useLoader"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__F__as__useFrame$3e$__["useFrame"]
    ];
});
_c = LoadedGlb;
function SceneContent({ mode, modelUrl, paused, zoom, reset, exploded, selected, onSelect, onReady }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ambientLight", {
                intensity: 1.35
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 81,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("directionalLight", {
                position: [
                    3,
                    4,
                    6
                ],
                intensity: 2.7
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 81,
                columnNumber: 37
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("pointLight", {
                position: [
                    -3,
                    -2,
                    3
                ],
                color: "#65d8d4",
                intensity: 18
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 81,
                columnNumber: 91
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("pointLight", {
                position: [
                    2,
                    3,
                    -2
                ],
                color: "#ffe3ae",
                intensity: 8
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 81,
                columnNumber: 156
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Suspense"], {
                fallback: null,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadedGlb, {
                    mode: mode,
                    modelUrl: modelUrl,
                    paused: paused,
                    zoom: zoom,
                    reset: reset,
                    exploded: exploded,
                    selected: selected,
                    onSelect: onSelect,
                    onReady: onReady
                }, void 0, false, {
                    fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                    lineNumber: 82,
                    columnNumber: 31
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 82,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
        lineNumber: 80,
        columnNumber: 10
    }, this);
}
_c1 = SceneContent;
;
function DentalModelCanvas({ mode, modelUrl, paused, zoom, reset, exploded, selected, onSelect, onReady }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$react$2d$three$2d$fiber$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["Canvas"], {
        dpr: [
            1,
            1.3
        ],
        camera: {
            position: [
                0,
                0,
                6
            ],
            fov: 40
        },
        gl: {
            antialias: true,
            alpha: true
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SceneContent, {
            mode: mode,
            modelUrl: modelUrl,
            paused: paused,
            zoom: zoom,
            reset: reset,
            exploded: exploded,
            selected: selected,
            onSelect: onSelect,
            onReady: onReady
        }, void 0, false, {
            fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
            lineNumber: 87,
            columnNumber: 100
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
        lineNumber: 87,
        columnNumber: 10
    }, this);
}
_c2 = DentalModelCanvas;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "LoadedGlb");
__turbopack_context__.k.register(_c1, "SceneContent");
__turbopack_context__.k.register(_c2, "DentalModelCanvas");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/apps/web/src/components/DentalModelCanvas.tsx [app-client] (ecmascript, next/dynamic entry)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/apps/web/src/components/DentalModelCanvas.tsx [app-client] (ecmascript)"));
})]);

//# sourceMappingURL=apps_web_src_components_DentalModelCanvas_tsx_1_jt2uam-7bi2._.js.map