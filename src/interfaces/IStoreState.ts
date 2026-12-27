import { ICharacter } from "./ICharacter";
import { IProfile } from "./IProfile";
import { IStatsState } from "./IStats";
import { IUiState } from "./IUiState";

export interface IStoreState {
	character: ICharacter;
	profile: IProfile;
	stats: IStatsState;
	ui: IUiState;
}
