import { render } from "@solidjs/web";
import { App } from "./app";
import { jobListings } from "./catalog";
import { openEmployerFollows } from "./follows";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
void Promise.all([openEmployerFollows(), jobListings.preload()]).then(([follows]) => {
	render(() => <App follows={follows} />, root);
});
