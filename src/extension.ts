import * as vscode from 'vscode';
import { FoldHeadersFeature } from './features/fold-headers';

export function activate(context: vscode.ExtensionContext) {
  console.log('VSCode Tweaks extension activated');

  // Initialize features
  const foldHeaders = new FoldHeadersFeature();
  foldHeaders.activate(context);
}

export function deactivate() {
  console.log('VSCode Tweaks extension deactivated');
}
