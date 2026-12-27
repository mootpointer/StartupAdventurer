import React from "react";
import { StatsPanel, Title, OptionList, Option } from "./styles";
import { Tab } from "@/components/TabSwitcher";
import { useSelector, useDispatch } from "react-redux";
import { IStoreState } from "@/interfaces/IStoreState";
import { Dispatch } from "redux";
import { statsActions } from "@/redux/stats";
import Checkmark from "./checkmark";
import EvaluateArrow from "./evaluate-arrow";
import Badge from "@/components/Badge";
import { useTeam } from "@/team";
import { IStat } from "@/interfaces/IStats";



const ChooseStats = () => {
	const { skills } = useTeam();
	const { selectedStats } = useSelector((store: IStoreState) => store.stats);
	const dispatch: Dispatch = useDispatch();

	const addStat = (option: IStat) => {
		dispatch(statsActions.addStat(option));
	};

	const statsSelected = selectedStats.length === 4;

	const isOptionActive = (option: string) =>
		!!selectedStats && selectedStats.length > 0 && !!selectedStats.find(stat => !!stat && stat.name === option);

	return (
		<StatsPanel>
			<Title>Choose 4 superpowers</Title>
				<OptionList className="option-list">
					{skills.map((option, i: number) => (
						<Option
							key={option.name + "$$" + i}
							disabled={statsSelected && !isOptionActive(option.name,)}
							selected={isOptionActive(option.name)}
							onClick={() => addStat(option)}
						>
							<div className="badge">

								<Badge name={option.badge} />
							</div>
							<span className="check">
								<Checkmark />
							</span>
							{option.name}
						</Option>
					))}
				</OptionList>
			{statsSelected && (
				<Title as={Tab} id="distribute" className="distribute-text" style={{ marginTop: 85 }}>
					<span className="icon">
						<EvaluateArrow />
					</span>
					Next, distribute points
				</Title>
			)}
		</StatsPanel>
	);
};

export default ChooseStats;
