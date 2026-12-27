import React from "react";
import superpowers from "@/components/CharacterOptions/badges";
import groupBadges from "./groups";

const artworks: { [name: string]: () => JSX.Element | null } = { ...superpowers, ...groupBadges };

const Badge = ({ name }: { name?: string }) => {
	const Artwork = artworks[name || ""];
	return Artwork ? <Artwork /> : null;
};

export default Badge;
