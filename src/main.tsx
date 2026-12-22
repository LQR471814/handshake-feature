import { render } from "@solidjs/web";
import { App } from "~/components/app";
import { loadCatalog } from "~/domain/catalog";
import { openEmployerFollows } from "~/domain/follows";
import "~/components/styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
void Promise.all([openEmployerFollows(), loadCatalog()]).then(([follows, catalog]) => {
	render(() => <App follows={follows} catalog={catalog} />, root);
});
