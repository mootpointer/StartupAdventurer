import styled from "styled-components";
import { colors } from "@/utils/style-utils";

export const HeroForm = styled.div`
	left: 0;
	margin: auto;
	position: absolute;
	right: 0;
	top: 599px;
	width: 2400px;
`;

export const Title = styled.h1`
	color: ${colors.white};
	font-size: 190px;
	font-weight: normal;
	margin: 0 0 160px;
	text-align: center;
`;

export const Field = styled.label`
	color: ${colors.white};
	display: block;
	font-size: 60px;
	margin-bottom: 110px;

	input {
		background: ${colors.white};
		border: 7px solid ${colors.lightGrey};
		border-radius: 0;
		box-shadow: 0 21px 0 ${colors.darkBlue};
		color: ${colors.black};
		display: block;
		font-size: 80px;
		height: 176px;
		margin-top: 30px;
		padding: 0 60px;
		width: 100%;

		&:focus {
			outline: 10px solid ${colors.green};
		}
	}
`;
