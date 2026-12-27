export interface IOption {
	name: string;
	badge: string;
}

export interface IStrengthSet {
	id: string;
	name: string;
	format: "pick" | "ranked" | "points";
	/** The most that one person can choose. */
	choose: number;
	/** How many points there are to share out. Only for the "points" format. */
	points: number;
	prompt: string;
	groups: { name: string; badge: string; options: IOption[] }[];
}

export interface IStrength {
	name: string;
	level?: number | null;
	note?: string | null;
}

/** What one person has chosen from one strength set. For ranked sets, the order is the ranking. */
export interface IStrengths {
	set: string;
	entries: IStrength[];
}

export interface IStrengthsState {
	strengths: IStrengths[];
	/** The set shown on the card and in the gallery. */
	featured_set: string | null;
}
