import { IColorSet } from "./Colors";

/** How a character looks. This is what gets saved. */
export interface IAppearance {
	bottom?: IStyledSelection<BottomStyle>;
	tops?: {
		hoodie?: IColorSet;
		tshirt?: IColorSet;
		shirt?: IColorSet;
		jacket?: IColorSet;
	};
	shoes?: string; // This should probably be a type
	accessories?: string[];
	eyewear?: string;
	hair?: Partial<IStyledSelection<string>>;
	facialHair?: Partial<IStyledSelection<string>>;
	skinColor: IColorSet;
}

export interface ICharacter extends IAppearance {
	startedAt?: string;
	completedAt?: string;
	viewedOptionTabs: string[];
}

export type TopStyle = "hoodie" | "jacket" | "tshirt" | "shirt";
export type ColoredBottomStyle = "pants" | "maxiSkirt" | "miniSkirt";
export type OtherBottomStyle = "kilt" | "prosthetic" | "bathrobe" | "dress";
export type BottomStyle = ColoredBottomStyle | OtherBottomStyle;

export interface IStyledSelection<Styles> {
	style: Styles;
	color?: IColorSet;
}

export interface IColoredSelection {
	color?: IColorSet;
}
