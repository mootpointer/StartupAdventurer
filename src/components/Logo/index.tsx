import React from "react";
import { useTeam } from "@/team";
import { LogoContainer, LogoWrapper } from "./styles";
import CovidenceQuestLogo from "./covidence-quest";
import StartupAdventurerLogo from "./startup-adventurer";

const logos: { [name: string]: () => JSX.Element } = {
	"covidence-quest": CovidenceQuestLogo,
	"startup-adventurer": StartupAdventurerLogo,
};

const Logo = () => {
	const { logo } = useTeam();
	const Artwork = logos[logo] || StartupAdventurerLogo;
	return (
		<LogoWrapper>
			<LogoContainer>
				<Artwork />
			</LogoContainer>
		</LogoWrapper>
	);
};

export default Logo;
