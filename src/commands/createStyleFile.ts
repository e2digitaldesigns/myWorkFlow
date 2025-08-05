import * as vscode from "vscode";

export function registerCreateStyleFileCommand(
  context: vscode.ExtensionContext
) {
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
      const newFileName = `${camelCase}.style.ts`;
      const newFileUri = fileUri.with({
        path: fileUri.path.replace(/[^/]+$/, newFileName)
      });
      try {
        // Check if the style file already exists
        try {
          await vscode.workspace.fs.stat(newFileUri);
          vscode.window.showWarningMessage(
            `A style file named ${newFileName} already exists.`
          );
          return;
        } catch (e) {
          // File does not exist, continue
        }
        // Prepare content for the new style file
        const styledContent =
          `import styled from \"styled-components\";\n\nexport const ${camelCase}Wrapper = styled.div` +
          "`\n`" +
          `;\n`;
        await vscode.workspace.fs.writeFile(
          newFileUri,
          Buffer.from(styledContent, "utf8")
        );
        vscode.window.showInformationMessage(`Created: ${newFileName}`);
        // Insert import statement at the very top of the file
        const importStatement = `import * as styles from './${camelCase}.style';\n`;
        const edit = new vscode.WorkspaceEdit();
        edit.insert(fileUri, new vscode.Position(0, 0), importStatement);
        await vscode.workspace.applyEdit(edit);
      } catch (err) {
        vscode.window.showErrorMessage(
          `Failed to create file or insert import: ${err}`
        );
      }
    }
  );
  context.subscriptions.push(createStyleFile);
}
