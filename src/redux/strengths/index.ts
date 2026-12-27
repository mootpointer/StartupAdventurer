import { IStrength, IStrengthsState } from "@/interfaces/IStrengths";

const SET_ENTRIES = "strengths/SET_ENTRIES";
const SET_FEATURED = "strengths/SET_FEATURED";
const LOAD_STRENGTHS = "strengths/LOAD_STRENGTHS";

const initialState: IStrengthsState = { strengths: [], featured_set: null };

export const strengthsActions = {
	setEntries: (set: string, entries: IStrength[]) => ({ type: SET_ENTRIES, payload: { set, entries } }),
	setFeatured: (set: string) => ({ type: SET_FEATURED, payload: { set } }),
	loadStrengths: (state: IStrengthsState) => ({ type: LOAD_STRENGTHS, payload: state }),
	resetStrengths: () => ({ type: LOAD_STRENGTHS, payload: initialState }),
};

export const strengths = (
	state: IStrengthsState = initialState,
	{ type, payload }: { type: string; payload: any }
): IStrengthsState => {
	switch (type) {
		case SET_ENTRIES: {
			const { set, entries } = payload;
			const known = state.strengths.some((s) => s.set === set);
			const strengths = (
				known
					? state.strengths.map((s) => (s.set === set ? { set, entries } : s))
					: [...state.strengths, { set, entries }]
			).filter((s) => s.entries.length);
			// Something is always featured, as long as there is something to feature.
			const featured = strengths.some((s) => s.set === state.featured_set);
			return { strengths, featured_set: featured ? state.featured_set : (strengths[0]?.set ?? null) };
		}
		case SET_FEATURED:
			return { ...state, featured_set: payload.set };
		case LOAD_STRENGTHS:
			return { strengths: payload.strengths, featured_set: payload.featured_set };
		default:
			return state;
	}
};
