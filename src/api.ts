import { IAppearance } from "@/interfaces/ICharacter";
import { IColorSet } from "@/interfaces/Colors";
import { IKudos, ISavedCharacter } from "@/interfaces/IProfile";
import { IStoreState } from "@/interfaces/IStoreState";
import { IStrengthSet } from "@/interfaces/IStrengths";

export interface ITeam {
	name: string;
	logo: string;
	intro: string[];
	roles: string[];
	strength_sets: IStrengthSet[];
	projects: { name: string; description: string }[];
}

export interface ISession {
	name: string;
	logo: string;
	passcode_required: boolean;
}

export class ApiError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
	}
}

const PASSCODE = "adventurer.passcode";
const TOKENS = "adventurer.edit-tokens";

export const setPasscode = (passcode: string) => localStorage.setItem(PASSCODE, passcode);

const editTokens = (): { [id: string]: string } => JSON.parse(localStorage.getItem(TOKENS) || "{}");
/** Whether this browser made the character, and so may change it. */
export const isMine = (id: string) => id in editTokens();

const request = async <T>(method: string, path: string, body?: unknown, characterId?: string): Promise<T> => {
	const headers: { [name: string]: string } = {
		"Content-Type": "application/json",
		"X-Team-Passcode": encodeURIComponent(localStorage.getItem(PASSCODE) || ""),
	};
	if (characterId) headers["X-Edit-Token"] = editTokens()[characterId] || "";

	let response: Response;
	try {
		response = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
	} catch {
		throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
	}
	if (!response.ok) {
		const detail = await response.json().then(
			({ detail }) => detail,
			() => null
		);
		throw new ApiError(
			response.status,
			typeof detail === "string" ? detail : "Something went wrong. Please try again."
		);
	}
	return response.status === 204 ? (undefined as unknown as T) : response.json();
};

export const getSession = () => request<ISession>("GET", "/session");
export const getTeam = () => request<ITeam>("GET", "/team");
export const listCharacters = () => request<ISavedCharacter[]>("GET", "/characters");
export const getCharacter = (id: string) => request<ISavedCharacter>("GET", `/characters/${id}`);
export const deleteCharacter = (id: string) => request<void>("DELETE", `/characters/${id}`, undefined, id);
export const addKudos = (id: string, kudos: Pick<IKudos, "from_name" | "strength_set" | "strength" | "message">) =>
	request<IKudos>("POST", `/characters/${id}/kudos`, kudos);
export const deleteKudos = (id: string, kudosId: string) =>
	request<void>("DELETE", `/characters/${id}/kudos/${kudosId}`, undefined, id);

/** The reducers leave empty objects and strings behind when an item is taken off; don't save those. */
const toAppearance = ({ tops = {}, ...character }: IAppearance): IAppearance => {
	const worn = (color?: IColorSet) => (color && color.name ? color : undefined);
	return {
		skinColor: character.skinColor,
		hair: character.hair,
		facialHair: character.facialHair,
		eyewear: character.eyewear || undefined,
		tops: {
			tshirt: worn(tops.tshirt),
			shirt: worn(tops.shirt),
			jacket: worn(tops.jacket),
			hoodie: worn(tops.hoodie),
		},
		bottom: character.bottom,
		shoes: character.shoes || undefined,
		accessories: character.accessories || [],
	};
};

/** Save the character in the creator, updating it if it has been saved before. */
export const saveCharacter = async ({ profile, character, strengths }: IStoreState): Promise<ISavedCharacter> => {
	const { id, ...details } = profile;
	const body = { ...details, appearance: toAppearance(character), ...strengths };
	if (id) return request("PUT", `/characters/${id}`, body, id);

	const { edit_token, ...saved } = await request<ISavedCharacter & { edit_token: string }>("POST", "/characters", body);
	localStorage.setItem(TOKENS, JSON.stringify({ ...editTokens(), [saved.id]: edit_token }));
	return saved;
};
