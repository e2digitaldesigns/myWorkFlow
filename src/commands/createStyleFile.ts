import * as vscode from "vscode";
import * as path from "path";

interface CSSLibraryConfig {
	importStatement: (camelCase: string) => string;
	fileContent: (camelCase: string) => string;
	fileExtension: string;
}

export function registerCreateStyleFileCommand(context: vscode.ExtensionContext) {
	const createStyleFile = vscode.commands.registerCommand(
		"the-chiller.createStyleFile",
		async () => {
			const editor = vscode.window.activeTextEditor;
			if (!editor) {
				vscode.window.showErrorMessage("No active editor found.");
				return;
			}
			const document = editor.document;
			const fileUri = document.uri;
			const fileName = fileUri.path.split("/").pop() || "";
			const baseName = fileName.replace(/\.[^/.]+$/, "");

			// Convert to camelCase, ensuring the first letter is lowercase
			const camelCase =
				baseName.charAt(0).toLowerCase() +
				baseName.slice(1).replace(/[-_](.)/g, (_, c) => c.toUpperCase());

			try {
				// Read the user's package.json to determine CSS library
				const cssConfig = await detectCSSLibrary(fileUri);

				const newFileName = `${camelCase}.style.${cssConfig.fileExtension}`;
				const newFileUri = fileUri.with({
					path: fileUri.path.replace(/[^/]+$/, newFileName)
				});

				// Check if the style file already exists
				try {
					await vscode.workspace.fs.stat(newFileUri);
					vscode.window.showWarningMessage(`A style file named ${newFileName} already exists.`);
					return;
				} catch (e) {
					// File does not exist, continue
				}

				// Prepare content for the new style file
				const styledContent = cssConfig.fileContent(camelCase);
				await vscode.workspace.fs.writeFile(newFileUri, Buffer.from(styledContent, "utf8"));
				vscode.window.showInformationMessage(`Created: ${newFileName}`);

				// Insert import statement at the very top of the file
				const importStatement = cssConfig.importStatement(camelCase);
				const edit = new vscode.WorkspaceEdit();
				edit.insert(fileUri, new vscode.Position(0, 0), importStatement);
				await vscode.workspace.applyEdit(edit);
			} catch (err) {
				vscode.window.showErrorMessage(`Failed to create file or insert import: ${err}`);
			}
		}
	);
	context.subscriptions.push(createStyleFile);
}

async function detectCSSLibrary(currentFileUri: vscode.Uri): Promise<CSSLibraryConfig> {
	try {
		// Find the nearest package.json file
		const workspaceFolder = vscode.workspace.getWorkspaceFolder(currentFileUri);
		if (!workspaceFolder) {
			// Fallback to default if no workspace found
			return getDefaultCSSConfig();
		}

		const packageJsonUri = vscode.Uri.joinPath(workspaceFolder.uri, "package.json");

		try {
			const packageJsonContent = await vscode.workspace.fs.readFile(packageJsonUri);
			const packageJson = JSON.parse(Buffer.from(packageJsonContent).toString("utf8"));

			const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

			// Check for CSS-in-JS libraries in order of preference
			if (dependencies["theme-ui"]) {
				return getThemeUIConfig();
			} else if (dependencies["styled-components"]) {
				return getStyledComponentsConfig();
			} else if (dependencies["@emotion/styled"] || dependencies["@emotion/react"]) {
				return getEmotionConfig();
			} else if (dependencies["@stitches/react"]) {
				return getStitchesConfig();
			} else if (dependencies["sass"] || dependencies["node-sass"]) {
				return getSassConfig();
			} else {
				// Default to CSS modules or plain CSS
				return getCSSModulesConfig();
			}
		} catch (fileError) {
			// package.json not found or invalid, use default
			return getDefaultCSSConfig();
		}
	} catch (error) {
		// Any other error, use default
		return getDefaultCSSConfig();
	}
}

function getThemeUIConfig(): CSSLibraryConfig {
	return {
		fileExtension: "ts",
		importStatement: (camelCase: string) => `import * as styles from './${camelCase}.style';\n`,
		fileContent: (camelCase: string) =>
			`import { ThemeUICSSObject } from "theme-ui";\n\nexport const ${camelCase}Wrapper: ThemeUICSSObject = {};\n`
	};
}

function getStyledComponentsConfig(): CSSLibraryConfig {
	return {
		fileExtension: "ts",
		importStatement: (camelCase: string) => `import * as styles from './${camelCase}.style';\n`,
		fileContent: (camelCase: string) =>
			`import styled from "styled-components";\n\nexport const ${camelCase}Wrapper = styled.div\`\n\`;\n`
	};
}

function getEmotionConfig(): CSSLibraryConfig {
	return {
		fileExtension: "ts",
		importStatement: (camelCase: string) => `import * as styles from './${camelCase}.style';\n`,
		fileContent: (camelCase: string) =>
			`import styled from "@emotion/styled";\n\nexport const ${camelCase}Wrapper = styled.div\`\n\`;\n`
	};
}

function getStitchesConfig(): CSSLibraryConfig {
	return {
		fileExtension: "ts",
		importStatement: (camelCase: string) => `import * as styles from './${camelCase}.style';\n`,
		fileContent: (camelCase: string) =>
			`import { styled } from "@stitches/react";\n\nexport const ${camelCase}Wrapper = styled("div", {\n\n});\n`
	};
}

function getSassConfig(): CSSLibraryConfig {
	return {
		fileExtension: "scss",
		importStatement: (camelCase: string) => `import './${camelCase}.style.scss';\n`,
		fileContent: (camelCase: string) => `.${camelCase}-wrapper {\n\n}\n`
	};
}

function getCSSModulesConfig(): CSSLibraryConfig {
	return {
		fileExtension: "module.css",
		importStatement: (camelCase: string) =>
			`import styles from './${camelCase}.style.module.css';\n`,
		fileContent: (camelCase: string) => `.wrapper {\n\n}\n`
	};
}

function getDefaultCSSConfig(): CSSLibraryConfig {
	return {
		fileExtension: "css",
		importStatement: (camelCase: string) => `import './${camelCase}.style.css';\n`,
		fileContent: (camelCase: string) => `.${camelCase}-wrapper {\n\n}\n`
	};
}
