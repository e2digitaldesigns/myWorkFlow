// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import * as cmd from "./commands";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "work-flow" is now active!');

	cmd.registerHelloWorldCommand(context);
	cmd.registerCreateStyleFileCommand(context);
	cmd.registerCreateHookCommand(context);
	cmd.registerCreateFCCommand(context);

	// Tree data provider for Chiller Commands
	class Commands {
		constructor(public readonly label: string, public readonly command: string) {}
	}

	class TreeDataProvider implements vscode.TreeDataProvider<Commands> {
		getTreeItem(element: Commands): vscode.TreeItem {
			const item = new vscode.TreeItem(element.label);
			item.command = {
				command: element.command,
				title: element.label
			};
			item.iconPath = new vscode.ThemeIcon("play");
			return item;
		}

		getChildren(): Commands[] {
			return [
				new Commands("Hello World", "work-flow.helloWorld"),
				new Commands("Create Style File (Ctrl+Alt+S)", "work-flow.createStyleFile"),
				new Commands("Create React Hook (Ctrl+Alt+H)", "work-flow.createHook"),
				new Commands("Create React FC (Ctrl+Alt+F)", "work-flow.createFC")
			];
		}
	}

	vscode.window.registerTreeDataProvider("workFlowTreeView", new TreeDataProvider());
}

// This method is called when your extension is deactivated
export function deactivate() {}
