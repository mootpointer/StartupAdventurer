import React from "react";
import { GameOverContainer, TitleContainer, GameOverButtons, Button } from "./styles";
import Title from "./title";
import { Dispatch } from "redux";
import { useDispatch } from "react-redux";
import { characterActions } from "@/redux/character";
import { profileActions } from "@/redux/profile";
import { navigate } from "@/router";
import { uiActions } from "@/redux/ui";
import { strengthsActions } from "@/redux/strengths";

const GameOver = () => {
	const dispatch: Dispatch = useDispatch();

	const setGameOver = () => {
		dispatch(characterActions.resetCharacter());
		dispatch(profileActions.resetProfile());
		dispatch(uiActions.resetUi());
		dispatch(strengthsActions.resetStrengths());
		navigate("/");
	};

	const continueBuild = () => {
		dispatch(uiActions.continueBuild());
	};

	return (
		<GameOverContainer>
			<TitleContainer>
				<Title />
			</TitleContainer>
			<GameOverButtons>
				<Button onClick={continueBuild}>No, continue experience</Button>
				<Button primary onClick={setGameOver}>
					Yes, stop this!
				</Button>
			</GameOverButtons>
		</GameOverContainer>
	);
};

export default GameOver;
