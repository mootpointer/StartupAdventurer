import React, { useEffect, useState } from "react";
import { StartContainer, StartButton, StartChapters } from "./styles";
import { Dispatch } from "redux";
import { useDispatch } from "react-redux";
import { uiActions } from "@/redux/ui";
import anime from "animejs";
import { characterActions } from "@/redux/character";
import { useTeam } from "@/team";

const StartScreen = () => {
  const dispatch: Dispatch = useDispatch();
  const [starting, setStarting] = useState(false);
  const { intro } = useTeam();

  const start = () => {
    setStarting(true);
    const time = new Date().toJSON();
    dispatch(characterActions.setStartTime(time));

    anime({
      targets: ".start-container",
      opacity: [1, 0],
      duration: 600,
      complete: () => dispatch(uiActions.navigateNext()),
    });
  };

  const paragraphs = intro.map((text) => text.replace("{year}", String(new Date().getFullYear())));

  const getWords = (paragraph: string) =>
    paragraph.split(" ").map((word: string, i: number, arr: string[]) => (
      <span key={"wrd-$$" + i + word} data-index={i}>
        {word}
        {i !== arr.length - 1 ? " " : ""}
      </span>
    ));

  const getParagraph = (paragraph: string, index: number) => (
    <p className={"paragraph"} key={"prgrph" + index}>
      {getWords(paragraph)}
    </p>
  );

  useEffect(() => {
    anime.set(".start-container", { opacity: 1 });
    anime.set(".paragraph span", { opacity: 0 });
    anime.set(".start-button", { opacity: 0 });
    const staggerTime = 60;

    const tl = anime.timeline({
      easing: "linear",
      duration: 50,
    });

    document.querySelectorAll(".paragraph").forEach((paragraph) => {
      tl.add({
        targets: paragraph.querySelectorAll("span"),
        opacity: 1,
        endDelay: 500,
        delay: anime.stagger(staggerTime),
      });
    });

    tl.add({
      targets: ".start-button",
      opacity: [0, 1],
      translateY: ["60px", 0],
      duration: 500,
      easing: "easeInOutExpo",
    });
  }, []);

  return (
    <StartContainer className="start-container">
      <StartChapters>{paragraphs.map(getParagraph)}</StartChapters>
      <StartButton className="start-button" disabled={starting} onClick={start}>
        Start adventure
      </StartButton>
    </StartContainer>
  );
};

export default StartScreen;
