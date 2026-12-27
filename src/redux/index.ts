import { combineReducers } from "redux";
import { character } from "./character";
import { profile } from "./profile";
import { ui } from "./ui";
import { strengths } from "./strengths";

export const reducers = () =>
	combineReducers({
		character,
		profile,
		strengths,
		ui,
	});
