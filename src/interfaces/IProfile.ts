import { IAppearance } from "./ICharacter";
import { IStrengths } from "./IStrengths";

export interface IQuest {
	project: string;
	contribution: string;
}

export interface IProfile {
	/** Set once the character has been saved, so that saving again updates it. */
	id?: string;
	name: string;
	role: string;
	quests: IQuest[];
}

export interface IKudos {
	id: string;
	from_name: string;
	strength_set: string | null;
	strength: string | null;
	message: string;
	created_at: string;
}

export interface ISavedCharacter extends Required<IProfile> {
	appearance: IAppearance;
	strengths: IStrengths[];
	featured_set: string | null;
	kudos: IKudos[];
	created_at: string;
}
