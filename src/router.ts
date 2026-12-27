import { useEffect, useState } from "react";

const CHANGED = "adventurer:navigate";

export const navigate = (path: string) => {
	window.history.pushState(null, "", path);
	window.dispatchEvent(new Event(CHANGED));
};

export const usePath = () => {
	const [path, setPath] = useState(window.location.pathname);

	useEffect(() => {
		const update = () => setPath(window.location.pathname);
		window.addEventListener("popstate", update);
		window.addEventListener(CHANGED, update);
		return () => {
			window.removeEventListener("popstate", update);
			window.removeEventListener(CHANGED, update);
		};
	}, []);

	return path;
};
