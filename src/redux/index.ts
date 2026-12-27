import { combineReducers } from "redux";
import { character } from "./character";
import { profile } from "./profile";
import { ui } from "./ui";
import { stats } from "./stats";

export const reducers = () =>
	combineReducers({
		character,
		profile,
		stats,
		ui,
	});
