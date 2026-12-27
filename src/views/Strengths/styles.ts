import styled from "styled-components";
import { colors } from "@/utils/style-utils";

export const Spotlight = styled.div`
	backface-visibility: visible;
	height: 112%;
	left: -95px;
	overflow: visible;
	position: absolute;
	top: -233px;
	transform-style: flat;
	transform: none !important;
	width: 133%;

	svg {
		height: 100%;
		left: 0;
		position: absolute;
		right: 0;
		top: 0;
		width: 100%;

		&.lightbeam {
			mix-blend-mode: soft-light;
		}
	}
`;

export const StageLayout = styled.div`
	color: ${colors.white};
	display: flex;
	flex-wrap: wrap;
	height: 100%;
	justify-content: space-between;
	left: 0;
	padding: 170px 292px 170px 224px;
	position: absolute;
	top: 0;
	width: 100%;
	z-index: 3;
`;

/** Everything beside the character. The fixed width keeps the character on its spotlight. */
export const Side = styled.div`
	display: flex;
	justify-content: flex-end;
	margin-top: 236px;
	width: 2210px;
`;

export const SetTabs = styled.div`
	flex: 1;
	margin-right: -7px;
	min-width: 0;

	button {
		background: ${colors.black};
		border: 7px solid ${colors.darkGrey};
		color: ${colors.white};
		display: block;
		font-size: 46px;
		margin-bottom: 28px;
		padding: 40px 44px;
		text-align: left;
		width: 100%;

		&[aria-pressed="true"] {
			background: ${colors.white};
			border-color: ${colors.lightGrey};
			color: ${colors.black};
		}

		&:focus-visible {
			outline: 10px solid ${colors.green};
		}
	}

	small {
		display: block;
		font-size: 38px;
		margin-top: 14px;
		opacity: 0.7;
	}
`;

export const Feature = styled.label`
	background: rgba(0, 0, 0, 0.7);
	display: block;
	font-size: 42px;
	padding: 40px 50px;

	select {
		border: 7px solid ${colors.lightGrey};
		border-radius: 0;
		display: block;
		font-size: 42px;
		height: 120px;
		margin-top: 24px;
		padding: 0 20px;
		width: 100%;
	}
`;

export const Panel = styled.div`
	background: ${colors.white};
	border: 7px solid ${colors.grey};
	color: ${colors.black};
	display: flex;
	flex-direction: column;
	height: 1968px;
	padding: 70px 80px;
	width: 1560px;
	z-index: 9;

	h2 {
		font-size: 55px;
		font-weight: normal;
		margin: 0 0 20px;
		text-align: center;
	}

	.count {
		color: ${colors.darkBlue};
		font-size: 42px;
		margin: 0 0 40px;
		text-align: center;
	}

	.badge {
		display: block;

		svg,
		img {
			display: block;
			height: 100%;
			width: 100%;
		}
	}
`;

export const Options = styled.div`
	align-content: start;
	border: 7px solid ${colors.grey};
	display: grid;
	flex: 1;
	gap: 7px;
	grid-template-columns: repeat(3, 1fr);
	min-height: 0;
	overflow-y: auto;

	h3 {
		background: ${colors.black};
		color: ${colors.white};
		font-size: 42px;
		font-weight: normal;
		grid-column: 1 / -1;
		margin: 0;
		padding: 24px 30px;
	}
`;

export const Option = styled.button<{ $selected: boolean }>`
	background: ${(props) => (props.$selected ? colors.lightGrey : colors.white)};
	border: 0;
	color: ${colors.black};
	font-size: 38px;
	min-width: 0;
	outline: 7px solid ${colors.grey};
	padding: 30px 10px;
	position: relative;

	&:disabled {
		color: ${colors.black};
		cursor: default;
		opacity: 0.4;
	}

	&:focus-visible {
		outline: 10px solid ${colors.green};
		z-index: 1;
	}

	.badge {
		height: 170px;
		margin: 0 auto 20px;
		width: 170px;
	}

	.name {
		display: block;
		letter-spacing: -2px;
		overflow-wrap: anywhere;
	}

	.check {
		position: absolute;
		right: 20px;
		top: 20px;
		width: 80px;
	}
`;

export const Chosen = styled.div`
	font-size: 42px;

	p {
		color: ${colors.darkBlue};
		margin: 30px 0 0;
		text-align: center;
	}

	.row {
		align-items: center;
		display: flex;
		gap: 24px;
		height: 110px;
		margin-top: 20px;
	}

	.badge {
		flex: 0 0 90px;
		height: 90px;
	}

	.rank,
	.level {
		font-size: 60px;
		min-width: 80px;
		text-align: center;
	}

	.name {
		flex: 1 0 480px;
	}

	input {
		border: 7px solid ${colors.grey};
		border-radius: 0;
		flex: 1 1 100%;
		font-size: 40px;
		height: 100px;
		min-width: 0;
		padding: 0 24px;

		&:focus {
			border-color: ${colors.green};
			outline: 0;
		}
	}

	button {
		background: ${colors.black};
		border: 0;
		color: ${colors.white};
		font-size: 50px;
		height: 100px;
		min-width: 120px;

		&:disabled {
			cursor: default;
			opacity: 0.3;
		}

		&:focus-visible {
			outline: 10px solid ${colors.green};
		}
	}
`;
