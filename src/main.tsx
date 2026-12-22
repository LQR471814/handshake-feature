import { render } from "@solidjs/web";
import { App } from "~/components/app";
import { jobListings } from "~/domain/catalog";
import { openEmployerFollows } from "~/domain/follows";
import "~/components/styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
void Promise.all([openEmployerFollows(), jobListings.preload()]).then(([follows]) => {
	render(() => <App follows={follows} />, root);
});
