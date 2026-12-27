import React, { AnchorHTMLAttributes, MouseEvent } from "react";
import { navigate } from "@/router";

/** A link that changes page without reloading, and still opens in a new tab when asked to. */
const Link = ({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => {
	const onClick = (event: MouseEvent) => {
		if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		navigate(href);
	};
	return <a href={href} onClick={onClick} {...rest} />;
};

export default Link;
