import * as vscode from "vscode";

export function registerHelloWorldCommand(context: vscode.ExtensionContext) {
	const helloWorld = vscode.commands.registerCommand("work-flow.helloWorld", () => {
		vscode.window.showInformationMessage("Hello World from My Work Flow Extension!");
	});
	context.subscriptions.push(helloWorld);
}
