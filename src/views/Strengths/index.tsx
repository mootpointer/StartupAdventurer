import anime from "animejs";
import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Badge from "@/components/Badge";
import Character from "@/components/Character";
import StartOver from "@/components/StartOver";
import StepperFooter from "@/components/Stepper/StepperFooter";
import Checkmark from "@/graphics/checkmark";
import Floorlight from "@/graphics/floorlight";
import Lightbeam from "@/graphics/lightbeam";
import { IStoreState } from "@/interfaces/IStoreState";
import { IStrength, IStrengthSet } from "@/interfaces/IStrengths";
import { strengthsActions } from "@/redux/strengths";
import { badgeFor } from "@/strengths";
import { useTeam } from "@/team";
import { Chosen, Feature, Option, Options, Panel, SetTabs, Side, Spotlight, StageLayout } from "./styles";

interface IEditorProps {
	set: IStrengthSet;
	entries: IStrength[];
	onChange: (entries: IStrength[]) => void;
}

/** What has been chosen so far, with whatever the format needs: an order, points or notes. */
const ChosenStrengths = ({ set, entries, onChange }: IEditorProps) => {
	const left = set.points - entries.reduce((total, { level }) => total + (level || 0), 0);

	const change = (index: number, changes: Partial<IStrength>) =>
		onChange(entries.map((entry, i) => (i === index ? { ...entry, ...changes } : entry)));

	const moveUp = (index: number) => {
		const next = [...entries];
		next.splice(index - 1, 0, ...next.splice(index, 1));
		onChange(next);
	};

	return (
		<Chosen>
			{set.format === "points" && !!entries.length && (
				<p>
					{left} of {set.points} points left
				</p>
			)}
			{entries.map((entry, index) => (
				<div key={entry.name} className="row">
					{set.format === "ranked" && <span className="rank">{index + 1}</span>}
					<span className="badge">
						<Badge name={badgeFor(set, entry.name)} />
					</span>
					<span className="name">{entry.name}</span>
					{set.format === "pick" && (
						<input
							aria-label={`How ${entry.name} shows up for you`}
							maxLength={200}
							placeholder="How does this show up?"
							value={entry.note || ""}
							onChange={(e) => change(index, { note: e.target.value })}
						/>
					)}
					{set.format === "ranked" && (
						<button aria-label={`Move ${entry.name} up`} disabled={!index} onClick={() => moveUp(index)}>
							Up
						</button>
					)}
					{set.format === "points" && (
						<>
							<button
								aria-label={`Fewer points for ${entry.name}`}
								disabled={!entry.level}
								onClick={() => change(index, { level: (entry.level || 0) - 1 })}
							>
								-
							</button>
							<span className="level">{entry.level || 0}</span>
							<button
								aria-label={`More points for ${entry.name}`}
								disabled={left <= 0}
								onClick={() => change(index, { level: (entry.level || 0) + 1 })}
							>
								+
							</button>
						</>
					)}
				</div>
			))}
		</Chosen>
	);
};

const StrengthEditor = ({ set, entries, onChange }: IEditorProps) => {
	const full = entries.length >= set.choose;

	const toggle = (name: string) =>
		onChange(
			entries.some((entry) => entry.name === name)
				? entries.filter((entry) => entry.name !== name)
				: [...entries, set.format === "points" ? { name, level: 0 } : { name }]
		);

	return (
		<>
			<h2>{set.prompt || set.name}</h2>
			<p className="count">
				{entries.length} of {set.choose} chosen
			</p>
			<Options>
				{set.groups.map((group) => (
					<Fragment key={group.name}>
						{group.name && <h3>{group.name}</h3>}
						{group.options.map(({ name }) => {
							const selected = entries.some((entry) => entry.name === name);
							return (
								<Option
									key={name}
									$selected={selected}
									aria-pressed={selected}
									disabled={full && !selected}
									onClick={() => toggle(name)}
								>
									<span className="badge">
										<Badge name={badgeFor(set, name)} />
									</span>
									<span className="name">{name}</span>
									{selected && (
										<span className="check">
											<Checkmark />
										</span>
									)}
								</Option>
							);
						})}
					</Fragment>
				))}
			</Options>
			<ChosenStrengths set={set} entries={entries} onChange={onChange} />
		</>
	);
};

const Strengths = () => {
	const dispatch = useDispatch();
	const { strength_sets: sets } = useTeam();
	const { strengths, featured_set } = useSelector((store: IStoreState) => store.strengths);
	const [active, setActive] = useState(sets[0]?.id);

	useEffect(() => {
		anime.set(".character-container", { filter: "brightness(1)" });
		anime({
			targets: ".view-quide-text, .strength-tabs, .strength-panel",
			opacity: [0, 1],
			translateY: [40, 0],
			delay: anime.stagger(80),
			duration: 400,
			easing: "easeOutExpo",
		});
	}, []);

	const set = sets.find(({ id }) => id === active);
	const entriesFor = (id: string) => strengths.find((filled) => filled.set === id)?.entries || [];

	return (
		<Fragment>
			<p className="view-quide-text">What are your strengths?</p>
			<Spotlight className="spotlight">
				<Lightbeam className="lightbeam" />
				<Floorlight className="floorlight" />
			</Spotlight>
			<StartOver />
			<StageLayout>
				<Character />
				<Side>
					<SetTabs className="strength-tabs">
						{sets.map(({ id, name }) => (
							<button key={id} aria-pressed={id === active} onClick={() => setActive(id)}>
								{name}
								<small>{entriesFor(id).length ? `${entriesFor(id).length} chosen` : "Optional"}</small>
							</button>
						))}
						{strengths.length > 1 && (
							<Feature>
								Show on my card
								<select
									value={featured_set || ""}
									onChange={(e) => dispatch(strengthsActions.setFeatured(e.target.value))}
								>
									{strengths.map(({ set: id }) => (
										<option key={id} value={id}>
											{sets.find((s) => s.id === id)?.name}
										</option>
									))}
								</select>
							</Feature>
						)}
					</SetTabs>
					<Panel className="strength-panel">
						{set ? (
							<StrengthEditor
								key={set.id}
								set={set}
								entries={entriesFor(set.id)}
								onChange={(entries) => dispatch(strengthsActions.setEntries(set.id, entries))}
							/>
						) : (
							<h2>Your team hasn't set up any strengths</h2>
						)}
					</Panel>
				</Side>
			</StageLayout>
			<StepperFooter nextHtml="Next, list your quests" />
		</Fragment>
	);
};

export default Strengths;
