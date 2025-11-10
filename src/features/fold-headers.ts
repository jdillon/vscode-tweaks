import * as vscode from 'vscode';

export class FoldHeadersFeature implements vscode.FoldingRangeProvider {
  private disposables: vscode.Disposable[] = [];
  private maxLines: number = 30;
  private foldedDocuments: Set<string> = new Set();

  activate(context: vscode.ExtensionContext) {
    // Register folding provider for all languages
    this.disposables.push(
      vscode.languages.registerFoldingRangeProvider({ pattern: '**/*' }, this)
    );

    // Auto-fold headers when editor becomes visible and ready
    this.disposables.push(
      vscode.window.onDidChangeTextEditorVisibleRanges(event => {
        this.foldHeaderIfPresent(event.textEditor.document);
      })
    );

    // Clear tracking when document is closed
    this.disposables.push(
      vscode.workspace.onDidCloseTextDocument(doc => {
        this.foldedDocuments.delete(doc.uri.toString());
      })
    );

    // Auto-fold headers in already open documents
    vscode.window.visibleTextEditors.forEach(editor => {
      this.foldHeaderIfPresent(editor.document);
    });

    context.subscriptions.push(...this.disposables);
  }

  // Implement FoldingRangeProvider
  provideFoldingRanges(
    document: vscode.TextDocument,
    context: vscode.FoldingContext,
    token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.FoldingRange[]> {
    const config = vscode.workspace.getConfiguration('vscode-tweaks.foldHeaders');
    this.maxLines = config.get<number>('maxLines', 30);

    const headerRange = this.findHeaderCommentRange(document, this.maxLines);

    if (!headerRange) {
      return [];
    }

    // Return folding range for the header
    return [
      new vscode.FoldingRange(
        headerRange.start.line,
        headerRange.end.line,
        vscode.FoldingRangeKind.Comment
      )
    ];
  }

  private async foldHeaderIfPresent(document: vscode.TextDocument) {
    const config = vscode.workspace.getConfiguration('vscode-tweaks.foldHeaders');

    if (!config.get<boolean>('enabled', true)) {
      return;
    }

    // Skip if already folded
    const docKey = document.uri.toString();
    if (this.foldedDocuments.has(docKey)) {
      return;
    }

    const headerRange = this.findHeaderCommentRange(document, this.maxLines);

    if (!headerRange) {
      return;
    }

    // Find the editor for this document
    const editor = vscode.window.visibleTextEditors.find(
      e => e.document === document
    );

    if (!editor) {
      return;
    }

    // Mark as folded before executing command
    this.foldedDocuments.add(docKey);

    // Small delay to ensure folding ranges are computed
    setTimeout(() => {
      vscode.commands.executeCommand('editor.fold', {
        levels: 1,
        direction: 'up',
        selectionLines: [headerRange.start.line]
      });
    }, 100);
  }

  private findHeaderCommentRange(
    document: vscode.TextDocument,
    maxLines: number
  ): vscode.Range | null {
    const lineCount = Math.min(document.lineCount, maxLines);

    // Find first non-whitespace line
    let startLine = -1;
    for (let i = 0; i < lineCount; i++) {
      const line = document.lineAt(i);
      const text = line.text.trim();

      if (text.length === 0) {
        continue;
      }

      // Check if it's a comment
      if (text.startsWith('/*') || text.startsWith('//')) {
        startLine = i;
        break;
      }

      // If we hit non-comment, non-whitespace, no header present
      return null;
    }

    if (startLine === -1) {
      return null;
    }

    const firstLine = document.lineAt(startLine).text.trim();

    // Handle block comments /* ... */
    if (firstLine.startsWith('/*')) {
      return this.findBlockCommentEnd(document, startLine, lineCount);
    }

    // Handle line comments // ...
    if (firstLine.startsWith('//')) {
      return this.findLineCommentEnd(document, startLine, lineCount);
    }

    return null;
  }

  private findBlockCommentEnd(
    document: vscode.TextDocument,
    startLine: number,
    maxLines: number
  ): vscode.Range | null {
    // Find closing */
    for (let i = startLine; i < maxLines; i++) {
      const line = document.lineAt(i).text;
      if (line.includes('*/')) {
        return new vscode.Range(
          new vscode.Position(startLine, 0),
          new vscode.Position(i, line.length)
        );
      }
    }
    return null;
  }

  private findLineCommentEnd(
    document: vscode.TextDocument,
    startLine: number,
    maxLines: number
  ): vscode.Range | null {
    // Find consecutive // lines
    let endLine = startLine;

    for (let i = startLine + 1; i < maxLines; i++) {
      const line = document.lineAt(i).text.trim();

      // Continue if it's a // comment or empty line
      if (line.startsWith('//') || line.length === 0) {
        if (line.startsWith('//')) {
          endLine = i;
        }
        continue;
      }

      // Hit non-comment
      break;
    }

    if (endLine > startLine) {
      return new vscode.Range(
        new vscode.Position(startLine, 0),
        new vscode.Position(endLine, document.lineAt(endLine).text.length)
      );
    }

    return null;
  }

  dispose() {
    this.disposables.forEach(d => d.dispose());
  }
}
