import { GetVehicles } from "../GetVehicles/GetVehicles";
import { MainMenu } from "../MainMenu/MainMenu";

export function VehcilesPage() {
	return (
		<div>
            <MainMenu />
			<GetVehicles />
		</div>
	);
}
