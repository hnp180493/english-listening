// A build made to be profiled (scripts/town-perf.mjs builds one with VITE_TOWN_PROBE=1 into dist-probe/): what dev
// builds alone allow is allowed there too, a software renderer (`?r=soft`) and the engine on window.__town3d, so a
// headless browser with no graphics card can walk the PRODUCTION code and read renderer.info. False in every build
// that ships (a compile-time constant: the code behind it is dropped).

export const TOWN_PROBE: boolean = import.meta.env.DEV || import.meta.env.VITE_TOWN_PROBE === '1';
