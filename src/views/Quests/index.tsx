import anime from "animejs";
import React, { FormEvent, Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Character from "@/components/Character";
import StartOver from "@/components/StartOver";
import Checkmark from "@/graphics/checkmark";
import StepperFooter from "@/components/Stepper/StepperFooter";
import Floorlight from "@/graphics/floorlight";
import Lightbeam from "@/graphics/lightbeam";
import { IStoreState } from "@/interfaces/IStoreState";
import { profileActions } from "@/redux/profile";
import { useTeam } from "@/team";
import { Side, Spotlight, StageLayout } from "@/views/Strengths/styles";
import { AddQuest, Quest, QuestList, QuestPanel, Title } from "./styles";

const Quests = () => {
	const dispatch = useDispatch();
	const { projects } = useTeam();
	const { quests } = useSelector((store: IStoreState) => store.profile);
	const [custom, setCustom] = useState("");

	useEffect(() => {
		anime.set(".character-container", { filter: "brightness(1)" });
		anime({
			targets: ".view-quide-text, .quest-panel",
			opacity: [0, 1],
			translateY: [40, 0],
			duration: 400,
			easing: "easeOutExpo",
		});
	}, []);

	const update = (next: typeof quests) => dispatch(profileActions.updateProfile({ quests: next }));

	const toggle = (project: string) =>
		update(
			quests.some((q) => q.project === project)
				? quests.filter((q) => q.project !== project)
				: [...quests, { project, contribution: "" }]
		);

	const add = (event: FormEvent) => {
		event.preventDefault();
		const project = custom.trim();
		if (project && !quests.some((q) => q.project === project)) toggle(project);
		setCustom("");
	};

	const listed = [
		...projects,
		...quests
			.filter((q) => !projects.some((p) => p.name === q.project))
			.map((q) => ({ name: q.project, description: "" })),
	];

	const beforeNext = async () => {
		anime.set("span.flash", {
			background: "#FFFFFF",
			height: "100%",
			left: 0,
			opacity: 0,
			position: "absolute",
			top: 0,
			width: "100%",
			zIndex: 10000,
		});

		await anime({
			targets: ".flash",
			opacity: [0, 1, 0.6, 1],
			easing: "easeOutExpo",
			duration: 350,
		}).finished;
	};

	return (
		<Fragment>
			<p className="view-quide-text">What have you conquered together?</p>
			<Spotlight className="spotlight">
				<Lightbeam className="lightbeam" />
				<Floorlight className="floorlight" />
			</Spotlight>
			<StartOver />
			<StageLayout>
				<Character />
				<Side>
					<QuestPanel className="quest-panel">
						<Title>Choose your quests</Title>
						<QuestList>
							{listed.map(({ name, description }) => {
								const quest = quests.find((q) => q.project === name);
								return (
									<Quest key={name} $selected={!!quest}>
										<button aria-pressed={!!quest} onClick={() => toggle(name)}>
											<span className="check">
												<Checkmark />
											</span>
											<span>
												{name}
												{description && <small>{description}</small>}
											</span>
										</button>
										{quest && (
											<input
												aria-label={`Your part in ${name}`}
												placeholder="What was your part?"
												maxLength={200}
												value={quest.contribution}
												onChange={(e) =>
													update(quests.map((q) => (q === quest ? { ...q, contribution: e.target.value } : q)))
												}
											/>
										)}
									</Quest>
								);
							})}
						</QuestList>
						<AddQuest onSubmit={add}>
							<input
								aria-label="Another quest"
								placeholder="Add another quest"
								maxLength={80}
								value={custom}
								onChange={(e) => setCustom(e.target.value)}
							/>
							<button disabled={!custom.trim()}>Add</button>
						</AddQuest>
					</QuestPanel>
				</Side>
			</StageLayout>
			<StepperFooter nextHtml="All done!" beforeNext={beforeNext} />
		</Fragment>
	);
};

export default Quests;
