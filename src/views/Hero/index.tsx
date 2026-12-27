import anime from "animejs";
import React, { Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import StartOver from "@/components/StartOver";
import StepperFooter from "@/components/Stepper/StepperFooter";
import { IStoreState } from "@/interfaces/IStoreState";
import { profileActions } from "@/redux/profile";
import { useTeam } from "@/team";
import { Field, HeroForm, Title } from "./styles";

const Hero = () => {
	const dispatch = useDispatch();
	const { roles } = useTeam();
	const { name, role, motto } = useSelector((store: IStoreState) => store.profile);

	useEffect(() => {
		anime({
			targets: ".view-quide-text, .hero-field",
			opacity: [0, 1],
			translateY: [50, 0],
			delay: anime.stagger(80),
			duration: 300,
			easing: "easeOutExpo",
		});
	}, []);

	return (
		<Fragment>
			<p className="view-quide-text">Every legend has a name</p>
			<StartOver />
			<HeroForm>
				<Title className="hero-field">Who are you?</Title>
				<Field className="hero-field">
					Your name
					<input
						maxLength={60}
						value={name}
						onChange={(e) => dispatch(profileActions.updateProfile({ name: e.target.value }))}
					/>
				</Field>
				<Field className="hero-field">
					Your role
					<input
						list="hero-roles"
						maxLength={60}
						value={role}
						onChange={(e) => dispatch(profileActions.updateProfile({ role: e.target.value }))}
					/>
					<datalist id="hero-roles">
						{roles.map((option) => (
							<option key={option} value={option} />
						))}
					</datalist>
				</Field>
				<Field className="hero-field">
					Your battle cry (optional)
					<input
						maxLength={140}
						value={motto}
						onChange={(e) => dispatch(profileActions.updateProfile({ motto: e.target.value }))}
					/>
				</Field>
			</HeroForm>
			<StepperFooter nextHtml="Next, build your look" nextDisabled={!name.trim()} />
		</Fragment>
	);
};

export default Hero;
