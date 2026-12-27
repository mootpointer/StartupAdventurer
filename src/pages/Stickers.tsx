import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { getCharacter, listCharacters } from "@/api";
import Logo from "@/components/Logo";
import { ISticker, makeSticker } from "@/sticker";
import Link from "./Link";
import { Button, Message, Page, TopBar } from "./styles";

const COPIES = 6;

const Sheet = styled.div`
	align-items: center;
	background: #dfe6ee;
	display: flex;
	flex-wrap: wrap;
	gap: 6mm;
	justify-content: center;
	margin: 0 auto;
	max-width: 190mm;
	padding: 6mm;

	img {
		break-inside: avoid;
		display: block;
		max-width: 100%;
	}

	@media print {
		background: none;
		display: block;
		padding: 0;
		text-align: center;

		img {
			display: inline-block;
			margin: 3mm;
			vertical-align: middle;
		}
	}
`;

const Hint = styled(Message)`
	@media print {
		display: none;
	}
`;

/** One sticker each for the whole party, or a sheet of copies for one character. */
const Stickers = ({ id }: { id?: string }) => {
	const [stickers, setStickers] = useState<(ISticker & { name: string })[]>();
	const [error, setError] = useState("");

	useEffect(() => {
		let current = true;
		const make = async () => {
			const characters = id ? [await getCharacter(id)] : await listCharacters();
			const made = [];
			for (const { name, appearance } of characters) {
				if (!current) return;
				made.push({ name, ...(await makeSticker(appearance)) });
			}
			if (current) setStickers(id ? Array(COPIES).fill(made[0]) : made);
		};
		make().catch((e) => current && setError(e.message));
		return () => {
			current = false;
		};
	}, [id]);

	return (
		<Page>
			<TopBar>
				<Logo />
				<Button as={Link} href={id ? `/c/${id}` : "/"}>
					Back
				</Button>
				<Button $primary onClick={() => window.print()} disabled={!stickers}>
					Print
				</Button>
			</TopBar>
			{error ? (
				<Message role="alert">{error}</Message>
			) : (
				<Hint>
					{stickers
						? "Print on A4 vinyl sticker paper at 100% scale, then cut around the white borders."
						: "Making stickers..."}
				</Hint>
			)}
			{!!stickers?.length && (
				<Sheet>
					{stickers.map(({ name, url, widthMm, heightMm }, index) => (
						<img key={index} src={url} alt={name} style={{ width: `${widthMm}mm`, height: `${heightMm}mm` }} />
					))}
				</Sheet>
			)}
		</Page>
	);
};

export default Stickers;
