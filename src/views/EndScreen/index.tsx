import { saveCharacter } from "@/api";
import Character from "@/components/Character";
import StatGrader from "@/components/StatGrader";
import StepperFooter from "@/components/Stepper/StepperFooter";
import Floorlight from "@/graphics/floorlight";
import Lightbeam from "@/graphics/lightbeam";
import { ISavedCharacter } from "@/interfaces/IProfile";
import { IStoreState } from "@/interfaces/IStoreState";
import { profileActions } from "@/redux/profile";
import { navigate } from "@/router";
import { makeSticker, stickerFileName } from "@/sticker";
import anime from "animejs";
import domToImage from "dom-to-image";
import FileSaver from "file-saver";
import QRCode from "qrcode";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import {
  CardName,
  CharacterArea,
  CharacterCard,
  CtaArea,
  EndButton,
  EndScreenContainer,
  EndScreenWrapper,
  PublicUrl,
  QRCodeContainer,
  Spinner,
  SpinnerContainer,
  Stats,
} from "./styles";

const EndScreen = () => {
  const { gradedStats } = useSelector((store: IStoreState) => store.stats);
  const { name, role } = useSelector((store: IStoreState) => store.profile);
  const store = useStore<IStoreState>();
  const dispatch = useDispatch();
  const mounted = useRef(true);
  const [saved, setSaved] = useState<ISavedCharacter>();
  const [qrCode, setQRCode] = useState("");
  const [error, setError] = useState("");

  /** Run an action, showing what went wrong if it fails. */
  const attempt = useCallback(async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      if (mounted.current) setError((e as Error).message);
    }
  }, []);

  const save = useCallback(
    () =>
      attempt(async () => {
        const character = await saveCharacter(store.getState());
        const code = await QRCode.toDataURL(`${window.location.origin}/c/${character.id}`, { margin: 2, width: 740 });
        // Leaving this screen before the save finishes must not touch the next character.
        if (!mounted.current) return;
        dispatch(profileActions.updateProfile({ id: character.id }));
        setSaved(character);
        setQRCode(code);
      }),
    [attempt, dispatch, store]
  );

  useEffect(() => {
    mounted.current = true;
    save();
    return () => {
      mounted.current = false;
    };
  }, [save]);

  const downloadCard = () =>
    attempt(async () => {
      const card = document.getElementById("character-card");
      if (!card) return;
      const png = await domToImage.toPng(card, { style: { transform: "none", opacity: 1 } });
      FileSaver.saveAs(png, stickerFileName(name).replace("-sticker", "-card"));
    });

  const downloadSticker = () =>
    attempt(async () => {
      const { url } = await makeSticker(store.getState().character);
      FileSaver.saveAs(url, stickerFileName(name));
    });

  useEffect(() => {
    anime.set("#character-area", { opacity: 0 });
    anime.set(".logo", { zIndex: -1 });
    anime.set("#character-card", {
      translateX: 750,
      translateY: -1000,
      scale: 1.2,
      zIndex: 99,
      opacity: 0,
    });
    anime.set("#character-area, .skill-container", { opacity: 1 });

    anime({
      targets: "span.flash",
      opacity: [1, 0],
      duration: 1000,
      easing: "linear",
    });

    anime({
      targets: ".view-quide-text",
      opacity: [0, 1],
      translateY: [30, 0],
      easing: "linear",
      duration: 500,
    });

    anime({
      targets: "#character-card",
      translateY: [-1000, -30],
      duration: 750,
      easing: "easeOutExpo",
      opacity: [0, 1],
      endDelay: 2000,

      complete: () => {
        anime({
          targets: "#character-card",
          duration: 750,
          easing: "easeOutExpo",

          complete: () => {
            anime.remove("#character-card");
            anime.set("#character-card", { translateY: -30, translateX: 750, scale: 1.2 });

            anime({
              targets: "#character-card",
              translateX: [750, 0],
              translateY: [-30, 0],
              scale: [1.2, 1],
              duration: 750,
              easing: "easeOutExpo",
            });

            anime({
              targets: ".dimmer",
              opacity: [1, 0],
              duration: 800,
              easing: "easeOutExpo",
              complete: () => {
                anime.set(".logo", { zIndex: 9 });
              },
            });
          },
        });
      },
    });
  }, []);

  return (
    <EndScreenWrapper>
      <p className="view-quide-text">The adventure continues!</p>
      <EndScreenContainer>
        <CharacterCard id="character-card">
          <CharacterArea id="character-area">
            <div className="lights">
              <Lightbeam className="lightbeam" />
              <Floorlight className="floorlight" />
            </div>
            <Character />
          </CharacterArea>
          <CardName>
            {name}
            {role && <small>{role}</small>}
          </CardName>
          <Stats>
            {gradedStats.map((stat) => (
              <StatGrader key={stat.name} stat={stat} />
            ))}
          </Stats>
        </CharacterCard>
        <CtaArea>
          <h1>
            Mission accomplished
            <br />
            {name}!
          </h1>
          <p className="cta-text" role="status">
            {error || (saved ? "You have joined the party" : "Saving your character")}
          </p>
          {saved ? (
            <PublicUrl href={`/c/${saved.id}`} target="_blank">
              <QRCodeContainer>
                <img src={qrCode} alt="QR code for your character's page" />
              </QRCodeContainer>
            </PublicUrl>
          ) : error ? (
            <EndButton onClick={save}>Try again</EndButton>
          ) : (
            <SpinnerContainer>
              <Spinner />
            </SpinnerContainer>
          )}
          <EndButton onClick={downloadCard}>Download card</EndButton>
          <EndButton onClick={downloadSticker}>Download sticker</EndButton>
          <EndButton disabled={!saved} onClick={() => navigate("/")}>
            Meet the party
          </EndButton>
        </CtaArea>
        <StepperFooter />
        <span className="dimmer" />
      </EndScreenContainer>
    </EndScreenWrapper>
  );
};

export default EndScreen;
