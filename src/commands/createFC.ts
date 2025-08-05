import * as vscode from "vscode";

export function registerCreateFCCommand(context: vscode.ExtensionContext) {
	const createFC = vscode.commands.registerCommand("work-flow.createFC", async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			vscode.window.showErrorMessage("No active editor found.");
			return;
		}

		const newFileName = await vscode.window.showInputBox({
			prompt: "Enter the name for the new functional component (without extension)",
			placeHolder: "MyComponent"
		});

		const createStyleFile = await vscode.window.showQuickPick(["Yes", "No"], {
			placeHolder: "Create a style file along with the component?",
			canPickMany: false
		});

		if (!newFileName) {
			vscode.window.showErrorMessage("Invalid component name.");
			return;
		}

		const document = editor.document;
		const selection = editor.selection;

		// Handle directory structure from newFileName
		const parts = newFileName.split("/");
		const actualFileName = parts[parts.length - 1]; // Get the last part as filename
		const directoryPath = parts.slice(0, -1).join("/"); // Get directory path

		const componentName = actualFileName.charAt(0).toUpperCase() + actualFileName.slice(1);
		const shouldCreateStyleFile = createStyleFile === "Yes";

		// Get the selected text or the entire document if no selection
		const body = selection.isEmpty ? `<h1>${componentName}</h1>` : document.getText(selection);

		// Create the functional component code
		const functionalComponent = `import React, { FC } from 'react';

      interface ${componentName}Props {
        // Define your props here
      }

      export const ${componentName}: FC<${componentName}Props> = ({}) => {
        return (
          <>
            ${body}
          </>
        );
      };
      `;

		// Create the file path with directory structure
		const newFilePath = directoryPath
			? vscode.Uri.joinPath(document.uri, `../${directoryPath}/${componentName}.tsx`)
			: vscode.Uri.joinPath(document.uri, `../${componentName}.tsx`);

		// Create directories if they don't exist
		if (directoryPath) {
			const dirPath = vscode.Uri.joinPath(document.uri, `../${directoryPath}`);
			try {
				await vscode.workspace.fs.createDirectory(dirPath);
			} catch (error) {
				// Directory might already exist, or there could be other issues
				console.log("Directory creation result:", error);
			}
		}

		await vscode.workspace.fs.writeFile(newFilePath, Buffer.from(functionalComponent, "utf8"));

		const newDocument = await vscode.workspace.openTextDocument(newFilePath);
		await vscode.window.showTextDocument(newDocument);

		// Create style file if requested
		if (shouldCreateStyleFile) {
			try {
				// Call the createStyleFile command
				await vscode.commands.executeCommand("work-flow.createStyleFile");
			} catch (error) {
				vscode.window.showErrorMessage(`Failed to create style file: ${error}`);
			}
		}

		vscode.window.showInformationMessage(`Functional component created: ${componentName}.tsx`);
	});

	context.subscriptions.push(createFC);
}
