import { IAppearance } from "./ICharacter";
import { IGradedStat } from "./IStats";

export interface IQuest {
	project: string;
	contribution: string;
}

export interface IProfile {
	/** Set once the character has been saved, so that saving again updates it. */
	id?: string;
	name: string;
	role: string;
	motto: string;
	quests: IQuest[];
}

export interface IKudos {
	id: string;
	from_name: string;
	skill: string | null;
	message: string;
	created_at: string;
}

export interface ISavedCharacter extends Required<IProfile> {
	appearance: IAppearance;
	skills: IGradedStat[];
	kudos: IKudos[];
	created_at: string;
}
