import { IProfile } from "@/interfaces/IProfile";

const UPDATE_PROFILE = "profile/UPDATE_PROFILE";
const RESET_PROFILE = "profile/RESET_PROFILE";

const initialState: IProfile = { name: "", role: "", motto: "", quests: [] };

export const profileActions = {
	updateProfile: (changes: Partial<IProfile>) => ({ type: UPDATE_PROFILE, payload: changes }),
	resetProfile: () => ({ type: RESET_PROFILE, payload: {} }),
};

export const profile = (
	state: IProfile = initialState,
	{ type, payload }: { type: string; payload: Partial<IProfile> }
): IProfile => {
	switch (type) {
		case UPDATE_PROFILE:
			return { ...state, ...payload };
		case RESET_PROFILE:
			return initialState;
		default:
			return state;
	}
};
