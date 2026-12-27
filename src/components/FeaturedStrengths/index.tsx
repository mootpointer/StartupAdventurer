import React from "react";
import styled from "styled-components";
import Badge from "@/components/Badge";
import { IFilledSet, badgeFor } from "@/strengths";
import { colors } from "@/utils/style-utils";

const List = styled.ul`
	color: ${colors.black};
	display: grid;
	gap: 24px 40px;
	grid-template-columns: 1fr 1fr;
	list-style: none;
	margin: 0;
	padding: 0;

	li {
		align-items: center;
		border: 7px solid ${colors.lightGrey};
		display: flex;
		font-size: 42px;
		gap: 24px;
		height: 150px;
		letter-spacing: -2px;
		line-height: 1;
		min-width: 0;
		padding: 0 24px;
	}

	.badge {
		flex: 0 0 96px;
		height: 96px;
	}

	.value {
		font-size: 60px;
		margin-left: auto;
	}
`;

/** The strengths on a character card, drawn at the size of the creator's stage. */
const FeaturedStrengths = ({ definition, entries }: IFilledSet) => (
	<List>
		{entries.slice(0, 6).map(({ name, level }, index) => (
			<li key={name}>
				<span className="badge">
					<Badge name={badgeFor(definition, name)} />
				</span>
				{name}
				{definition?.format === "ranked" && <span className="value">{index + 1}</span>}
				{definition?.format === "points" && <span className="value">{level}</span>}
			</li>
		))}
	</List>
);

export default FeaturedStrengths;
