const vscode = require('vscode');

class ReadbookViewProvider {
	/**
	 * @param {{getCurrentPath: () => string | null, onPickFile: () => void, onShowBookOverview: () => void, onShowAllOverview: () => void}} deps
	 */
	constructor(deps) {
		this._getCurrentPath = deps.getCurrentPath;
		this._onPickFile = deps.onPickFile;
		this._onShowBookOverview = deps.onShowBookOverview;
		this._onShowAllOverview = deps.onShowAllOverview;
	}

	resolveWebviewView(webviewView) {
		this._view = webviewView;
		const webview = webviewView.webview;
		webview.options = {
			enableScripts: true
		};

		webview.html = this._getHtml(webview);

		webview.onDidReceiveMessage(message => {
			switch (message.type) {
				case 'pickFile':
					this._onPickFile();
					break;
				case 'showBookOverview':
					this._onShowBookOverview();
					break;
				case 'showAllOverview':
					this._onShowAllOverview();
					break;
			}
		});
	}

	update() {
		if (this._view) {
			this._view.webview.postMessage({
				type: 'updatePath',
				path: this._getCurrentPath() || '无'
			});
		}
	}

	_getHtml(webview) {
		const nonce = Date.now().toString();
		const initialPath = this._getCurrentPath() || '无';

		return /* html */`<!DOCTYPE html>
<html lang="zh-CN">
<head>
	<meta charset="UTF-8">
	<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>ReadBook</title>
	<style>
		body {
			padding: 0;
			margin: 0;
			font-family: var(--vscode-font-family);
			font-size: var(--vscode-font-size);
			color: var(--vscode-foreground);
			background-color: var(--vscode-sideBar-background);
			display: flex;
			flex-direction: column;
			height: 100vh;
			box-sizing: border-box;
		}
		.top {
			padding: 8px;
			border-bottom: 1px solid var(--vscode-sideBarSectionHeader-border);
			min-height: 40px;
		}
		.top-title {
			font-weight: 600;
			margin-bottom: 4px;
		}
		.path {
			word-break: break-all;
			font-size: 12px;
		}
		.bottom {
			padding: 8px;
			display: flex;
			flex-direction: column;
			gap: 6px;
		}
		button {
			padding: 4px 8px;
			background-color: var(--vscode-button-background);
			color: var(--vscode-button-foreground);
			border: none;
			border-radius: 2px;
			cursor: pointer;
		}
		button:hover {
			background-color: var(--vscode-button-hoverBackground);
		}
	</style>
</head>
<body>
	<div class="top">
		<div class="top-title">正在阅读文件</div>
		<div id="path" class="path">${initialPath}</div>
	</div>
	<div class="bottom">
		<button id="btn-pick">读取文件</button>
		<button id="btn-book">本书总览</button>
		<button id="btn-all">全书总览</button>
	</div>
	<script nonce="${nonce}">
		(function() {
			const vscode = acquireVsCodeApi();
			document.getElementById('btn-pick').addEventListener('click', () => {
				vscode.postMessage({ type: 'pickFile' });
			});
			document.getElementById('btn-book').addEventListener('click', () => {
				vscode.postMessage({ type: 'showBookOverview' });
			});
			document.getElementById('btn-all').addEventListener('click', () => {
				vscode.postMessage({ type: 'showAllOverview' });
			});

			window.addEventListener('message', event => {
				const message = event.data;
				if (message.type === 'updatePath') {
					document.getElementById('path').textContent = message.path;
				}
			});
		}());
	</script>
</body>
</html>`;
	}
}

module.exports = ReadbookViewProvider;


