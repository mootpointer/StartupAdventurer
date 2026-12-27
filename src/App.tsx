import React, { useCallback, useEffect, useState } from "react";
import { ApiError, getSession, getTeam, ISession, ITeam } from "@/api";
import Creator from "@/pages/Creator";
import Gallery from "@/pages/Gallery";
import Passcode from "@/pages/Passcode";
import Profile from "@/pages/Profile";
import Stickers from "@/pages/Stickers";
import { Message, Page } from "@/pages/styles";
import { usePath } from "@/router";
import { TeamProvider } from "@/team";

const App = () => {
  const path = usePath();
  const [session, setSession] = useState<ISession>();
  const [team, setTeam] = useState<ITeam>();
  const [error, setError] = useState<ApiError>();

  const load = useCallback(async () => {
    try {
      const current = await getSession();
      setSession(current);
      document.title = `${current.name} adventurers`;
      setTeam(await getTeam());
      setError(undefined);
    } catch (e) {
      setError(e as ApiError);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!team) {
    if (session && error?.status === 401) return <Passcode session={session} onSubmit={load} />;
    return <Page>{error && <Message role="alert">{error.message}</Message>}</Page>;
  }

  const [, section, id, action] = path.split("/");
  const page = () => {
    if (section === "create") return <Creator key="new" />;
    if (section === "stickers") return <Stickers id={id} key={id} />;
    if (section === "c" && id && action === "edit") return <Creator id={id} key={id} />;
    if (section === "c" && id) return <Profile id={id} key={id} />;
    return <Gallery />;
  };

  return <TeamProvider team={team}>{page()}</TeamProvider>;
};

export default App;
