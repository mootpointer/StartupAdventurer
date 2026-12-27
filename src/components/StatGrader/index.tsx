import React from "react";
import { GraderContainer, GradingButtons, GradingButton, Points, SkillName, SkillIcon } from "./styles";
import { Dispatch } from "redux";
import { useDispatch } from "react-redux";
import { IGradedStat } from "@/interfaces/IStats";
import { statsActions } from "@/redux/stats";
import Badge from "@/components/Badge";

interface IProps {
	stat: IGradedStat;
	canIncrease?: boolean;
	[key: string]: any;
}

const StatGrader = ({ stat, canIncrease = false, ...rest }: IProps) => {
	const dispatch: Dispatch = useDispatch();

	const increase = () => {
		dispatch(statsActions.addStatPoint(stat));
	};

	const decrease = () => {
		dispatch(statsActions.removeStatPoint(stat));
	};

	return (
		<GraderContainer {...rest}>
			<SkillIcon className="skill-icon">
				<Badge name={stat.badge} />
			</SkillIcon>
			<SkillName>{stat && stat.name}</SkillName>
			<Points>{stat && stat.level}</Points>
			<GradingButtons>
				<GradingButton className="plus" aria-label="Increase" onClick={increase} disabled={!canIncrease} />
				<GradingButton
					className="minus"
					aria-label="Decrease"
					onClick={decrease}
					disabled={stat.level === 0}
				/>
			</GradingButtons>
		</GraderContainer>
	);
};

export default StatGrader;
