import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CharacterFigure } from "@/components/Character";
import { IAppearance } from "@/interfaces/ICharacter";

/** Millimetres per unit of the artwork: a standing character comes out about 75mm tall. */
const MM_PER_UNIT = 0.075;
/** Pixels per unit, which works out at roughly 680dpi. */
const SCALE = 2;
/** Room around the 800 x 1080 artwork for the border. */
const MARGIN = 80;
const WIDTH = 800 + MARGIN * 2;
const HEIGHT = 1080 + MARGIN * 2;
/** A dark outline, one of the artwork's "pixels" thick, so that pale clothes stand out from the white border. */
const OUTLINE = 10;
const OUTLINE_COLOUR = "#1b1b2f";
const BORDER = 32;
const MAX_BORDER = 64;

export interface ISticker {
	url: string;
	widthMm: number;
	heightMm: number;
}

const canvas = (width: number, height: number) => {
	const element = document.createElement("canvas");
	element.width = width;
	element.height = height;
	const context = element.getContext("2d", { willReadFrequently: true });
	if (!context) throw new Error("This browser can't draw stickers.");
	return { element, context };
};

const loadArtwork = (appearance: IAppearance) =>
	new Promise<HTMLImageElement>((resolve, reject) => {
		const svg = renderToStaticMarkup(<CharacterFigure appearance={appearance} />).replace(
			"<svg",
			`<svg xmlns="http://www.w3.org/2000/svg" width="${800 * SCALE}" height="${1080 * SCALE}" shape-rendering="crispEdges"`
		);
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error("The character artwork could not be drawn."));
		image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	});

/** The artwork's silhouette in the outline colour, grown by one of its pixels in each direction. */
const outlineOf = (artwork: HTMLImageElement) => {
	const { element, context } = canvas(WIDTH * SCALE, HEIGHT * SCALE);
	context.imageSmoothingEnabled = false;
	context.scale(SCALE, SCALE);
	for (const [x, y] of [
		[-OUTLINE, 0],
		[OUTLINE, 0],
		[0, -OUTLINE],
		[0, OUTLINE],
		[0, 0],
	]) {
		context.drawImage(artwork, MARGIN + x, MARGIN + y, 800, 1080);
	}
	context.globalCompositeOperation = "source-in";
	context.fillStyle = OUTLINE_COLOUR;
	context.fillRect(0, 0, WIDTH, HEIGHT);
	return element;
};

/** Mark each pixel reachable from `start` for which `inside` holds. */
const flood = (seen: Uint8Array, start: number, inside: (pixel: number) => boolean) => {
	const queue = [start];
	seen[start] = 1;
	for (let pixel = queue.pop(); pixel !== undefined; pixel = queue.pop()) {
		const x = pixel % WIDTH;
		const neighbours = [
			x > 0 ? pixel - 1 : -1,
			x < WIDTH - 1 ? pixel + 1 : -1,
			pixel - WIDTH,
			pixel + WIDTH < WIDTH * HEIGHT ? pixel + WIDTH : -1,
		];
		for (const next of neighbours) {
			if (next >= 0 && !seen[next] && inside(next)) {
				seen[next] = 1;
				queue.push(next);
			}
		}
	}
};

/**
 * The white backing: the silhouette grown by `border`, with enclosed gaps filled in so that there is a single
 * outline to cut around. `pieces` says whether anything is still floating free of the character.
 */
const backing = (artwork: HTMLImageElement, border: number) => {
	const { element, context } = canvas(WIDTH, HEIGHT);
	for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 32) {
		context.drawImage(artwork, MARGIN + border * Math.cos(angle), MARGIN + border * Math.sin(angle), 800, 1080);
	}
	context.drawImage(artwork, MARGIN, MARGIN, 800, 1080);

	const pixels = context.getImageData(0, 0, WIDTH, HEIGHT);
	const { data } = pixels;
	const outside = new Uint8Array(WIDTH * HEIGHT);
	const isClear = (pixel: number) => data[pixel * 4 + 3] < 128;
	flood(outside, 0, isClear);

	const joined = new Uint8Array(WIDTH * HEIGHT);
	const isSticker = (pixel: number) => !outside[pixel];
	const box = { left: WIDTH, top: HEIGHT, right: 0, bottom: 0 };
	let pieces = 0;
	for (let pixel = 0; pixel < outside.length; pixel++) {
		if (isSticker(pixel)) {
			if (!joined[pixel]) {
				pieces++;
				flood(joined, pixel, isSticker);
			}
			box.left = Math.min(box.left, pixel % WIDTH);
			box.right = Math.max(box.right, (pixel % WIDTH) + 1);
			box.top = Math.min(box.top, Math.floor(pixel / WIDTH));
			box.bottom = Math.max(box.bottom, Math.floor(pixel / WIDTH) + 1);
		}
		data.fill(255, pixel * 4, pixel * 4 + 3);
		data[pixel * 4 + 3] = isSticker(pixel) ? 255 : 0;
	}
	context.putImageData(pixels, 0, 0);
	return { element, box, pieces };
};

const crc32 = (bytes: Uint8Array) => {
	let crc = ~0;
	for (const byte of bytes) {
		crc ^= byte;
		for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
	}
	return ~crc >>> 0;
};

/** Record the physical size in the PNG (a pHYs chunk after the 33 bytes of header), so it prints at the right size. */
const withPrintSize = async (png: Blob) => {
	const bytes = new Uint8Array(await png.arrayBuffer());
	const chunk = new Uint8Array(21);
	const view = new DataView(chunk.buffer);
	const pixelsPerMetre = Math.round((SCALE / MM_PER_UNIT) * 1000);
	view.setUint32(0, 9);
	chunk.set([0x70, 0x48, 0x59, 0x73], 4);
	view.setUint32(8, pixelsPerMetre);
	view.setUint32(12, pixelsPerMetre);
	chunk[16] = 1;
	view.setUint32(17, crc32(chunk.subarray(4, 17)));
	return new Blob([bytes.subarray(0, 33), chunk, bytes.subarray(33)], { type: "image/png" });
};

const toDataUrl = (blob: Blob) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(blob);
	});

/** A print-ready, die-cut style sticker: transparent PNG, white border, one continuous outline. */
export const makeSticker = async (appearance: IAppearance): Promise<ISticker> => {
	const artwork = await loadArtwork(appearance);
	let border = BORDER;
	let back = backing(artwork, border);
	while (back.pieces > 1 && border < MAX_BORDER) {
		border += 8;
		back = backing(artwork, border);
	}

	const { left, top, right, bottom } = back.box;
	const width = right - left;
	const height = bottom - top;
	const { element, context } = canvas(width * SCALE, height * SCALE);
	context.imageSmoothingEnabled = false;
	context.scale(SCALE, SCALE);
	context.drawImage(back.element, -left, -top);
	context.drawImage(outlineOf(artwork), -left, -top, WIDTH, HEIGHT);
	context.drawImage(artwork, MARGIN - left, MARGIN - top, 800, 1080);

	const png = await new Promise<Blob | null>((resolve) => element.toBlob(resolve, "image/png"));
	if (!png) throw new Error("The sticker could not be saved.");
	return {
		url: await toDataUrl(await withPrintSize(png)),
		widthMm: width * MM_PER_UNIT,
		heightMm: height * MM_PER_UNIT,
	};
};

export const stickerFileName = (name: string) =>
	`${
		name
			.toLowerCase()
			.replace(/[^\p{L}\p{N}]+/gu, "-")
			.replace(/^-|-$/g, "") || "adventurer"
	}-sticker.png`;
