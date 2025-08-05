import * as vscode from "vscode";

export function registerHelloWorldCommand(context: vscode.ExtensionContext) {
  const helloWorld = vscode.commands.registerCommand(
    "the-chiller.helloWorld",
    () => {
      vscode.window.showInformationMessage("Hello World from The Chiller!");
    }
  );
  context.subscriptions.push(helloWorld);
}
