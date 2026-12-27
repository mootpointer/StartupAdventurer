import FileSaver from "file-saver";
import React, { FormEvent, useEffect, useState } from "react";
import styled from "styled-components";
import { addKudos, deleteCharacter, deleteKudos, getCharacter, isMine } from "@/api";
import Badge from "@/components/Badge";
import { CharacterFigure } from "@/components/Character";
import Logo from "@/components/Logo";
import { ISavedCharacter } from "@/interfaces/IProfile";
import { navigate } from "@/router";
import { makeSticker, stickerFileName } from "@/sticker";
import { useTeam } from "@/team";
import { colors } from "@/utils/style-utils";
import Link from "./Link";
import { Button, Error, Field, Heading, Message, Page, Panel, Portrait, Prose, TextButton, TopBar } from "./styles";

const FROM = "adventurer.from-name";

const Layout = styled.div`
	display: grid;
	gap: 24px;
	grid-template-columns: minmax(0, 1fr);
	margin: 0 auto;
	max-width: 1100px;

	@media (min-width: 820px) {
		align-items: start;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
	}

	${Portrait} {
		height: 440px;
		margin-bottom: 16px;
		padding-top: 24px;
	}
`;

const Column = styled.div`
	display: grid;
	gap: 24px;
`;

const Actions = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 14px 12px;
	margin-top: 20px;
`;

const Powers = styled.ul`
	display: grid;
	gap: 14px;
	list-style: none;
	margin: 0;
	padding: 0;

	li {
		align-items: center;
		display: grid;
		gap: 4px 12px;
		grid-template-columns: 48px 1fr auto;
	}

	span:first-child {
		grid-row: span 2;
		height: 48px;
	}

	small {
		font-size: 12px;
	}

	meter {
		grid-column: 2 / -1;
		height: 14px;
		width: 100%;
	}
`;

const Entries = styled.ul`
	list-style: none;
	margin: 0;
	padding: 0;

	li {
		border-top: 3px solid ${colors.grey};
		padding: 14px 0;

		&:first-child {
			border-top: 0;
			padding-top: 0;
		}
	}

	h3 {
		font-size: 16px;
		font-weight: normal;
		margin: 0 0 4px;
		overflow-wrap: anywhere;
	}

	small {
		color: ${colors.darkBlue};
		display: block;
		font-size: 13px;
		margin-top: 6px;
	}
`;

const KudosForm = ({ character, onAdded }: { character: ISavedCharacter; onAdded: () => Promise<void> }) => {
	const { skills } = useTeam();
	const [from, setFrom] = useState(localStorage.getItem(FROM) || "");
	const [skill, setSkill] = useState("");
	const [message, setMessage] = useState("");
	const [sending, setSending] = useState(false);
	const [error, setError] = useState("");

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setSending(true);
		setError("");
		try {
			await addKudos(character.id, { from_name: from, skill: skill || null, message });
			localStorage.setItem(FROM, from);
			setMessage("");
			setSkill("");
			await onAdded();
		} catch (e) {
			setError((e as Error).message);
		}
		setSending(false);
	};

	return (
		<form onSubmit={submit}>
			<Field>
				A superpower you've seen in {character.name}
				<select value={skill} onChange={(e) => setSkill(e.target.value)}>
					<option value="">Just saying thanks</option>
					{skills.map(({ name }) => (
						<option key={name}>{name}</option>
					))}
				</select>
			</Field>
			<Field>
				Tell the story
				<textarea rows={3} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} required />
			</Field>
			<Field>
				Your name
				<input maxLength={60} value={from} onChange={(e) => setFrom(e.target.value)} required />
			</Field>
			{error && <Error role="alert">{error}</Error>}
			<Button $primary disabled={sending}>
				Send shout-out
			</Button>
		</form>
	);
};

const Profile = ({ id }: { id: string }) => {
	const [character, setCharacter] = useState<ISavedCharacter>();
	const [error, setError] = useState("");
	const mine = isMine(id);

	const load = () => getCharacter(id).then(setCharacter);

	useEffect(() => {
		let current = true;
		getCharacter(id).then(
			(found) => current && setCharacter(found),
			(e) => current && setError(e.message)
		);
		return () => {
			current = false;
		};
	}, [id]);

	/** Run an action from a button, showing what went wrong if it fails. */
	const attempt = (action: () => Promise<unknown>) => async () => {
		setError("");
		try {
			await action();
		} catch (e) {
			setError((e as Error).message);
		}
	};

	const topBar = (
		<TopBar>
			<Logo />
			<Button as={Link} href="/">
				Back to the party
			</Button>
		</TopBar>
	);

	if (!character) {
		return (
			<Page>
				{topBar}
				{error && <Message role="alert">{error}</Message>}
			</Page>
		);
	}

	const { name, role, motto, appearance, skills, quests, kudos } = character;

	const downloadSticker = attempt(async () => {
		const { url } = await makeSticker(appearance);
		FileSaver.saveAs(url, stickerFileName(name));
	});

	const remove = attempt(async () => {
		if (!window.confirm(`Delete ${name} and their shout-outs? This can't be undone.`)) return;
		await deleteCharacter(id);
		navigate("/");
	});

	return (
		<Page>
			{topBar}
			<Layout>
				<Panel>
					<Portrait aria-hidden>
						<CharacterFigure appearance={appearance} />
					</Portrait>
					<Heading>{name}</Heading>
					{role && <p>{role}</p>}
					{motto && <Prose>“{motto}”</Prose>}
					<Actions>
						<Button onClick={downloadSticker} $primary>
							Download sticker
						</Button>
						<Button as={Link} href={`/stickers/${id}`}>
							Print a sheet
						</Button>
						{mine && (
							<>
								<Button as={Link} href={`/c/${id}/edit`}>
									Edit
								</Button>
								<TextButton onClick={remove}>Delete</TextButton>
							</>
						)}
					</Actions>
					{error && (
						<Error role="alert" style={{ marginTop: 16 }}>
							{error}
						</Error>
					)}
				</Panel>
				<Column>
					<Panel>
						<h2>Superpowers</h2>
						<Powers>
							{skills.map((skill) => {
								const seen = kudos.filter((k) => k.skill === skill.name).length;
								return (
									<li key={skill.name}>
										<span>
											<Badge name={skill.badge} />
										</span>
										<div>
											{skill.name}
											{!!seen && <small> · seen by {seen}</small>}
										</div>
										<span>{skill.level}</span>
										<meter min={0} max={30} value={skill.level} aria-label={`${skill.name} level`} />
									</li>
								);
							})}
						</Powers>
					</Panel>
					{!!quests.length && (
						<Panel>
							<h2>Quests completed</h2>
							<Entries>
								{quests.map(({ project, contribution }) => (
									<li key={project}>
										<h3>{project}</h3>
										{contribution && <Prose>{contribution}</Prose>}
									</li>
								))}
							</Entries>
						</Panel>
					)}
					<Panel>
						<h2>Shout-outs</h2>
						<Entries>
							{kudos.map((k) => (
								<li key={k.id}>
									{k.skill && <h3>{k.skill}</h3>}
									<Prose>{k.message}</Prose>
									<small>
										{k.from_name}
										{mine && (
											<TextButton
												aria-label={`Remove shout-out from ${k.from_name}`}
												onClick={attempt(() => deleteKudos(id, k.id).then(load))}
											>
												Remove
											</TextButton>
										)}
									</small>
								</li>
							))}
							<li>
								<KudosForm character={character} onAdded={load} />
							</li>
						</Entries>
					</Panel>
				</Column>
			</Layout>
		</Page>
	);
};

export default Profile;
