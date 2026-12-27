import React from "react";
import badges from "@/components/CharacterOptions/badges";

const Badge = ({ name }: { name?: string }) => {
	const Artwork = (badges as { [name: string]: () => JSX.Element })[name || ""];
	return Artwork ? <Artwork /> : null;
};

export default Badge;
