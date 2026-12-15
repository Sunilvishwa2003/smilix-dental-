(()=>{"use strict";module.exports=["[project]/apps/web/src/components/BookingPreview.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>BookingPreview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/src/lib.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function tomorrowInKolkata() {
    const value = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + 1));
    return date.toISOString().slice(0, 10);
}
function BookingPreview({ treatments }) {
    const [date, setDate] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(tomorrowInKolkata), [treatment, setTreatment] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(treatments.find((x)=>x._id)?._id || ''), [slots, setSlots] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]), [selected, setSelected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [scheduleApproved, setScheduleApproved] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [attempt, setAttempt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!date) {
            setSlots([]);
            setSelected('');
            setScheduleApproved(null);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setSlots([]);
        setSelected('');
        setScheduleApproved(null);
        fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API"]}/api/appointments/availability?date=${encodeURIComponent(date)}`, {
            signal: controller.signal
        }).then(async (response)=>{
            const value = await response.json();
            if (!response.ok) throw new Error(value.error || 'Availability is temporarily unavailable.');
            return value;
        }).then((value)=>{
            setSlots(Array.isArray(value.slots) ? value.slots : []);
            setScheduleApproved(value.scheduleApproved === true);
        }).catch((reason)=>{
            if (reason.name !== 'AbortError') setError('Availability is temporarily unavailable. Please try again.');
        }).finally(()=>{
            if (!controller.signal.aborted) setLoading(false);
        });
        return ()=>controller.abort();
    }, [
        date,
        attempt
    ]);
    const selectedTreatment = treatments.find((item)=>item._id === treatment);
    const handoff = selectedTreatment && selected && date ? `/appointment?treatment=${encodeURIComponent(treatment)}&date=${encodeURIComponent(date)}&time=${encodeURIComponent(selected)}` : '/appointment';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "booking-preview section",
        "aria-labelledby": "booking-preview-title",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "section-kicker",
                children: "A CONVENIENT FIRST STEP"
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                lineNumber: 26,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "section-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: "booking-preview-title",
                        children: [
                            "Find a time",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 26,
                                columnNumber: 141
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                children: "that works."
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 26,
                                columnNumber: 146
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                        lineNumber: 26,
                        columnNumber: 99
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Preview available request times. Your appointment is not confirmed until the clinic follows up."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                        lineNumber: 26,
                        columnNumber: 171
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                lineNumber: 26,
                columnNumber: 66
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "booking-preview-card",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "booking-preview-fields",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "field",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        htmlFor: "preview-treatment",
                                        children: "Treatment"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 29,
                                        columnNumber: 32
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        id: "preview-treatment",
                                        value: treatment,
                                        onChange: (e)=>setTreatment(e.target.value),
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: "",
                                                children: "Select a treatment"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                                lineNumber: 29,
                                                columnNumber: 176
                                            }, this),
                                            treatments.filter((item)=>item._id).map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: item._id,
                                                    children: item.name
                                                }, item._id, false, {
                                                    fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                                    lineNumber: 29,
                                                    columnNumber: 265
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 29,
                                        columnNumber: 84
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 29,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "field",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        htmlFor: "preview-date",
                                        children: "Preferred date"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 30,
                                        columnNumber: 32
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        id: "preview-date",
                                        type: "date",
                                        min: tomorrowInKolkata(),
                                        value: date,
                                        onChange: (e)=>setDate(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 30,
                                        columnNumber: 84
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 30,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                        lineNumber: 28,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "preview-slots",
                        "aria-live": "polite",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "eyebrow",
                                children: "AVAILABLE TIMES · ASIA/KOLKATA"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 32,
                                columnNumber: 57
                            }, this),
                            loading && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                role: "status",
                                children: "Checking available times…"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 33,
                                columnNumber: 19
                            }, this),
                            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "error",
                                role: "alert",
                                children: [
                                    error,
                                    " ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "text-link preview-retry",
                                        onClick: ()=>setAttempt((x)=>x + 1),
                                        children: "Retry"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 34,
                                        columnNumber: 61
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 34,
                                columnNumber: 17
                            }, this),
                            !loading && !error && scheduleApproved === false && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "muted",
                                children: "Times will appear after the clinic approves its schedule. You can still request an appointment."
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 35,
                                columnNumber: 54
                            }, this),
                            !loading && !error && scheduleApproved !== false && slots.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "muted",
                                children: "No available times for this date. Choose another date."
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 36,
                                columnNumber: 72
                            }, this),
                            !loading && !error && slots.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "slot-grid",
                                children: slots.map((time)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        "aria-pressed": selected === time,
                                        className: selected === time ? 'selected' : '',
                                        onClick: ()=>setSelected(time),
                                        children: time
                                    }, time, false, {
                                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                        lineNumber: 37,
                                        columnNumber: 88
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 37,
                                columnNumber: 44
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                        lineNumber: 32,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "booking-preview-actions",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "muted",
                                children: [
                                    selectedTreatment ? selectedTreatment.name : 'Choose a treatment to continue',
                                    selected && ` · ${date} at ${selected}`
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 39,
                                columnNumber: 48
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                className: "button",
                                "aria-disabled": !selectedTreatment || !selected,
                                tabIndex: selectedTreatment && selected ? 0 : -1,
                                href: handoff,
                                onClick: (e)=>{
                                    if (!selectedTreatment || !selected) e.preventDefault();
                                },
                                children: "Continue booking ↗"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                                lineNumber: 39,
                                columnNumber: 193
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                        lineNumber: 39,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
                lineNumber: 27,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/src/components/BookingPreview.tsx",
        lineNumber: 25,
        columnNumber: 10
    }, this);
}
}),"[project]/apps/web/src/components/DentalModelCanvas.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>DentalModelCanvas,
    "modelFallbacks",
    ()=>modelFallbacks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$react$2d$three$2d$fiber$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/react-three-fiber.esm.js [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__F__as__useFrame$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/events-e51d7528.esm.js [app-ssr] (ecmascript) <export F as useFrame>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__H__as__useLoader$3e$__ = __turbopack_context__.i("[project]/node_modules/@react-three/fiber/dist/events-e51d7528.esm.js [app-ssr] (ecmascript) <export H as useLoader>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/loaders/GLTFLoader.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-ssr] (ecmascript)");
'use client';
;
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
    const { scene } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__H__as__useLoader$3e$__["useLoader"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$loaders$2f$GLTFLoader$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLTFLoader"], modelUrl || modelPaths[mode]);
    const model = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const clone = scene.clone(true);
        const bounds = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Box3"]().setFromObject(clone);
        const center = bounds.getCenter(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Vector3"]());
        clone.position.sub(center);
        clone.traverse((child)=>{
            if (child instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Mesh"]) {
                const copyMaterial = (source)=>source.clone();
                child.material = Array.isArray(child.material) ? child.material.map(copyMaterial) : copyMaterial(child.material);
            }
        });
        return clone;
    }, [
        scene,
        mode
    ]);
    const group = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null), drag = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false), parts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])([]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        parts.current = [];
        model.traverse((object)=>{
            if (!(object instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Mesh"])) return;
            const n = object.name.toLowerCase();
            const offset = n.includes('crown') ? 0.70 : n.includes('abutment') ? 0.38 : n.includes('collar') ? 0.16 : n.includes('fixture') || n.includes('thread') || n.includes('tip') ? -0.24 : 0;
            parts.current.push({
                object,
                base: object.position.clone(),
                offset
            });
        });
        onReady();
    }, [
        model,
        onReady
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (group.current) group.current.rotation.set(.08, -.3, 0);
    }, [
        reset
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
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
                    standard.emissive.set(selected !== null && target.split('|').some((part)=>name.includes(part)) ? '#1e7777' : '#000000');
                    standard.emissiveIntensity = selected === null ? 0 : .24;
                }
            }
        }
    }, [
        selected,
        model
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$events$2d$e51d7528$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__F__as__useFrame$3e$__["useFrame"])((_, delta)=>{
        if (group.current && !paused && !drag.current) group.current.rotation.y += delta * .15;
        const ease = 1 - Math.exp(-6 * delta);
        for (const part of parts.current){
            const target = part.base.clone();
            if (exploded) target.y += part.offset;
            part.object.position.lerp(target, ease);
        }
    });
    const activate = (event)=>{
        event.stopPropagation();
        onSelect(pickHotspot(event.object.name, mode));
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("group", {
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
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("primitive", {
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
function SceneContent({ mode, modelUrl, paused, zoom, reset, exploded, selected, onSelect, onReady }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ambientLight", {
                intensity: 1.35
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/DentalModelCanvas.tsx",
                lineNumber: 81,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("directionalLight", {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pointLight", {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pointLight", {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Suspense"], {
                fallback: null,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(LoadedGlb, {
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
;
function DentalModelCanvas({ mode, modelUrl, paused, zoom, reset, exploded, selected, onSelect, onReady }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$react$2d$three$2f$fiber$2f$dist$2f$react$2d$three$2d$fiber$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["Canvas"], {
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
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SceneContent, {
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
}),"[project]/apps/web/src/components/InteractiveDentalModel.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>InteractiveDentalModel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$components$2f$DentalModelCanvas$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/src/components/DentalModelCanvas.tsx [app-ssr] (ecmascript)");
;
'use client';
;
;
;
;
const labels = {
    implant: [
        'Crown',
        'Abutment',
        'Implant fixture'
    ],
    braces: [
        'Brackets',
        'Archwire',
        'Tooth row'
    ],
    aligner: [
        'Clear shell',
        'Underlying teeth',
        'Gingival arch'
    ],
    anatomy: [
        'Enamel',
        'Dentin',
        'Pulp and roots'
    ],
    restorative: [
        'Abutment crowns',
        'Pontic',
        'Ceramic connectors'
    ],
    filling: [
        'Prepared cavity',
        'Composite filling',
        'Root anatomy'
    ],
    extraction: [
        'Molar crown',
        'Tooth roots',
        'Forceps'
    ],
    denture: [
        'Upper denture',
        'Acrylic base',
        'Lower denture'
    ],
    laser: [
        'Console',
        'Handpiece',
        'Ceramic tip'
    ],
    pediatric: [
        'Enamel',
        'Dentin and roots',
        'Pulp chamber'
    ],
    cleaning: [
        'Sickle scaler',
        'Periodontal curette',
        'Ultrasonic scaler'
    ],
    whitening: [
        'Warmer reference',
        'Lighter reference',
        'Cool-light head'
    ],
    chair: [
        'Headrest and back',
        'Seat and arms',
        'Lift base and footrest'
    ],
    instruments: [
        'Mouth mirror',
        'Dental explorer',
        'Cotton pliers'
    ]
};
const titles = {
    implant: 'Inside an implant',
    braces: 'How braces work',
    aligner: 'Clear aligner',
    anatomy: 'Tooth anatomy',
    restorative: 'Crowns and bridges',
    filling: 'Tooth filling',
    extraction: 'Tooth extraction',
    denture: 'Complete dentures',
    laser: 'Dental laser equipment',
    pediatric: 'Pediatric tooth anatomy',
    cleaning: 'Cleaning and scaling tools',
    whitening: 'Teeth whitening illustration',
    chair: 'Dental treatment chair',
    instruments: 'Dental examination instruments'
};
const descriptions = {
    implant: [
        'The visible replacement tooth.',
        'The connector between crown and fixture.',
        'The threaded implant fixture.'
    ],
    braces: [
        'Small brackets attach to each tooth.',
        'The archwire links the brackets.',
        'A simplified tooth row for education.'
    ],
    aligner: [
        'A clear fitted tray is shown around the teeth.',
        'The simplified enamel forms sit beneath the tray.',
        'The arch-shaped gum reference supports orientation.'
    ],
    anatomy: [
        'The hard outer enamel layer.',
        'The inner dentin layer.',
        'The central pulp and root anatomy.'
    ],
    restorative: [
        'Supporting crowns anchor the bridge.',
        'The pontic fills the space of a missing tooth.',
        'Ceramic connectors join the bridge components.'
    ],
    filling: [
        'The prepared area is shown in dark contrast.',
        'Tooth-colored composite fills the prepared area.',
        'The tooth roots are shown for context.'
    ],
    extraction: [
        'The visible molar crown.',
        'Three simplified tooth roots.',
        'Forceps are shown as an educational instrument.'
    ],
    denture: [
        'An upper removable denture arch.',
        'The colored acrylic base supports the teeth.',
        'A lower removable denture arch.'
    ],
    laser: [
        'A generic console and display illustration.',
        'The handpiece connects to a flexible cable.',
        'The ceramic tip sits at the end of the handpiece.'
    ],
    pediatric: [
        'The primary tooth enamel layer.',
        'Dentin and short primary roots are shown.',
        'A simplified pulp chamber is visible.'
    ],
    cleaning: [
        'A sickle scaler form.',
        'A periodontal curette form.',
        'An ultrasonic scaler form.'
    ],
    whitening: [
        'A warmer shade reference for illustration.',
        'A lighter shade reference, not a promised result.',
        'A generic cool-light device illustration.'
    ],
    chair: [
        'A supportive back and headrest.',
        'The seat and arm supports.',
        'The lift base and footrest.'
    ],
    instruments: [
        'A mouth mirror form.',
        'A dental explorer form.',
        'Cotton pliers form.'
    ]
};
function LoadingScene() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "model-panel",
        "aria-busy": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "model-view",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "tooth-fallback",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                        src: "/assets/models/dental-implant.webp",
                        alt: "Loading the interactive dental model"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 13,
                        columnNumber: 138
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                    lineNumber: 13,
                    columnNumber: 106
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                lineNumber: 13,
                columnNumber: 78
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "model-info",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "eyebrow",
                        children: "LOADING INTERACTIVE MODEL"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 13,
                        columnNumber: 268
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: "The static illustration remains available while the 3D scene loads."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 13,
                        columnNumber: 326
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                lineNumber: 13,
                columnNumber: 240
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
        lineNumber: 13,
        columnNumber: 32
    }, this);
}
const Scene = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(async ()=>{}, {
    loadableGenerated: {
        modules: [
            "[project]/apps/web/src/components/DentalModelCanvas.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false,
    loading: LoadingScene
});
class SceneBoundary extends __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Component"] {
    state = {
        failed: false
    };
    static getDerivedStateFromError() {
        return {
            failed: true
        };
    }
    componentDidCatch(_error, _info) {}
    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}
function Preview({ mode, error = false }) {
    const [selected, setSelected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [zoom, setZoom] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1);
    const reset = ()=>{
        setSelected(null);
        setZoom(1);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "model-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "model-view",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "tooth-fallback",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                        className: "static-model-image",
                        style: {
                            transform: `scale(${zoom})`
                        },
                        src: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$components$2f$DentalModelCanvas$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["modelFallbacks"][mode],
                        alt: `${titles[mode]} static educational illustration`
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 99
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                    lineNumber: 24,
                    columnNumber: 67
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                lineNumber: 24,
                columnNumber: 39
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "model-info",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "eyebrow",
                        children: error ? 'STATIC MODEL PREVIEW' : 'EDUCATIONAL VIEW'
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 296
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        children: titles[mode]
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 378
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: error ? 'The interactive model could not load. This static illustration is available instead.' : 'Illustrative guide for learning; it is not a diagnosis.'
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 401
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: "Choose a labeled part to read about it."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 560
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "model-labels",
                        children: labels[mode].map((name, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-pressed": selected === i,
                                onClick: ()=>setSelected(i),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: [
                                            "0",
                                            i + 1
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                        lineNumber: 24,
                                        columnNumber: 772
                                    }, this),
                                    " ",
                                    name
                                ]
                            }, name, true, {
                                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                lineNumber: 24,
                                columnNumber: 682
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 624
                    }, this),
                    selected !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "hotspot-description",
                        "aria-live": "polite",
                        children: descriptions[mode][selected]
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 827
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "model-controls",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": "Zoom out",
                                disabled: zoom <= .7,
                                onClick: ()=>setZoom((value)=>Math.max(.7, value - .15)),
                                children: "−"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                lineNumber: 24,
                                columnNumber: 948
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: reset,
                                children: "Reset view"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                lineNumber: 24,
                                columnNumber: 1075
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-label": "Zoom in",
                                disabled: zoom >= 1.5,
                                onClick: ()=>setZoom((value)=>Math.min(1.5, value + .15)),
                                children: "+"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                lineNumber: 24,
                                columnNumber: 1132
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                        lineNumber: 24,
                        columnNumber: 916
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                lineNumber: 24,
                columnNumber: 268
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
        lineNumber: 24,
        columnNumber: 10
    }, this);
}
function InteractiveDentalModel({ mode, modelUrl }) {
    const root = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [loadScene, setLoadScene] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [staticOnly, setStaticOnly] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [ready, setReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [paused, setPaused] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [zoom, setZoom] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1), [reset, setReset] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [selected, setSelected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [exploded, setExploded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const onReady = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>setReady(true), []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>setReady(false), [
        mode
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const probe = document.createElement('canvas'), reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setPaused(reduced);
        if (reduced || !probe.getContext('webgl2')) {
            setStaticOnly(true);
            return;
        }
        if (!('IntersectionObserver' in window)) {
            setLoadScene(true);
            return;
        }
        const observer = new IntersectionObserver(([entry])=>{
            if (entry.isIntersecting) {
                setLoadScene(true);
                observer.disconnect();
            }
        }, {
            rootMargin: '200px'
        });
        if (root.current) observer.observe(root.current);
        return ()=>observer.disconnect();
    }, []);
    const fallback = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Preview, {
        mode: mode,
        error: true
    }, void 0, false, {
        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
        lineNumber: 41,
        columnNumber: 18
    }, this);
    const resetView = ()=>{
        setReset((value)=>value + 1);
        setZoom(1);
        setPaused(false);
        setSelected(null);
        setExploded(false);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: root,
        children: staticOnly || !loadScene ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Preview, {
            mode: mode
        }, void 0, false, {
            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
            lineNumber: 44,
            columnNumber: 29
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "model-panel",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "model-view",
                    "aria-label": `Interactive educational ${mode} model`,
                    children: [
                        !ready && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "model-loading",
                            role: "status",
                            "aria-live": "polite",
                            children: "Loading 3D model…"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 45,
                            columnNumber: 16
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SceneBoundary, {
                            fallback: fallback,
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Scene, {
                                mode: mode,
                                modelUrl: modelUrl,
                                paused: paused,
                                zoom: zoom,
                                reset: reset,
                                exploded: exploded,
                                selected: selected,
                                onSelect: setSelected,
                                onReady: onReady
                            }, void 0, false, {
                                fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                lineNumber: 46,
                                columnNumber: 74
                            }, this)
                        }, `${mode}-${modelUrl || ''}`, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 46,
                            columnNumber: 7
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                    lineNumber: 44,
                    columnNumber: 81
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "model-info",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "eyebrow",
                            children: "EDUCATIONAL 3D VIEW"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 47,
                            columnNumber: 41
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            children: titles[mode]
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 47,
                            columnNumber: 93
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "Drag to rotate. Use the labeled parts to explore this simplified educational illustration."
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 47,
                            columnNumber: 116
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "model-labels",
                            children: labels[mode].map((item, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    "aria-pressed": selected === i,
                                    onClick: ()=>setSelected(i),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: [
                                                "0",
                                                i + 1
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                            lineNumber: 48,
                                            columnNumber: 157
                                        }, this),
                                        " ",
                                        item
                                    ]
                                }, item, true, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 48,
                                    columnNumber: 67
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 48,
                            columnNumber: 9
                        }, this),
                        selected !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "hotspot-description",
                            "aria-live": "polite",
                            children: descriptions[mode][selected]
                        }, void 0, false, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 48,
                            columnNumber: 212
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "model-controls",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>setPaused((value)=>!value),
                                    "aria-pressed": paused,
                                    children: paused ? 'Play rotation' : 'Pause rotation'
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 49,
                                    columnNumber: 41
                                }, this),
                                mode === 'implant' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>setExploded((value)=>!value),
                                    "aria-pressed": exploded,
                                    children: exploded ? 'Assemble parts' : 'Explode view'
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 49,
                                    columnNumber: 193
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: resetView,
                                    children: "Reset view"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 49,
                                    columnNumber: 332
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>setZoom((value)=>Math.max(.7, value - .15)),
                                    "aria-label": "Zoom out",
                                    children: "−"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 49,
                                    columnNumber: 393
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>setZoom((value)=>Math.min(1.5, value + .15)),
                                    "aria-label": "Zoom in",
                                    children: "+"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                                    lineNumber: 49,
                                    columnNumber: 500
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                            lineNumber: 49,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
                    lineNumber: 47,
                    columnNumber: 13
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
            lineNumber: 44,
            columnNumber: 52
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/src/components/InteractiveDentalModel.tsx",
        lineNumber: 43,
        columnNumber: 10
    }, this);
}
}),"[project]/apps/web/src/components/ToothScene.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>ToothScene
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
;
'use client';
;
;
;
const Scene = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(async ()=>{}, {
    loadableGenerated: {
        modules: [
            "[project]/apps/web/src/components/WebGLTooth.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false
});
function ToothScene() {
    const root = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null), [enabled, setEnabled] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [visible, setVisible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const canvas = document.createElement('canvas');
        setEnabled(!motion && window.innerWidth >= 700 && !!canvas.getContext('webgl2'));
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }
        const observer = new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting), {
            rootMargin: '200px'
        });
        if (root.current) observer.observe(root.current);
        return ()=>observer.disconnect();
    }, []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: root,
        className: "tooth-canvas",
        "aria-label": "Illustrative interactive three-dimensional tooth model",
        children: enabled && visible ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Scene, {}, void 0, false, {
            fileName: "[project]/apps/web/src/components/ToothScene.tsx",
            lineNumber: 8,
            columnNumber: 139
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "tooth-fallback",
            "aria-hidden": true,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("picture", {
                style: {
                    display: "contents"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("source", {
                        media: "(min-width: 700px)",
                        srcSet: "/assets/models/hero-tooth-wide.webp"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/ToothScene.tsx",
                        lineNumber: 8,
                        columnNumber: 232
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                        src: "/assets/models/hero-tooth.webp",
                        alt: ""
                    }, void 0, false, {
                        fileName: "[project]/apps/web/src/components/ToothScene.tsx",
                        lineNumber: 8,
                        columnNumber: 313
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/src/components/ToothScene.tsx",
                lineNumber: 8,
                columnNumber: 194
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/src/components/ToothScene.tsx",
            lineNumber: 8,
            columnNumber: 150
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/src/components/ToothScene.tsx",
        lineNumber: 8,
        columnNumber: 10
    }, this);
}
}),"[project]/apps/web/src/lib.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "API",
    ()=>API,
    "getPublic",
    ()=>getPublic,
    "sampleTreatments",
    ()=>sampleTreatments
]);
const API = ("TURBOPACK compile-time value", "http://127.0.0.1:49999") || 'http://localhost:4000';
async function getPublic(path, fallback) {
    // CMS publication and approval changes must take effect immediately, including
    // unpublishing content that should no longer be public.
    try {
        const res = await fetch(`${API}${path}`, {
            cache: 'no-store'
        });
        return res.ok ? await res.json() : fallback;
    } catch  {
        return fallback;
    }
}
const sampleTreatments = [
    [
        'dental-implants',
        'Dental Implants',
        'Restore the function and confidence of your smile.'
    ],
    [
        'root-canal',
        'Root Canal Treatment',
        'Preserve a tooth with considered, gentle care.'
    ],
    [
        'teeth-whitening',
        'Teeth Whitening',
        'Explore a brighter smile with clinician guidance.'
    ],
    [
        'braces-aligners',
        'Braces & Aligners',
        'Find an alignment approach that fits your life.'
    ],
    [
        'smile-makeover',
        'Smile Makeover',
        'A tailored pathway to a smile you love.'
    ],
    [
        'kids-dentistry',
        'Kids Dentistry',
        'Positive dental experiences from the start.'
    ],
    [
        'cosmetic-dentistry',
        'Cosmetic Dentistry',
        'Thoughtful enhancements with a natural result.'
    ],
    [
        'tooth-extraction',
        'Tooth Extraction',
        'Careful treatment when removal is needed.'
    ]
].map(([slug, name, summary])=>({
        _id: '',
        slug,
        name,
        summary,
        description: summary,
        benefits: [
            'Individualised care',
            'Clinician guidance'
        ],
        process: [
            'Consultation',
            'Treatment plan',
            'Follow-up'
        ],
        faqs: [
            {
                question: 'Is this suitable for me?',
                answer: 'A dentist can advise after an examination.'
            }
        ]
    }));
})];})()

//# sourceMappingURL=apps_web_src_0q1taz5epaou8._.js.map