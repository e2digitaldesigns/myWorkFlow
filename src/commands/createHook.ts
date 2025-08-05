import * as vscode from "vscode";

export function registerCreateHookCommand(context: vscode.ExtensionContext) {
  const createHook = vscode.commands.registerCommand(
    "the-chiller.createHook",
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

      // Check if filename starts with 'use'
      if (!baseName.startsWith("use")) {
        vscode.window.showErrorMessage(
          "File name must start with 'use' to create a hook."
        );
        return;
      }

      // Convert to hook name format (useBaseName)
      const camelCase =
        baseName.charAt(0).toLowerCase() +
        baseName.slice(1).replace(/[-_](.)/g, (_, c) => c.toUpperCase());
      const hookName = `use${
        camelCase.charAt(0).toUpperCase() + camelCase.slice(1)
      }`;
      try {
        // Add hook to the current file
        const hookContent =
          `\nconst ${hookName} = () => {};` +
          `\n` +
          `\n` +
          `\nexport default ${hookName};\n`;
        const edit = new vscode.WorkspaceEdit();
        const lastLine = document.lineCount;
        edit.insert(fileUri, new vscode.Position(lastLine, 0), hookContent);
        await vscode.workspace.applyEdit(edit);

        vscode.window.showInformationMessage(`Added hook: ${hookName}`); // Check if we're in a hooks directory structure and handle index file
        const dirPath = fileUri.path.substring(
          0,
          fileUri.path.lastIndexOf("/")
        );
        const dirName = dirPath.substring(dirPath.lastIndexOf("/") + 1);

        // Check if current directory is "hooks" or if parent directory is "hooks"
        const parentDirPath = dirPath.substring(0, dirPath.lastIndexOf("/"));
        const parentDirName = parentDirPath.substring(
          parentDirPath.lastIndexOf("/") + 1
        );

        let hooksIndexPath;
        let relativePath;

        if (dirName === "hooks") {
          // File is directly in hooks directory
          hooksIndexPath = fileUri.with({
            path: dirPath + "/index.ts"
          });
          relativePath = `./${baseName}`;
        } else if (parentDirName === "hooks") {
          // File is in a subdirectory of hooks
          hooksIndexPath = fileUri.with({
            path: parentDirPath + "/index.ts"
          });
          relativePath = `./${dirName}/${baseName}`;
        }

        if (hooksIndexPath) {
          try {
            // Check if index file exists
            await vscode.workspace.fs.stat(hooksIndexPath);

            // Index exists, add export if not already present
            const indexDoc = await vscode.workspace.openTextDocument(
              hooksIndexPath
            );
            const indexContent = indexDoc.getText();
            // Remove "Hook" from the end of hookName for the export alias
            const exportAlias = hookName.endsWith("Hook")
              ? hookName.slice(0, -4)
              : hookName;
            const exportStatement = `export { default as ${exportAlias} } from '${relativePath}';`;

            if (!indexContent.includes(exportStatement)) {
              const indexEdit = new vscode.WorkspaceEdit();
              indexEdit.insert(
                hooksIndexPath,
                new vscode.Position(indexDoc.lineCount, 0),
                `${exportStatement}\n`
              );
              await vscode.workspace.applyEdit(indexEdit);
            }
          } catch (e) {
            // Index doesn't exist, create it
            // Remove "Hook" from the end of hookName for the export alias
            const exportAlias = hookName.endsWith("Hook")
              ? hookName.slice(0, -4)
              : hookName;
            const exportStatement = `export { default as ${exportAlias} } from '${relativePath}';\n`;
            await vscode.workspace.fs.writeFile(
              hooksIndexPath,
              Buffer.from(exportStatement, "utf8")
            );
            vscode.window.showInformationMessage(
              `Created index.ts and added export`
            );
          }
        }
      } catch (err) {
        vscode.window.showErrorMessage(`Failed to add hook: ${err}`);
      }
    }
  );
  context.subscriptions.push(createHook);
}
