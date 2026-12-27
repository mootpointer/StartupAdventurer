import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { listCharacters } from "@/api";
import Badge from "@/components/Badge";
import { CharacterFigure } from "@/components/Character";
import Logo from "@/components/Logo";
import { ISavedCharacter } from "@/interfaces/IProfile";
import { badgeFor, filledSets } from "@/strengths";
import { useTeam } from "@/team";
import { colors } from "@/utils/style-utils";
import Link from "./Link";
import { Button, Heading, Message, mint, Page, Portrait, TopBar } from "./styles";

const Party = styled.ul`
	display: grid;
	gap: 24px;
	grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr));
	list-style: none;
	margin: 0;
	padding: 0;

	a {
		background: ${colors.white};
		border: 4px solid ${colors.grey};
		color: ${colors.black};
		display: block;
		height: 100%;
		padding: 12px;
		text-decoration: none;

		&:hover,
		&:focus-visible {
			border-color: ${mint};
			outline: 4px solid ${mint};
		}
	}

	${Portrait} {
		height: 260px;
		padding-top: 12px;
	}

	h2 {
		font-size: 20px;
		font-weight: normal;
		margin: 12px 0 4px;
		overflow-wrap: anywhere;
	}

	p {
		color: ${colors.darkBlue};
		font-size: 13px;
		margin: 0 0 10px;
	}

	small {
		display: block;
		font-size: 11px;
		line-height: 1.4;
		margin-top: 8px;
	}
`;

const Badges = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 6px;

	span {
		height: 32px;
		width: 32px;
	}
`;

const Filters = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin: 16px 0 28px;

	button {
		background: rgba(0, 0, 0, 0.7);
		border: 2px solid ${colors.white};
		color: ${colors.white};
		font-size: 13px;
		padding: 8px 12px;

		&[aria-pressed="true"] {
			background: ${mint};
			color: ${colors.black};
		}

		&:focus-visible {
			outline: 3px solid ${colors.pink};
		}
	}
`;

const Gallery = () => {
	const team = useTeam();
	const [characters, setCharacters] = useState<ISavedCharacter[]>();
	const [project, setProject] = useState<string>();
	const [error, setError] = useState("");

	useEffect(() => {
		let current = true;
		listCharacters().then(
			(found) => current && setCharacters(found),
			(e) => current && setError(e.message)
		);
		return () => {
			current = false;
		};
	}, []);

	const projects = Array.from(new Set((characters || []).flatMap(({ quests }) => quests.map((q) => q.project)))).sort();
	const shown = (characters || []).filter(({ quests }) => !project || quests.some((q) => q.project === project));

	return (
		<Page>
			<TopBar>
				<Logo />
				{!!characters?.length && (
					<Button as={Link} href="/stickers">
						Print stickers
					</Button>
				)}
				<Button as={Link} href="/create" $primary>
					Join the party
				</Button>
			</TopBar>
			<Heading>{team.name}</Heading>
			{error && <Message role="alert">{error}</Message>}
			{characters && !characters.length && <Message>No adventurers yet. Join the party to be the first!</Message>}
			{!!projects.length && (
				<Filters role="group" aria-label="Filter by quest">
					<button aria-pressed={!project} onClick={() => setProject(undefined)}>
						Everyone
					</button>
					{projects.map((name) => (
						<button key={name} aria-pressed={project === name} onClick={() => setProject(name)}>
							{name}
						</button>
					))}
				</Filters>
			)}
			<Party>
				{shown.map(({ id, name, role, appearance, strengths, featured_set }) => {
					const [featured] = filledSets({ strengths, featured_set }, team.strength_sets);
					return (
						<li key={id}>
							<Link href={`/c/${id}`}>
								<Portrait aria-hidden>
									<CharacterFigure appearance={appearance} />
								</Portrait>
								<h2>{name}</h2>
								<p>{role}</p>
								<Badges>
									{featured?.entries.map((strength) => (
										<span key={strength.name} title={strength.name}>
											<Badge name={badgeFor(featured.definition, strength.name)} />
										</span>
									))}
								</Badges>
								{featured && <small>{featured.entries.map((strength) => strength.name).join(", ")}</small>}
							</Link>
						</li>
					);
				})}
			</Party>
		</Page>
	);
};

export default Gallery;
