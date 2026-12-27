import { IStrengthSet, IStrengths, IStrengthsState } from "@/interfaces/IStrengths";

/** The badge for a strength: its own if it has one, or else its group's. */
export const badgeFor = (set: IStrengthSet | undefined, name: string) => {
	const group = set?.groups.find(({ options }) => options.some((option) => option.name === name));
	return group?.options.find((option) => option.name === name)?.badge || group?.badge;
};

export interface IFilledSet extends IStrengths {
	definition?: IStrengthSet;
}

/** A person's strengths with the featured set first. */
export const filledSets = ({ strengths, featured_set }: IStrengthsState, sets: IStrengthSet[]): IFilledSet[] =>
	[...strengths]
		.sort((a, b) => Number(b.set === featured_set) - Number(a.set === featured_set))
		.map((filled) => ({ ...filled, definition: sets.find(({ id }) => id === filled.set) }));

/** Drop anything the team's config no longer offers, so that an old character can still be edited. */
export const stillOffered = ({ strengths, featured_set }: IStrengthsState, sets: IStrengthSet[]): IStrengthsState => {
	const kept = strengths
		.map(({ set, entries }) => {
			const definition = sets.find(({ id }) => id === set);
			const names = definition?.groups.flatMap(({ options }) => options.map(({ name }) => name)) || [];
			let left = definition?.points || 0;
			return {
				set,
				entries: entries
					.filter(({ name }) => names.includes(name))
					.slice(0, definition?.choose)
					.map(({ name, level, note }) => {
						if (definition?.format !== "points") return { name, note };
						const spent = Math.min(level || 0, left);
						left -= spent;
						return { name, note, level: spent };
					}),
			};
		})
		.filter(({ entries }) => entries.length);
	return {
		strengths: kept,
		featured_set: kept.some(({ set }) => set === featured_set) ? featured_set : (kept[0]?.set ?? null),
	};
};
