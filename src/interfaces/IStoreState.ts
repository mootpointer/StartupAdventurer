import { ICharacter } from "./ICharacter";
import { IProfile } from "./IProfile";
import { IStrengthsState } from "./IStrengths";
import { IUiState } from "./IUiState";

export interface IStoreState {
	character: ICharacter;
	profile: IProfile;
	strengths: IStrengthsState;
	ui: IUiState;
}
