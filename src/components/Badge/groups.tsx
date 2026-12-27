import React from "react";
import briefcase from "@/graphics/briefcase.svg";
import floppy from "@/graphics/floppy.svg";
import lightbulb from "@/graphics/lightbulb.svg";
import lightningBolt from "@/graphics/lightning-bolt.svg";

const FRAME = 10;
const CELL = 20;

/** A framed 250 x 250 badge in the style of the superpowers, from an 11 x 11 drawing. */
const drawn = (background: string, rows: string[]) => () => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 250" shapeRendering="crispEdges">
		<path d="M20 0H230V10H240V20H250V230H240V240H230V250H20V240H10V230H0V20H10V10H20Z" fill="#666" />
		<path d="M0 20H10V230H20V240H230V250H20V240H10V230H0Z" fill="gray" />
		<rect x={FRAME} y={FRAME} width="230" height="230" fill={background} />
		{rows.flatMap((row, y) =>
			Array.from(row).map(
				(cell, x) =>
					cell === "#" && (
						<rect key={`${x}-${y}`} x={FRAME + 5 + x * CELL} y={FRAME + 5 + y * CELL} width={CELL} height={CELL} />
					)
			)
		)}
	</svg>
);

const image = (src: string) => () => (
	<img src={src} alt="" style={{ display: "block", height: "100%", width: "100%" }} />
);

const groupBadges: { [name: string]: () => JSX.Element } = {
	briefcase: image(briefcase),
	floppy: image(floppy),
	lightbulb: image(lightbulb),
	"lightning-bolt": image(lightningBolt),
	executing: drawn("#e8b04a", [
		"...........",
		".........#.",
		"........##.",
		".......###.",
		"......###..",
		".#...###...",
		".##.###....",
		".#####.....",
		"..###......",
		"...#.......",
		"...........",
	]),
	influencing: drawn("#e86a6a", [
		"...........",
		"........#..",
		"......###..",
		".########.#",
		".########..",
		".########.#",
		".########..",
		"......###.#",
		"..##....#..",
		"..##.......",
		"...........",
	]),
	relating: drawn("#f3a6d0", [
		"...........",
		"..##...##..",
		".####.####.",
		".#########.",
		".#########.",
		".#########.",
		"..#######..",
		"...#####...",
		"....###....",
		".....#.....",
		"...........",
	]),
	thinking: drawn("#5fc9c0", [
		"...........",
		"...#####...",
		"..#######..",
		"..##.#.##..",
		"..###.###..",
		"..###.###..",
		"...##.##...",
		"....###....",
		"...........",
		"....###....",
		"...........",
	]),
};

export default groupBadges;
