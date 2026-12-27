import styled from "styled-components";
import bg from "@/graphics/background.svg";
import { colors } from "@/utils/style-utils";

export const mint = "#4ffcda";

export const Page = styled.main`
	background: #000c24 url(${bg}) center top / cover no-repeat fixed;
	color: ${colors.white};
	height: 100%;
	overflow-y: auto;
	padding: 24px clamp(16px, 4vw, 64px) 80px;

	*,
	& {
		-webkit-user-select: text;
		user-select: text;
	}

	.logo {
		height: auto;
		left: auto;
		position: static;
		top: auto;
		width: 170px;
	}

	@media print {
		background: none;
		height: auto;
		overflow: visible;
		padding: 0;
	}
`;

export const TopBar = styled.header`
	align-items: center;
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	margin-bottom: 24px;

	> :first-child {
		margin-right: auto;
	}

	@media print {
		display: none;
	}
`;

export const Heading = styled.h1`
	font-size: clamp(26px, 5vw, 48px);
	font-weight: normal;
	margin: 0 0 8px;
	overflow-wrap: anywhere;
`;

export const Message = styled.p`
	background: rgba(0, 12, 36, 0.85);
	font-size: 18px;
	line-height: 1.5;
	margin: 48px auto;
	max-width: 640px;
	padding: 20px;
	text-align: center;
`;

export const Button = styled.button<{ $primary?: boolean }>`
	background: ${(props) => (props.$primary ? mint : colors.white)};
	border: 3px solid ${colors.lightGrey};
	border-radius: 0;
	box-shadow: 0 4px 0 ${colors.darkBlue};
	color: ${colors.black};
	cursor: pointer;
	display: inline-block;
	font-size: 16px;
	line-height: 1.2;
	padding: 12px 18px;
	text-decoration: none;

	&:hover {
		background: ${mint};
	}

	&:focus-visible {
		outline: 4px solid ${colors.pink};
	}

	&:disabled {
		cursor: default;
		opacity: 0.6;
	}
`;

export const TextButton = styled.button`
	background: none;
	border: 0;
	color: inherit;
	cursor: pointer;
	font-size: 14px;
	padding: 4px;
	text-decoration: underline;

	&:focus-visible {
		outline: 3px solid ${colors.pink};
	}
`;

export const Panel = styled.section`
	background: ${colors.white};
	border: 4px solid ${colors.grey};
	color: ${colors.black};
	padding: clamp(16px, 3vw, 32px);

	h2 {
		font-size: 22px;
		font-weight: normal;
		margin: 0 0 16px;
	}
`;

/** Silkscreen has no lower case, so anything longer than a label is set in a plain monospace. */
export const Prose = styled.p`
	font-family: ui-monospace, Menlo, Consolas, monospace;
	font-size: 15px;
	line-height: 1.5;
	margin: 0;
	overflow-wrap: anywhere;
	white-space: pre-wrap;
`;

export const Field = styled.label`
	display: block;
	font-size: 14px;
	margin-bottom: 16px;

	input,
	select,
	textarea {
		background: ${colors.white};
		border: 3px solid ${colors.black};
		border-radius: 0;
		color: ${colors.black};
		display: block;
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 16px;
		margin-top: 6px;
		padding: 10px;
		width: 100%;

		&:focus {
			outline: 4px solid ${mint};
		}
	}
`;

export const Portrait = styled.div`
	background: url(${bg}) center 60% / 330% no-repeat;
	overflow: hidden;
	position: relative;

	svg {
		display: block;
		height: 100%;
		margin: 0 auto;
		width: 100%;
	}
`;

export const Error = styled.p`
	color: #b00020;
	font-size: 14px;
	margin: 0 0 12px;
`;
