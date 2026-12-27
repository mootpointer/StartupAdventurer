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
import { badgeFor, filledSets } from "@/strengths";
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
		align-self: start;
		height: 48px;
	}

	small {
		font-size: 12px;
	}

	meter {
		display: block;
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
	const { strength_sets: sets } = useTeam();
	const [from, setFrom] = useState(localStorage.getItem(FROM) || "");
	const [strength, setStrength] = useState("");
	const [message, setMessage] = useState("");
	const [sending, setSending] = useState(false);
	const [error, setError] = useState("");

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setSending(true);
		setError("");
		try {
			// Two sets can share a name, such as "Empathy", so the choice carries both.
			const [strength_set, name] = strength ? JSON.parse(strength) : [null, null];
			await addKudos(character.id, { from_name: from, strength_set, strength: name, message });
			localStorage.setItem(FROM, from);
			setMessage("");
			setStrength("");
			await onAdded();
		} catch (e) {
			setError((e as Error).message);
		}
		setSending(false);
	};

	return (
		<form onSubmit={submit}>
			<Field>
				A strength you've seen in {character.name}
				<select value={strength} onChange={(e) => setStrength(e.target.value)}>
					<option value="">Just saying thanks</option>
					{sets.map(({ id, name, groups }) => (
						<optgroup key={id} label={name}>
							{groups
								.flatMap(({ options }) => options)
								.map((option) => (
									<option key={option.name} value={JSON.stringify([id, option.name])}>
										{option.name}
									</option>
								))}
						</optgroup>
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
	const { strength_sets: sets } = useTeam();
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

	const { name, role, appearance, strengths, featured_set, quests, kudos } = character;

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
					{filledSets({ strengths, featured_set }, sets).map(({ set, entries, definition }) => (
						<Panel key={set}>
							<h2>{definition?.name || set}</h2>
							<Powers>
								{entries.map(({ name: strength, level, note }, index) => {
									const seen = kudos.filter((k) => k.strength_set === set && k.strength === strength).length;
									return (
										<li key={strength}>
											<span>
												<Badge name={badgeFor(definition, strength)} />
											</span>
											<div>
												{definition?.format === "ranked" && `${index + 1}. `}
												{strength}
												{!!seen && <small> · seen by {seen}</small>}
												{note && <Prose>{note}</Prose>}
												{definition?.format === "points" && (
													<meter min={0} max={definition.points} value={level || 0} aria-label={`${strength} points`} />
												)}
											</div>
											{definition?.format === "points" && <span>{level}</span>}
										</li>
									);
								})}
							</Powers>
						</Panel>
					))}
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
									{k.strength && <h3>{k.strength}</h3>}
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
