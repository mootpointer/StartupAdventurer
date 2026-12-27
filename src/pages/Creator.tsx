import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCharacter } from "@/api";
import Logo from "@/components/Logo";
import Stepper from "@/components/Stepper";
import { IStoreState } from "@/interfaces/IStoreState";
import { characterActions } from "@/redux/character";
import { profileActions } from "@/redux/profile";
import { strengthsActions } from "@/redux/strengths";
import { uiActions } from "@/redux/ui";
import Configurator from "@/views/Configurator";
import EndScreen from "@/views/EndScreen";
import GameOver from "@/views/GameOver";
import Hero from "@/views/Hero";
import IdleScreen from "@/views/IdleScreen";
import Quests from "@/views/Quests";
import StartScreen from "@/views/Start";
import Strengths from "@/views/Strengths";
import { stillOffered } from "@/strengths";
import { useTeam } from "@/team";
import { Message, Page } from "./styles";
import "../App.css";

const steps = [
	{ name: "start", component: StartScreen },
	{ name: "hero", component: Hero },
	{ name: "configure", component: Configurator },
	{ name: "strengths", component: Strengths },
	{ name: "quests", component: Quests },
	{ name: "end", component: EndScreen },
];

/** The original kiosk experience: a fixed 4500 x 3000 stage, scaled to fit the window. */
const Stage = () => {
	const appRef = useRef<HTMLDivElement>(null);
	const { showGameOver, isIdle } = useSelector((store: IStoreState) => store.ui);
	const dispatch = useDispatch();

	useEffect(() => {
		const app = appRef.current;
		if (!app) return;
		const onResize = () => {
			const scale = Math.min(window.innerWidth / app.offsetWidth, window.innerHeight / app.offsetHeight);
			app.style.transform = `translate(-50%, -50%) scale(${scale})`;
		};
		window.addEventListener("resize", onResize);
		onResize();
		return () => window.removeEventListener("resize", onResize);
	}, []);

	return (
		<div className="app" ref={appRef}>
			{isIdle ? (
				<IdleScreen onExit={() => dispatch(uiActions.setIdle(false))} />
			) : (
				<>
					<Stepper steps={steps} />
					{showGameOver && <GameOver />}
					<Logo />
					<span className="flash" />
				</>
			)}
		</div>
	);
};

const Creator = ({ id }: { id?: string }) => {
	const dispatch = useDispatch();
	const { strength_sets: sets } = useTeam();
	const [ready, setReady] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		let current = true;
		dispatch(characterActions.resetCharacter());
		dispatch(profileActions.resetProfile());
		dispatch(strengthsActions.resetStrengths());
		dispatch(uiActions.resetUi());

		if (!id) {
			setReady(true);
			return;
		}

		getCharacter(id).then(
			({ name, role, quests, appearance, strengths, featured_set }) => {
				if (!current) return;
				dispatch(profileActions.updateProfile({ id, name, role, quests }));
				dispatch(characterActions.loadCharacter(appearance));
				dispatch(strengthsActions.loadStrengths(stillOffered({ strengths, featured_set }, sets)));
				dispatch(uiActions.setIdle(false));
				dispatch(uiActions.navigateTo(1));
				setReady(true);
			},
			(e) => current && setError(e.message)
		);
		return () => {
			current = false;
		};
	}, [dispatch, id, sets]);

	return ready ? <Stage /> : <Page>{error && <Message role="alert">{error}</Message>}</Page>;
};

export default Creator;
