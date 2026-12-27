import styled from "styled-components";
import { colors } from "@/utils/style-utils";

export const QuestPanel = styled.div`
	background: ${colors.white};
	border: 7px solid ${colors.grey};
	color: ${colors.black};
	display: flex;
	flex-direction: column;
	height: 1968px;
	margin-top: 236px;
	padding: 100px 92px;
	width: 1800px;
	z-index: 9;

	input {
		border: 7px solid ${colors.grey};
		border-radius: 0;
		font-size: 50px;
		height: 130px;
		padding: 0 40px;
		width: 100%;

		&:focus {
			border-color: ${colors.green};
			outline: 0;
		}
	}
`;

export const Title = styled.h2`
	font-size: 60px;
	font-weight: normal;
	margin: 0 0 70px;
	text-align: center;
`;

export const QuestList = styled.div`
	border: 7px solid ${colors.grey};
	flex: 1;
	margin-bottom: 50px;
	overflow-y: auto;
`;

export const Quest = styled.div<{ $selected: boolean }>`
	background: ${(props) => (props.$selected ? colors.lightGrey : colors.white)};
	border-bottom: 7px solid ${colors.grey};
	padding: 0 50px;

	button {
		align-items: center;
		background: none;
		border: 0;
		color: inherit;
		display: flex;
		font-size: 55px;
		gap: 50px;
		padding: 55px 0;
		text-align: left;
		width: 100%;

		&:focus-visible {
			outline: 10px solid ${colors.green};
		}
	}

	small {
		color: ${colors.darkBlue};
		display: block;
		font-size: 40px;
		margin-top: 10px;
	}

	.check {
		filter: ${(props) => (props.$selected ? "none" : "grayscale(1)")};
		flex: 0 0 70px;
		opacity: ${(props) => (props.$selected ? 1 : 0.4)};
	}

	input {
		margin-bottom: 50px;
	}
`;

export const AddQuest = styled.form`
	display: flex;
	gap: 30px;

	button {
		background: ${colors.black};
		border: 0;
		color: ${colors.white};
		font-size: 50px;
		padding: 0 60px;

		&:disabled {
			opacity: 0.4;
		}
	}
`;
