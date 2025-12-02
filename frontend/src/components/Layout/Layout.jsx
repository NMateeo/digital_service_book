import { Footer } from "../Footer/Footer";
import { Hero } from "../Hero/Hero";
import { Logo } from "../Logo/Logo";
import { MainContent } from "../MainContent/MainContent";
import { MainMenu } from "../MainMenu/MainMenu";
import { TopBar } from "../TopBar/TopBar";
import COVER_PHOTO from "../../assets/cars.jpg";
import { MainDescription } from "../MainDescription/MainDescription";
import { Wrapper } from "../Wrapper/Wrapper";

export function Layout({ children }) {
	return (
		<>
			<MainContent>
				<TopBar>
					<Logo />
					<MainMenu />
				</TopBar>
				{children}
				<Hero heroImage={COVER_PHOTO} />
			</MainContent>
			<Wrapper>
				<MainDescription />
			</Wrapper>
			<Footer />
		</>
	);
}
