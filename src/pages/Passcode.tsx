import React, { FormEvent, useState } from "react";
import { ISession, setPasscode } from "@/api";
import { Button, Error, Field, Heading, Page, Panel } from "./styles";

const Passcode = ({ session, onSubmit }: { session: ISession; onSubmit: () => Promise<void> }) => {
	const [value, setValue] = useState("");
	const [tried, setTried] = useState(false);

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setPasscode(value);
		await onSubmit();
		setTried(true);
	};

	return (
		<Page>
			<Panel style={{ margin: "15vh auto 0", maxWidth: 480 }}>
				<Heading>Halt, adventurer!</Heading>
				<form onSubmit={submit}>
					<Field>
						Passcode for {session.name}
						<input type="password" value={value} onChange={(e) => setValue(e.target.value)} autoFocus required />
					</Field>
					{tried && <Error role="alert">That passcode isn't right.</Error>}
					<Button $primary>Enter</Button>
				</form>
			</Panel>
		</Page>
	);
};

export default Passcode;
