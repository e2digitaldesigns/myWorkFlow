// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import * as cmd from "./commands";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // Use the console to output diagnostic information (console.log) and errors (console.error)
  // This line of code will only be executed once when your extension is activated
  console.log('Congratulations, your extension "the-chiller" is now active!');

  cmd.registerHelloWorldCommand(context);
  cmd.registerCreateStyleFileCommand(context);
  cmd.registerCreateHookCommand(context);

  // Tree data provider for Chiller Commands
  class Commands {
    constructor(
      public readonly label: string,
      public readonly command: string
    ) {}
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
        new Commands("Hello World", "the-chiller.helloWorld"),
        new Commands("Create Style File", "the-chiller.createStyleFile"),
        new Commands("Create React Hook", "the-chiller.createHook")
      ];
    }
  }

  vscode.window.registerTreeDataProvider(
    "theChillerTreeView",
    new TreeDataProvider()
  );
}

// This method is called when your extension is deactivated
export function deactivate() {}
