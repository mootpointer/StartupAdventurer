import React, { createContext, useContext } from "react";
import { ITeam } from "@/api";

const TeamContext = createContext<ITeam>({ name: "", logo: "", intro: [], roles: [], strength_sets: [], projects: [] });

export const TeamProvider = ({ team, children }: { team: ITeam; children: React.ReactNode }) => (
	<TeamContext.Provider value={team}>{children}</TeamContext.Provider>
);

export const useTeam = () => useContext(TeamContext);
