// Every navigation is a full page load, so the marquee would restart at 0%.
// Save its progress on leave and resume from there (plus time spent navigating)
// before first paint. Inline + synchronous on purpose, so it can't flash at 0%.
// Pausing sticks across pages (localStorage) until the visitor presses Play.
(() => {
	const key = "ticker";
	const ticker = document.currentScript?.previousElementSibling;
	const track = ticker?.firstElementChild;
	const toggle = ticker?.querySelector("button");
	if (!track || !toggle) return;
	const isPaused = () => ticker.classList.contains("ticker--paused");
	const setPaused = (paused) => {
		ticker.classList.toggle("ticker--paused", paused);
		toggle.textContent = paused ? "Play" : "Pause";
	};
	try {
		setPaused(localStorage.getItem("ticker-paused") === "true");
	} catch {}
	toggle.hidden = false;
	toggle.addEventListener("click", () => {
		const paused = !isPaused();
		setPaused(paused);
		try {
			localStorage.setItem("ticker-paused", String(paused));
		} catch {}
	});
	try {
		const duration =
			parseFloat(getComputedStyle(track).getPropertyValue("--ticker-duration")) * 1000;
		const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
		if (duration > 0 && saved && Number.isFinite(saved.p) && Number.isFinite(saved.t)) {
			// A paused ticker didn't move while the next page loaded.
			const elapsed = isPaused() ? 0 : Math.max(0, Date.now() - saved.t);
			const offset = (saved.p * duration + elapsed) % duration;
			track.style.setProperty("--ticker-offset", `${offset}ms`);
		}
	} catch {}
	addEventListener("pagehide", () => {
		const progress = track.getAnimations()[0]?.effect?.getComputedTiming().progress;
		if (progress == null) return;
		try {
			sessionStorage.setItem(key, JSON.stringify({ p: progress, t: Date.now() }));
		} catch {}
	});
})();
